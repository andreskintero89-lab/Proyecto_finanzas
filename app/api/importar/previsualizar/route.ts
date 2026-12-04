/**
 * Endpoint de Previsualización del Flujo de Importación (Etapas 1 a 5)
 * POST /api/importar/previsualizar
 *
 * Principio de No Persistencia Previa:
 * Procesa en memoria el texto crudo y los valores declarados sin escribir
 * absolutamente nada en la base de datos o almacenamiento persistente.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  recibir,
  reducirDatos,
  clasificar,
  verificar,
  resumir,
  validarAprobacionLote,
  ControlDeclaradoInput,
} from '@/lib/importacion';

interface PrevisualizarRequestBody {
  texto?: string;
  textoCrudo?: string;
  declarado?: ControlDeclaradoInput;
  declarados?: ControlDeclaradoInput;
}

export async function POST(request: NextRequest) {
  try {
    const body: PrevisualizarRequestBody = await request.json().catch(() => ({}));

    const texto = body.texto ?? body.textoCrudo ?? '';
    const declaradosInput = body.declarado ?? body.declarados ?? {};

    if (!texto || typeof texto !== 'string' || texto.trim().length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Debes proporcionar el texto con las líneas de movimientos a importar.',
        },
        { status: 400 }
      );
    }

    // 1. Etapa 1: RECIBIR
    const resultadoRecibir = recibir(texto, declaradosInput);

    // 2. Etapa 2: REDUCIR DATOS (Filtro numérico sensible)
    const sanitizados = reducirDatos(resultadoRecibir.exitosos);

    // 3. Etapa 3: CLASIFICAR (Reglas deterministas / Cero IA)
    const clasificados = clasificar(sanitizados);

    // 4. Etapa 4: VERIFICAR (4 Controles A, B, C y D)
    const verificacion = verificar(clasificados, resultadoRecibir.declarado);

    // 5. Etapa 5: RESUMIR (Agrupación con trazabilidad explícita de IDs)
    const resumen = resumir(clasificados);

    // 6. Etapa 6: Evaluación previa de condiciones de aprobación
    const validacionAprobacion = validarAprobacionLote(verificacion, clasificados);

    return NextResponse.json(
      {
        ok: true,
        data: {
          lote_control_declarado: resultadoRecibir.declarado,
          movimientos_procesados: clasificados,
          errores_parseo_lineas: resultadoRecibir.errores,
          total_lineas_leidas: resultadoRecibir.totalLineasLeidas,
          verificacion_controles: verificacion,
          resumen_con_trazabilidad: resumen,
          validacion_aprobacion: validacionAprobacion,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al previsualizar lote de importación:', error);
    return NextResponse.json(
      {
        ok: false,
        error:
          'Ocurrió un error inesperado al procesar la previsualización del lote.',
      },
      { status: 500 }
    );
  }
}
