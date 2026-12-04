/**
 * Tabla de Reglas Fijas Deterministas por Palabras Clave — CERO IA Externa.
 * Copiada textualmente de REGLAS_NEGOCIO.md (Sección 6.2, Etapa 3).
 *
 * Cada regla define:
 * - palabraClave: término o frase a buscar (se almacena normalizado en minúsculas y sin acentos).
 * - tipo: 'ingreso' | 'gasto'
 * - categoria: categoría presupuestaria formal
 * - subcategoria: 'colchon' | 'otros_ahorros' | null
 * - explicacion: contexto de la regla
 * - prioridad: orden de evaluación (frases compuestas o prioritarias primero)
 */

import { TipoMovimiento, CategoriaMovimiento, SubcategoriaMovimiento } from './tipos';

export interface ReglaPalabraClave {
  palabraOriginal: string;
  palabraNormalizada: string;
  tipo: TipoMovimiento;
  categoria: CategoriaMovimiento;
  subcategoria: SubcategoriaMovimiento;
  explicacion: string;
}

/**
 * Normaliza una cadena de texto para comparación determinista:
 * Convierte a minúsculas y remueve tildes/diacríticos (Unicode NFD).
 */
export function normalizarTexto(texto: string): string {
  if (!texto) return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Catálogo exhaustivo de reglas fijas copiado textualmente de REGLAS_NEGOCIO.md.
 */
export const TABLA_PALABRAS_CLAVE: ReglaPalabraClave[] = [
  // --- Prioridad Colchón (Fondo de Emergencia) ---
  {
    palabraOriginal: 'fondo de emergencia',
    palabraNormalizada: 'fondo de emergencia',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'colchon',
    explicacion: 'Caso obligatorio: Blindaje para la reserva de emergencia.',
  },
  {
    palabraOriginal: 'colchon',
    palabraNormalizada: 'colchon',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'colchon',
    explicacion: 'Sinónimo directo del fondo de contingencia.',
  },

  // --- Casos Obligatorios Específicos ---
  {
    palabraOriginal: 'farmacia',
    palabraNormalizada: 'farmacia',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Caso obligatorio: Salud indispensable (medicamentos).',
  },
  {
    palabraOriginal: 'urgencia veterinaria',
    palabraNormalizada: 'urgencia veterinaria',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Sucesos intempestivos de salud en mascotas fuera del plan.',
  },
  {
    palabraOriginal: 'urgencia',
    palabraNormalizada: 'urgencia',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Caso obligatorio: Contingencia o avería súbita no presupuestada.',
  },

  // --- Ingresos Ordinarios y Extraordinarios ---
  {
    palabraOriginal: 'transferencia recibida',
    palabraNormalizada: 'transferencia recibida',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Abono entre personas o clientes.',
  },
  {
    palabraOriginal: 'sueldo',
    palabraNormalizada: 'sueldo',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Ingreso laboral periódico ordinario.',
  },
  {
    palabraOriginal: 'nomina',
    palabraNormalizada: 'nomina',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Abono empresarial de salarios.',
  },
  {
    palabraOriginal: 'honorarios',
    palabraNormalizada: 'honorarios',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Cobro por servicios profesionales independientes.',
  },
  {
    palabraOriginal: 'jornal',
    palabraNormalizada: 'jornal',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Pago por día o labor agraria/operativa.',
  },
  {
    palabraOriginal: 'pension',
    palabraNormalizada: 'pension',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Ingreso por jubilación o sobrevivencia.',
  },
  {
    palabraOriginal: 'consignacion',
    palabraNormalizada: 'consignacion',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    explicacion: 'Depósito directo de efectivo.',
  },
  {
    palabraOriginal: 'prima',
    palabraNormalizada: 'prima',
    tipo: 'ingreso',
    categoria: 'ingreso_extraordinario',
    subcategoria: null,
    explicacion: 'Prestación legal o bono extraordinario.',
  },

  // --- Gastos Esenciales: Vivienda ---
  {
    palabraOriginal: 'arriendo',
    palabraNormalizada: 'arriendo',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Vivienda: Canon mensual de alquiler.',
  },
  {
    palabraOriginal: 'alquiler',
    palabraNormalizada: 'alquiler',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Vivienda: Canon o canon locativo.',
  },
  {
    palabraOriginal: 'hipoteca',
    palabraNormalizada: 'hipoteca',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Vivienda: Cuota de crédito de vivienda.',
  },
  {
    palabraOriginal: 'administracion',
    palabraNormalizada: 'administracion',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Vivienda: Cuota de copropiedad o edificio.',
  },

  // --- Gastos Esenciales: Servicios Públicos y Conectividad ---
  {
    palabraOriginal: 'acueducto',
    palabraNormalizada: 'acueducto',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Servicios públicos domiciliarios vitales (agua).',
  },
  {
    palabraOriginal: 'agua',
    palabraNormalizada: 'agua',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Servicios públicos domiciliarios vitales.',
  },
  {
    palabraOriginal: 'luz',
    palabraNormalizada: 'luz',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Servicios públicos de electricidad.',
  },
  {
    palabraOriginal: 'energia',
    palabraNormalizada: 'energia',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Servicios públicos de electricidad.',
  },
  {
    palabraOriginal: 'gas',
    palabraNormalizada: 'gas',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Servicios públicos domiciliarios.',
  },
  {
    palabraOriginal: 'internet',
    palabraNormalizada: 'internet',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Conectividad básica domiciliaria.',
  },
  {
    palabraOriginal: 'telefonia',
    palabraNormalizada: 'telefonia',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Comunicaciones básicas.',
  },

  // --- Gastos Esenciales: Mercado y Alimentación ---
  {
    palabraOriginal: 'supermercado',
    palabraNormalizada: 'supermercado',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Alimentación y aseo básico del hogar.',
  },
  {
    palabraOriginal: 'mercado',
    palabraNormalizada: 'mercado',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Alimentación y aseo básico del hogar.',
  },
  {
    palabraOriginal: 'plaza',
    palabraNormalizada: 'plaza',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Abastecimiento alimentario indispensable.',
  },
  {
    palabraOriginal: 'carniceria',
    palabraNormalizada: 'carniceria',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Abastecimiento alimentario indispensable.',
  },

  // --- Gastos Esenciales: Transporte y Movilidad ---
  {
    palabraOriginal: 'transporte',
    palabraNormalizada: 'transporte',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Movilidad cotidiana obligatoria.',
  },
  {
    palabraOriginal: 'metro',
    palabraNormalizada: 'metro',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Transporte público esencial.',
  },
  {
    palabraOriginal: 'bus',
    palabraNormalizada: 'bus',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Transporte público esencial.',
  },
  {
    palabraOriginal: 'gasolina',
    palabraNormalizada: 'gasolina',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Movilidad y operatividad vehicular indispensable.',
  },
  {
    palabraOriginal: 'combustible',
    palabraNormalizada: 'combustible',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Movilidad y operatividad vehicular.',
  },

  // --- Gastos Esenciales: Salud ---
  {
    palabraOriginal: 'drogueria',
    palabraNormalizada: 'drogueria',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Salud: Medicamentos y suministros indispensables.',
  },
  {
    palabraOriginal: 'medico',
    palabraNormalizada: 'medico',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Salud: Atención clínica esencial.',
  },
  {
    palabraOriginal: 'eps',
    palabraNormalizada: 'eps',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Salud: Cuotas moderadoras y aportes a salud.',
  },

  // --- Gastos Esenciales: Deudas y Créditos ---
  {
    palabraOriginal: 'cuota credito',
    palabraNormalizada: 'cuota credito',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Obligaciones y pasivos financieros indispensables.',
  },
  {
    palabraOriginal: 'tarjeta',
    palabraNormalizada: 'tarjeta',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    explicacion: 'Pago de cuota de tarjeta de crédito.',
  },

  // --- Ahorro e Inversión: Otros Ahorros e Inversión Patrimonial ---
  {
    palabraOriginal: 'fondo indexado',
    palabraNormalizada: 'fondo indexado',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'otros_ahorros',
    explicacion: 'Inversión patrimonial en fondos indexados.',
  },
  {
    palabraOriginal: 'cdt',
    palabraNormalizada: 'cdt',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'otros_ahorros',
    explicacion: 'Ahorro a término fijo formal.',
  },
  {
    palabraOriginal: 'inversion',
    palabraNormalizada: 'inversion',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'otros_ahorros',
    explicacion: 'Instrumentos de inversión y crecimiento patrimonial.',
  },
  {
    palabraOriginal: 'fiducia',
    palabraNormalizada: 'fiducia',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'otros_ahorros',
    explicacion: 'Ahorro e inversión en fondos fiduciarios.',
  },

  // --- Gastos de Disfrute: Ocio, Cultura y Salidas ---
  {
    palabraOriginal: 'uber eats',
    palabraNormalizada: 'uber eats',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Comida preparada por conveniencia y ocio.',
  },
  {
    palabraOriginal: 'cine',
    palabraNormalizada: 'cine',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Ocio cultural y entretenimiento.',
  },
  {
    palabraOriginal: 'teatro',
    palabraNormalizada: 'teatro',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Ocio cultural y entretenimiento.',
  },
  {
    palabraOriginal: 'restaurante',
    palabraNormalizada: 'restaurante',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Salidas a comer y esparcimiento social.',
  },
  {
    palabraOriginal: 'cafeteria',
    palabraNormalizada: 'cafeteria',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Consumo recreativo fuera de casa.',
  },
  {
    palabraOriginal: 'cafe',
    palabraNormalizada: 'cafe',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Consumo recreativo fuera de casa.',
  },
  {
    palabraOriginal: 'bar',
    palabraNormalizada: 'bar',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Consumo recreativo y ocio nocturno.',
  },
  {
    palabraOriginal: 'cerveza',
    palabraNormalizada: 'cerveza',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Consumo recreativo social.',
  },
  {
    palabraOriginal: 'suscripcion',
    palabraNormalizada: 'suscripcion',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Entretenimiento digital bajo demanda.',
  },
  {
    palabraOriginal: 'netflix',
    palabraNormalizada: 'netflix',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Entretenimiento digital bajo demanda.',
  },
  {
    palabraOriginal: 'spotify',
    palabraNormalizada: 'spotify',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Entretenimiento digital streaming musical.',
  },
  {
    palabraOriginal: 'domicilio',
    palabraNormalizada: 'domicilio',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Comida a domicilio por conveniencia.',
  },
  {
    palabraOriginal: 'rappi',
    palabraNormalizada: 'rappi',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Servicios y comida a domicilio por conveniencia.',
  },
  {
    palabraOriginal: 'ropa',
    palabraNormalizada: 'ropa',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Compras personales de vestuario y moda.',
  },
  {
    palabraOriginal: 'vestuario',
    palabraNormalizada: 'vestuario',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Compras personales de moda por gusto.',
  },
  {
    palabraOriginal: 'viaje',
    palabraNormalizada: 'viaje',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Turismo y descanso no esencial.',
  },
  {
    palabraOriginal: 'vacaciones',
    palabraNormalizada: 'vacaciones',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    explicacion: 'Turismo y descanso no esencial.',
  },

  // --- Gastos por Imprevistos: Averías y Contingencias ---
  {
    palabraOriginal: 'taller mecanico',
    palabraNormalizada: 'taller mecanico',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Reparación mecánica imprevista de vehículo.',
  },
  {
    palabraOriginal: 'plomeria',
    palabraNormalizada: 'plomeria',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Averías de emergencia en el hogar (tuberías).',
  },
  {
    palabraOriginal: 'cerrajeria',
    palabraNormalizada: 'cerrajeria',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Averías y emergencias de cerraduras en el hogar.',
  },
  {
    palabraOriginal: 'reparacion',
    palabraNormalizada: 'reparacion',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Fallas súbitas mecánicas o del hogar.',
  },
  {
    palabraOriginal: 'calamidad',
    palabraNormalizada: 'calamidad',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    explicacion: 'Sucesos intempestivos fuera del plan mensual.',
  },
];
