# Finanzas Claras 💰

Aplicación web intuitiva para el control financiero personal empático, diagnóstico de distribución del gasto y fortalecimiento del colchón de seguridad, con privacidad radical y sin necesidad de base de datos externa para demostración.

---

## Características Principales

- **Privacidad Radical:** No solicita números de cuenta bancaria, tarjetas, cédula ni datos personales sensibles. Enmascaramiento automático de secuencias numéricas.
- **Importación de Extractos en PDF:** Sube tu extracto bancario en PDF con texto seleccionable. El archivo se procesa en memoria y **nunca se almacena en disco**.
- **Clasificación Determinista:** Categorización automática basada en reglas fijas de palabras clave (sin llamadas a IA externas).
- **Semáforo de Integridad Contable:** Control matemático de calidad (conteo de movimientos, unicidad de identificadores y cuadre de sumas de ingresos/gastos).
- **Diagnóstico Financiero:** Resumen de ingresos, gastos esenciales, colchón de seguridad (fondo de emergencia), otros ahorros, disfrute e imprevistos.
- **Operación en Memoria:** Funciona de forma autónoma con datos en memoria (Modo Local / Demostración), listo para ejecutarse en local o desplegarse directamente en Vercel sin configurar base de datos.

---

## Tecnologías

- **Framework:** Next.js 14 (App Router, React 18, TypeScript)
- **Estilos:** CSS nativo accesible (WCAG compliant)
- **Íconos:** Lucide React
- **Procesamiento de PDF:** pdf-parse (backend en memoria)
- **Pruebas:** Vitest

---

## Ejecución Local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/andreskintero89-lab/Proyecto_finanzas.git
   cd Proyecto_finanzas
   ```

2. Instala dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## Despliegue en Vercel

Esta aplicación está optimizada para desplegarse con cero configuración de base de datos en Vercel:

1. Importa el repositorio desde GitHub en [Vercel](https://vercel.com).
2. Framework Preset: **Next.js**.
3. Haz clic en **Deploy**. ¡Listo!
