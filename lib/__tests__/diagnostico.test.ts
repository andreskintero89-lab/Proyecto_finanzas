import { describe, it, expect } from 'vitest';
import { calcularDiagnostico } from '../diagnostico';
import { MovimientoRegistro } from '../repositorio/movimientos.repo';

describe('Diagnóstico Financiero y Meses de Resguardo del Colchón', () => {
  it('Retorna estado PENDIENTE cuando no hay ingresos registrados', () => {
    const movimientos: MovimientoRegistro[] = [
      {
        id: '1',
        fecha: '2026-11-05',
        tipo: 'gasto',
        categoria: 'esenciales',
        valor: 500000,
        created_at: new Date().toISOString(),
      },
    ];

    const diag = calcularDiagnostico(movimientos, movimientos, '2026-11');
    expect(diag.estado_general).toBe('PENDIENTE');
    expect(diag.mensajes_ux.titulo).toBe('Ingresos no registrados');
  });

  it('Calcula estado DEFICIT cuando los gastos superan los ingresos', () => {
    const movimientos: MovimientoRegistro[] = [
      {
        id: '1',
        fecha: '2026-11-05',
        tipo: 'ingreso',
        categoria: 'ingreso_ordinario',
        valor: 1000000,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        fecha: '2026-11-10',
        tipo: 'gasto',
        categoria: 'esenciales',
        valor: 1200000,
        created_at: new Date().toISOString(),
      },
    ];

    const diag = calcularDiagnostico(movimientos, movimientos, '2026-11');
    expect(diag.estado_general).toBe('DEFICIT');
    expect(diag.metricas.saldo_libre).toBe(-200000);
    expect(diag.metricas.es_deficit).toBe(true);
    expect(diag.mensajes_ux.titulo).toBe('Saldo en rojo este mes');
  });

  it('Calcula estado EQUILIBRADO cuando cumple 50/30/20 y saldo >= 0', () => {
    const movimientos: MovimientoRegistro[] = [
      {
        id: '1',
        fecha: '2026-11-05',
        tipo: 'ingreso',
        categoria: 'ingreso_ordinario',
        valor: 2000000,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        fecha: '2026-11-08',
        tipo: 'gasto',
        categoria: 'esenciales',
        valor: 900000, // 45% (<= 50%)
        created_at: new Date().toISOString(),
      },
      {
        id: '3',
        fecha: '2026-11-10',
        tipo: 'gasto',
        categoria: 'ahorro_inversion',
        subcategoria: 'colchon',
        valor: 450000, // 22.5% (>= 20%)
        created_at: new Date().toISOString(),
      },
      {
        id: '4',
        fecha: '2026-11-12',
        tipo: 'gasto',
        categoria: 'disfrute',
        valor: 400000, // 20% (<= 30%)
        created_at: new Date().toISOString(),
      },
    ];

    const diag = calcularDiagnostico(movimientos, movimientos, '2026-11');
    expect(diag.estado_general).toBe('EQUILIBRADO');
    expect(diag.metricas.saldo_libre).toBe(250000);
    expect(diag.desglose_categorias.esenciales.cumple_meta).toBe(true);
    expect(diag.desglose_categorias.ahorro_inversion.cumple_meta).toBe(true);
    expect(diag.desglose_categorias.disfrute.cumple_meta).toBe(true);
    expect(diag.mensajes_ux.titulo).toBe('¡Tus finanzas están balanceadas!');
  });

  it('Calcula correctamente los meses de resguardo del colchón con tono constructivo', () => {
    const movimientos: MovimientoRegistro[] = [
      {
        id: '1',
        fecha: '2026-11-05',
        tipo: 'ingreso',
        categoria: 'ingreso_ordinario',
        valor: 1500000,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        fecha: '2026-11-06',
        tipo: 'gasto',
        categoria: 'esenciales',
        valor: 700000,
        created_at: new Date().toISOString(),
      },
      {
        id: '3',
        fecha: '2026-11-08',
        tipo: 'gasto',
        categoria: 'ahorro_inversion',
        subcategoria: 'colchon',
        valor: 1400000, // 1.400.000 / 700.000 = 2 meses
        created_at: new Date().toISOString(),
      },
    ];

    const diag = calcularDiagnostico(movimientos, movimientos, '2026-11');
    expect(diag.indicador_colchon.colchon_acumulado_historico).toBe(1400000);
    expect(diag.indicador_colchon.meses_cobertura_esencial).toBe(2.0);
    expect(diag.indicador_colchon.fase_alcanzada).toBe('COLCHON_BASE');
    expect(diag.indicador_colchon.mensaje_cobertura).toContain('2 meses');
  });

  it('Trata el caso 0 meses de colchón con tono empático y sin alarmas peyorativas', () => {
    const movimientos: MovimientoRegistro[] = [
      {
        id: '1',
        fecha: '2026-11-05',
        tipo: 'ingreso',
        categoria: 'ingreso_ordinario',
        valor: 1500000,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        fecha: '2026-11-06',
        tipo: 'gasto',
        categoria: 'esenciales',
        valor: 700000,
        created_at: new Date().toISOString(),
      },
    ];

    const diag = calcularDiagnostico(movimientos, movimientos, '2026-11');
    expect(diag.indicador_colchon.colchon_acumulado_historico).toBe(0);
    expect(diag.indicador_colchon.meses_cobertura_esencial).toBe(0.0);
    expect(diag.indicador_colchon.fase_alcanzada).toBe('SIN_RESERVA');
    expect(diag.indicador_colchon.mensaje_cobertura).toContain('Punto de partida');
  });
});
