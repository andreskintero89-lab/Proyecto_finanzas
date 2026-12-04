'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  ArrowLeft,
  Check,
  Lock,
  Sparkles,
  Info,
  Edit3,
  DollarSign,
  Layers,
} from 'lucide-react';
import {
  MovimientoClasificado,
  CategoriaMovimiento,
  SubcategoriaMovimiento,
  TipoMovimiento,
  ValoresControlDeclarados,
  ResultadoVerificacionControles,
  ResumenLoteImportacion,
  ValidacionAprobacionLote,
  verificar,
  resumir,
  validarAprobacionLote,
} from '@/lib/importacion';

function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(monto);
}

export default function PaginaRevisionLote() {
  const router = useRouter();

  const [movimientos, setMovimientos] = useState<MovimientoClasificado[]>([]);
  const [declarado, setDeclarado] = useState<ValoresControlDeclarados>({
    cantidad_movimientos: 0,
    total_ingresos: 0,
    total_gastos: 0,
  });

  const [cargado, setCargado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [filtroCategoria, setFiltroCategoria] = useState<string>('TODOS');
  const [idResaltado, setIdResaltado] = useState<string | null>(null);

  // Cargar estado inicial desde sessionStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = sessionStorage.getItem('finanzas_claras_previsualizacion');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.previsualizacion) {
          setMovimientos(parsed.previsualizacion.movimientos_procesados || []);
          setDeclarado(parsed.declarado || {
            cantidad_movimientos: 0,
            total_ingresos: 0,
            total_gastos: 0,
          });
        }
      }
    } catch (e) {
      console.error('Error al recuperar datos de previsualización:', e);
    } finally {
      setCargado(true);
    }
  }, []);

  // Recálculo reactivo en tiempo real en memoria pura
  const verificacion: ResultadoVerificacionControles = useMemo(() => {
    return verificar(movimientos, declarado);
  }, [movimientos, declarado]);

  const resumen: ResumenLoteImportacion = useMemo(() => {
    return resumir(movimientos);
  }, [movimientos]);

  const validacion: ValidacionAprobacionLote = useMemo(() => {
    return validarAprobacionLote(verificacion, movimientos);
  }, [verificacion, movimientos]);

  // Actualización en línea de la descripción
  const handleCambiarDescripcion = (id: string, nuevaDescripcion: string) => {
    setMovimientos((prev) =>
      prev.map((mov) => {
        if (mov.id === id) {
          return {
            ...mov,
            descripcion: nuevaDescripcion,
          };
        }
        return mov;
      })
    );
  };

  // Actualización de categoría y subcategoría
  const handleCambiarCategoria = (
    id: string,
    comboValor: string
  ) => {
    setMovimientos((prev) =>
      prev.map((mov) => {
        if (mov.id !== id) return mov;

        let nuevoTipo: TipoMovimiento = mov.tipo;
        let nuevaCategoria: CategoriaMovimiento = mov.categoria;
        let nuevaSubcategoria: SubcategoriaMovimiento = null;

        if (comboValor === 'PENDIENTE') {
          nuevaCategoria = 'PENDIENTE';
        } else if (comboValor === 'ingreso_ordinario') {
          nuevoTipo = 'ingreso';
          nuevaCategoria = 'ingreso_ordinario';
        } else if (comboValor === 'ingreso_extraordinario') {
          nuevoTipo = 'ingreso';
          nuevaCategoria = 'ingreso_extraordinario';
        } else if (comboValor === 'esenciales') {
          nuevoTipo = 'gasto';
          nuevaCategoria = 'esenciales';
        } else if (comboValor === 'colchon') {
          nuevoTipo = 'gasto';
          nuevaCategoria = 'ahorro_inversion';
          nuevaSubcategoria = 'colchon';
        } else if (comboValor === 'otros_ahorros') {
          nuevoTipo = 'gasto';
          nuevaCategoria = 'ahorro_inversion';
          nuevaSubcategoria = 'otros_ahorros';
        } else if (comboValor === 'disfrute') {
          nuevoTipo = 'gasto';
          nuevaCategoria = 'disfrute';
        } else if (comboValor === 'imprevistos') {
          nuevoTipo = 'gasto';
          nuevaCategoria = 'imprevistos';
        }

        const nuevoEstado =
          nuevaCategoria === 'PENDIENTE' ? 'PENDIENTE' : 'CLASIFICADO';

        return {
          ...mov,
          tipo: nuevoTipo,
          categoria: nuevaCategoria,
          subcategoria: nuevaSubcategoria,
          estado_clasificacion: nuevoEstado,
        };
      })
    );
  };

  // Modificación del Tipo (ingreso vs gasto)
  const handleCambiarTipo = (id: string, nuevoTipo: TipoMovimiento) => {
    setMovimientos((prev) =>
      prev.map((mov) => {
        if (mov.id !== id) return mov;

        let nuevaCategoria = mov.categoria;
        let nuevaSubcat = mov.subcategoria;

        if (nuevoTipo === 'ingreso') {
          nuevaCategoria = 'ingreso_ordinario';
          nuevaSubcat = null;
        } else if (nuevoTipo === 'gasto' && (mov.tipo === 'ingreso' || mov.categoria === 'PENDIENTE')) {
          nuevaCategoria = 'esenciales';
          nuevaSubcat = null;
        }

        return {
          ...mov,
          tipo: nuevoTipo,
          categoria: nuevaCategoria,
          subcategoria: nuevaSubcat,
          estado_clasificacion: nuevaCategoria === 'PENDIENTE' ? 'PENDIENTE' : 'CLASIFICADO',
        };
      })
    );
  };

  // Aprobación y persistencia
  const handleAprobarLote = async () => {
    if (!validacion.puedeAprobar) return;

    setGuardando(true);
    setErrorEnvio(null);

    try {
      const periodo =
        movimientos[0]?.fecha ? movimientos[0].fecha.substring(0, 7) : '2026-11';

      const res = await fetch('/api/importar/aprobar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          periodo,
          movimientos,
          declarado,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorEnvio(
          data.error || 'No fue posible guardar el lote aprobado.'
        );
        setGuardando(false);
        return;
      }

      // Limpiar datos de previsualización temporales
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('finanzas_claras_previsualizacion');
      }

      router.push(`/mi-mes?periodo=${periodo}&exito=lote_importado`);
    } catch (err) {
      console.error(err);
      setErrorEnvio('Error de red al intentar guardar los movimientos aprobados.');
      setGuardando(false);
    }
  };

  // Movimientos filtrados para visualización
  const movimientosFiltrados = useMemo(() => {
    if (filtroCategoria === 'TODOS') return movimientos;
    if (filtroCategoria === 'PENDIENTES') {
      return movimientos.filter(
        (m) => m.categoria === 'PENDIENTE' || m.tipo === 'PENDIENTE'
      );
    }
    if (filtroCategoria === 'COLCHON') {
      return movimientos.filter(
        (m) => m.categoria === 'ahorro_inversion' && m.subcategoria === 'colchon'
      );
    }
    if (filtroCategoria === 'OTROS_AHORROS') {
      return movimientos.filter(
        (m) => m.categoria === 'ahorro_inversion' && m.subcategoria !== 'colchon'
      );
    }
    return movimientos.filter((m) => m.categoria === filtroCategoria || m.tipo === filtroCategoria);
  }, [movimientos, filtroCategoria]);

  if (!cargado) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ color: 'var(--color-text-subtle)' }}>Cargando datos de revisión...</p>
      </div>
    );
  }

  if (movimientos.length === 0) {
    return (
      <div className="card" style={{ maxWidth: '640px', margin: '3rem auto', textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ marginBottom: '1rem', color: '#64748b' }}>
          <Layers size={48} strokeWidth={1.5} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          No hay lote pendiente por revisar
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.75rem', lineHeight: 1.5 }}>
          Para ingresar a esta pantalla primero debes pegar los movimientos y los valores de control de tu extracto en la pantalla de importación.
        </p>
        <Link href="/importar" className="btn btn-primary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Ir a Importar movimientos</span>
        </Link>
      </div>
    );
  }

  const { controlA, controlB, controlC, controlD } = verificacion.controles;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Encabezado */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="badge badge-info">
              <Sparkles size={13} aria-hidden="true" />
              Etapas 2 a 6: Revisión y Aprobación
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)' }}>
              {movimientos.length} movimiento(s) cargados
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
            Revisar y verificar lote de movimientos
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Comprueba que los cuatro controles matemáticos estén en verde y asigna categoría a los movimientos pendientes.
          </p>
        </div>

        <Link href="/importar" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Modificar lote original</span>
        </Link>
      </div>

      {/* 1. Banner de Advertencia de Privacidad y Nombres Propios */}
      <div className="alert alert-privacy" role="region" aria-label="Advertencia de privacidad">
        <ShieldAlert size={22} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
            Protege tu privacidad: Edición libre de descripciones
          </p>
          <p style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
            Revisa que la descripción no tenga nombres de personas o empresas. Puedes hacer clic sobre cualquier descripción en la tabla para editarla libremente antes de continuar. Toda secuencia de 6 o más números ya fue enmascarada automáticamente con <code>***</code>.
          </p>
        </div>
      </div>

      {/* Mensaje de error al guardar */}
      {errorEnvio && (
        <div className="alert alert-danger" role="alert">
          <XCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div>{errorEnvio}</div>
        </div>
      )}

      {/* 2. Panel de los Cuatro Controles Matemáticos de Integridad */}
      <section aria-labelledby="titulo-controles">
        <h2 id="titulo-controles" style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Semáforo de los Cuatro Controles de Integridad</span>
          {verificacion.todosValidos ? (
            <span className="badge badge-success">
              <CheckCircle2 size={13} aria-hidden="true" />
              Lote 100% Cuadrado
            </span>
          ) : (
            <span className="badge badge-danger">
              <AlertTriangle size={13} aria-hidden="true" />
              Discrepancias detectadas
            </span>
          )}
        </h2>

        <div className="controles-grid">
          {/* Control A */}
          <div className={`control-card ${controlA.estado === 'VERDE' ? 'verde' : 'rojo'}`}>
            <div className="control-header">
              <span className="control-name">Control A: Conteo de líneas</span>
              <span className={`badge ${controlA.estado === 'VERDE' ? 'badge-success' : 'badge-danger'}`}>
                {controlA.estado === 'VERDE' ? 'Aprobado' : 'Alerta'}
              </span>
            </div>
            <p className="control-msg">{controlA.mensaje}</p>
          </div>

          {/* Control B */}
          <div className={`control-card ${controlB.estado === 'VERDE' ? 'verde' : 'rojo'}`}>
            <div className="control-header">
              <span className="control-name">Control B: Unicidad de IDs</span>
              <span className={`badge ${controlB.estado === 'VERDE' ? 'badge-success' : 'badge-danger'}`}>
                {controlB.estado === 'VERDE' ? 'Aprobado' : 'Alerta'}
              </span>
            </div>
            <p className="control-msg">{controlB.mensaje}</p>
          </div>

          {/* Control C */}
          <div className={`control-card ${controlC.estado === 'VERDE' ? 'verde' : 'rojo'}`}>
            <div className="control-header">
              <span className="control-name">Control C: IDs distintos</span>
              <span className={`badge ${controlC.estado === 'VERDE' ? 'badge-success' : 'badge-danger'}`}>
                {controlC.estado === 'VERDE' ? 'Aprobado' : 'Alerta'}
              </span>
            </div>
            <p className="control-msg">{controlC.mensaje}</p>
          </div>

          {/* Control D */}
          <div className={`control-card ${controlD.estado === 'VERDE' ? 'verde' : 'rojo'}`}>
            <div className="control-header">
              <span className="control-name">Control D: Cuadre de sumas</span>
              <span className={`badge ${controlD.estado === 'VERDE' ? 'badge-success' : 'badge-danger'}`}>
                {controlD.estado === 'VERDE' ? 'Aprobado' : 'Alerta'}
              </span>
            </div>
            <p className="control-msg">{controlD.mensaje}</p>
          </div>
        </div>
      </section>

      {/* 3. Panel de Resumen por Categorías con Trazabilidad explícita por IDs */}
      <section className="card" aria-labelledby="titulo-resumen">
        <div className="card-header">
          <div>
            <h2 id="titulo-resumen" className="card-title">
              Resumen Financiero del Lote con Trazabilidad
            </h2>
            <p className="card-subtitle">
              Pasa el cursor o haz clic en los IDs de cada categoría para resaltarlos en la tabla inferior.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-neutral">
              Ingresos: {formatearMoneda(resumen.totalIngresos)}
            </span>
            <span className="badge badge-neutral">
              Gastos: {formatearMoneda(resumen.totalGastos)}
            </span>
            <span
              className={`badge ${
                resumen.saldoLibre >= 0 ? 'badge-success' : 'badge-danger'
              }`}
            >
              Saldo Libre: {formatearMoneda(resumen.saldoLibre)}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1rem',
          }}
        >
          {/* Esenciales */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e293b' }}>
                Esenciales (Vivienda, Comida, Servicios)
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {formatearMoneda(resumen.desglose.esenciales.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#64748b' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.esenciales.idsFuente.length > 0 ? (
                resumen.desglose.esenciales.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#2563eb' : '#e2e8f0',
                      color: idResaltado === id ? '#ffffff' : '#334155',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                'Sin movimientos'
              )}
            </div>
          </div>

          {/* Colchón de Seguridad */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: '#ecfeff',
              border: '1px solid #a5f3fc',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0e7490' }}>
                🛡️ Colchón (Fondo de Emergencia)
              </span>
              <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0e7490' }}>
                {formatearMoneda(resumen.desglose.colchon.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#155e75' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.colchon.idsFuente.length > 0 ? (
                resumen.desglose.colchon.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#0891b2' : '#cffafe',
                      color: idResaltado === id ? '#ffffff' : '#155e75',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                'Sin aportes al colchón'
              )}
            </div>
          </div>

          {/* Otros Ahorros */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e293b' }}>
                Otros Ahorros e Inversión
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {formatearMoneda(resumen.desglose.otrosAhorros.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#64748b' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.otrosAhorros.idsFuente.length > 0 ? (
                resumen.desglose.otrosAhorros.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#2563eb' : '#e2e8f0',
                      color: idResaltado === id ? '#ffffff' : '#334155',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                'Sin movimientos'
              )}
            </div>
          </div>

          {/* Disfrute */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e293b' }}>
                Disfrute (Ocio, Restaurantes, Gustos)
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {formatearMoneda(resumen.desglose.disfrute.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#64748b' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.disfrute.idsFuente.length > 0 ? (
                resumen.desglose.disfrute.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#2563eb' : '#e2e8f0',
                      color: idResaltado === id ? '#ffffff' : '#334155',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                'Sin movimientos'
              )}
            </div>
          </div>

          {/* Imprevistos */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#1e293b' }}>
                Imprevistos y Contingencias
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                {formatearMoneda(resumen.desglose.imprevistos.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#64748b' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.imprevistos.idsFuente.length > 0 ? (
                resumen.desglose.imprevistos.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#2563eb' : '#e2e8f0',
                      color: idResaltado === id ? '#ffffff' : '#334155',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                'Sin movimientos'
              )}
            </div>
          </div>

          {/* Pendientes */}
          <div
            style={{
              padding: '0.875rem 1rem',
              backgroundColor: resumen.desglose.pendientes.cantidadMovimientos > 0 ? '#fffbeb' : '#f8fafc',
              border:
                resumen.desglose.pendientes.cantidadMovimientos > 0
                  ? '1px solid #fde68a'
                  : '1px solid #e2e8f0',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color:
                    resumen.desglose.pendientes.cantidadMovimientos > 0 ? '#b45309' : '#1e293b',
                }}
              >
                Movimientos Pendientes
              </span>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color:
                    resumen.desglose.pendientes.cantidadMovimientos > 0 ? '#b45309' : '#0f172a',
                }}
              >
                {formatearMoneda(resumen.desglose.pendientes.monto)}
              </span>
            </div>
            <div style={{ fontSize: '0.775rem', color: '#92400e' }}>
              <strong>Trazabilidad:</strong>{' '}
              {resumen.desglose.pendientes.idsFuente.length > 0 ? (
                resumen.desglose.pendientes.idsFuente.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIdResaltado(idResaltado === id ? null : id)}
                    style={{
                      border: 'none',
                      background: idResaltado === id ? '#d97706' : '#fef3c7',
                      color: idResaltado === id ? '#ffffff' : '#92400e',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      margin: '1px 2px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {id}
                  </button>
                ))
              ) : (
                '0 pendientes (¡Excelente!)'
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Tabla Interactiva de Movimientos */}
      <section className="card" aria-labelledby="titulo-tabla">
        <div className="card-header">
          <div>
            <h2 id="titulo-tabla" className="card-title">
              Detalle y Clasificación de Movimientos por ID
            </h2>
            <p className="card-subtitle">
              Puedes hacer clic y modificar cualquier descripción o categoría en línea. Los controles se recalculan de inmediato.
            </p>
          </div>

          {/* Filtros rápidos */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${filtroCategoria === 'TODOS' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFiltroCategoria('TODOS')}
            >
              Todos ({movimientos.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filtroCategoria === 'PENDIENTES' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFiltroCategoria('PENDIENTES')}
            >
              Pendientes ({validacion.cantidadPendientes})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filtroCategoria === 'COLCHON' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFiltroCategoria('COLCHON')}
            >
              🛡️ Colchón ({resumen.desglose.colchon.cantidadMovimientos})
            </button>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table" aria-label="Tabla de movimientos para revisar y editar">
            <thead>
              <tr>
                <th scope="col" style={{ width: '60px' }}>ID</th>
                <th scope="col" style={{ width: '105px' }}>Fecha</th>
                <th scope="col">Descripción (Editable)</th>
                <th scope="col" style={{ width: '100px' }}>Tipo</th>
                <th scope="col" style={{ width: '110px', textAlign: 'right' }}>Valor</th>
                <th scope="col" style={{ width: '200px' }}>Categoría Propuesta</th>
                <th scope="col" style={{ width: '130px' }}>Palabra Clave</th>
                <th scope="col" style={{ width: '110px' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {movimientosFiltrados.map((mov) => {
                const esPendiente =
                  mov.categoria === 'PENDIENTE' || mov.tipo === 'PENDIENTE';
                const estaResaltado = idResaltado === mov.id;

                // Definición del valor del select
                let comboValor = mov.categoria as string;
                if (mov.categoria === 'ahorro_inversion') {
                  comboValor = mov.subcategoria === 'colchon' ? 'colchon' : 'otros_ahorros';
                }

                return (
                  <tr
                    key={mov.id}
                    className={esPendiente ? 'row-pending' : ''}
                    style={{
                      backgroundColor: estaResaltado
                        ? '#e0f2fe'
                        : undefined,
                      borderLeft: estaResaltado
                        ? '4px solid #0284c7'
                        : undefined,
                    }}
                  >
                    <td>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: '#334155',
                        }}
                      >
                        {mov.id}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.825rem' }}>
                      {mov.fecha}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <input
                          type="text"
                          className="form-input"
                          style={{
                            padding: '0.3rem 0.5rem',
                            fontSize: '0.85rem',
                            minWidth: '220px',
                          }}
                          value={mov.descripcion}
                          onChange={(e) =>
                            handleCambiarDescripcion(mov.id, e.target.value)
                          }
                          aria-label={`Descripción para el movimiento ${mov.id}`}
                        />
                        <Edit3 size={14} color="#94a3b8" aria-hidden="true" />
                      </div>
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.825rem' }}
                        value={mov.tipo}
                        onChange={(e) =>
                          handleCambiarTipo(
                            mov.id,
                            e.target.value as TipoMovimiento
                          )
                        }
                        aria-label={`Tipo de movimiento para ${mov.id}`}
                      >
                        <option value="ingreso">Ingreso</option>
                        <option value="gasto">Gasto</option>
                        <option value="PENDIENTE">Pendiente</option>
                      </select>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatearMoneda(mov.valor)}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{
                          padding: '0.3rem 0.5rem',
                          fontSize: '0.825rem',
                          borderColor: esPendiente ? '#f59e0b' : undefined,
                        }}
                        value={comboValor}
                        onChange={(e) =>
                          handleCambiarCategoria(mov.id, e.target.value)
                        }
                        aria-label={`Categoría propuesta para ${mov.id}`}
                      >
                        <option value="PENDIENTE">— Sin Asignar (Pendiente) —</option>
                        <optgroup label="Ingresos">
                          <option value="ingreso_ordinario">Ingreso Ordinario</option>
                          <option value="ingreso_extraordinario">Ingreso Extraordinario</option>
                        </optgroup>
                        <optgroup label="Gastos">
                          <option value="esenciales">Esenciales (Vivienda, Alimentación, etc.)</option>
                          <option value="colchon">🛡️ Colchón (Fondo de Emergencia)</option>
                          <option value="otros_ahorros">Otros Ahorros e Inversiones</option>
                          <option value="disfrute">Disfrute (Ocio y Gustos)</option>
                          <option value="imprevistos">Imprevistos (Reparaciones, etc.)</option>
                        </optgroup>
                      </select>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {mov.palabraClaveCoincidente ? (
                        <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                          «{mov.palabraClaveCoincidente}»
                        </span>
                      ) : (
                        <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>Ninguna</span>
                      )}
                    </td>
                    <td>
                      {esPendiente ? (
                        <span className="badge badge-warning" title={mov.conflictosDetectados?.join(', ') || 'Requiere asignar categoría'}>
                          <AlertTriangle size={12} aria-hidden="true" />
                          Pendiente
                        </span>
                      ) : (
                        <span className="badge badge-success">
                          <Check size={12} aria-hidden="true" />
                          Clasificado
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Barra Inferior de Acción y Bloqueo Inmutable */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          backgroundColor: validacion.puedeAprobar ? '#f0fdf4' : '#fff7ed',
          border: validacion.puedeAprobar ? '1px solid #bbf7d0' : '1px solid #fed7aa',
          padding: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: validacion.puedeAprobar ? '#166534' : '#9a3412', marginBottom: '0.25rem' }}>
              {validacion.puedeAprobar
                ? '¡Todo listo para aprobar y guardar!'
                : 'Aprobación bloqueada: Revisión pendiente'}
            </h3>
            <p style={{ fontSize: '0.875rem', color: validacion.puedeAprobar ? '#15803d' : '#9a3412', lineHeight: 1.5, maxWidth: '720px' }}>
              {validacion.puedeAprobar
                ? 'Todos los controles matemáticos están en verde y no hay movimientos pendientes. Al aprobar, se persistirán en tu historial del mes.'
                : validacion.motivosBloqueo[0] ||
                  'Debes subsanar los controles en rojo y asignar categoría a todos los movimientos pendientes.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link href="/importar" className="btn btn-secondary">
              Cancelar
            </Link>
            <button
              type="button"
              className={`btn ${validacion.puedeAprobar ? 'btn-success' : 'btn-secondary'}`}
              disabled={!validacion.puedeAprobar || guardando}
              onClick={handleAprobarLote}
              style={{ padding: '0.85rem 1.75rem', fontSize: '1rem' }}
            >
              {guardando ? (
                <span>Guardando movimientos...</span>
              ) : !validacion.puedeAprobar ? (
                <>
                  <Lock size={16} aria-hidden="true" />
                  <span>Aprobar y guardar (Bloqueado)</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Aprobar y guardar movimientos</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
