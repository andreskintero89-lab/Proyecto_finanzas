/**
 * Endpoint de Aprobación Definitiva del Flujo de Importación (Etapa 6)
 * POST /api/importar/aprobar
 *
 * Soberanía y Supervisión Humana Innegociable:
 * Bloquea terminantemente la persistencia si existe algún control en ROJO
 * o al menos un movimiento con categoría PENDIENTE.
 * Si todo está verificado, persiste el lote en el repositorio local desacoplado.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  MovimientoClasificado,
  ControlDeclaradoInput,
  verificar,
  validarAprobacionLote,
} from '@/lib/importacion';
import {
  getMovimientosRepository,
  NuevoMovimientoInput,
} from '@/lib/repositorio';

interface AprobarRequestBody {
  periodo?: string;
  movimientos: MovimientoClasificado[];
  declarado?: ControlDeclaradoInput;
  declarados?: ControlDeclaradoInput;
}

export async function POST(request: NextRequest) {
  try {
    const body: AprobarRequestBody = await request.json().catch(() => ({ movimientos: [] }));
    const { movimientos, periodo } = body;
    const declaradosInput = body.declarado ?? body.declarados;

    if (!Array.isArray(movimientos) || movimientos.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: 'No se enviaron movimientos para aprobar.',
          motivos: ['La lista de movimientos está vacía.'],
        },
        { status: 400 }
      );
    }

    // 1. Verificar si existen movimientos en estado PENDIENTE
    const movimientosPendientes = movimientos.filter(
      (m) => m.categoria === 'PENDIENTE' || m.tipo === 'PENDIENTE'
    );

    // 2. Si se proporcionaron los valores de control del extracto, verificar los 4 controles
    let verificacionControles = null;
    if (declaradosInput) {
      verificacionControles = verificar(movimientos, declaradosInput);
    }

    // 3. Evaluar reglas de bloqueo estricto
    const motivosBloqueo: string[] = [];

    if (movimientosPendientes.length > 0) {
      const ids = movimientosPendientes.map((m) => m.id).slice(0, 5);
      const mas =
        movimientosPendientes.length > 5
          ? ` y ${movimientosPendientes.length - 5} más`
          : '';
      motivosBloqueo.push(
        `Existen ${movimientosPendientes.length} movimientos sin clasificar (IDs: ${ids.join(', ')}${mas}). Debes asignarles una categoría antes de aprobar.`
      );
    }

    if (verificacionControles) {
      const validacion = validarAprobacionLote(verificacionControles, movimientos);
      if (!validacion.puedeAprobar) {
        for (const motivo of validacion.motivosBloqueo) {
          if (!motivosBloqueo.includes(motivo)) {
            motivosBloqueo.push(motivo);
          }
        }
      }
    }

    // Si hay cualquier motivo de bloqueo, responder con error 400 innegociable
    if (motivosBloqueo.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'No es posible aprobar el lote: Existen controles no superados o movimientos pendientes.',
          motivos: motivosBloqueo,
        },
        { status: 400 }
      );
    }

    // 4. Preparar entidades para almacenamiento en repositorio
    const repo = getMovimientosRepository();
    const paraGuardar: NuevoMovimientoInput[] = movimientos.map((mov) => {
      // Normalización de categoría para movimientos tipo 'ingreso'
      let categoriaAjustada = mov.categoria;
      if (mov.tipo === 'ingreso' && (mov.categoria as string) === 'ingreso') {
        categoriaAjustada = 'ingreso_ordinario';
      }

      return {
        id: mov.id,
        fecha: mov.fecha,
        tipo: mov.tipo as 'ingreso' | 'gasto',
        categoria: categoriaAjustada as any,
        subcategoria: mov.subcategoria ?? null,
        valor: mov.valor,
        descripcion: mov.descripcion || mov.descripcionOriginal || null,
      };
    });

    const resultado = await repo.guardarLote(paraGuardar);

    const periodoCalculado =
      periodo ||
      (movimientos[0]?.fecha ? movimientos[0].fecha.substring(0, 7) : '');

    return NextResponse.json(
      {
        ok: true,
        data: {
          insertados: resultado.insertados,
          periodo: periodoCalculado,
          movimientos: resultado.movimientos,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al aprobar lote de importación:', error);
    return NextResponse.json(
      {
        ok: false,
        error:
          'Ocurrió un error inesperado en el servidor al intentar persistir el lote aprobado.',
      },
      { status: 500 }
    );
  }
}
