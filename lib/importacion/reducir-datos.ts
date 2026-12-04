/**
 * Etapa 2: REDUCIR DATOS (Privacidad, Sanitización y Soberanía)
 * Enmascara automáticamente secuencias de 6 o más dígitos numéricos consecutivos
 * en las descripciones (cuentas, tarjetas, cédulas, autorizaciones).
 * Sin efectos secundarios (función pura).
 */

import { MovimientoCrudo, MovimientoSanitizado } from './tipos';

const REGEX_SEIS_DIGITOS = /(?:\d+-)*\d{6,}(?:-\d+)*/g;

/**
 * Sanitiza una descripción individual enmascarando secuencias de 6 o más dígitos
 * (incluyendo grupos conectados por guiones como cuentas bancarias).
 */
export function sanitizarDescripcion(descripcion: string): {
  descripcionSanitizada: string;
  contieneSecuenciasNumericas: boolean;
} {
  if (!descripcion) {
    return { descripcionSanitizada: '', contieneSecuenciasNumericas: false };
  }

  REGEX_SEIS_DIGITOS.lastIndex = 0;
  const contieneSecuenciasNumericas = REGEX_SEIS_DIGITOS.test(descripcion);
  // Reseteamos el lastIndex de la regex global antes del replace
  REGEX_SEIS_DIGITOS.lastIndex = 0;
  const descripcionSanitizada = descripcion.replace(REGEX_SEIS_DIGITOS, '***');

  return {
    descripcionSanitizada,
    contieneSecuenciasNumericas,
  };
}

/**
 * Procesa un arreglo de movimientos crudos y genera movimientos sanitizados.
 */
export function reducirDatos(movimientos: MovimientoCrudo[]): MovimientoSanitizado[] {
  if (!Array.isArray(movimientos)) return [];

  return movimientos.map((mov) => {
    const { descripcionSanitizada, contieneSecuenciasNumericas } = sanitizarDescripcion(
      mov.descripcion
    );

    const sanitizado: MovimientoSanitizado = {
      id: mov.id,
      fecha: mov.fecha,
      descripcion: descripcionSanitizada,
      descripcionOriginal: mov.descripcion,
      valor: mov.valor,
      lineaOriginal: mov.lineaOriginal,
      contieneSecuenciasNumericas,
    };

    if (mov.tipoSugerido !== undefined) {
      sanitizado.tipoSugerido = mov.tipoSugerido;
    }

    return sanitizado;
  });
}

/**
 * Alias compatible con la nomenclatura de ESPECIFICACION.md
 */
export const reducirDatosSensibles = reducirDatos;
