import type { Metadata } from 'next';
import Link from 'next/link';
import { Shield, Sparkles, UploadCloud, Calendar, Home, CheckCircle2 } from 'lucide-react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Finanzas Claras — Control Financiero Personal Empático',
  description:
    'Aplicación web intuitiva para el control de finanzas personales, diagnóstico 50/30/20 y fortalecimiento de tu colchón de seguridad sin invadir tu privacidad.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        {/* Enlace para saltar al contenido principal (Accesibilidad WCAG) */}
        <a
          href="#contenido-principal"
          className="skip-link btn btn-sm btn-primary"
          style={{
            position: 'absolute',
            top: '-100px',
            left: '1rem',
            zIndex: 9999,
            transition: 'top 0.2s',
          }}
        >
          Saltar al contenido principal
        </a>

        {/* Encabezado accesible persistente */}
        <header className="app-header" role="banner">
          <div className="header-container">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', flexWrap: 'wrap' }}>
              <Link href="/" className="brand-link" aria-label="Finanzas Claras - Ir a la página de inicio">
                <span className="brand-icon" aria-hidden="true">
                  <Shield size={20} />
                </span>
                <span>Finanzas Claras</span>
              </Link>
              <span
                className="badge badge-shield"
                title="Esta aplicación se ejecuta exclusivamente en tu computador, sin enviar datos a servidores externos"
              >
                <Sparkles size={13} aria-hidden="true" />
                Modo Local Demostración
              </span>
            </div>

            <nav aria-label="Navegación principal">
              <ul className="nav-links">
                <li>
                  <Link href="/" className="nav-item-link">
                    <Home size={17} aria-hidden="true" />
                    <span>Inicio</span>
                  </Link>
                </li>
                <li>
                  <Link href="/importar" className="nav-item-link">
                    <UploadCloud size={17} aria-hidden="true" />
                    <span>Importar</span>
                  </Link>
                </li>
                <li>
                  <Link href="/mi-mes" className="nav-item-link">
                    <Calendar size={17} aria-hidden="true" />
                    <span>Mi mes</span>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        {/* Contenido Principal */}
        <main id="contenido-principal" className="app-main" tabIndex={-1}>
          {children}
        </main>

        {/* Pie de página persistente con descargo legal obligatorio */}
        <footer className="app-footer" role="contentinfo">
          <div className="footer-container">
            <div className="footer-disclaimer" role="note" aria-label="Descargo de responsabilidad">
              <strong>Descargo legal obligatorio:</strong> Orientación general, no asesoría financiera. Las decisiones son tuyas.
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                alignItems: 'center',
                paddingTop: '0.5rem',
              }}
            >
              <p>
                <strong>Finanzas Claras</strong> &copy; {new Date().getFullYear()} — Control financiero con privacidad radical, sin datos sensibles ni rastreo.
              </p>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span className="badge badge-success">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  Cero datos bancarios solicitados
                </span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
