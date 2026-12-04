'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Shield,
  TrendingUp,
  TrendingDown,
  Wallet,
  UploadCloud,
  PlusCircle,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Heart,
  HelpCircle,
  Layers,
  Sparkles,
} from 'lucide-react';
import { DiagnosticoFinanciero } from '@/lib/diagnostico';
import { MovimientoRegistro } from '@/lib/repositorio';

function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(monto);
}

function ContenidoMiMes() {
  const searchParams = useSearchParams();
  const periodoParam = searchParams.get('periodo');
  const exitoParam = searchParams.get('exito');

  const [mesSeleccionado, setMesSeleccionado] = useState<string>(
    periodoParam || '2026-11'
  );

  const [diagnostico, setDiagnostico] = useState<DiagnosticoFinanciero | null>(null);
  const [movimientos, setMovimientos] = useState<MovimientoRegistro[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(
    exitoParam === 'lote_importado' ? '¡Lote importado y verificado con éxito en tu mes!' : null
  );

  // Estado para el modal / formulario de nuevo movimiento individual
  const [mostrarFormNuevo, setMostrarFormNuevo] = useState(false);
  const [nuevoFecha, setNuevoFecha] = useState('2026-11-25');
  const [nuevoTipo, setNuevoTipo] = useState<'ingreso' | 'gasto'>('gasto');
  const [nuevaCategoria, setNuevaCategoria] = useState('esenciales');
  const [nuevoValor, setNuevoValor] = useState('');
  const [nuevaDescripcion, setNuevaDescripcion] = useState('');
  const [guardandoIndividual, setGuardandoIndividual] = useState(false);
  const [errorFormIndividual, setErrorFormIndividual] = useState<string | null>(null);

  // Carga de datos del mes seleccionado
  const cargarDatos = useCallback(async (mes: string) => {
    setCargando(true);
    setErrorCarga(null);

    try {
      // 1. Diagnóstico del mes
      const resDiag = await fetch(`/api/diagnostico?mes=${mes}`);
      const dataDiag = await resDiag.json();

      // 2. Lista de movimientos del mes
      const resMovs = await fetch(`/api/movimientos?mes=${mes}`);
      const dataMovs = await resMovs.json();

      if (resDiag.ok && dataDiag.ok) {
        setDiagnostico(dataDiag.data);
      } else {
        setErrorCarga('No se pudo calcular el diagnóstico del mes.');
      }

      if (resMovs.ok && dataMovs.ok) {
        setMovimientos(dataMovs.data.movimientos || []);
      }
    } catch (err) {
      console.error(err);
      setErrorCarga('Error de comunicación con el servidor local.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos(mesSeleccionado);
  }, [mesSeleccionado, cargarDatos]);

  // Eliminar un movimiento individual
  const handleEliminarMovimiento = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar este movimiento de tu historial?')) {
      return;
    }

    try {
      const res = await fetch(`/api/movimientos/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        // Recargar datos
        cargarDatos(mesSeleccionado);
      } else {
        alert(data.error || 'No se pudo eliminar el movimiento.');
      }
    } catch (err) {
      console.error(err);
      alert('Error al intentar eliminar el movimiento.');
    }
  };

  // Crear un movimiento individual
  const handleGuardarIndividual = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorFormIndividual(null);

    const valNum = parseFloat(nuevoValor);
    if (isNaN(valNum) || valNum <= 0) {
      setErrorFormIndividual('Ingresa un valor monetario positivo.');
      return;
    }

    setGuardandoIndividual(true);

    try {
      let cat = nuevaCategoria;
      let subcat: 'colchon' | 'otros_ahorros' | null = null;

      if (cat === 'colchon') {
        cat = 'ahorro_inversion';
        subcat = 'colchon';
      } else if (cat === 'otros_ahorros') {
        cat = 'ahorro_inversion';
        subcat = 'otros_ahorros';
      }

      const res = await fetch('/api/movimientos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha: nuevoFecha,
          tipo: nuevoTipo,
          categoria: cat,
          subcategoria: subcat,
          valor: valNum,
          descripcion: nuevaDescripcion.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        setMostrarFormNuevo(false);
        setNuevoValor('');
        setNuevaDescripcion('');
        cargarDatos(mesSeleccionado);
      } else {
        setErrorFormIndividual(data.error || 'No se pudo registrar el movimiento.');
      }
    } catch (err) {
      console.error(err);
      setErrorFormIndividual('Error de red al registrar el movimiento.');
    } finally {
      setGuardandoIndividual(false);
    }
  };

  const indicadorColchon = diagnostico?.indicador_colchon;
  const metricas = diagnostico?.metricas;
  const categorias = diagnostico?.desglose_categorias;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Notificación de éxito */}
      {mensajeExito && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={20} style={{ flexShrink: 0 }} aria-hidden="true" />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <span>{mensajeExito}</span>
            <button
              type="button"
              onClick={() => setMensajeExito(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, color: '#065f46' }}
              aria-label="Cerrar aviso"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Encabezado y Selector de Período */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-info">
              <Calendar size={13} aria-hidden="true" />
              Vista Mensual
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)' }}>
              Período: {mesSeleccionado}
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
            Mi mes — Control y Diagnóstico
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label htmlFor="selector-mes" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>
              Mes:
            </label>
            <input
              id="selector-mes"
              type="month"
              className="form-input"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.9rem', width: '160px' }}
              value={mesSeleccionado}
              onChange={(e) => setMesSeleccionado(e.target.value)}
            />
          </div>

          <Link href="/importar" className="btn btn-primary btn-sm">
            <UploadCloud size={16} aria-hidden="true" />
            <span>Importar extracto</span>
          </Link>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMostrarFormNuevo(!mostrarFormNuevo)}
          >
            <PlusCircle size={16} aria-hidden="true" />
            <span>{mostrarFormNuevo ? 'Cerrar formulario' : 'Nuevo movimiento'}</span>
          </button>
        </div>
      </div>

      {/* Formulario colapsable para agregar un movimiento individual */}
      {mostrarFormNuevo && (
        <form onSubmit={handleGuardarIndividual} className="card" style={{ border: '2px solid #93c5fd' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem', color: '#1e3a8a' }}>
            Registrar un movimiento individual
          </h3>

          {errorFormIndividual && (
            <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
              <AlertCircle size={18} aria-hidden="true" />
              <span>{errorFormIndividual}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="nuevo-fecha" className="form-label">Fecha *</label>
              <input
                id="nuevo-fecha"
                type="date"
                className="form-input"
                value={nuevoFecha}
                onChange={(e) => setNuevoFecha(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="nuevo-tipo" className="form-label">Tipo *</label>
              <select
                id="nuevo-tipo"
                className="form-select"
                value={nuevoTipo}
                onChange={(e) => setNuevoTipo(e.target.value as 'ingreso' | 'gasto')}
              >
                <option value="gasto">Gasto</option>
                <option value="ingreso">Ingreso</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="nueva-categoria" className="form-label">Categoría *</label>
              <select
                id="nueva-categoria"
                className="form-select"
                value={nuevaCategoria}
                onChange={(e) => setNuevaCategoria(e.target.value)}
              >
                {nuevoTipo === 'ingreso' ? (
                  <>
                    <option value="ingreso_ordinario">Ingreso Ordinario (Sueldo, etc.)</option>
                    <option value="ingreso_extraordinario">Ingreso Extraordinario</option>
                  </>
                ) : (
                  <>
                    <option value="esenciales">Esenciales (Vivienda, Comida, etc.)</option>
                    <option value="colchon">🛡️ Colchón (Fondo de Emergencia)</option>
                    <option value="otros_ahorros">Otros Ahorros e Inversiones</option>
                    <option value="disfrute">Disfrute (Recreación y Ocio)</option>
                    <option value="imprevistos">Imprevistos y Averías</option>
                  </>
                )}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="nuevo-valor" className="form-label">Valor *</label>
              <input
                id="nuevo-valor"
                type="number"
                min="1"
                step="any"
                placeholder="Ej. 150000"
                className="form-input"
                value={nuevoValor}
                onChange={(e) => setNuevoValor(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="nueva-desc" className="form-label">Descripción (opcional)</label>
            <input
              id="nueva-desc"
              type="text"
              placeholder="Ej. Compra supermercado"
              className="form-input"
              value={nuevaDescripcion}
              onChange={(e) => setNuevaDescripcion(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMostrarFormNuevo(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={guardandoIndividual}
            >
              {guardandoIndividual ? 'Guardando...' : 'Guardar movimiento'}
            </button>
          </div>
        </form>
      )}

      {errorCarga && (
        <div className="alert alert-danger">
          <AlertCircle size={20} aria-hidden="true" />
          <span>{errorCarga}</span>
        </div>
      )}

      {/* 1. Módulo Destacado «Tu Colchón de Seguridad» (Libre de Juicios) */}
      <section className="colchon-hero" aria-labelledby="titulo-colchon">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="colchon-badge-lead">
              <Shield size={16} aria-hidden="true" />
              Tu Colchón de Seguridad (Fondo de Emergencia)
            </span>
            <h2 id="titulo-colchon" className="colchon-title">
              {indicadorColchon?.fase_alcanzada === 'SIN_RESERVA'
                ? 'Punto de Partida: Comenzando a Construir tu Respaldo'
                : indicadorColchon?.fase_alcanzada === 'MICRO_COLCHON'
                ? 'Micro-colchón en Marcha'
                : indicadorColchon?.fase_alcanzada === 'COLCHON_BASE'
                ? 'Colchón Base Alcanzado'
                : 'Colchón Robusto y Blindado'}
            </h2>
            <p className="colchon-message">
              {indicadorColchon?.mensaje_cobertura ||
                'Tu punto de partida está aquí. Todo gran colchón empieza con un primer paso.'}
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem 1.5rem',
              border: '1px solid #99f6e4',
              textAlign: 'center',
              minWidth: '220px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f766e', textTransform: 'uppercase' }}>
              Meses de Resguardo
            </span>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#0f766e', lineHeight: 1.1, margin: '0.25rem 0' }}>
              {indicadorColchon?.meses_cobertura_esencial !== null && indicadorColchon?.meses_cobertura_esencial !== undefined
                ? `${indicadorColchon.meses_cobertura_esencial} m`
                : '—'}
            </div>
            <span style={{ fontSize: '0.825rem', color: '#134e4a' }}>
              {indicadorColchon?.dias_cobertura_esencial !== null && indicadorColchon?.dias_cobertura_esencial !== undefined
                ? `Aprox. ${indicadorColchon.dias_cobertura_esencial} días de gastos indispensables`
                : 'Registra tus gastos esenciales'}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid #ccfbf1',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>Aporte a colchón este mes:</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#134e4a' }}>
              {formatearMoneda(categorias?.ahorro_inversion.subcategorias.colchon.monto_mes || 0)}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>Colchón acumulado total:</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#134e4a' }}>
              {formatearMoneda(indicadorColchon?.colchon_acumulado_historico || 0)}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>Gasto esencial mensual de referencia:</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#134e4a' }}>
              {formatearMoneda(indicadorColchon?.gasto_esencial_referencia || 0)}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tarjetas de Resumen KPI (Balance del mes) */}
      <section aria-label="Resumen de balance mensual">
        <div className="kpi-grid">
          {/* Ingresos */}
          <div className="kpi-card">
            <span className="kpi-label">Ingresos del mes</span>
            <div className="kpi-value" style={{ color: '#059669' }}>
              {formatearMoneda(metricas?.total_ingresos || 0)}
            </div>
            <span className="kpi-subtext">Dinero disponible recibido</span>
          </div>

          {/* Gastos */}
          <div className="kpi-card">
            <span className="kpi-label">Gastos totales del mes</span>
            <div className="kpi-value" style={{ color: '#dc2626' }}>
              {formatearMoneda(metricas?.total_gastos || 0)}
            </div>
            <span className="kpi-subtext">Esenciales + Ahorro + Disfrute + Imprevistos</span>
          </div>

          {/* Saldo Libre */}
          <div className="kpi-card">
            <span className="kpi-label">Saldo libre</span>
            <div
              className="kpi-value"
              style={{
                color: (metricas?.saldo_libre || 0) >= 0 ? '#2563eb' : '#dc2626',
              }}
            >
              {formatearMoneda(metricas?.saldo_libre || 0)}
            </div>
            <span className="kpi-subtext">
              {(metricas?.saldo_libre || 0) >= 0
                ? 'Superávit disponible no comprometido'
                : 'Déficit del período: cuida gastos no esenciales'}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Desglose Presupuestal 50 / 30 / 20 */}
      <section className="card" aria-labelledby="titulo-presupuesto">
        <div className="card-header">
          <div>
            <h2 id="titulo-presupuesto" className="card-title">
              Distribución Presupuestal 50 / 30 / 20
            </h2>
            <p className="card-subtitle">
              Comparativa sobre el total de ingresos recibidos ({formatearMoneda(metricas?.total_ingresos || 0)}).
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {/* Esenciales */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.125rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Esenciales</span>
              <span className={`badge ${categorias?.esenciales.cumple_meta ? 'badge-success' : 'badge-warning'}`}>
                {categorias?.esenciales.porcentaje}% (Meta: ≤50%)
              </span>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
              {formatearMoneda(categorias?.esenciales.monto || 0)}
            </div>
            <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(categorias?.esenciales.porcentaje || 0, 100)}%`,
                  backgroundColor: categorias?.esenciales.cumple_meta ? '#059669' : '#d97706',
                }}
              />
            </div>
          </div>

          {/* Ahorro e Inversión con foco en el Colchón */}
          <div style={{ border: '1px solid #a5f3fc', backgroundColor: '#f0fdfa', borderRadius: 'var(--radius-md)', padding: '1.125rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f766e' }}>
                Ahorro e Inversión
              </span>
              <span className={`badge ${categorias?.ahorro_inversion.cumple_meta ? 'badge-success' : 'badge-shield'}`}>
                {categorias?.ahorro_inversion.porcentaje_total}% (Meta: ≥20%)
              </span>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#134e4a', marginBottom: '0.5rem' }}>
              {formatearMoneda(categorias?.ahorro_inversion.monto_total || 0)}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#0f766e', marginBottom: '0.5rem' }}>
              🛡️ Colchón: {formatearMoneda(categorias?.ahorro_inversion.subcategorias.colchon.monto_mes || 0)} | Otros: {formatearMoneda(categorias?.ahorro_inversion.subcategorias.otros_ahorros.monto_mes || 0)}
            </div>
            <div style={{ height: '8px', backgroundColor: '#ccfbf1', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(categorias?.ahorro_inversion.porcentaje_total || 0, 100)}%`,
                  backgroundColor: '#0d9488',
                }}
              />
            </div>
          </div>

          {/* Disfrute */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.125rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Disfrute</span>
              <span className={`badge ${categorias?.disfrute.cumple_meta ? 'badge-success' : 'badge-warning'}`}>
                {categorias?.disfrute.porcentaje}% (Meta: ≤30%)
              </span>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
              {formatearMoneda(categorias?.disfrute.monto || 0)}
            </div>
            <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(categorias?.disfrute.porcentaje || 0, 100)}%`,
                  backgroundColor: categorias?.disfrute.cumple_meta ? '#2563eb' : '#d97706',
                }}
              />
            </div>
          </div>

          {/* Imprevistos */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.125rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Imprevistos</span>
              <span className="badge badge-neutral">
                {categorias?.imprevistos.porcentaje}%
              </span>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>
              {formatearMoneda(categorias?.imprevistos.monto || 0)}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Gastos súbitos atendidos en el período
            </div>
          </div>
        </div>
      </section>

      {/* 4. Tabla de Movimientos Aprobados del Período */}
      <section className="card" aria-labelledby="titulo-movimientos">
        <div className="card-header">
          <div>
            <h2 id="titulo-movimientos" className="card-title">
              Movimientos Aprobados de {mesSeleccionado} ({movimientos.length})
            </h2>
            <p className="card-subtitle">
              Historial persistido localmente. Cada movimiento puede ser eliminado si lo requieres.
            </p>
          </div>
        </div>

        {movimientos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
            <p style={{ marginBottom: '1rem' }}>No hay movimientos registrados para este mes.</p>
            <Link href="/importar" className="btn btn-primary btn-sm">
              <UploadCloud size={16} aria-hidden="true" />
              <span>Importar movimientos del extracto</span>
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table" aria-label="Tabla de movimientos aprobados del mes">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '100px' }}>Fecha</th>
                  <th scope="col">Descripción</th>
                  <th scope="col" style={{ width: '90px' }}>Tipo</th>
                  <th scope="col" style={{ width: '190px' }}>Categoría</th>
                  <th scope="col" style={{ width: '130px', textAlign: 'right' }}>Valor</th>
                  <th scope="col" style={{ width: '70px', textAlign: 'center' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.map((mov) => {
                  const esColchon =
                    mov.categoria === 'ahorro_inversion' && mov.subcategoria === 'colchon';

                  return (
                    <tr key={mov.id}>
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.825rem' }}>
                        {mov.fecha}
                      </td>
                      <td style={{ fontWeight: 500 }}>
                        {mov.descripcion || 'Sin descripción'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            mov.tipo === 'ingreso' ? 'badge-success' : 'badge-neutral'
                          }`}
                        >
                          {mov.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}
                        </span>
                      </td>
                      <td>
                        {esColchon ? (
                          <span className="badge badge-shield">
                            🛡️ Colchón de Seguridad
                          </span>
                        ) : mov.categoria === 'ahorro_inversion' ? (
                          <span className="badge badge-info">
                            Otros Ahorros / Inversión
                          </span>
                        ) : mov.categoria === 'esenciales' ? (
                          <span className="badge badge-neutral">
                            Gastos Esenciales
                          </span>
                        ) : mov.categoria === 'disfrute' ? (
                          <span className="badge badge-neutral">
                            Disfrute / Ocio
                          </span>
                        ) : mov.categoria === 'imprevistos' ? (
                          <span className="badge badge-warning">
                            Imprevisto
                          </span>
                        ) : (
                          <span className="badge badge-success">
                            Ingreso
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          textAlign: 'right',
                          fontWeight: 700,
                          color: mov.tipo === 'ingreso' ? '#059669' : '#0f172a',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {mov.tipo === 'ingreso' ? '+' : '-'} {formatearMoneda(mov.valor)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleEliminarMovimiento(mov.id)}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '0.25rem 0.5rem' }}
                          title="Eliminar este movimiento"
                          aria-label={`Eliminar movimiento ${mov.descripcion || mov.id}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function PaginaMiMes() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '3rem' }}>Cargando tu mes...</div>}>
      <ContenidoMiMes />
    </Suspense>
  );
}
