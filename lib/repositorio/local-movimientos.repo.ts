/**
 * Implementación en memoria del repositorio de movimientos para el
 * Modo Local de Demostración (Etapa 1).
 *
 * Desacoplada, libre de dependencias de Supabase, cookies o red.
 * Lista para ser reemplazada en la Etapa 2 por SupabaseMovimientosRepository.
 */

import {
  IMovimientosRepository,
  MovimientoRegistro,
  NuevoMovimientoInput,
  ResultadoGuardarLote,
} from './movimientos.repo';

/**
 * Semilla de movimientos ficticios para permitir la demostración inmediata del sistema.
 */
const DATOS_SEMILLA_INICIALES: MovimientoRegistro[] = [
  {
    id: 'DEMO-001',
    fecha: '2026-11-05',
    tipo: 'ingreso',
    categoria: 'ingreso_ordinario',
    subcategoria: null,
    valor: 1500000,
    descripcion: 'Pago nómina quincenal',
    created_at: '2026-11-05T08:00:00.000Z',
  },
  {
    id: 'DEMO-002',
    fecha: '2026-11-08',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'colchon',
    valor: 200000,
    descripcion: 'Aporte a mi fondo de emergencia personal',
    created_at: '2026-11-08T09:30:00.000Z',
  },
  {
    id: 'DEMO-003',
    fecha: '2026-11-10',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    valor: 120000,
    descripcion: 'Compra medicamentos farmacia San Jorge',
    created_at: '2026-11-10T14:15:00.000Z',
  },
  {
    id: 'DEMO-004',
    fecha: '2026-11-12',
    tipo: 'gasto',
    categoria: 'imprevistos',
    subcategoria: null,
    valor: 480000,
    descripcion: 'Pago urgencia plomería rotura tubo',
    created_at: '2026-11-12T16:00:00.000Z',
  },
  {
    id: 'DEMO-005',
    fecha: '2026-11-15',
    tipo: 'gasto',
    categoria: 'esenciales',
    subcategoria: null,
    valor: 450000,
    descripcion: 'Pago arriendo apartamento',
    created_at: '2026-11-15T10:00:00.000Z',
  },
  {
    id: 'DEMO-006',
    fecha: '2026-11-18',
    tipo: 'gasto',
    categoria: 'disfrute',
    subcategoria: null,
    valor: 85000,
    descripcion: 'Salida restaurante cena familiar',
    created_at: '2026-11-18T20:30:00.000Z',
  },
  {
    id: 'DEMO-007',
    fecha: '2026-11-20',
    tipo: 'gasto',
    categoria: 'ahorro_inversion',
    subcategoria: 'otros_ahorros',
    valor: 100000,
    descripcion: 'Inversión fondo fiduciario a plazo',
    created_at: '2026-11-20T11:00:00.000Z',
  },
];

export class LocalMovimientosRepository implements IMovimientosRepository {
  private movimientos: Map<string, MovimientoRegistro>;

  constructor(datosIniciales?: MovimientoRegistro[]) {
    this.movimientos = new Map<string, MovimientoRegistro>();
    const semillas = datosIniciales || DATOS_SEMILLA_INICIALES;
    for (const mov of semillas) {
      this.movimientos.set(mov.id, { ...mov });
    }
  }

  /**
   * Generador de identificadores aleatorios seguro para entorno Node.js / browser.
   */
  private generarId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `local-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  async listarPorMes(mes: string): Promise<MovimientoRegistro[]> {
    const prefijo = mes ? mes.trim() : '';
    const resultados: MovimientoRegistro[] = [];

    for (const mov of this.movimientos.values()) {
      if (!prefijo || mov.fecha.startsWith(prefijo)) {
        resultados.push({ ...mov });
      }
    }

    // Ordenar cronológicamente por fecha ascendente
    resultados.sort((a, b) => a.fecha.localeCompare(b.fecha));
    return resultados;
  }

  async guardar(movimiento: NuevoMovimientoInput): Promise<MovimientoRegistro> {
    const id = movimiento.id && movimiento.id.trim() ? movimiento.id.trim() : this.generarId();
    const created_at = movimiento.created_at || new Date().toISOString();

    const nuevoRegistro: MovimientoRegistro = {
      id,
      fecha: movimiento.fecha,
      tipo: movimiento.tipo,
      categoria: movimiento.categoria,
      subcategoria: movimiento.subcategoria ?? null,
      valor: Number(movimiento.valor),
      descripcion: movimiento.descripcion ?? null,
      created_at,
    };

    this.movimientos.set(id, nuevoRegistro);
    return { ...nuevoRegistro };
  }

  async guardarLote(
    movimientos: NuevoMovimientoInput[]
  ): Promise<ResultadoGuardarLote> {
    if (!Array.isArray(movimientos)) {
      return { insertados: 0, movimientos: [] };
    }

    const guardados: MovimientoRegistro[] = [];

    for (const item of movimientos) {
      const guardado = await this.guardar(item);
      guardados.push(guardado);
    }

    return {
      insertados: guardados.length,
      movimientos: guardados,
    };
  }

  async eliminar(id: string): Promise<boolean> {
    if (!id) return false;
    return this.movimientos.delete(id);
  }

  async limpiar(): Promise<void> {
    this.movimientos.clear();
  }

  async obtenerTodos(): Promise<MovimientoRegistro[]> {
    const todos: MovimientoRegistro[] = [];
    for (const mov of this.movimientos.values()) {
      todos.push({ ...mov });
    }
    todos.sort((a, b) => a.fecha.localeCompare(b.fecha));
    return todos;
  }

  /**
   * Método de utilidad para resembrar los datos iniciales de prueba en demostraciones.
   */
  async resembrarDatosDemo(): Promise<void> {
    await this.limpiar();
    for (const mov of DATOS_SEMILLA_INICIALES) {
      this.movimientos.set(mov.id, { ...mov });
    }
  }
}
