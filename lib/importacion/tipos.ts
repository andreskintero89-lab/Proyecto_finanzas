/**
 * Tipos de datos para el motor de importación en seis etapas de «Finanzas Claras».
 * Todas las estructuras respetan el principio de mínima recopilación y neutralidad contable.
 */

export interface ValoresControlDeclarados {
  cantidad_movimientos: number; // N_declarado
  total_ingresos: number;       // I_declarado
  total_gastos: number;         // G_declarado
}

// Interfaz alternativa simplificada para entradas
export interface ControlDeclaradoInput {
  cantidad?: number;
  cantidad_movimientos?: number;
  ingresos?: number;
  total_ingresos?: number;
  gastos?: number;
  total_gastos?: number;
}

export interface MovimientoCrudo {
  id: string;
  fecha: string; // YYYY-MM-DD
  descripcion: string;
  valor: number;
  tipoSugerido?: 'ingreso' | 'gasto';
  lineaOriginal: number;
}

export interface ErrorLineaParseo {
  linea: number;
  texto: string;
  motivo: string;
}

export interface MovimientoSanitizado extends MovimientoCrudo {
  descripcionOriginal: string;
  contieneSecuenciasNumericas: boolean;
}

export type TipoMovimiento = 'ingreso' | 'gasto' | 'PENDIENTE';

export type CategoriaMovimiento =
  | 'ingreso_ordinario'
  | 'ingreso_extraordinario'
  | 'esenciales'
  | 'ahorro_inversion'
  | 'disfrute'
  | 'imprevistos'
  | 'PENDIENTE';

export type SubcategoriaMovimiento = 'colchon' | 'otros_ahorros' | null;

export interface MovimientoClasificado extends MovimientoSanitizado {
  tipo: TipoMovimiento;
  categoria: CategoriaMovimiento;
  subcategoria?: SubcategoriaMovimiento;
  palabraClaveCoincidente: string | null;
  esAmbiguo: boolean;
  conflictosDetectados?: string[];
  estado_clasificacion: 'CLASIFICADO' | 'PENDIENTE';
}

export interface DetalleControl {
  id: 'CONTROL_A' | 'CONTROL_B' | 'CONTROL_C' | 'CONTROL_D';
  nombre: string;
  estado: 'VERDE' | 'ROJO';
  mensaje: string;
  diferenciaNumerica?: number;
  elementosConflicto?: string[];
}

export interface ResultadoVerificacionControles {
  todosValidos: boolean;
  controles: {
    controlA: DetalleControl; // Conteo de líneas vs N_declarado
    controlB: DetalleControl; // Cero IDs duplicados
    controlC: DetalleControl; // Total IDs únicos == N_declarado
    controlD: DetalleControl; // Cuadre exacto sumas ingresos y gastos
  };
  totalesCalculados: {
    lineasProcesadas: number;
    idsUnicos: number;
    sumaIngresos: number;
    sumaGastos: number;
  };
}

export interface GrupoResumenCategoria {
  categoria: string;
  titulo: string;
  monto: number;
  cantidadMovimientos: number;
  idsFuente: string[]; // Trazabilidad explícita id-por-id
}

export interface ResumenLoteImportacion {
  totalIngresos: number;
  totalGastos: number;
  saldoLibre: number;
  desglose: {
    esenciales: GrupoResumenCategoria;
    colchon: GrupoResumenCategoria;
    otrosAhorros: GrupoResumenCategoria;
    disfrute: GrupoResumenCategoria;
    imprevistos: GrupoResumenCategoria;
    pendientes: GrupoResumenCategoria;
  };
}

export interface ValidacionAprobacionLote {
  puedeAprobar: boolean;
  motivosBloqueo: string[];
  cantidadPendientes: number;
  controlesEnRojo: string[];
}
