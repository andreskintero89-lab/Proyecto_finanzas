/**
 * Etapa 1: RECIBIR
 * Parsea y valida el bloque de texto crudo de movimientos y los valores de control del extracto.
 * Sin efectos secundarios (función pura).
 */

import {
  MovimientoCrudo,
  ErrorLineaParseo,
  ValoresControlDeclarados,
  ControlDeclaradoInput,
} from './tipos';

export interface ResultadoRecibir {
  exitosos: MovimientoCrudo[];
  errores: ErrorLineaParseo[];
  totalLineasLeidas: number;
  declarado: ValoresControlDeclarados;
}

const REGEX_FECHA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/**
 * Normaliza los valores de control declarados tolerando distintos nombres de clave.
 */
export function normalizarDeclarados(input: ControlDeclaradoInput): ValoresControlDeclarados {
  const cantidad = input.cantidad_movimientos ?? input.cantidad ?? 0;
  const ingresos = input.total_ingresos ?? input.ingresos ?? 0;
  const gastos = input.total_gastos ?? input.gastos ?? 0;

  return {
    cantidad_movimientos: Number(cantidad) || 0,
    total_ingresos: Number(ingresos) || 0,
    total_gastos: Number(gastos) || 0,
  };
}

/**
 * Función pura que procesa el texto crudo y separa cada línea en sus 4 campos:
 * ID; fecha; descripción; valor
 */
export function recibir(
  texto: string,
  declarado: ControlDeclaradoInput
): ResultadoRecibir {
  const declaradosNorm = normalizarDeclarados(declarado);
  const exitosos: MovimientoCrudo[] = [];
  const errores: ErrorLineaParseo[] = [];

  if (!texto || typeof texto !== 'string') {
    return {
      exitosos,
      errores,
      totalLineasLeidas: 0,
      declarado: declaradosNorm,
    };
  }

  // Dividir por saltos de línea (\r\n o \n)
  const lineas = texto.split(/\r?\n/);
  let totalLineasLeidas = 0;

  for (let index = 0; index < lineas.length; index++) {
    const numeroLinea = index + 1;
    const lineaOriginal = lineas[index];
    const lineaLimpia = lineaOriginal.trim();

    // Descartar líneas totalmente vacías
    if (!lineaLimpia) {
      continue;
    }

    totalLineasLeidas++;

    // Delimitador primario ';' y fallback flexible para tabuladores '\t'
    let partes: string[];
    if (lineaLimpia.includes(';')) {
      partes = lineaLimpia.split(';').map((p) => p.trim());
    } else if (lineaLimpia.includes('\t')) {
      partes = lineaLimpia.split('\t').map((p) => p.trim());
    } else {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo:
          'La línea no contiene el delimitador punto y coma (;) requerido (formato: ID; fecha; descripción; valor).',
      });
      continue;
    }

    if (partes.length !== 4) {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo: `Se esperaban 4 campos (ID; fecha; descripción; valor), pero se encontraron ${partes.length}.`,
      });
      continue;
    }

    const [idRaw, fechaRaw, descripcionRaw, valorRaw] = partes;

    // Validación de ID
    if (!idRaw) {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo: 'El identificador (ID) no puede estar vacío.',
      });
      continue;
    }

    // Validación de Fecha (AAAA-MM-DD)
    if (!REGEX_FECHA.test(fechaRaw)) {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo: `Formato de fecha inválido "${fechaRaw}". Debe ser AAAA-MM-DD (ejemplo: 2026-11-05).`,
      });
      continue;
    }

    // Validación de Descripción
    if (!descripcionRaw) {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo: 'La descripción no puede estar vacía.',
      });
      continue;
    }

    // Validación de Valor Numérico
    // Limpieza de símbolos de moneda o espacios accidentales y normalización de signo menos unicode (−)
    const valorLimpio = valorRaw
      .replace(/[$ ]/g, '')
      .replace(',', '.')
      .replace(/\u2212/g, '-');

    let tipoSugerido: 'ingreso' | 'gasto' | undefined;
    if (valorLimpio.startsWith('+')) {
      tipoSugerido = 'ingreso';
    } else if (valorLimpio.startsWith('-')) {
      tipoSugerido = 'gasto';
    }

    const valorNumerico = Number(valorLimpio);

    if (!valorLimpio || isNaN(valorNumerico) || !isFinite(valorNumerico) || valorNumerico === 0) {
      errores.push({
        linea: numeroLinea,
        texto: lineaOriginal,
        motivo: `El valor monetario "${valorRaw}" debe ser un número distinto de 0 sin caracteres alfabéticos.`,
      });
      continue;
    }

    const movimiento: MovimientoCrudo = {
      id: idRaw,
      fecha: fechaRaw,
      descripcion: descripcionRaw,
      valor: Math.abs(valorNumerico),
      lineaOriginal: numeroLinea,
    };

    if (tipoSugerido) {
      movimiento.tipoSugerido = tipoSugerido;
    }

    exitosos.push(movimiento);
  }

  return {
    exitosos,
    errores,
    totalLineasLeidas,
    declarado: declaradosNorm,
  };
}

/**
 * Alias compatible con la nomenclatura de ESPECIFICACION.md
 */
export const parsearLoteTexto = recibir;
