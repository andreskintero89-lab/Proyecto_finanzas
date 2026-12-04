'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  UploadCloud,
  FileText,
  Calculator,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  DollarSign,
  Lock,
  Check,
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
  recibir,
  reducirDatos,
  clasificar,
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

/**
 * Reconstruye el texto plano (ID; fecha; descripción; valor) a partir de los
 * movimientos extraídos del PDF, respetando el signo (+ ingreso / - gasto)
 * para que el pipeline de recibir/clasificar funcione igual que con texto pegado.
 */
function reconstruirTextoMovimientos(movimientos: {
  id: string;
  fecha: string;
  descripcion: string;
  valor: number;
  tipoSugerido: 'ingreso' | 'gasto';
}[]): string {
  return movimientos
    .map((m) => {
      const signo = m.tipoSugerido === 'ingreso' ? '+' : '-';
      return `${m.id}; ${m.fecha}; ${m.descripcion}; ${signo}${Math.abs(m.valor)}`;
    })
    .join('\n');
}

export default function PaginaImportar() {
  const router = useRouter();

  // --- Estado del flujo PDF ---
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargandoPDF, setCargandoPDF] = useState(false);
  const [errorPDF, setErrorPDF] = useState<string | null>(null);

  // --- Estado del resultado procesado ---
  const [movimientos, setMovimientos] = useState<MovimientoClasificado[]>([]);
  const [declarado, setDeclarado] = useState<ValoresControlDeclarados>({
    cantidad_movimientos: 0,
    total_ingresos: 0,
    total_gastos: 0,
  });
  const [cargandoResultado, setCargandoResultado] = useState(false);
  const [errorResultado, setErrorResultado] = useState<string | null>(null);

  // --- Estado avanzado (pegado manual) ---
  const [mostrarAvanzado, setMostrarAvanzado] = useState(false);
  const [textoManual, setTextoManual] = useState('');
  const [cargandoManual, setCargandoManual] = useState(false);
  const [errorManual, setErrorManual] = useState<string | null>(null);

  // --- Cálculos reactivos (mismo motor que la pantalla de revisión) ---
  const verificacion: ResultadoVerificacionControles | null = useMemo(() => {
    if (movimientos.length === 0) return null;
    return verificar(movimientos, declarado);
  }, [movimientos, declarado]);

  const resumen: ResumenLoteImportacion | null = useMemo(() => {
    if (movimientos.length === 0) return null;
    return resumir(movimientos);
  }, [movimientos]);

  const validacion: ValidacionAprobacionLote | null = useMemo(() => {
    if (!verificacion) return null;
    return validarAprobacionLote(verificacion, movimientos);
  }, [verificacion, movimientos]);

  const { controlA, controlB, controlC, controlD } = verificacion
    ? verificacion.controles
    : { controlA: null, controlB: null, controlC: null, controlD: null };

  // --- Grupos para la vista simplificada ---
  const movimientosListos = useMemo(() => {
    return movimientos.filter((m) => m.estado_clasificacion === 'CLASIFICADO');
  }, [movimientos]);

  const movimientosPendientes = useMemo(() => {
    return movimientos.filter(
      (m) => m.estado_clasificacion === 'PENDIENTE' || m.categoria === 'PENDIENTE'
    );
  }, [movimientos]);

  const [listaListosExpandida, setListaListosExpandida] = useState(false);

  // --- Procesar movimientos extraídos del PDF ---
  const procesarMovimientosPDF = useCallback(
    (movimientosCrudos: Array<{
      id: string;
      fecha: string;
      descripcion: string;
      valor: number;
      tipoSugerido: 'ingreso' | 'gasto';
    }>, totales: { cantidad: number; ingresos: number; gastos: number }) => {
      setCargandoResultado(true);
      setErrorResultado(null);

      try {
        // Reconstruir texto plano para pasar por el mismo pipeline (recibir → reducir → clasificar)
        const texto = reconstruirTextoMovimientos(movimientosCrudos);

        const resultadoRecibir = recibir(texto, {
          cantidad_movimientos: totales.cantidad,
          total_ingresos: totales.ingresos,
          total_gastos: totales.gastos,
        });

        if (resultadoRecibir.errores.length > 0) {
          setErrorResultado(
            `Se detectaron ${resultadoRecibir.errores.length} línea(s) con errores al leer el PDF. Revisa el formato del extracto.`
          );
          setCargandoResultado(false);
          return;
        }

        const sanitizados = reducirDatos(resultadoRecibir.exitosos);
        const clasificados = clasificar(sanitizados);

        setMovimientos(clasificados);
        setDeclarado(resultadoRecibir.declarado);
      } catch (err) {
        console.error(err);
        setErrorResultado('Error al procesar los movimientos del extracto.');
      } finally {
        setCargandoResultado(false);
      }
    },
    []
  );

  // --- Subir PDF ---
  const handleSubirPDF = async () => {
    if (!archivo) return;

    setCargandoPDF(true);
    setErrorPDF(null);
    setErrorResultado(null);

    try {
      const formData = new FormData();
      formData.append('pdf', archivo);

      const res = await fetch('/api/importar/leer-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorPDF(data.error || 'No se pudo leer el PDF del extracto.');
        setCargandoPDF(false);
        return;
      }

      // Procesar los movimientos extraídos con el pipeline existente
      procesarMovimientosPDF(data.movimientos, data.totales);
      setArchivo(null);
    } catch (err) {
      console.error(err);
      setErrorPDF('Error de conexión al enviar el PDF.');
    } finally {
      setCargandoPDF(false);
    }
  };

  // --- Pegado manual (opción avanzada) ---
  const handleEnviarManual = async () => {
    const textoLimpio = textoManual.trim();
    if (!textoLimpio) {
      setErrorManual('Pega el texto con los movimientos antes de continuar.');
      return;
    }

    setCargandoManual(true);
    setErrorManual(null);

    try {
      const res = await fetch('/api/importar/previsualizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texto: textoLimpio,
          declarado: {
            cantidad_movimientos: 0,
            total_ingresos: 0,
            total_gastos: 0,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorManual(data.error || 'Ocurrió un error al procesar el texto.');
        setCargandoManual(false);
        return;
      }

      const clasificados = data.data.movimientos_procesados || [];
      setMovimientos(clasificados);
      setDeclarado(data.data.lote_control_declarado || {
        cantidad_movimientos: 0,
        total_ingresos: 0,
        total_gastos: 0,
      });
    } catch (err) {
      console.error(err);
      setErrorManual('Error de conexión al procesar el texto.');
    } finally {
      setCargandoManual(false);
    }
  };

  // --- Cambiar categoría de un movimiento pendiente ---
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

  // --- Guardar mes ---
  const handleGuardarMes = async () => {
    if (!validacion?.puedeAprobar) return;

    setCargandoResultado(true);

    try {
      const periodo =
        movimientos[0]?.fecha ? movimientos[0].fecha.substring(0, 7) : '2026-10';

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
        setErrorResultado(
          data.error || 'No fue posible guardar el mes.'
        );
        setCargandoResultado(false);
        return;
      }

      router.push(`/mi-mes?periodo=${periodo}&exito=lote_importado`);
    } catch (err) {
      console.error(err);
      setErrorResultado('Error de red al intentar guardar el mes.');
      setCargandoResultado(false);
    }
  };

  // --- Línea resumen de controles ---
  let textoControles: string;
  let tipoControles: 'exito' | 'advertencia' | 'error';

  if (!verificacion) {
    textoControles = 'Sube un extracto en PDF para comenzar.';
    tipoControles = 'advertencia';
  } else if (verificacion.todosValidos && movimientosPendientes.length === 0) {
    textoControles = 'Todo cuadra con el extracto.';
    tipoControles = 'exito';
  } else {
    const problemas: string[] = [];
    if (controlA?.estado === 'ROJO') problemas.push('Control A (conteo de líneas)');
    if (controlB?.estado === 'ROJO') problemas.push('Control B (IDs duplicados)');
    if (controlC?.estado === 'ROJO') problemas.push('Control C (IDs distintos)');
    if (controlD?.estado === 'ROJO') problemas.push('Control D (sumas)');
    if (movimientosPendientes.length > 0) {
      problemas.push(`${movimientosPendientes.length} movimiento(s) por clasificar`);
    }
    textoControles = `Revisar: ${problemas.join(', ')}.`;
    tipoControles = 'advertencia';
  }

  if (errorPDF) {
    textoControles = errorPDF;
    tipoControles = 'error';
  }
  if (errorResultado) {
    textoControles = errorResultado;
    tipoControles = 'error';
  }

  const puedeGuardar =
    Boolean(validacion?.puedeAprobar) && movimientos.length > 0;

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Encabezado */}
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <span className="badge badge-info">
            <UploadCloud size={13} aria-hidden="true" />
            Etapa 1: Recibir
          </span>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)' }}>
            Importa tu extracto y revisa antes de guardar
          </span>
        </div>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--color-text-main)' }}>
          Importar movimientos del extracto
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
          Sube tu extracto bancario en PDF. El sistema lo lee, clasifica cada movimiento y te muestra qué está listo y qué necesita tu revisión. Nada se guarda hasta que tú lo apruebes.
        </p>
      </header>

      {/* Privacidad */}
      <div className="alert alert-privacy" role="region" aria-label="Aviso de privacidad">
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <strong>Privacidad Radical:</strong> El PDF se lee en memoria y no se almacena en ningún servidor. No se envían números de cuenta ni cédulas.
        </div>
      </div>

      {/* Botón principal: Subir PDF */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <UploadCloud size={48} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              const input = document.getElementById('input-pdf') as HTMLInputElement | null;
              input?.click();
            }}
            className="btn btn-primary"
            disabled={cargandoPDF}
            style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', minWidth: '260px' }}
          >
            {cargandoPDF ? (
              <>
                <span>Leyendo extracto...</span>
              </>
            ) : (
              <>
                <span>Subir extracto en PDF</span>
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
          <input
            id="input-pdf"
            type="file"
            accept="application/pdf"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setArchivo(f);
              if (f) handleSubirPDF();
            }}
          />
          <p style={{ fontSize: '0.825rem', color: 'var(--color-text-subtle)', textAlign: 'center' }}>
            Formato: PDF con texto seleccionable (no imágenes escaneadas).
          </p>
        </div>

        {errorPDF && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>{errorPDF}</div>
          </div>
        )}
      </div>

      {/* Opción avanzada: pegado manual (colapsable) */}
      <details
        style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}
      >
        <summary
          style={{
            padding: '1rem',
            cursor: 'pointer',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--color-surface-muted)',
            outline: 'none',
          }}
        >
          {mostrarAvanzado ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <span>Opción avanzada: pegar texto manualmente</span>
        </summary>
        {mostrarAvanzado && (
          <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <textarea
              className="form-textarea"
              rows={6}
              placeholder={`ID; fecha; descripción; valor\nMOV-001; 2026-10-02; Pago nómina quincenal; +2500000\nMOV-002; 2026-10-03; Arriendo apartamento; -850000`}
              value={textoManual}
              onChange={(e) => setTextoManual(e.target.value)}
            />
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleEnviarManual}
                className="btn btn-primary"
                disabled={cargandoManual}
                style={{ padding: '0.75rem 1.5rem' }}
              >
                {cargandoManual ? 'Procesando...' : 'Procesar texto pegado'}
              </button>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-subtle)' }}>
                Los valores de control se toman del texto (totales de ingresos/gastos)
              </span>
            </div>
            {errorManual && (
              <div className="alert alert-danger" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <div>{errorManual}</div>
              </div>
            )}
          </div>
        )}
      </details>

      {/* Resultado: controles resumen + grupos */}
      {movimientos.length > 0 && (
        <>
          {/* Línea única de controles */}
          <div
            className={`alert ${tipoControles === 'exito' ? 'alert-success' : tipoControles === 'error' ? 'alert-danger' : 'alert-warning'}`}
            role="status"
            aria-label="Estado de los controles"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {tipoControles === 'exito' ? (
                <CheckCircle2 size={16} aria-hidden="true" />
              ) : tipoControles === 'error' ? (
                <AlertCircle size={16} aria-hidden="true" />
              ) : (
                <AlertTriangle size={16} aria-hidden="true" />
              )}
              <strong style={{ fontSize: '0.95rem' }}>{textoControles}</strong>
            </div>
          </div>

          {/* Grupo: Listos (plegable) */}
          <section
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                padding: '0.875rem 1rem',
                backgroundColor: '#f8fafc',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              }}
              onClick={() => setListaListosExpandida(!listaListosExpandida)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={16} color="#166534" aria-hidden="true" />
                <span style={{ fontWeight: 700 }}>
                  Listos ({movimientosListos.length})
                </span>
              </div>
              {listaListosExpandida ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </div>

            {listaListosExpandida && (
              <div style={{ padding: '0 1rem 1rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {movimientosListos.map((m) => {
                  const esIngreso = m.tipo === 'ingreso';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem 0.75rem',
                        borderBottom: '1px solid #e2e8f0',
                        fontSize: '0.875rem',
                      }}
                    >
                      <div>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#334155' }}>{m.id}</span>
                        {' | '}
                        <span style={{ color: '#64748b' }}>{m.fecha}</span>
                        {' | '}
                        <span>{m.descripcion}</span>
                      </div>
                      <span
                        style={{
                          fontWeight: 700,
                          color: esIngreso ? '#166534' : '#9a3412',
                        }}
                      >
                        {esIngreso ? '+' : '-'}{formatearMoneda(m.valor)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Grupo: Por revisar (solo pendientes, con selector) */}
          {movimientosPendientes.length > 0 && (
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.875rem 1rem',
                backgroundColor: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: 'var(--radius-md)',
              }}>
                <AlertTriangle size={16} color="#b45309" aria-hidden="true" />
                <span style={{ fontWeight: 700, color: '#92400e' }}>
                  Por revisar ({movimientosPendientes.length})
                </span>
              </div>
              <div style={{ padding: '0 1rem 1rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {movimientosPendientes.map((m) => {
                  let comboValor = m.categoria as string;
                  if (m.categoria === 'ahorro_inversion') {
                    comboValor = m.subcategoria === 'colchon' ? 'colchon' : 'otros_ahorros';
                  }

                  return (
                    <div key={m.id} style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#334155' }}>{m.id}</span>
                          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{m.fecha}</span>
                        </div>
                        <span style={{ fontWeight: 600, color: m.valor > 0 ? '#166534' : '#9a3412' }}>
                          {m.valor > 0 ? '+' : '-'}{formatearMoneda(Math.abs(m.valor))}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--color-text-main)' }}>{m.descripcion}</div>
                      <select
                        className="form-select"
                        style={{ marginTop: '0.5rem', width: '100%', padding: '0.5rem', fontSize: '0.85rem' }}
                        value={comboValor}
                        onChange={(e) => handleCambiarCategoria(m.id, e.target.value as string)}
                        aria-label={`Categoría para ${m.id}`}
                      >
                        <option value="PENDIENTE">— Sin asignar —</option>
                        <optgroup label="Ingresos">
                          <option value="ingreso_ordinario">Ingreso Ordinario</option>
                          <option value="ingreso_extraordinario">Ingreso Extraordinario</option>
                        </optgroup>
                        <optgroup label="Gastos">
                          <option value="esenciales">Esenciales</option>
                          <option value="colchon">🛡️ Colchón (Emergencia)</option>
                          <option value="otros_ahorros">Otros Ahorros</option>
                          <option value="disfrute">Disfrute</option>
                          <option value="imprevistos">Imprevistos</option>
                        </optgroup>
                      </select>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Botón Guardar mes */}
          <div
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backgroundColor: puedeGuardar ? '#f0fdf4' : '#fff7ed',
              border: puedeGuardar ? '1px solid #bbf7d0' : '1px solid #fed7aa',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: puedeGuardar ? '#166534' : '#9a3412', marginBottom: '0.25rem' }}>
                  {puedeGuardar ? 'Listo para guardar el mes' : 'Revisa lo pendiente antes de guardar'}
                </h3>
                <p style={{ fontSize: '0.875rem', color: puedeGuardar ? '#15803d' : '#9a3412', lineHeight: 1.5 }}>
                  {puedeGuardar
                    ? 'Todos los movimientos están clasificados y los controles cuadran con el extracto.'
                    : 'Clasifica los movimientos en "Por revisar" y asegúrate de que los controles cuadren.'}
                </p>
              </div>
              <button
                type="button"
                className={`btn ${puedeGuardar ? 'btn-success' : 'btn-secondary'}`}
                disabled={!puedeGuardar || cargandoResultado}
                onClick={handleGuardarMes}
                style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
              >
                {cargandoResultado ? (
                  <span>Guardando mes...</span>
                ) : !puedeGuardar ? (
                  <>
                    <Lock size={16} aria-hidden="true" />
                    <span>Guardar mes (Bloqueado)</span>
                  </>
                ) : (
                  <>
                    <Check size={18} aria-hidden="true" />
                    <span>Guardar mes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Pie de ayuda */}
      {movimientos.length === 0 && (
        <div className="card" style={{ backgroundColor: '#ffffff' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <HelpCircle size={17} color="#64748b" aria-hidden="true" />
            ¿Cómo funciona?
          </h3>
          <ol style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.7, paddingLeft: '1.2rem', margin: 0 }}>
            <li>Descarga tu extracto bancario en PDF (con texto, no escaneado).</li>
            <li>Haz clic en <strong>Subir extracto en PDF</strong> y selecciona el archivo.</li>
            <li>Revisa los movimientos en <strong>Listos</strong> y clasifica los de <strong>Por revisar</strong>.</li>
            <li>Cuando la línea de controles diga "Todo cuadra con el extracto", haz clic en <strong>Guardar mes</strong>.</li>
          </ol>
        </div>
      )}
    </div>
  );
}
