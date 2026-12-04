import Link from 'next/link';
import { UploadCloud, Calendar, ShieldCheck, HeartHandshake, EyeOff, Sparkles, ArrowRight } from 'lucide-react';

export default function PaginaInicio() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Sección Hero */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
          border: '1px solid #bfdbfe',
          padding: '2.5rem 2rem',
          textAlign: 'center',
        }}
      >
        <span
          className="badge badge-info"
          style={{ marginBottom: '1rem', padding: '0.4rem 0.875rem' }}
        >
          <Sparkles size={14} aria-hidden="true" />
          Finanzas Personales Claras, Dignas y Sin Juicios
        </span>
        <h1
          style={{
            fontSize: '2.25rem',
            fontWeight: 800,
            color: '#0f172a',
            marginBottom: '1rem',
            lineHeight: 1.2,
          }}
        >
          Claridad inmediata para tu dinero, <br />
          <span style={{ color: '#2563eb' }}>con respeto total por tu privacidad.</span>
        </h1>
        <p
          style={{
            fontSize: '1.1rem',
            color: '#475569',
            maxWidth: '680px',
            margin: '0 auto 2rem auto',
            lineHeight: 1.6,
          }}
        >
          Registra tus movimientos del mes, verifica que tus números cuadren al centavo
          y descubre cuántos meses de tranquilidad cubre tu colchón de seguridad. Sin bancos,
          sin contraseñas y sin reproches.
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <Link href="/importar" className="btn btn-primary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
            <UploadCloud size={20} aria-hidden="true" />
            <span>Importar movimientos del mes</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/mi-mes" className="btn btn-secondary" style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}>
            <Calendar size={20} aria-hidden="true" />
            <span>Ver Mi mes</span>
          </Link>
        </div>
      </section>

      {/* Tres Pilares de Confianza */}
      <section>
        <h2
          style={{
            fontSize: '1.4rem',
            fontWeight: 700,
            marginBottom: '1.25rem',
            textAlign: 'center',
            color: '#1e293b',
          }}
        >
          Tres compromisos fundamentales con tu tranquilidad
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.25rem',
          }}
        >
          <div className="card">
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '8px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <EyeOff size={22} aria-hidden="true" />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Privacidad Radical
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
              Jamás te pediremos números de cuenta, cédula, nombres completos ni datos bancarios.
              Toda secuencia de 6 o más números en tus descripciones se enmascara automáticamente.
            </p>
          </div>

          <div className="card">
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '8px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Tu Colchón Primero
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
              Diferenciamos tu fondo de emergencia de cualquier otra inversión. Te mostramos cuántos
              meses de gastos esenciales tienes protegidos para afrontar el futuro con serenidad.
            </p>
          </div>

          <div className="card">
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '8px',
                backgroundColor: '#fffbeb',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <HeartHandshake size={22} aria-hidden="true" />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              100 % Libre de Juicios
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
              Si tu colchón empieza en cero meses, celebramos tu punto de partida. No hay notas rojas,
              ni reproches por salir a comer. Las decisiones sobre tu dinero son soberanamente tuyas.
            </p>
          </div>
        </div>
      </section>

      {/* Flujo en 3 Pasos */}
      <section className="card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1.5rem', color: '#0f172a' }}>
          ¿Cómo funciona el flujo de importación mensual?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              1
            </span>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Pega tus movimientos
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                Copia tus líneas en formato simple (<code>ID; fecha; descripción; valor</code>) e ingresa
                el control de tu extracto.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#0891b2',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              2
            </span>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Verificación con 4 controles
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                El sistema valida líneas, unicidad de IDs y cuadre exacto de sumas. Si algo no cuadra,
                te indica el centavo exacto.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#059669',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              3
            </span>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Revisa y aprueba con soberanía
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
                Edita cualquier descripción libremente y asigna categorías. Nada se guarda hasta que tú
                lo apruebes conscientemente.
              </p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', textAlign: 'center', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
          <Link href="/importar" className="btn btn-primary">
            <UploadCloud size={18} aria-hidden="true" />
            <span>Comenzar a importar movimientos</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
