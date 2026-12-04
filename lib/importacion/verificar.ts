/**
 * Etapa 4: VERIFICAR
 * Evalúa los cuatro controles matemáticos estrictos de calidad contable:
 * - Control A: Conteo de líneas procesadas vs. cantidad declarada.
 * - Control B: Unicidad absoluta de IDs (cero duplicados).
 * - Control C: Cantidad de IDs distintos vs. cantidad declarada.
 * - Control D: Cuadre exacto de sumas de ingresos y gastos.
 * Sin efectos secundarios (función pura).
 */

import {
  MovimientoClasificado,
  ValoresControlDeclarados,
  ControlDeclaradoInput,
  ResultadoVerificacionControles,
  DetalleControl,
} from './tipos';
import { normalizarDeclarados } from './recibir';

const TOLERANCIA_CENTAVOS = 0.01;

function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 2,
  }).format(monto);
}

/**
 * Ejecuta los cuatro controles contables y genera el reporte detallado con estado VERDE/ROJO.
 */
export function verificar(
  movimientos: MovimientoClasificado[],
  declarado: ControlDeclaradoInput
): ResultadoVerificacionControles {
  const declaradosNorm = normalizarDeclarados(declarado);
  const lineasProcesadas = Array.isArray(movimientos) ? movimientos.length : 0;

  // 1. Conteo de IDs y detección de duplicados
  const conteoIds = new Map<string, number>();
  const idsDuplicados: string[] = [];

  for (const mov of movimientos) {
    const id = mov.id;
    const conteo = (conteoIds.get(id) || 0) + 1;
    conteoIds.set(id, conteo);
    if (conteo === 2) {
      idsDuplicados.push(id);
    }
  }

  const idsUnicos = conteoIds.size;

  // 2. Sumas monetarias por tipo
  let sumaIngresos = 0;
  let sumaGastos = 0;
  const idsPendientes: string[] = [];

  for (const mov of movimientos) {
    if (mov.tipo === 'ingreso') {
      sumaIngresos += mov.valor;
    } else if (mov.tipo === 'gasto') {
      sumaGastos += mov.valor;
    } else {
      idsPendientes.push(mov.id);
    }
  }

  // Redondeo seguro a 2 decimales para evitar artefactos IEEE 754
  sumaIngresos = Math.round(sumaIngresos * 100) / 100;
  sumaGastos = Math.round(sumaGastos * 100) / 100;

  // --- EVALUACIÓN CONTROL A (Líneas vs Cantidad Declarada) ---
  const diffA = lineasProcesadas - declaradosNorm.cantidad_movimientos;
  const controlAValido = diffA === 0;
  const controlA: DetalleControl = {
    id: 'CONTROL_A',
    nombre: 'Conteo de líneas procesadas',
    estado: controlAValido ? 'VERDE' : 'ROJO',
    diferenciaNumerica: diffA,
    mensaje: controlAValido
      ? `Se procesaron exactamente ${lineasProcesadas} movimientos, igual a la cantidad declarada.`
      : `Se procesaron ${lineasProcesadas} líneas pero el extracto declara ${declaradosNorm.cantidad_movimientos} movimientos (diferencia: ${diffA > 0 ? `+${diffA}` : diffA}).`,
  };

  // --- EVALUACIÓN CONTROL B (Unicidad de IDs) ---
  const controlBValido = idsDuplicados.length === 0;
  const controlB: DetalleControl = {
    id: 'CONTROL_B',
    nombre: 'Unicidad absoluta de identificadores (IDs)',
    estado: controlBValido ? 'VERDE' : 'ROJO',
    elementosConflicto: idsDuplicados.length > 0 ? idsDuplicados : undefined,
    mensaje: controlBValido
      ? 'Todos los identificadores de movimientos son únicos en el lote.'
      : `Existen IDs duplicados en el lote: [${idsDuplicados.join(', ')}]. Cada movimiento debe tener un ID único.`,
  };

  // --- EVALUACIÓN CONTROL C (Total IDs Únicos vs Declarado) ---
  const diffC = idsUnicos - declaradosNorm.cantidad_movimientos;
  const controlCValido = diffC === 0;
  const controlC: DetalleControl = {
    id: 'CONTROL_C',
    nombre: 'Cantidad de IDs distintos vs declarada',
    estado: controlCValido ? 'VERDE' : 'ROJO',
    diferenciaNumerica: diffC,
    mensaje: controlCValido
      ? `La cantidad de IDs únicos (${idsUnicos}) coincide con la informada en el extracto.`
      : `La cantidad de IDs únicos (${idsUnicos}) no coincide con la cantidad declarada (${declaradosNorm.cantidad_movimientos}).`,
  };

  // --- EVALUACIÓN CONTROL D (Cuadre Matemático de Sumas) ---
  const diffIngresos = Math.round((sumaIngresos - declaradosNorm.total_ingresos) * 100) / 100;
  const diffGastos = Math.round((sumaGastos - declaradosNorm.total_gastos) * 100) / 100;

  const ingresosCuadran = Math.abs(diffIngresos) <= TOLERANCIA_CENTAVOS;
  const gastosCuadran = Math.abs(diffGastos) <= TOLERANCIA_CENTAVOS;
  const controlDValido = ingresosCuadran && gastosCuadran;

  const mensajesD: string[] = [];
  if (!ingresosCuadran) {
    mensajesD.push(
      `Descuadre en ingresos: Calculado ${formatearMoneda(sumaIngresos)} vs Declarado ${formatearMoneda(declaradosNorm.total_ingresos)} (Diferencia: ${diffIngresos > 0 ? `+${formatearMoneda(diffIngresos)}` : formatearMoneda(diffIngresos)}).`
    );
  }
  if (!gastosCuadran) {
    mensajesD.push(
      `Descuadre en gastos: Calculado ${formatearMoneda(sumaGastos)} vs Declarado ${formatearMoneda(declaradosNorm.total_gastos)} (Diferencia: ${diffGastos > 0 ? `+${formatearMoneda(diffGastos)}` : formatearMoneda(diffGastos)}).`
    );
  }
  if (idsPendientes.length > 0) {
    mensajesD.push(
      `Nota: Existen ${idsPendientes.length} movimientos sin clasificar (IDs: ${idsPendientes.join(', ')}), lo cual puede causar descuadre.`
    );
  }

  const controlD: DetalleControl = {
    id: 'CONTROL_D',
    nombre: 'Cuadre exacto de sumas (Ingresos y Gastos)',
    estado: controlDValido ? 'VERDE' : 'ROJO',
    diferenciaNumerica: Math.abs(diffIngresos) + Math.abs(diffGastos),
    elementosConflicto: idsPendientes,
    mensaje: controlDValido
      ? `Las sumas de ingresos (${formatearMoneda(sumaIngresos)}) y gastos (${formatearMoneda(sumaGastos)}) cuadran exactamente con el extracto bancario.`
      : mensajesD.join(' '),
  };

  const todosValidos =
    controlAValido && controlBValido && controlCValido && controlDValido;

  return {
    todosValidos,
    controles: {
      controlA,
      controlB,
      controlC,
      controlD,
    },
    totalesCalculados: {
      lineasProcesadas,
      idsUnicos,
      sumaIngresos,
      sumaGastos,
    },
  };
}

/**
 * Alias compatible con la nomenclatura de ESPECIFICACION.md
 */
export const verificarControlesLote = verificar;
