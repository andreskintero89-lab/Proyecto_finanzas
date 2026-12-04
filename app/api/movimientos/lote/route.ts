/**
 * Endpoint de Persistencia de Lote de Movimientos
 * POST /api/movimientos/lote
 *
 * Persiste atómicamente un lote completo de movimientos en el repositorio activo.
 * Verifica que ningún registro contenga categoria === 'PENDIENTE'.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getMovimientosRepository,
  NuevoMovimientoInput,
} from '@/lib/repositorio';

interface GuardarLoteRequestBody {
  periodo?: string;
  movimientos: NuevoMovimientoInput[];
}

export async function POST(request: NextRequest) {
  try {
    const body: GuardarLoteRequestBody = await request.json().catch(() => ({ movimientos: [] }));
    const { movimientos, periodo } = body;

    if (!Array.isArray(movimientos) || movimientos.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: 'La lista de movimientos no puede estar vacía.',
        },
        { status: 400 }
      );
    }

    // Verificar que ningún movimiento se encuentre pendiente
    const hayPendientes = movimientos.some(
      (m: any) => m.categoria === 'PENDIENTE' || m.tipo === 'PENDIENTE'
    );

    if (hayPendientes) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'No es posible guardar un lote con movimientos en estado PENDIENTE.',
        },
        { status: 400 }
      );
    }

    const repo = getMovimientosRepository();
    const resultado = await repo.guardarLote(movimientos);

    return NextResponse.json(
      {
        ok: true,
        data: {
          insertados: resultado.insertados,
          periodo: periodo || (movimientos[0]?.fecha ? movimientos[0].fecha.substring(0, 7) : ''),
          movimientos: resultado.movimientos,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al guardar lote de movimientos:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Ocurrió un error al persistir el lote de movimientos.',
      },
      { status: 500 }
    );
  }
}
