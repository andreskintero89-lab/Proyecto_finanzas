/**
 * Endpoint de Eliminación Individual de Movimientos
 * DELETE /api/movimientos/[id]
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMovimientosRepository } from '@/lib/repositorio';

interface RouteContext {
  params: {
    id: string;
  };
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const id = context?.params?.id;

    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Identificador de movimiento no proporcionado.' },
        { status: 400 }
      );
    }

    const repo = getMovimientosRepository();
    const eliminado = await repo.eliminar(id);

    if (!eliminado) {
      return NextResponse.json(
        {
          ok: false,
          error: `No se encontró ningún movimiento con el identificador "${id}".`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        data: {
          id,
          eliminado: true,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar movimiento:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Ocurrió un error inesperado al intentar eliminar el movimiento.',
      },
      { status: 500 }
    );
  }
}
