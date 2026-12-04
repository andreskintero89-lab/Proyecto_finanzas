/**
 * Motor de Diagnóstico Financiero y Métricas Presupuestarias — «Finanzas Claras».
 *
 * Implementa el modelo adaptado 50/30/20 y la métrica de Meses de Cobertura
 * Esencial del Colchón («Meses de Resguardo»), según REGLAS_NEGOCIO.md y ESPECIFICACION.md.
 * Función modular, pura y sin efectos secundarios.
 */

import { MovimientoRegistro } from './repositorio/movimientos.repo';

export interface DesgloseEsenciales {
  monto: number;
  porcentaje: number;
  meta_maxima: number;
  cumple_meta: boolean;
  alerta: string | null;
}

export interface DesgloseColchonMes {
  monto_mes: number;
  porcentaje_mes: number;
  es_prioridad: boolean;
}

export interface DesgloseOtrosAhorrosMes {
  monto_mes: number;
  porcentaje_mes: number;
}

export interface DesgloseAhorroInversion {
  monto_total: number;
  porcentaje_total: number;
  meta_minima: number;
  cumple_meta: boolean;
  subcategorias: {
    colchon: DesgloseColchonMes;
    otros_ahorros: DesgloseOtrosAhorrosMes;
  };
  alerta: string | null;
}

export interface DesgloseDisfrute {
  monto: number;
  porcentaje: number;
  meta_maxima: number;
  cumple_meta: boolean;
  alerta: string | null;
}

export interface DesgloseImprevistos {
  monto: number;
  porcentaje: number;
  alerta: string | null;
}

export type FaseColchon =
  | 'SIN_RESERVA'
  | 'MICRO_COLCHON'
  | 'COLCHON_BASE'
  | 'COLCHON_ROBUSTO';

export interface IndicadorColchon {
  colchon_acumulado_historico: number;
  gasto_esencial_referencia: number;
  meses_cobertura_esencial: number | null;
  dias_cobertura_esencial: number | null;
  fase_alcanzada: FaseColchon;
  mensaje_cobertura: string;
}

export interface MensajesUxDiagnostico {
  titulo: string;
  resumen: string;
  mensaje_colchon: string | null;
  disclaimer: string;
}

export type EstadoGeneralDiagnostico =
  | 'EQUILIBRADO'
  | 'EN_AJUSTE'
  | 'DEFICIT'
  | 'PENDIENTE';

export interface DiagnosticoFinanciero {
  periodo: string;
  estado_general: EstadoGeneralDiagnostico;
  metricas: {
    total_ingresos: number;
    total_gastos: number;
    saldo_libre: number;
    es_deficit: boolean;
  };
  desglose_categorias: {
    esenciales: DesgloseEsenciales;
    ahorro_inversion: DesgloseAhorroInversion;
    disfrute: DesgloseDisfrute;
    imprevistos: DesgloseImprevistos;
  };
  indicador_colchon: IndicadorColchon;
  mensajes_ux: MensajesUxDiagnostico;
}

const AVISO_LEGAL_OBLIGATORIO =
  'Orientación general, no asesoría financiera. Las decisiones son tuyas.';

function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(monto);
}

function redondearDos(num: number): number {
  return Math.round(num * 100) / 100;
}

/**
 * Función pura que calcula el diagnóstico financiero mensual completo.
 *
 * @param movimientosMes Lista de movimientos correspondientes al mes analizado.
 * @param movimientosHistoricos Lista completa de movimientos para calcular el colchón acumulado.
 * @param periodo Cadena identificadora del mes (ejemplo: '2026-11').
 */
