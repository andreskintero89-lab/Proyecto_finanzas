/**
 * Endpoint de Consulta y Creación Individual de Movimientos
 * GET  /api/movimientos?mes=YYYY-MM
 * POST /api/movimientos
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getMovimientosRepository,
  NuevoMovimientoInput,
} from '@/lib/repositorio';

export const dynamic = 'force-dynamic';

const REGEX_MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const REGEX_FECHA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const CATEGORIAS_VALIDAS = new Set([
  'ingreso_ordinario',
  'ingreso_extraordinario',
  'esenciales',
  'ahorro_inversion',
  'disfrute',
  'imprevistos',
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mesParam = searchParams.get('mes');

    const repo = getMovimientosRepository();

    let mes = mesParam ? mesParam.trim() : '';
    if (!mes) {
      // Si no se especifica mes, se toma por defecto el mes del primer movimiento o la fecha actual
      const ahora = new Date();
      mes = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    }

    const movimientos = await repo.listarPorMes(mes);

    return NextResponse.json(
      {
        ok: true,
        data: {
          mes,
          total_registros: movimientos.length,
          movimientos,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al listar movimientos:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Error al consultar la lista de movimientos.',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: NuevoMovimientoInput = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Cuerpo de solicitud inválido.' },
        { status: 400 }
      );
    }

    const { fecha, tipo, categoria, subcategoria, valor, descripcion, id } = body;

    // Validación de fecha
    if (!fecha || !REGEX_FECHA.test(fecha)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'La fecha es obligatoria y debe tener formato AAAA-MM-DD.',
        },
        { status: 400 }
      );
    }

    // Validación de tipo
    if (tipo !== 'ingreso' && tipo !== 'gasto') {
      return NextResponse.json(
        {
          ok: false,
          error: 'El tipo debe ser estrictamente "ingreso" o "gasto".',
        },
        { status: 400 }
      );
    }

    // Normalización de categoría para ingresos
    let catNormalizada = categoria;
    if (tipo === 'ingreso' && ((categoria as string) === 'ingreso' || !categoria)) {
      catNormalizada = 'ingreso_ordinario';
    }

    if (!CATEGORIAS_VALIDAS.has(catNormalizada)) {
      return NextResponse.json(
        {
          ok: false,
          error: `Categoría inválida "${categoria}". Debe pertenecer al catálogo formal.`,
        },
        { status: 400 }
      );
    }

    // Validación de subcategoría para ahorro_inversion
    let subcatFinal = subcategoria ?? null;
    if (catNormalizada === 'ahorro_inversion') {
      if (subcatFinal !== 'colchon' && subcatFinal !== 'otros_ahorros') {
        // Asignación por defecto a otros_ahorros si no se especificó colchon
        subcatFinal = 'otros_ahorros';
      }
    } else {
      subcatFinal = null;
    }

    // Validación de valor
    const valorNum = Number(valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      return NextResponse.json(
        {
          ok: false,
          error: 'El valor debe ser un número positivo mayor a 0.',
        },
        { status: 400 }
      );
    }

    const repo = getMovimientosRepository();
    const movimientoCreado = await repo.guardar({
      id: id ? id.trim() : undefined,
      fecha,
      tipo,
      categoria: catNormalizada,
      subcategoria: subcatFinal,
      valor: valorNum,
      descripcion: descripcion ? descripcion.trim() : null,
    });

    return NextResponse.json(
      {
        ok: true,
        data: movimientoCreado,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al crear movimiento:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Ocurrió un error inesperado al registrar el movimiento.',
      },
      { status: 500 }
    );
  }
}
