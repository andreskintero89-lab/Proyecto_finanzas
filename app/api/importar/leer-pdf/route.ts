/**
 * Endpoint: Leer extracto en PDF y extraer movimientos
 * POST /api/importar/leer-pdf
 *
 * Principios:
 * - El PDF NO se almacena: se lee en memoria, se extrae el texto y se descarta.
 * - Requiere que el PDF contenga texto seleccionable (no imágenes escaneadas).
 * - Reglas fijas de extracción: fecha, descripción, valor con signo (+ ingreso / - gasto).
 * - Solo backend (Node.js). Nunca se expone al navegador.
 * - Compatible con despliegue en Vercel (Next.js serverComponentsExternalPackages).
 */

import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { spawnSync } from 'child_process';
import { PDFParse } from 'pdf-parse';

export const dynamic = 'force-dynamic';

interface MovimientoExtraido {
  id: string;
  fecha: string; // YYYY-MM-DD
  descripcion: string;
  valor: number; // con signo: positivo = ingreso, negativo = gasto
  tipoSugerido: 'ingreso' | 'gasto';
}

/**
 * Intenta extraer un movimiento de una sola línea de texto del PDF.
 * Reglas fijas:
 * 1. Fecha: YYYY-MM-DD o DD/MM/AAAA
 * 2. Valor: número con signo + o -, acepta puntos como separador de miles y coma decimal
 * 3. ID: alfanumérico al inicio de la línea (si no hay, se asigna secuencial)
 * 4. Descripción: todo lo que queda entre la fecha y el valor
 */
