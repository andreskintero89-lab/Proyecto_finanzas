/**
 * Factoría y punto de entrada de la capa de acceso a datos de «Finanzas Claras».
 * Provee la instancia desacoplada del repositorio según el entorno.
 */

import { IMovimientosRepository } from './movimientos.repo';
import { LocalMovimientosRepository } from './local-movimientos.repo';

export * from './movimientos.repo';
export * from './local-movimientos.repo';

// Uso de globalThis para preservar el singleton en memoria durante Hot Module Reloading en Next.js
declare global {
  // eslint-disable-next-line no-var
  var __finanzasClarasRepo: IMovimientosRepository | undefined;
}

let instanciaLocal: IMovimientosRepository | null = null;

export function getMovimientosRepository(): IMovimientosRepository {
  if (typeof globalThis !== 'undefined' && globalThis.__finanzasClarasRepo) {
    return globalThis.__finanzasClarasRepo;
  }

  if (instanciaLocal) {
    return instanciaLocal;
  }

  // Por defecto en la Etapa 1 opera en Modo Local de Demostración
  instanciaLocal = new LocalMovimientosRepository();

  if (typeof globalThis !== 'undefined') {
    globalThis.__finanzasClarasRepo = instanciaLocal;
  }

  return instanciaLocal;
}
