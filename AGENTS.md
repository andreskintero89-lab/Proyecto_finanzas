# Reglas del Proyecto: Finanzas Claras

Este documento establece los principios de diseño, arquitectura, seguridad, privacidad y pautas operativas para todos los agentes y desarrolladores que colaboren en el proyecto.

---

## 1. Definición del Proyecto
**«Finanzas Claras»** es una aplicación web intuitiva para el control de finanzas personales. Su objetivo principal es permitir a cada usuario registrar de forma sencilla sus ingresos y gastos del mes y visualizar un diagnóstico financiero claro y oportuno sobre su situación económica.

---

## 2. Arquitectura en Tres Capas
La aplicación está estructurada en tres capas bien definidas:

1. **Capa de Base de Datos:**
   - **Motor:** PostgreSQL hospedado en **Supabase**.
   - **Aislamiento:** Políticas de Row Level Security (RLS) para garantizar que los datos estén estrictamente segregados por usuario.

2. **Capa Backend:**
   - **Tecnología:** Rutas de API en **Next.js** (API Routes / Route Handlers).
   - **Responsabilidad:** Lógica de negocio, validación rigurosa de entradas y comunicación segura con Supabase.

3. **Capa Frontend:**
   - **Tecnología:** Páginas y componentes de **Next.js** (React).
   - **Responsabilidad:** Interfaz de usuario interactiva, accesible y responsiva para registro de transacciones y visualización de diagnósticos.

- **Control de Versiones:** Repositorio en **GitHub**.
- **Despliegue e Infraestructura:** Plataforma **Vercel**.

---

## 3. Privacidad y Manejo de Datos
La privacidad es un pilar fundamental del proyecto. Se sigue el principio de mínima recopilación de datos:

- **Datos de Usuario:** Únicamente se solicita y almacena el **correo electrónico** para efectos de autenticación e inicio de sesión.
- **Datos de Movimientos Financieros:** De cada registro de ingreso o gasto solo se almacenan:
  - Fecha
  - Tipo (ingreso / gasto)
  - Categoría
  - Valor (monto)
  - Descripción (opcional)
- **Datos Prohibidos:** Queda estrictamente prohibido solicitar o almacenar información personal o financiera sensible, incluyendo:
  - Nombre completo
  - Cédula / documento de identidad
  - Entidad bancaria
  - Número de cuenta bancaria o tarjetas
  - Dirección física o de residencia
  - Empleador o datos laborales
- **Propiedad y Control del Usuario:** Cada usuario tiene visibilidad exclusiva sobre sus propios movimientos financieros y cuenta con la potestad de eliminarlos en cualquier momento.

---

## 4. Estándares de Seguridad
- **Autenticación:** Gestión integral mediante **Supabase Auth**.
- **Gestión de Secretos:**
  - Todas las credenciales, llaves de API y cadenas de conexión deben residir en variables de entorno.
  - Nunca incluir llaves o secretos en el código fuente ni subirlos al repositorio.
  - Debe mantenerse un archivo `.env.example` con la lista de variables necesarias, pero sin valores reales.
  - El archivo `.gitignore` debe excluir obligatoriamente `.env.local` y cualquier archivo de entorno que contenga secretos.
- **Protección de Llaves Sensibles:** La llave de servicio de Supabase (`service_role key`) nunca debe exponerse al frontend ni enviarse al navegador bajo ninguna circunstancia.
- **Validación:** El backend debe validar exhaustivamente todos los datos recibidos antes de procesarlos o persistirlos en la base de datos.

---

## 5. Forma de Trabajo y Normas para Agentes
- **Separación de Roles:** Cada agente interviene única y exclusivamente en los archivos y componentes pertinentes a su rol asignado.
- **Persistencia de Acuerdos:** Como los subagentes no comparten el historial de la conversación principal, todo acuerdo técnico, definición de arquitectura o decisión de diseño debe quedar plasmado directamente en archivos de documentación dentro del proyecto.
- **Ejecución de Comandos:** Se debe solicitar autorización explícita al usuario antes de ejecutar cualquier comando en la terminal.
- **Datos de Prueba:** Solo se emplean datos ficticios o inventados en entornos de prueba, ejemplos, pruebas unitarias y sembrado de base de datos (seeding).
- **Idioma Oficial:** Toda la documentación, especificaciones, interfaz de usuario y comentarios deben estar redactados en **español**.

---

## 6. Etapa 1: Modo Local de Demostración
En esta etapa, la aplicación corre de forma autónoma en este computador local, sin conexión con Supabase y sin inicio de sesión, operando exclusivamente con datos inventados o de prueba.
- **Capa Única de Acceso a Datos:** Toda persistencia y consulta se realiza a través de una sola capa de acceso a datos (interfaz de repositorio / store local abstracto).
- **Desacoplamiento Estricto:** Esta capa está diseñada para ser sustituida en la etapa posterior por Supabase (PostgreSQL y Supabase Auth) sin necesidad de modificar el resto de la aplicación (ni rutas de API, ni lógica de negocio, ni interfaces de usuario).
