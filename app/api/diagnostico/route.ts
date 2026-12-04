/**
 * Endpoint de Diagnóstico Financiero Mensual
 * GET /api/diagnostico?mes=YYYY-MM
 *
 * Obtiene los movimientos registrados para el mes indicado y calcula el diagnóstico
 * presupuestario 50/30/20 junto con el indicador independiente de Meses de Resguardo
 * del Colchón mediante la función pura calcularDiagnostico().
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMovimientosRepository } from '@/lib/repositorio';
import { calcularDiagnostico } from '@/lib/diagnostico';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mesParam = searchParams.get('mes');

    const repo = getMovimientosRepository();

    let mes = mesParam ? mesParam.trim() : '';
    if (!mes) {
      const ahora = new Date();
      mes = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    }

    // Consultar movimientos del período analizado
    const movimientosMes = await repo.listarPorMes(mes);

    // Consultar todos los movimientos históricos para el cálculo acumulado del colchón
    const movimientosHistoricos = await repo.obtenerTodos();

    // Invocar la función pura de diagnóstico financiero
    const diagnostico = calcularDiagnostico(
      movimientosMes,
      movimientosHistoricos,
      mes
    );

    return NextResponse.json(
      {
        ok: true,
        data: diagnostico,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al calcular diagnóstico financiero:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Ocurrió un error al generar el diagnóstico financiero.',
      },
      { status: 500 }
    );
  }
}
