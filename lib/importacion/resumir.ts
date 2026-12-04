/**
 * Etapa 5: RESUMIR
 * Genera la consolidación contable por categorías con estricta trazabilidad id-por-id.
 * Sin inventar causas, sin promesas ilusorias y sin juicios morales.
 * Sin efectos secundarios (función pura).
 */

import {
  MovimientoClasificado,
  ResumenLoteImportacion,
  GrupoResumenCategoria,
  ResultadoVerificacionControles,
  ValidacionAprobacionLote,
} from './tipos';

/**
 * Agrupa movimientos por categoría y calcula totales con lista auditable de IDs.
 */
export function resumir(
  movimientos: MovimientoClasificado[]
): ResumenLoteImportacion {
  const lista = Array.isArray(movimientos) ? movimientos : [];

  let totalIngresos = 0;
  let totalGastos = 0;

  const idsEsenciales: string[] = [];
  let montoEsenciales = 0;

  const idsColchon: string[] = [];
  let montoColchon = 0;

  const idsOtrosAhorros: string[] = [];
  let montoOtrosAhorros = 0;

  const idsDisfrute: string[] = [];
  let montoDisfrute = 0;

  const idsImprevistos: string[] = [];
  let montoImprevistos = 0;

  const idsPendientes: string[] = [];
  let montoPendientes = 0;

  for (const mov of lista) {
    if (mov.tipo === 'ingreso') {
      totalIngresos += mov.valor;
    } else if (mov.tipo === 'gasto') {
      totalGastos += mov.valor;
    }

    if (mov.categoria === 'esenciales') {
      montoEsenciales += mov.valor;
      idsEsenciales.push(mov.id);
    } else if (mov.categoria === 'ahorro_inversion') {
      if (mov.subcategoria === 'colchon') {
        montoColchon += mov.valor;
        idsColchon.push(mov.id);
      } else {
        montoOtrosAhorros += mov.valor;
        idsOtrosAhorros.push(mov.id);
      }
    } else if (mov.categoria === 'disfrute') {
      montoDisfrute += mov.valor;
      idsDisfrute.push(mov.id);
    } else if (mov.categoria === 'imprevistos') {
      montoImprevistos += mov.valor;
      idsImprevistos.push(mov.id);
    } else {
      montoPendientes += mov.valor;
      idsPendientes.push(mov.id);
    }
  }

  // Redondeo seguro a 2 decimales
  totalIngresos = Math.round(totalIngresos * 100) / 100;
  totalGastos = Math.round(totalGastos * 100) / 100;
  const saldoLibre = Math.round((totalIngresos - totalGastos) * 100) / 100;

  const esenciales: GrupoResumenCategoria = {
    categoria: 'esenciales',
    titulo: 'Gastos Esenciales (Vivienda, Alimentación, Servicios, Salud)',
    monto: Math.round(montoEsenciales * 100) / 100,
    cantidadMovimientos: idsEsenciales.length,
    idsFuente: idsEsenciales,
  };

  const colchon: GrupoResumenCategoria = {
    categoria: 'colchon',
    titulo: 'Colchón de Seguridad (Fondo de Emergencia)',
    monto: Math.round(montoColchon * 100) / 100,
    cantidadMovimientos: idsColchon.length,
    idsFuente: idsColchon,
  };

  const otrosAhorros: GrupoResumenCategoria = {
    categoria: 'otros_ahorros',
    titulo: 'Otros Ahorros e Inversiones',
    monto: Math.round(montoOtrosAhorros * 100) / 100,
    cantidadMovimientos: idsOtrosAhorros.length,
    idsFuente: idsOtrosAhorros,
  };

  const disfrute: GrupoResumenCategoria = {
    categoria: 'disfrute',
    titulo: 'Gastos de Disfrute y Recreación',
    monto: Math.round(montoDisfrute * 100) / 100,
    cantidadMovimientos: idsDisfrute.length,
    idsFuente: idsDisfrute,
  };

  const imprevistos: GrupoResumenCategoria = {
    categoria: 'imprevistos',
    titulo: 'Gastos por Imprevistos y Contingencias',
    monto: Math.round(montoImprevistos * 100) / 100,
    cantidadMovimientos: idsImprevistos.length,
    idsFuente: idsImprevistos,
  };

  const pendientes: GrupoResumenCategoria = {
    categoria: 'pendientes',
    titulo: 'Movimientos Pendientes de Asignación',
    monto: Math.round(montoPendientes * 100) / 100,
    cantidadMovimientos: idsPendientes.length,
    idsFuente: idsPendientes,
  };

  return {
    totalIngresos,
    totalGastos,
    saldoLibre,
    desglose: {
      esenciales,
      colchon,
      otrosAhorros,
      disfrute,
      imprevistos,
      pendientes,
    },
  };
}

/**
 * Alias compatible con la nomenclatura de ESPECIFICACION.md
 */
export const resumirLoteImportacion = resumir;

/**
 * Etapa 6: Validador de Aprobación Inmutable.
 * Bloquea terminantemente la aprobación si hay controles en ROJO o movimientos en estado PENDIENTE.
 */
export function validarAprobacionLote(
  verificacion: ResultadoVerificacionControles,
  movimientos: MovimientoClasificado[]
): ValidacionAprobacionLote {
  const motivosBloqueo: string[] = [];
  const controlesEnRojo: string[] = [];

  // Verificar estado de cada control
  const { controlA, controlB, controlC, controlD } = verificacion.controles;

  if (controlA.estado === 'ROJO') {
    controlesEnRojo.push('Control A (Conteo de Líneas)');
    motivosBloqueo.push(controlA.mensaje);
  }
  if (controlB.estado === 'ROJO') {
    controlesEnRojo.push('Control B (Unicidad de IDs)');
    motivosBloqueo.push(controlB.mensaje);
  }
  if (controlC.estado === 'ROJO') {
    controlesEnRojo.push('Control C (Cantidad de IDs distintos)');
    motivosBloqueo.push(controlC.mensaje);
  }
  if (controlD.estado === 'ROJO') {
    controlesEnRojo.push('Control D (Cuadre de sumas)');
    motivosBloqueo.push(controlD.mensaje);
  }

  // Contar movimientos pendientes
  const movimientosPendientes = movimientos.filter(
    (m) => m.categoria === 'PENDIENTE' || m.tipo === 'PENDIENTE'
  );
  const cantidadPendientes = movimientosPendientes.length;

  if (cantidadPendientes > 0) {
    const idsPendientes = movimientosPendientes.map((m) => m.id).slice(0, 5);
    const masTexto =
      cantidadPendientes > 5 ? ` y ${cantidadPendientes - 5} más` : '';
    motivosBloqueo.push(
      `Existen ${cantidadPendientes} movimiento(s) en estado PENDIENTE (IDs: ${idsPendientes.join(', ')}${masTexto}). Debes asignarles una categoría para poder continuar.`
    );
  }

  const puedeAprobar =
    verificacion.todosValidos && cantidadPendientes === 0;

  return {
    puedeAprobar,
    motivosBloqueo,
    cantidadPendientes,
    controlesEnRojo,
  };
}