export function calcularDiagnostico(
  movimientosMes: MovimientoRegistro[],
  movimientosHistoricos?: MovimientoRegistro[],
  periodo = ''
): DiagnosticoFinanciero {
  const listaMes = Array.isArray(movimientosMes) ? movimientosMes : [];
  const listaHistorica = Array.isArray(movimientosHistoricos)
    ? movimientosHistoricos
    : listaMes;

  // 1. Sumatorias del mes
  let total_ingresos = 0;
  let g_esenciales = 0;
  let g_colchon = 0;
  let g_otros_ahorros = 0;
  let g_disfrute = 0;
  let g_imprevistos = 0;

  for (const mov of listaMes) {
    const valor = Number(mov.valor) || 0;
    if (mov.tipo === 'ingreso') {
      total_ingresos += valor;
    } else if (mov.tipo === 'gasto') {
      if (mov.categoria === 'esenciales') {
        g_esenciales += valor;
      } else if (mov.categoria === 'ahorro_inversion') {
        if (mov.subcategoria === 'colchon') {
          g_colchon += valor;
        } else {
          g_otros_ahorros += valor;
        }
      } else if (mov.categoria === 'disfrute') {
        g_disfrute += valor;
      } else if (mov.categoria === 'imprevistos') {
        g_imprevistos += valor;
      }
    }
  }

  // 2. Colchón acumulado histórico total
  let colchon_acumulado_historico = 0;
  for (const mov of listaHistorica) {
    const valor = Number(mov.valor) || 0;
    if (
      mov.tipo === 'gasto' &&
      mov.categoria === 'ahorro_inversion' &&
      mov.subcategoria === 'colchon'
    ) {
      colchon_acumulado_historico += valor;
    }
  }

  total_ingresos = redondearDos(total_ingresos);
  g_esenciales = redondearDos(g_esenciales);
  g_colchon = redondearDos(g_colchon);
  g_otros_ahorros = redondearDos(g_otros_ahorros);
  const g_ahorro = redondearDos(g_colchon + g_otros_ahorros);
  g_disfrute = redondearDos(g_disfrute);
  g_imprevistos = redondearDos(g_imprevistos);

  const total_gastos = redondearDos(
    g_esenciales + g_ahorro + g_disfrute + g_imprevistos
  );
  const saldo_libre = redondearDos(total_ingresos - total_gastos);
  const es_deficit = saldo_libre < 0;

  // 3. Métrica de Meses de Cobertura Esencial (Meses de Resguardo)
  let meses_cobertura_esencial: number | null = null;
  let dias_cobertura_esencial: number | null = null;
  let fase_alcanzada: FaseColchon = 'SIN_RESERVA';
  let mensaje_cobertura = '';

  if (g_esenciales === 0) {
    meses_cobertura_esencial = null;
    dias_cobertura_esencial = null;
    fase_alcanzada = 'SIN_RESERVA';
    mensaje_cobertura =
      'Registra tus gastos esenciales para calcular cuántos meses de resguardo cubre tu colchón.';
  } else if (colchon_acumulado_historico === 0) {
    meses_cobertura_esencial = 0.0;
    dias_cobertura_esencial = 0;
    fase_alcanzada = 'SIN_RESERVA';
    mensaje_cobertura =
      'Punto de partida: Todo gran fondo de protección comienza con el primer paso. Cuando tus cuentas lo permitan, aparta una pequeña suma para iniciar tu micro-colchón.';
  } else {
    const rawMeses = colchon_acumulado_historico / g_esenciales;
    meses_cobertura_esencial = redondearDos(rawMeses);
    dias_cobertura_esencial = Math.round(rawMeses * 30);

    if (rawMeses < 1.0) {
      fase_alcanzada = 'MICRO_COLCHON';
      mensaje_cobertura = `¡Micro-colchón en marcha! Tienes cubiertos ${meses_cobertura_esencial} meses (aprox. ${dias_cobertura_esencial} días) de tus gastos esenciales. Ya cuentas con respaldo ante imprevistos menores.`;
    } else if (rawMeses < 3.0) {
      fase_alcanzada = 'COLCHON_BASE';
      mensaje_cobertura = `¡Gran tranquilidad! Tienes cubiertos ${meses_cobertura_esencial} meses de lo indispensable. Este fondo te da aire y respaldo sólido ante cambios laborales o comerciales.`;
    } else {
      fase_alcanzada = 'COLCHON_ROBUSTO';
      mensaje_cobertura = `¡Respaldo blindado! Cuentas con ${meses_cobertura_esencial} meses de gastos esenciales en reserva. Tienes una base sólida para afrontar el futuro con serenidad y autonomía.`;
    }
  }

  // 4. Porcentajes presupuestarios sobre ingresos
  const tieneIngresos = total_ingresos > 0;

  const pct_esenciales = tieneIngresos
    ? redondearDos((g_esenciales / total_ingresos) * 100)
    : 0;
  const pct_ahorro = tieneIngresos
    ? redondearDos((g_ahorro / total_ingresos) * 100)
    : 0;
  const pct_colchon = tieneIngresos
    ? redondearDos((g_colchon / total_ingresos) * 100)
    : 0;
  const pct_otros_ahorros = tieneIngresos
    ? redondearDos((g_otros_ahorros / total_ingresos) * 100)
    : 0;
  const pct_disfrute = tieneIngresos
    ? redondearDos((g_disfrute / total_ingresos) * 100)
    : 0;
  const pct_imprevistos = tieneIngresos
    ? redondearDos((g_imprevistos / total_ingresos) * 100)
    : 0;

  // Cumplimiento de metas presupuestarias
  const cumple_esenciales = pct_esenciales <= 50.0;
  const cumple_ahorro = pct_ahorro >= 20.0;
  const cumple_disfrute = pct_disfrute <= 30.0;

  let alerta_esenciales: string | null = null;
  if (pct_esenciales > 65.0) {
    alerta_esenciales = 'SOBRECARGA_GASTOS_FIJOS';
  } else if (pct_esenciales > 50.0) {
    alerta_esenciales = 'ALERTA_MODERADA_ESENCIALES';
  }

  let alerta_ahorro: string | null = null;
  if (g_ahorro === 0) {
    alerta_ahorro = 'AHORRO_NULO';
  } else if (pct_ahorro < 20.0) {
    alerta_ahorro = 'AHORRO_PARCIAL';
  }

  let alerta_disfrute: string | null = null;
  if (pct_disfrute > 30.0) {
    alerta_disfrute = 'DISFRUTE_EXCEDIDO';
  }

  const alerta_imprevistos =
    g_imprevistos > 0 ? 'IMPREVISTOS_REGISTRADOS' : null;

  // 5. Estado general del mes y mensajes UX según REGLAS_NEGOCIO.md
  let estado_general: EstadoGeneralDiagnostico;
  let tituloUx = '';
  let resumenUx = '';

  if (!tieneIngresos) {
    estado_general = 'PENDIENTE';
    tituloUx = 'Ingresos no registrados';
    resumenUx =
      'Aún no has registrado ingresos para este mes. Agrega tus entradas de dinero para calcular el diagnóstico de tu situación financiera.';
  } else if (es_deficit) {
    estado_general = 'DEFICIT';
    tituloUx = 'Saldo en rojo este mes';
    resumenUx = `Tus gastos superaron tus ingresos por ${formatearMoneda(
      Math.abs(saldo_libre)
    )}. Es momento de revisar qué gastos no esenciales puedes pausar para no comprometer el próximo mes.`;
  } else if (cumple_esenciales && cumple_ahorro && cumple_disfrute) {
    estado_general = 'EQUILIBRADO';
    tituloUx = '¡Tus finanzas están balanceadas!';
    resumenUx =
      'Excelente trabajo. Cubriste tus necesidades esenciales, mantuviste un espacio para el disfrute y lograste destinar al menos el 20 % a tu futuro y a tu colchón de seguridad.';
  } else {
    estado_general = 'EN_AJUSTE';
    tituloUx = 'Mes con saldo positivo, pero en ajuste';
    resumenUx =
      'Terminaste el mes con saldo positivo, pero algunas categorías están fuera de la proporción sugerida. Revisa el detalle abajo para identificar oportunidades de mejora.';
  }

  const mensaje_colchon =
    g_colchon > 0
      ? `Apartaste ${formatearMoneda(
          g_colchon
        )} exclusivamente para tu colchón este mes. Estás priorizando tu tranquilidad y la de tu familia.`
      : null;

  return {
    periodo,
    estado_general,
    metricas: {
      total_ingresos,
      total_gastos,
      saldo_libre,
      es_deficit,
    },
    desglose_categorias: {
      esenciales: {
        monto: g_esenciales,
        porcentaje: pct_esenciales,
        meta_maxima: 50.0,
        cumple_meta: cumple_esenciales,
        alerta: alerta_esenciales,
      },
      ahorro_inversion: {
        monto_total: g_ahorro,
        porcentaje_total: pct_ahorro,
        meta_minima: 20.0,
        cumple_meta: cumple_ahorro,
        subcategorias: {
          colchon: {
            monto_mes: g_colchon,
            porcentaje_mes: pct_colchon,
            es_prioridad: true,
          },
          otros_ahorros: {
            monto_mes: g_otros_ahorros,
            porcentaje_mes: pct_otros_ahorros,
          },
        },
        alerta: alerta_ahorro,
      },
      disfrute: {
        monto: g_disfrute,
        porcentaje: pct_disfrute,
        meta_maxima: 30.0,
        cumple_meta: cumple_disfrute,
        alerta: alerta_disfrute,
      },
      imprevistos: {
        monto: g_imprevistos,
        porcentaje: pct_imprevistos,
        alerta: alerta_imprevistos,
      },
    },
    indicador_colchon: {
      colchon_acumulado_historico,
      gasto_esencial_referencia: g_esenciales,
      meses_cobertura_esencial,
      dias_cobertura_esencial,
      fase_alcanzada,
      mensaje_cobertura,
    },
    mensajes_ux: {
      titulo: tituloUx,
      resumen: resumenUx,
      mensaje_colchon,
      disclaimer: AVISO_LEGAL_OBLIGATORIO,
    },
  };
}
