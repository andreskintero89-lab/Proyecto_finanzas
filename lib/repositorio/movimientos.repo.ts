/**
 * Contrato de persistencia y repositorio de movimientos para «Finanzas Claras».
 * Desacopla la lógica de negocio y las rutas de API del motor de almacenamiento.
 */

export interface MovimientoRegistro {
  id: string;
  fecha: string; // Formato YYYY-MM-DD
  tipo: 'ingreso' | 'gasto';
  categoria:
    | 'ingreso_ordinario'
    | 'ingreso_extraordinario'
    | 'esenciales'
    | 'ahorro_inversion'
    | 'disfrute'
    | 'imprevistos';
  subcategoria?: 'colchon' | 'otros_ahorros' | null;
  valor: number;
  descripcion?: string | null;
  created_at: string; // Formato ISO 8601
}

export type NuevoMovimientoInput = Omit<MovimientoRegistro, 'id' | 'created_at'> & {
  id?: string;
  created_at?: string;
};

export interface ResultadoGuardarLote {
  insertados: number;
  movimientos: MovimientoRegistro[];
}

export interface IMovimientosRepository {
  /**
   * Obtiene todos los movimientos registrados para un mes específico (formato YYYY-MM).
   */
  listarPorMes(mes: string): Promise<MovimientoRegistro[]>;

  /**
   * Guarda un movimiento individual. Si no incluye 'id', genera uno automáticamente.
   */
  guardar(movimiento: NuevoMovimientoInput): Promise<MovimientoRegistro>;

  /**
   * Guarda un conjunto de movimientos aprobados de forma atómica.
   */
  guardarLote(movimientos: NuevoMovimientoInput[]): Promise<ResultadoGuardarLote>;

  /**
   * Elimina un movimiento por su identificador único.
   * Retorna true si fue eliminado, o false si no existía.
   */
  eliminar(id: string): Promise<boolean>;

  /**
   * Reinicia o vacía los datos almacenados (útil en pruebas y reseteo).
   */
  limpiar(): Promise<void>;

  /**
   * Obtiene la totalidad de los movimientos históricos sin filtro de mes
   * (usado para calcular el colchón acumulado total).
   */
  obtenerTodos(): Promise<MovimientoRegistro[]>;
}