function parsearLineaPDF(linea: string, indice: number): MovimientoExtraido | null {
  const lineaLimpia = linea.trim();
  if (!lineaLimpia) return null;

  // Solo procesar líneas que empiecen con un ID de movimiento (ej. MOV-001, TX-123, 001)
  if (!/^([A-Z]{2,}[-_]?\d+|[A-Z]{2,}\d+|\d{3,})/.test(lineaLimpia)) return null;

  // 1. Fecha (primero, para delimitar el resto de campos)
  const matchFecha = lineaLimpia.match(/(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/);
  if (!matchFecha) return null;

  const fechaRaw = matchFecha[1];
  let fecha: string;
  if (fechaRaw.includes('/')) {
    const [d, m, a] = fechaRaw.split('/');
    fecha = `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  } else {
    fecha = fechaRaw;
  }

  // Validar que sea una fecha real
  if (isNaN(new Date(fecha + 'T00:00:00').getTime())) return null;

  const posFechaFin = matchFecha.index! + fechaRaw.length;

  // 2. Valor con signo (solo después de la fecha, para no confundir con el "-" del ID)
  const textoDespuesFecha = lineaLimpia.substring(posFechaFin);
  const matchValor = textoDespuesFecha.match(
    /([+-])\s*(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/
  );
  if (!matchValor) return null;

  const signo = matchValor[1];
  let valorStr = matchValor[2];
  valorStr = valorStr.replace(/\./g, '').replace(',', '.');
  const valorNumerico = Number(valorStr);

  if (!isFinite(valorNumerico) || valorNumerico === 0) return null;

  const valorConSigno = signo === '+' ? valorNumerico : -valorNumerico;

  // 3. ID (todo lo antes de la fecha, limpio)
  const textoAntesFecha = lineaLimpia.substring(0, matchFecha.index!).trim();
  const matchId = textoAntesFecha.match(/^[A-Z]{2,}[-_]?\d+|[A-Z]{2,}\d+|\d{3,}/);
  const id = matchId ? matchId[0] : `MOV-${String(indice + 1).padStart(3, '0')}`;

  // 4. Descripción (entre fecha y valor)
  const posValorAbsoluto = posFechaFin + matchValor.index!;
  let descripcion = lineaLimpia.substring(posFechaFin, posValorAbsoluto).trim();
  descripcion = descripcion.replace(/[-:|]\s*$/, '').trim();
  if (!descripcion) {
    descripcion = signo === '+' ? 'Abono bancario' : 'Cargo bancario';
  }

  return {
    id,
    fecha,
    descripcion,
    valor: valorConSigno,
    tipoSugerido: signo === '+' ? 'ingreso' : 'gasto',
  };
}

async function extraerTexto(buffer: Buffer): Promise<string> {
  // Intentar primero directamente con la biblioteca en memoria
  try {
    try {
      PDFParse.setWorker();
    } catch {
      // noop
    }
    const parser = new PDFParse({ data: buffer, verbosity: 0 });
    const res = await parser.getText();
    await parser.destroy();
    if (res.text && res.text.trim()) {
      return res.text;
    }
  } catch (errDirect) {
    console.warn('Fallo extracción directa de PDF, intentando vía worker local...', errDirect);
  }

  // Fallback con proceso hijo usando script local del proyecto
  const workerPath = path.join(process.cwd(), 'lib', 'pdf-worker.cjs');
  const base64 = buffer.toString('base64');
  const resultado = spawnSync(process.execPath, [workerPath], {
    input: base64,
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
    timeout: 30000,
  });

  if (resultado.error) {
    throw resultado.error;
  }

  const salida = resultado.stdout?.toString()?.trim();
  if (!salida) {
    throw new Error('El worker de PDF no produjo salida.');
  }

  const parsed = JSON.parse(salida);
  if (!parsed.ok || !parsed.texto) {
    throw new Error(parsed.error || 'No se pudo extraer texto del PDF.');
  }

  return parsed.texto;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf') as File | null;

    if (!file) {
      return NextResponse.json(
        { ok: false, error: 'No se proporcionó ningún archivo PDF.' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json(
        { ok: false, error: 'El archivo debe ser un PDF.' },
        { status: 400 }
      );
    }

    // Leer el PDF en memoria (no se almacena en disco)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let texto = '';
    try {
      texto = await extraerTexto(buffer);
    } catch (parseErr: any) {
      console.error('Error al extraer texto del PDF:', parseErr);
      return NextResponse.json(
        {
          ok: false,
          error:
            'No se pudo extraer texto del PDF. Asegúrate de que el extracto contenga texto seleccionable (no sea una imagen escaneada).',
        },
        { status: 400 }
      );
    }

    if (!texto.trim()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'No se pudo extraer texto del PDF. Asegúrate de que el extracto contenga texto seleccionable (no sea una imagen escaneada).',
        },
        { status: 400 }
      );
    }

    // Extraer movimientos línea por línea con reglas fijas
    const lineas = texto.split(/\r?\n/);
    const movimientos: MovimientoExtraido[] = [];
    let indiceMovimiento = 0;

    for (const linea of lineas) {
      const mov = parsearLineaPDF(linea, indiceMovimiento);
      if (mov) {
        movimientos.push(mov);
        indiceMovimiento++;
      }
    }

    if (movimientos.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'No se detectaron movimientos en el PDF. Revisa que cada línea tenga fecha, descripción y valor con signo (+ o -).',
          textoExtraido: texto.slice(0, 500),
        },
        { status: 400 }
      );
    }

    // Calcular totales del extracto
    let ingresos = 0;
    let gastos = 0;
    for (const mov of movimientos) {
      if (mov.valor > 0) {
        ingresos += mov.valor;
      } else {
        gastos += Math.abs(mov.valor);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        movimientos,
        totales: {
          cantidad: movimientos.length,
          ingresos: Math.round(ingresos * 100) / 100,
          gastos: Math.round(gastos * 100) / 100,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al leer PDF de extracto:', error);
    return NextResponse.json(
      {
        ok: false,
        error:
          'Ocurrió un error inesperado al procesar el PDF. Intenta con otro archivo.',
      },
      { status: 500 }
    );
  }
}
