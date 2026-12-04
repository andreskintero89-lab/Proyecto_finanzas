/**
 * Etapa 3: CLASIFICAR
 * Clasificación determinista de movimientos basada estrictamente en la tabla de reglas
 * fijas por palabras clave (CERO IA EXTERNA, máxima privacidad).
 *
 * Si no hay coincidencias o existen conflictos entre categorías distintas,
 * se asigna de manera obligatoria el estado PENDIENTE.
 * Sin efectos secundarios (función pura).
 */

import {
  MovimientoSanitizado,
  MovimientoClasificado,
  TipoMovimiento,
} from './tipos';
import {
  TABLA_PALABRAS_CLAVE,
  ReglaPalabraClave,
  normalizarTexto,
} from './palabras-clave';

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Evalúa si una regla de palabra clave coincide con el texto normalizado.
 * Utiliza límites de palabra para evitar falsos positivos (ej. "gas" en "gasolina").
 */
function coincideRegla(textoNormalizado: string, regla: ReglaPalabraClave): boolean {
  const patron = new RegExp(`\\b${escaparRegex(regla.palabraNormalizada)}\\b`, 'i');
  return patron.test(textoNormalizado);
}

/**
 * Determina el tipo de movimiento cuando la categoría queda en PENDIENTE.
 * Conserva tipoSugerido o el consenso de tipo entre las reglas en conflicto si existe.
 */
function resolverTipoPendiente(
  mov: MovimientoSanitizado,
  coincidencias: ReglaPalabraClave[]
): TipoMovimiento {
  if (mov.tipoSugerido === 'ingreso' || mov.tipoSugerido === 'gasto') {
    return mov.tipoSugerido;
  }

  if (coincidencias.length > 0) {
    const tiposDistintos = new Set(coincidencias.map((c) => c.tipo));
    if (tiposDistintos.size === 1) {
      return coincidencias[0].tipo;
    }
  }

  return 'PENDIENTE';
}

/**
 * Clasifica un movimiento individual según las reglas deterministas.
 */
export function clasificarMovimiento(
  mov: MovimientoSanitizado
): MovimientoClasificado {
  // Normalizamos tanto la descripción sanitizada como la original por consistencia
  const textoNormalizado = normalizarTexto(mov.descripcion || mov.descripcionOriginal || '');

  if (!textoNormalizado) {
    return {
      ...mov,
      tipo: resolverTipoPendiente(mov, []),
      categoria: 'PENDIENTE',
      subcategoria: null,
      palabraClaveCoincidente: null,
      esAmbiguo: false,
      conflictosDetectados: [],
      estado_clasificacion: 'PENDIENTE',
    };
  }

  // Encontrar todas las reglas coincidentes
  const coincidencias: ReglaPalabraClave[] = [];

  for (const regla of TABLA_PALABRAS_CLAVE) {
    if (coincideRegla(textoNormalizado, regla)) {
      coincidencias.push(regla);
    }
  }

  // Caso 1: Cero coincidencias -> PENDIENTE (prohibición de adivinar o categorizar fantasma)
  if (coincidencias.length === 0) {
    return {
      ...mov,
      tipo: resolverTipoPendiente(mov, []),
      categoria: 'PENDIENTE',
      subcategoria: null,
      palabraClaveCoincidente: null,
      esAmbiguo: false,
      conflictosDetectados: [],
      estado_clasificacion: 'PENDIENTE',
    };
  }

  // Analizar si las coincidencias apuntan a tipos o categorías distintas
  const categoriasDistintas = new Set(coincidencias.map((c) => c.categoria));
  const tiposDistintos = new Set(coincidencias.map((c) => c.tipo));
  const subcategoriasDistintas = new Set(
    coincidencias.map((c) => c.subcategoria ?? 'sin_subcategoria')
  );

  const hayConflictoCategoria = categoriasDistintas.size > 1;
  const hayConflictoTipo = tiposDistintos.size > 1;
  const hayConflictoSubcategoria = subcategoriasDistintas.size > 1;

  // Caso 2: Conflicto entre categorías/tipos/subcategorías distintas (ej. farmacia vs urgencia)
  if (hayConflictoCategoria || hayConflictoTipo || hayConflictoSubcategoria) {
    const descripcionesConflicto = coincidencias.map(
      (c) => `"${c.palabraOriginal}" -> ${c.tipo}/${c.categoria}${c.subcategoria ? ` (${c.subcategoria})` : ''}`
    );

    return {
      ...mov,
      tipo: resolverTipoPendiente(mov, coincidencias),
      categoria: 'PENDIENTE',
      subcategoria: null,
      palabraClaveCoincidente: null,
      esAmbiguo: true,
      conflictosDetectados: descripcionesConflicto,
      estado_clasificacion: 'PENDIENTE',
    };
  }

  // Caso 3: Coincidencia limpia o múltiples reglas coherentes (mismo tipo y categoría)
  // Se prefiere la regla con la frase más larga o la primera encontrada
  coincidencias.sort(
    (a, b) => b.palabraNormalizada.length - a.palabraNormalizada.length
  );
  const mejorCoincidencia = coincidencias[0];

  return {
    ...mov,
    tipo: mejorCoincidencia.tipo,
    categoria: mejorCoincidencia.categoria,
    subcategoria: mejorCoincidencia.subcategoria,
    palabraClaveCoincidente: mejorCoincidencia.palabraOriginal,
    esAmbiguo: false,
    conflictosDetectados: [],
    estado_clasificacion: 'CLASIFICADO',
  };
}

/**
 * Clasifica una colección de movimientos sanitizados.
 */
export function clasificar(
  movimientos: MovimientoSanitizado[]
): MovimientoClasificado[] {
  if (!Array.isArray(movimientos)) return [];
  return movimientos.map(clasificarMovimiento);
}

/**
 * Alias compatible con la nomenclatura de ESPECIFICACION.md
 */
export const clasificarMovimientosLote = clasificar;
