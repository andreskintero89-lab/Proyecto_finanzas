# Especificación Técnica de Arquitectura y Diseño — «Finanzas Claras»

> **Descargo de Responsabilidad Obligatorio:**  
> *«Orientación general, no asesoría financiera. Las decisiones son tuyas.»*  
> Este aviso legal debe mostrarse de manera permanente y visible en todas las pantallas y módulos de diagnóstico y resumen económico del sistema.

---

## Historial de Cambios

| Fecha | Versión | Responsable | Descripción y Justificación del Cambio |
| :--- | :---: | :--- | :--- |
| **2026-11-26** | **1.2** | **Arquitecto de Software y Líder Técnico** | **Diseño Técnico del Flujo de Importación en Seis Etapas y Arquitectura en Modo Local de Demostración:**<br>1. Definición formal de la capa de acceso a datos desacoplada mediante interfaz de repositorio (`IMovimientosRepository`) e implementación `LocalMovimientosRepository` para el **Modo Local de Demostración (Etapa 1)**, garantizando sustitución transparente por `SupabaseMovimientosRepository` en Etapa 2.<br>2. Especificación técnica de las funciones puras y deterministas para las 6 etapas del flujo de importación (`lib/importacion/`): `parsearLoteTexto`, `reducirDatosSensibles`, `clasificarMovimientosLote`, `verificarControlesLote`, `resumirLoteImportacion` y `validarAprobacionLote`.<br>3. Especificación técnica de pantallas de frontend: `/importar`, `/importar/revision` (semáforo de 4 controles, edición en línea, trazabilidad por IDs y bloqueo inmutable) y pantalla consolidada «Mi mes» (`/mi-mes`).<br>4. Integración de la métrica de **Meses de Resguardo del Colchón** ($\text{Colchón} / G_{esenciales}$) en los contratos de datos y diagnóstico.<br>5. Actualización exhaustiva del plan de tareas para subagentes (`backend`, `frontend`, `pruebas` y `base-datos`). |
| 2026-11-26 | 1.1 | Arquitecto de Software y Líder Técnico | **Independización del Módulo de Colchón de Emergencias:**<br>1. Modelado de datos para aislar la subcategoría `colchon` dentro de `ahorro_inversion`.<br>2. Definición algorítmica de fases del colchón (`SIN_RESERVA`, `MICRO_COLCHON`, `COLCHON_BASE`, `COLCHON_ROBUSTO`) y contratos TypeScript en `calcularDiagnostico`.<br>3. Especificación de chips de asistencia rápida en frontend y módulos empáticos libres de juicios. |
| 2026-11-26 | 1.0 | Arquitecto de Software y Líder Técnico | Creación inicial de la arquitectura en tres capas, esquema de base de datos PostgreSQL en Supabase con RLS, contratos REST de API Routes en Next.js, esquemas de validación Zod y diseño de UI base con modelo presupuestario 50/30/20. |

---

## 1. Visión General de la Arquitectura del Sistema

El proyecto **«Finanzas Claras»** adopta una arquitectura desacoplada en tres capas, orientada a la máxima privacidad, determinismo contable, alta fidelidad visual y neutralidad ética.

```mermaid
flowchart TD
    subgraph Capa3 ["Capa 3: Frontend (Next.js App Router / React)"]
        UI_Auth["Autenticación (/login)<br><i>(Solo Etapa 2 Supabase)</i>"]
        UI_MiMes["Pantalla «Mi mes» (/mi-mes)<br>Resumen integral + Movimientos + Colchón"]
        UI_Import["Pantalla «Importar» (/importar)<br>Pegado de lote + Controles extracto"]
        UI_Rev["Pantalla «Revisar y Aprobar» (/importar/revision)<br>Semáforo Controles + Edición en línea + Trazabilidad"]
        UI_Diag["Vista Diagnóstico (/diagnostico)<br>50/30/20 + Meses de Resguardo"]
    end

    subgraph Capa2 ["Capa 2: Lógica de Dominio y Backend (Next.js / TypeScript)"]
        subgraph MotorImport ["Motor de Importación (lib/importacion/)"]
            F1["parsearLoteTexto()"]
            F2["reducirDatosSensibles()"]
            F3["clasificarMovimientosLote()<br><i>(Reglas fijas / CERO IA)</i>"]
            F4["verificarControlesLote()<br><i>(Controles A, B, C, D)</i>"]
            F5["resumirLoteImportacion()<br><i>(Trazabilidad por IDs)</i>"]
            F6["validarAprobacionLote()<br><i>(Bloqueo estricto)</i>"]
        end

        Core_Diag["lib/diagnostico.ts<br>calcularDiagnostico()<br>Métricas 50/30/20 + Meses Resguardo"]
        
        Repo_Factory["Factoría getMovimientosRepository()<br>Inyección de Dependencias"]
        API_Mov["Route Handler: /api/movimientos"]
        API_Batch["Route Handler: /api/movimientos/lote"]
        API_Diag["Route Handler: /api/diagnostico"]
    end

    subgraph Capa1 ["Capa 1: Acceso a Datos y Persistencia"]
        direction TB
        Repo_Interface["<< Interface >> IMovimientosRepository"]
        Repo_Local["LocalMovimientosRepository<br><b>Modo Local Demostración (Etapa 1)</b><br>Store en Memoria / Cero Auth / Cero Supabase"]
        Repo_Supabase["SupabaseMovimientosRepository<br><b>Modo Conectado (Etapa 2)</b><br>PostgreSQL + Row Level Security (RLS)"]
    end

    UI_Import --> F1
    F1 --> F2 --> F3 --> F4 --> F5 --> F6
    UI_Rev --> F4
    UI_Rev --> F5
    UI_Rev --> F6
    UI_Rev -->|Aprobación Explícita| API_Batch
    UI_MiMes --> API_Mov
    UI_Diag --> API_Diag

    API_Mov --> Repo_Factory
    API_Batch --> Repo_Factory
    API_Diag --> Repo_Factory
    API_Diag --> Core_Diag

    Repo_Factory --> Repo_Interface
    Repo_Interface <|.. Repo_Local
    Repo_Interface <|.. Repo_Supabase
```

### 1.1 Principios Rectores de Arquitectura
1. **Desacoplamiento Estricto de Persistencia (Estrategia por Fases):**  
   - **Etapa 1 (Modo Local de Demostración):** La aplicación corre íntegramente de manera local, autónoma y sin dependencias de servicios externos (ni Supabase ni autenticación activa). Toda la persistencia opera contra una implementación abstracta de repositorio en memoria (`LocalMovimientosRepository`) provista con datos semilla ficticios.
   - **Etapa 2 (Modo Supabase):** Sustitución limpia y transparente por `SupabaseMovimientosRepository` conectada a PostgreSQL mediante RLS y Supabase Auth, sin modificar ni una sola línea de los componentes de UI, ni de los endpoints de API, ni de las funciones de negocio.
2. **Privacidad por Diseño y Mínima Recolección:**  
   Se respeta rigurosamente el principio de mínima recopilación estipulado en [AGENTS.md](file:///c:/Users/andres.quintero/Downloads/PROYECTOS/AGENTS.md). Únicamente se capturan `fecha`, `tipo`, `categoria`, `subcategoria`, `valor` y `descripcion` (opcional y sanitizada). Queda **estrictamente prohibido** almacenar números de cuentas, bancos, tarjetas, nombres completos, saldos bancarios o razones sociales de empleadores.
3. **Determinismo Absoluto y CERO Inteligencia Artificial Externa:**  
   El motor de clasificación opera exclusivamente mediante una tabla cerrada de reglas fijas locales por palabras clave. Ningún dato ni descripción viaja a APIs externas de IA. Todo caso ambiguo o sin coincidencia se marca de manera obligatoria como `PENDIENTE`.
4. **Soberanía y Supervisión Humana Innegociable:**  
   - Principio de no persistencia previa: en el flujo de importación nada se almacena antes de la aprobación explícita de la persona usuaria en la Etapa 6.
   - Bloqueo inmutable: el avance está estrictamente bloqueado mientras existan controles matemáticos en rojo o categorías `PENDIENTE`.
   - Prohibición de ajustes forzados: el sistema jamás inventa transacciones de cuadre ni redondeos artificiales.
5. **Enfoque Empático, Constructivo y sin Juicios Morales:**  
   La interfaz y los mensajes presentan información contable objetiva y celebran los avances del usuario. El indicador del colchón (fondo de emergencia) es autónomo y no emite reproches ante coberturas de 0 meses.

---

## 2. Capa 1: Capa de Acceso a Datos y Persistencia

### 2.1 Contrato del Repositorio de Movimientos (`IMovimientosRepository`)

Para garantizar el desacoplamiento total requerido entre la Etapa 1 (Modo Local) y la Etapa 2 (Supabase), todo acceso a datos se rige por el contrato TypeScript formal ubicado en `lib/repositorio/movimientos.repo.ts`:

```typescript
export interface MovimientoRegistro {
  id: string;
  fecha: string; // YYYY-MM-DD
  tipo: 'ingreso' | 'gasto';
  categoria: 'ingreso_ordinario' | 'ingreso_extraordinario' | 'esenciales' | 'ahorro_inversion' | 'disfrute' | 'imprevistos';
  subcategoria?: 'colchon' | 'otros_ahorros' | null;
  valor: number;
  descripcion?: string | null;
  created_at: string; // ISO 8601
}

export type NuevoMovimientoInput = Omit<MovimientoRegistro, 'id' | 'created_at'> & {
  id?: string;
};

export interface IMovimientosRepository {
  /**
   * Obtiene todos los movimientos pertenecientes a un período mensual específico.
   * @param periodo Cadena con formato YYYY-MM
   */
  listarPorMes(periodo: string): Promise<MovimientoRegistro[]>;

  /**
   * Persiste un movimiento individual. Si no incluye 'id', genera uno único.
   */
  guardar(movimiento: NuevoMovimientoInput): Promise<MovimientoRegistro>;

  /**
   * Persiste atómicamente un lote completo de movimientos aprobados.
   */
  guardarLote(movimientos: NuevoMovimientoInput[]): Promise<{ insertados: number; movimientos: MovimientoRegistro[] }>;

  /**
   * Elimina un movimiento por su identificador único.
   */
  eliminar(id: string): Promise<boolean>;

  /**
   * Reinicia o limpia los datos (utilizado en pruebas automatizadas o reseteo de demo).
   */
  limpiar(): Promise<void>;
}
```

### 2.2 Implementación Local para Demostración (`LocalMovimientosRepository` — Etapa 1)

Ubicada en `lib/repositorio/local-movimientos.repo.ts`:
- **Naturaleza:** Almacén estructurado en memoria respaldado opcionalmente por un archivo JSON local o inicializado con datos semilla de demostración.
- **Independencia:** Cero dependencias de `@supabase/ssr`, clientes de Supabase, cookies de sesión o red.
- **Persistencia en memoria:** Mantiene una colección interna tipada `Map<string, MovimientoRegistro>` o `MovimientoRegistro[]`.
- **Identificadores:** Utiliza `crypto.randomUUID()` nativo de Node.js / navegadores modernos.
- **Datos Semilla (Mock Seed):** Incluye movimientos ficticios de prueba de un mes de ejemplo (ej. `2026-11`) con ingresos, gastos esenciales, aportes explícitos al colchón y disfrute, para que la demostración funcione inmediatamente tras clonar el repositorio.

```typescript
// lib/repositorio/factory.ts
import { IMovimientosRepository } from './movimientos.repo';
import { LocalMovimientosRepository } from './local-movimientos.repo';
import { SupabaseMovimientosRepository } from './supabase-movimientos.repo';

let instanciaRepositorio: IMovimientosRepository | null = null;

export function getMovimientosRepository(): IMovimientosRepository {
  if (instanciaRepositorio) {
    return instanciaRepositorio;
  }

  const modo = process.env.DATA_SOURCE_MODE || 'local';

  if (modo === 'supabase') {
    instanciaRepositorio = new SupabaseMovimientosRepository();
  } else {
    instanciaRepositorio = new LocalMovimientosRepository();
  }

  return instanciaRepositorio;
}
```

### 2.3 Implementación Supabase PostgreSQL y RLS (`SupabaseMovimientosRepository` — Etapa 2)

Ubicada en `lib/repositorio/supabase-movimientos.repo.ts`:
- Consume el cliente seguro de Supabase SSR (`@supabase/ssr`).
- Asocia automáticamente cada operación al `auth.uid()` del usuario autenticado en la sesión.
- Respeta estrictamente las políticas RLS.

### 2.4 Esquema DDL de Base de Datos (Supabase / PostgreSQL)

Para cuando se active la Etapa 2, el esquema en Supabase se actualiza incorporando el soporte explícito para la subcategoría de colchón:

```sql
-- 1. Enumerados de dominio
CREATE TYPE tipo_movimiento AS ENUM ('ingreso', 'gasto');

CREATE TYPE categoria_movimiento AS ENUM (
    'ingreso_ordinario',
    'ingreso_extraordinario',
    'esenciales',
    'ahorro_inversion',
    'disfrute',
    'imprevistos'
);

CREATE TYPE subcategoria_movimiento AS ENUM (
    'colchon',
    'otros_ahorros'
);

-- 2. Tabla de movimientos
CREATE TABLE public.movimientos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    tipo tipo_movimiento NOT NULL,
    categoria categoria_movimiento NOT NULL,
    subcategoria subcategoria_movimiento NULL,
    valor NUMERIC(12, 2) NOT NULL,
    descripcion VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,

    -- Validaciones de integridad
    CONSTRAINT ck_valor_positivo CHECK (valor > 0),
    CONSTRAINT ck_subcategoria_ahorro CHECK (
        (categoria = 'ahorro_inversion' AND subcategoria IS NOT NULL) OR
        (categoria <> 'ahorro_inversion' AND subcategoria IS NULL)
    ),
    CONSTRAINT ck_categoria_tipo_coherente CHECK (
        (tipo = 'ingreso' AND categoria IN ('ingreso_ordinario', 'ingreso_extraordinario')) OR
        (tipo = 'gasto' AND categoria IN ('esenciales', 'ahorro_inversion', 'disfrute', 'imprevistos'))
    )
);

-- 3. Índices de rendimiento
CREATE INDEX idx_movimientos_user_fecha ON public.movimientos (user_id, fecha DESC);
CREATE INDEX idx_movimientos_user_mes ON public.movimientos (user_id, tipo, fecha);

-- 4. Políticas de Row Level Security (RLS)
ALTER TABLE public.movimientos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Los usuarios solo leen sus propios movimientos"
ON public.movimientos FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios solo insertan sus propios movimientos"
ON public.movimientos FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios solo eliminan sus propios movimientos"
ON public.movimientos FOR DELETE USING (auth.uid() = user_id);
```

---

## 3. Capa 2: Rutas de API y Backend (Next.js Route Handlers)

Los endpoints de backend desacoplan el acceso a datos invocando `getMovimientosRepository()`.

### 3.1 Catálogo de Endpoints

#### 3.1.1 Listar Movimientos por Mes
- **Ruta:** `GET /api/movimientos?mes=YYYY-MM`
- **Descripción:** Obtiene los movimientos registrados para el mes indicado consultando el repositorio activo.
- **Respuesta Exitosa (200 OK):**
  ```json
  {
    "ok": true,
    "data": {
      "mes": "2026-11",
      "total_registros": 2,
      "movimientos": [
        {
          "id": "001",
          "fecha": "2026-11-05",
          "tipo": "ingreso",
          "categoria": "ingreso_ordinario",
          "subcategoria": null,
          "valor": 3200000.00,
          "descripcion": "Pago nómina",
          "created_at": "2026-11-05T10:00:00Z"
        }
      ]
    }
  }
  ```

#### 3.1.2 Crear Movimiento Individual
- **Ruta:** `POST /api/movimientos`
- **Payload (JSON):**
  ```json
  {
    "fecha": "2026-11-20",
    "tipo": "gasto",
    "categoria": "ahorro_inversion",
    "subcategoria": "colchon",
    "valor": 200000.00,
    "descripcion": "Aporte fondo de emergencia"
  }
  ```
- **Respuesta:** `201 Created` con el movimiento insertado.

#### 3.1.3 Persistencia de Lote Aprobado (Flujo de Importación)
- **Ruta:** `POST /api/movimientos/lote`
- **Descripción:** Persiste atómicamente el lote de transacciones aprobado por el usuario en la Etapa 6.
- **Payload (JSON):**
  ```json
  {
    "periodo": "2026-11",
    "movimientos": [
      {
        "id": "001",
        "fecha": "2026-11-05",
        "tipo": "ingreso",
        "categoria": "ingreso_ordinario",
        "subcategoria": null,
        "valor": 3200000.00,
        "descripcion": "Pago nómina"
      },
      {
        "id": "002",
        "fecha": "2026-11-08",
        "tipo": "gasto",
        "categoria": "ahorro_inversion",
        "subcategoria": "colchon",
        "valor": 250000.00,
        "descripcion": "Reserva colchon"
      }
    ]
  }
  ```
- **Validaciones en Servidor:**
  - Verifica que ningún registro contenga `categoria === 'PENDIENTE'`.
  - Inserta el lote en el repositorio mediante `guardarLote()`.
- **Respuesta (201 Created):**
  ```json
  {
    "ok": true,
    "data": {
      "insertados": 2,
      "periodo": "2026-11"
    }
  }
  ```

#### 3.1.4 Eliminar Movimiento
- **Ruta:** `DELETE /api/movimientos/[id]`
- **Respuesta:** `200 OK` si se eliminó con éxito; `404 Not Found` si no existe.

#### 3.1.5 Obtener Diagnóstico Mensual
- **Ruta:** `GET /api/diagnostico?mes=YYYY-MM`
- **Descripción:** Consulta movimientos del mes en el repositorio activo y ejecuta `calcularDiagnostico()`.

---

## 4. Funciones Centrales de Negocio y Finanzas

### 4.1 Función `calcularDiagnostico` y Métrica de Cobertura del Colchón

Ubicada en `lib/diagnostico.ts`:
- **Definición de Meses de Resguardo:**
  $$\text{Meses de Resguardo} = \frac{\text{Colchón Acumulado}}{G_{esenciales}}$$
- **Fórmulas Base:**
  - $I_{total} = \sum \text{Valor}(\text{tipo} = \text{'ingreso'})$
  - $G_{esenciales} = \sum \text{Valor}(\text{categoria} = \text{'esenciales'})$
  - $G_{colchon} = \sum \text{Valor}(\text{categoria} = \text{'ahorro\_inversion'} \land \text{subcategoria} = \text{'colchon'})$
  - $G_{otros\_ahorros} = \sum \text{Valor}(\text{categoria} = \text{'ahorro\_inversion'} \land \text{subcategoria} = \text{'otros\_ahorros'})$
  - $G_{ahorro} = G_{colchon} + G_{otros\_ahorros}$
  - $G_{disfrute} = \sum \text{Valor}(\text{categoria} = \text{'disfrute'})$
  - $G_{imprevistos} = \sum \text{Valor}(\text{categoria} = \text{'imprevistos'})$
  - $G_{total} = G_{esenciales} + G_{ahorro} + G_{disfrute} + G_{imprevistos}$
  - $SaldoLibre = I_{total} - G_{total}$

#### Contratos TypeScript:
```typescript
export interface MetricaColchonResguardo {
  total_colchon_mes: number;
  colchon_acumulado_historico: number;
  meses_resguardo: number | null; // null si G_esenciales === 0
  dias_resguardo: number | null;
  fase: 'SIN_RESERVA' | 'MICRO_COLCHON' | 'COLCHON_BASE' | 'COLCHON_ROBUSTO';
  titulo_fase: string;
  mensaje: string;
  recomendacion_deuda: string | null;
}
```

- **Interpretación Libre de Juicios de Meses de Resguardo:**
  - Si $\text{Meses de Resguardo} = 0$: `mensaje`: *«Tu punto de partida está aquí. Todo gran colchón empieza con un primer paso. Cuando tus cuentas del mes dejen un margen, aparta una cantidad pequeña para inaugurar tu fondo de protección.»* (Cero colores rojos ni alarmas peyorativas).
  - Si $0 < \text{Meses} < 1$: `mensaje`: *«Llevas {{meses}} meses ({{dias}} días) de tus gastos esenciales cubiertos. Tu micro-colchón ya te protege ante contingencias menores.»*
  - Si $1 \le \text{Meses} < 3$: `mensaje`: *«¡Gran respaldo! Tienes cubiertos {{meses}} meses de lo indispensable. Cuentas con un escudo sólido ante imprevistos laborales.»*
  - Si $\text{Meses} \ge 3$: `mensaje`: *«Excelente tranquilidad: Cuentas con {{meses}} meses de gastos esenciales en reserva. Tu hogar goza de alta autonomía y resiliencia.»*

---

## 5. Motor del Flujo de Importación de Movimientos (`lib/importacion/`)

El módulo `lib/importacion/` implementa las 6 etapas definidas en [REGLAS_NEGOCIO.md](file:///c:/Users/andres.quintero/Downloads/PROYECTOS/REGLAS_NEGOCIO.md). Cada función es **pura, modular, sincrónica o libre de efectos secundarios**, lo cual permite su ejecución tanto en componentes cliente como en Route Handlers y pruebas automatizadas.

```mermaid
flowchart LR
    A["Etapa 1: parsearLoteTexto"] --> B["Etapa 2: reducirDatosSensibles"]
    B --> C["Etapa 3: clasificarMovimientosLote"]
    C --> D["Etapa 4: verificarControlesLote"]
    D --> E["Etapa 5: resumirLoteImportacion"]
    E --> F["Etapa 6: validarAprobacionLote"]
```

### 5.1 Estructuras de Datos Comunes de Importación

```typescript
export interface ValoresControlDeclarados {
  cantidad_movimientos: number; // N_declarado
  total_ingresos: number;       // I_declarado
  total_gastos: number;         // G_declarado
}

export interface MovimientoCrudo {
  id: string;
  fecha: string;
  descripcion: string;
  valor: number;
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

export interface MovimientoClasificado extends MovimientoSanitizado {
  tipo: 'ingreso' | 'gasto' | 'PENDIENTE';
  categoria: 'ingreso_ordinario' | 'ingreso_extraordinario' | 'esenciales' | 'ahorro_inversion' | 'disfrute' | 'imprevistos' | 'PENDIENTE';
  subcategoria?: 'colchon' | 'otros_ahorros' | null;
  palabraClaveCoincidente: string | null;
  esAmbiguo: boolean;
  conflictosDetectados?: string[];
}
```

---

### 5.2 Etapa 1: `parsearLoteTexto`

- **Firma:**
  ```typescript
  export function parsearLoteTexto(
    textoCrudo: string,
    declarados: ValoresControlDeclarados
  ): {
    exitosos: MovimientoCrudo[];
    errores: ErrorLineaParseo[];
    totalLineasLeidas: number;
  };
  ```
- **Reglas Técnicas:**
  1. Divide el texto por saltos de línea (`\r\n` o `\n`). Descarta líneas totalmente vacías o de puros espacios.
  2. Cada línea se segmenta mediante el delimitador punto y coma (`;`). Si la línea contiene tabuladores (`\t`) y ningún punto y coma, el parseador admite tabuladores de forma flexible.
  3. Requiere exactamente 4 campos por línea: `ID; fecha; descripción; valor`.
  4. Valida:
     - `ID`: Cadena no vacía al recortar espacios (`trim()`).
     - `fecha`: Expresión regular `^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$`.
     - `descripción`: Cadena no vacía.
     - `valor`: Cadena convertible a número flotante positivo ($> 0$), sin caracteres alfabéticos.
  5. Si una línea no cumple, se registra en `errores` con su número de línea y causa exacta, sin interrumpir el procesamiento del resto del lote.

---

### 5.3 Etapa 2: `reducirDatosSensibles`

- **Firma:**
  ```typescript
  export function reducirDatosSensibles(
    movimientos: MovimientoCrudo[]
  ): MovimientoSanitizado[];
  ```
- **Reglas Técnicas:**
  1. Aplica la expresión regular de sanitización: `/\d{6,}/g` sobre la `descripcion`.
  2. Sustituye toda secuencia de 6 o más dígitos numéricos consecutivos por el texto `***`.
  3. Conserva `descripcionOriginal` para permitir reversión o edición transparente en la interfaz.
  4. Marca `contieneSecuenciasNumericas = true` si hubo reemplazos.

---

### 5.4 Etapa 3: `clasificarMovimientosLote` (Reglas Fijas Deterministas — CERO IA Externa)

- **Firma:**
  ```typescript
  export function clasificarMovimientosLote(
    movimientos: MovimientoSanitizado[]
  ): MovimientoClasificado[];
  ```
- **Reglas Técnicas:**
  1. **Determinismo y Privacidad Total:** Ningún dato se envía a servicios externos ni modelos LLM.
  2. **Normalización:** La descripción se convierte a minúsculas y se remueven diacríticos/tildes mediante `str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")`.
  3. **Diccionario de Reglas Fijas:** Evaluado en orden de precedencia:

| Frase / Palabra Clave | Tipo | Categoría | Subcategoría | Caso Obligatorio |
| :--- | :---: | :---: | :---: | :--- |
| `fondo de emergencia` | `gasto` | `ahorro_inversion` | `colchon` | **Sí (Prioridad Colchón)** |
| `colchon` | `gasto` | `ahorro_inversion` | `colchon` | **Sí (Prioridad Colchón)** |
| `farmacia` | `gasto` | `esenciales` | `null` | **Sí (Salud Vital)** |
| `urgencia` | `gasto` | `imprevistos` | `null` | **Sí (Contingencia)** |
| `sueldo`, `nomina`, `honorarios`, `jornal`, `pension`, `transferencia recibida`, `consignacion`, `prima` | `ingreso` | `ingreso_ordinario` | `null` | Ingresos |
| `arriendo`, `alquiler`, `hipoteca`, `administracion` | `gasto` | `esenciales` | `null` | Vivienda |
| `acueducto`, `agua`, `luz`, `energia`, `gas`, `internet`, `telefonia` | `gasto` | `esenciales` | `null` | Servicios Domiciliarios |
| `mercado`, `supermercado`, `plaza`, `carniceria` | `gasto` | `esenciales` | `null` | Alimentación básica |
| `transporte`, `metro`, `bus`, `gasolina`, `combustible` | `gasto` | `esenciales` | `null` | Movilidad |
| `drogueria`, `medico`, `eps` | `gasto` | `esenciales` | `null` | Salud |
| `cuota credito`, `tarjeta` | `gasto` | `esenciales` | `null` | Deudas indispensables |
| `cdt`, `fondo indexado`, `inversion`, `fiducia` | `gasto` | `ahorro_inversion` | `otros_ahorros` | Inversión patrimonial |
| `cine`, `teatro`, `restaurante`, `cafeteria`, `cafe`, `bar`, `cerveza`, `suscripcion`, `netflix`, `spotify`, `domicilio`, `rappi`, `uber eats`, `ropa`, `vestuario`, `viaje`, `vacaciones` | `gasto` | `disfrute` | `null` | Ocio y disfrute |
| `plomeria`, `cerrajeria`, `taller mecanico`, `reparacion`, `calamidad`, `urgencia veterinaria` | `gasto` | `imprevistos` | `null` | Averías e imprevistos |

  4. **Reglas de Ambigüedad y Conflictos:**
     - Si la descripción no contiene ninguna palabra clave de la tabla $\rightarrow$ `categoria = 'PENDIENTE'`, `tipo = 'PENDIENTE'`, `palabraClaveCoincidente = null`.
     - Si la descripción contiene múltiples palabras clave que señalan a **categorías distintas** (ej. *«Mercado y restaurante»* $\rightarrow$ Esenciales vs. Disfrute) $\rightarrow$ `categoria = 'PENDIENTE'`, `tipo = 'PENDIENTE'`, `esAmbiguo = true`, listando los conflictos detectados.
     - **Prohibición de Categorización Fantasma:** El motor jamás adivina ni fuerza una categoría.

---

### 5.5 Etapa 4: `verificarControlesLote` (Semáforo de los Cuatro Controles Estrictos)

- **Firma:**
  ```typescript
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
      controlB: DetalleControl; // No duplicidad de IDs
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

  export function verificarControlesLote(
    movimientos: MovimientoClasificado[],
    declarados: ValoresControlDeclarados
  ): ResultadoVerificacionControles;
  ```
- **Lógica de los 4 Controles:**
  1. **Control A (Conteo de Líneas):**
     - Evalúa: $\text{lineasProcesadas} == \text{declarados.cantidad\_movimientos}$.
     - Si falla $\rightarrow$ ROJO: *«Se procesaron {{X}} líneas pero el extracto declara {{N}} movimientos (diferencia: {{X - N}}).»*
  2. **Control B (Unicidad de IDs):**
     - Evalúa: No deben existir `id` duplicados dentro del lote.
     - Si falla $\rightarrow$ ROJO: *«Existen IDs duplicados en el lote: [{{lista_ids}}]. Cada movimiento debe tener un ID único.»*
  3. **Control C (Total IDs Únicos vs Declarada):**
     - Evalúa: $\text{totalIdsUnicos} == \text{declarados.cantidad\_movimientos}$.
     - Si falla $\rightarrow$ ROJO: *«La cantidad de IDs únicos ({{U}}) no coincide con la cantidad declarada ({{N}}).»*
  4. **Control D (Cuadre Matemático Exacto de Sumas):**
     - Compara con tolerancia de centavos ($|\text{calc} - \text{dec}| < 0.01$):
       $$\sum \text{Valor}(\text{tipo} = \text{'ingreso'}) == \text{declarados.total\_ingresos}$$
       $$\sum \text{Valor}(\text{tipo} = \text{'gasto'}) == \text{declarados.total\_gastos}$$
     - Si difiere en ingresos $\rightarrow$ ROJO: *«Descuadre en ingresos: Calculado ${{I_{calc}}}$ vs Declarado ${{I_{dec}}}$ (Diferencia: ${{I_{calc} - I_{dec}}}).»*
     - Si difiere en gastos $\rightarrow$ ROJO: *«Descuadre en gastos: Calculado ${{G_{calc}}}$ vs Declarado ${{G_{dec}}}$ (Diferencia: ${{G_{calc} - G_{dec}}}).»*
     - Si ambos cuadran $\rightarrow$ VERDE.

---

### 5.6 Etapa 5: `resumirLoteImportacion` (Consolidación y Trazabilidad por IDs)

- **Firma:**
  ```typescript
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

  export function resumirLoteImportacion(
    movimientos: MovimientoClasificado[]
  ): ResumenLoteImportacion;
  ```
- **Directrices de Trazabilidad:**
  - Cada categoría incluye el array `idsFuente` con los identificadores exactos que la integran.
  - La interfaz de usuario expone estos IDs de forma interactiva (clic o hover destaca las filas involucradas en la tabla).
  - Tono 100 % neutral: sin adjetivos peyorativos ni presunciones del comportamiento del usuario.

---

### 5.7 Etapa 6: `validarAprobacionLote` (Bloqueo Inmutable y Persistencia Atómica)

- **Firma:**
  ```typescript
  export interface ValidacionAprobacionLote {
    puedeAprobar: boolean;
    motivosBloqueo: string[];
    cantidadPendientes: number;
    controlesEnRojo: string[];
  }

  export function validarAprobacionLote(
    verificacion: ResultadoVerificacionControles,
    movimientos: MovimientoClasificado[]
  ): ValidacionAprobacionLote;
  ```
- **Condiciones Estrictas de Desbloqueo:**
  1. `verificacion.todosValidos === true` (Controles A, B, C y D en VERDE).
  2. `cantidadPendientes === 0` (Ningún movimiento con `categoria === 'PENDIENTE'` o `tipo === 'PENDIENTE'`).
- **Comportamiento Reactivo:** Si la persona usuaria edita en línea una descripción, resuelve un movimiento `PENDIENTE` mediante el desplegable, o ajusta un valor en la tabla, el frontend ejecuta inmediatamente y en memoria:
  $$\text{clasificar} \longrightarrow \text{verificarControlesLote} \longrightarrow \text{resumirLoteImportacion} \longrightarrow \text{validarAprobacionLote}$$
  El botón de aprobación solo pasa de bloqueado a habilitado en el instante en que `puedeAprobar === true`.
- **Persistencia Definitiva:** Al hacer clic en «Aprobar e Importar», los movimientos se envían a `POST /api/movimientos/lote`, persistiendo en el repositorio activo y redirigiendo a «Mi mes».

---

## 6. Especificación de Pantallas y Frontend (Next.js App Router / React)

### 6.1 Layout Persistente (`app/layout.tsx`)
- Encabezado con logotipo «Finanzas Claras», enlaces de navegación principal: «Mi mes», «Importar extracto» y «Diagnóstico».
- Indicador visual del entorno activo (ej. badge discreto: `Modo Local Demostración`).
- Pie de página persistente con el descargo legal obligatorio:  
  *«Orientación general, no asesoría financiera. Las decisiones son tuyas.»*

---

### 6.2 Pantalla «Importar» (`app/importar/page.tsx`)
- **Propósito:** Captura del lote de transacciones en texto plano y de los valores declarados de control del extracto bancario.
- **Componentes y Elementos de Interfaz:**
  1. **Área de Texto de Movimientos (Textarea):**
     - Placeholder explicativo con el formato delimitado:
       ```text
       001; 2026-11-05; Pago nómina quincenal; 1800000
       002; 2026-11-06; Arriendo apto; 800000
       003; 2026-11-08; Supermercado La 14; 220000
       004; 2026-11-10; Aporte fondo de emergencia; 200000
       ```
     - Botón de utilidad: «Pegar ejemplo de prueba» (facilita la experiencia de demostración con datos válidos).
  2. **Bloque de Controles Declarados del Extracto:**
     - Input numérico: *Cantidad de movimientos declarada en el extracto ($N_{declarado}$)*.
     - Input numérico: *Total ingresos declarados ($I_{declarado}$)*.
     - Input numérico: *Total gastos declarados ($G_{declarado}$)*.
  3. **Botón Principal de Acción:**
     - «Procesar y revisar movimientos».
     - Al presionar, ejecuta `parsearLoteTexto`, `reducirDatosSensibles`, `clasificarMovimientosLote`, `verificarControlesLote` y `resumirLoteImportacion` en el estado en memoria de la sesión (React Context / Store) y transiciona hacia `/importar/revision`.

---

### 6.3 Pantalla «Revisar y Aprobar» (`app/importar/revision/page.tsx`)
- **Propósito:** Supervisión humana total, resolución de movimientos pendientes, inspección del semáforo de 4 controles, verificación de trazabilidad por IDs y aprobación definitiva.
- **Componentes y Elementos de Interfaz:**
  1. **Semáforo de los Cuatro Controles (Tarjeta Superior de Integridad):**
     - Grid de 4 tarjetas visuales de estado:
       - **Control A (Líneas):** Badge Verde (OK) o Rojo con diferencia exacta.
       - **Control B (Unicidad IDs):** Badge Verde (OK) o Rojo con lista de duplicados.
       - **Control C (IDs Únicos vs Declarado):** Badge Verde (OK) o Rojo.
       - **Control D (Sumas exactas):** Badge Verde (OK) o Rojo indicando diferencia en dinero:  
         *«Descuadre en gastos: Calculado $1.250.000 vs Declarado $1.230.000 (Diferencia: +$20.000).»*
  2. **Banner Preventivo de Privacidad y Nombres Propios:**
     - Notificación destacada:
       > [!IMPORTANT]
       > *«Protege tu privacidad: Las secuencias de 6 o más dígitos fueron enmascaradas con '***'. Si alguna descripción contiene nombres propios, empresas o datos que prefieras no ver, haz clic sobre el texto para editarlo libremente.»*
  3. **Tabla Interactiva de Movimientos:**
     - Columnas: `Línea`, `ID`, `Fecha`, `Descripción (Editable en línea)`, `Tipo`, `Categoría (Selector)`, `Palabra Clave`, `Estado`.
     - **Edición en línea:** Cada celda de descripción permite edición directa (*inline editing*).
     - **Resolución de PENDIENTES:** Las filas con `PENDIENTE` se destacan con fondo ámbar suave. El selector desplegable permite asignar la categoría correcta (`Esenciales`, `Ahorro (Colchón)`, `Ahorro (Otros)`, `Disfrute`, `Imprevistos`). Si existió coincidencia de palabra clave pero hubo conflicto, se muestra una etiqueta informativa de sugerencia.
  4. **Panel de Resumen Financiero con Trazabilidad por IDs:**
     - Bloques de resumen: Ingresos, Gastos Esenciales, Colchón de Emergencias, Otros Ahorros, Disfrute, Imprevistos y Saldo Libre.
     - **Trazabilidad Auditable:** Al lado de cada categoría figura la lista de IDs fuente (ej. *«4 movimientos: IDs 002, 003, 007, 012»*). Al interactuar con la lista de IDs, la tabla enfoca o resalta visualmente dichas transacciones.
  5. **Barra Inferior de Acción y Bloqueo:**
     - **Botón «Aprobar e Importar Definitivamente»:**
       - Bloqueado y deshabilitado (`disabled`) si `puedeAprobar === false`.
       - Junto al botón se expone el texto explicativo: *«Botón bloqueado: Corrige los {{X}} movimientos pendientes y subsana los controles en rojo para poder importar.»*
       - En cuanto todos los controles estén en verde y los pendientes sean cero, el botón se activa con estilo primario accesible.
       - Al hacer clic: envía el lote a `POST /api/movimientos/lote`, almacena en el repositorio y navega a `/mi-mes` con mensaje toast de éxito.

---

### 6.4 Pantalla Consolidada «Mi mes» (`app/mi-mes/page.tsx` o integrada en `/movimientos`)
- **Propósito:** Vista de control integral del mes seleccionado.
- **Componentes y Elementos de Interfaz:**
  1. **Selector de Período:** Selector mensual (`YYYY-MM`).
  2. **Tarjeta de Diagnóstico y Meses de Resguardo del Colchón:**
     - Indicador destacado: **Meses de Cobertura Esencial que Cubre el Colchón** ($\text{Colchón} / G_{esenciales}$).
     - Hito del colchón activo: Micro-Colchón, Colchón Base, Colchón Robusto.
     - Mensaje empático constructivo (libre de juicios y sin alarmas peyorativas si el colchón está en cero).
  3. **Tarjetas de Balance del Mes (KPIs):**
     - Total Ingresos, Total Gastos y Saldo Libre (o déficit con aviso constructivo).
  4. **Accesos Rápidos de Carga:**
     - Botón primario: «Importar lote del mes» $\rightarrow$ Redirige a `/importar`.
     - Botón secundario: «Registrar movimiento individual» (abre formulario modal o acordeón).
  5. **Listado Cronológico de Movimientos:**
     - Tabla completa de transacciones del mes registradas en el repositorio.
     - Badges cromáticos accesibles por categoría y distintivo de protección `[ 🛡️ Colchón ]`.
     - Botón para eliminar transacciones individuales.

---

### 6.5 Pantalla de Diagnóstico Presupuestal (`app/diagnostico/page.tsx`)
- Detalle integral de la evaluación 50/30/20.
- Barras de progreso de cumplimiento de metas y recomendaciones inteligentes sobre priorización de micro-colchón antes de amortizar deudas de alto interés.

---

## 7. Especificaciones de Seguridad y Privacidad

1. **Cumplimiento del Principio de Mínima Recopilación:**
   - Queda totalmente prohibido añadir columnas, campos o propiedades relativas a: cédula/DNI, bancos, números de cuenta, tarjetas, empleadores o saldos bancarios externos.
2. **Sanitización de Datos de Transacciones:**
   - La función `reducirDatosSensibles` garantiza que secuencias numéricas de 6 o más dígitos sean enmascaradas antes de que el usuario apruebe su guardado.
3. **Aislamiento Multi-inquilino (Preparado para Etapa 2):**
   - En la Etapa 2, todas las tablas de Supabase cuentan con RLS habilitado y políticas vinculadas a `auth.uid() = user_id`. La clave `service_role` jamás se expone al cliente.
4. **Validación Exhaustiva con Zod:**
   - Todos los datos recibidos en endpoints se parsean con esquemas rigurosos en `lib/validations/`.

---

## 8. Plan de Trabajo Estructurado por Roles (Backlog Técnico Secuenciado)

```mermaid
flowchart TD
    subgraph S1 ["Etapa 1: Modo Local de Demostración"]
        BE_Repo["backend: IMovimientosRepository y LocalMovimientosRepository"]
        BE_Funcs["backend: Motor lib/importacion/ (6 funciones puras)"]
        BE_Diag["backend: calcularDiagnostico con Meses de Resguardo"]
        BE_API["backend: Route Handlers /api/movimientos y /api/movimientos/lote"]
        
        FE_Lay["frontend: Layout accesible con Disclaimer legal"]
        FE_Imp["frontend: Pantalla /importar"]
        FE_Rev["frontend: Pantalla /importar/revision (Semáforo + Edición + Bloqueo)"]
        FE_Mes["frontend: Pantalla «Mi mes» (/mi-mes)"]
        
        QA_Funcs["pruebas: Tests unitarios de las 6 etapas de importación"]
        QA_Repo["pruebas: Tests LocalMovimientosRepository"]
        QA_Diag["pruebas: Tests Meses de Resguardo y tono empático"]
        QA_UI["pruebas: Tests de integración del semáforo y bloqueo reactivo"]
    end

    subgraph S2 ["Etapa 2: Conexión Supabase (Fase Futura)"]
        BD_DDL["base-datos: Migración SQL DDL con subcategoría y RLS"]
        BE_Supa["backend: SupabaseMovimientosRepository"]
    end

    BE_Repo --> BE_API
    BE_Funcs --> FE_Imp
    BE_Funcs --> FE_Rev
    BE_Diag --> FE_Mes
    BE_API --> FE_Mes
    FE_Imp --> FE_Rev --> FE_Mes

    BE_Funcs --> QA_Funcs
    BE_Repo --> QA_Repo
    BE_Diag --> QA_Diag
    FE_Rev --> QA_UI
```

---

### Rol: `backend`
- [ ] **Tarea BE-1 (Repositorio Local):** Crear la interfaz `IMovimientosRepository` en `lib/repositorio/movimientos.repo.ts` y la implementación `LocalMovimientosRepository` en `lib/repositorio/local-movimientos.repo.ts` con store en memoria y seed inicial de prueba, permitiendo operar sin conexión a Supabase ni autenticación.
- [ ] **Tarea BE-2 (Factoría de Inyección):** Implementar `getMovimientosRepository()` en `lib/repositorio/factory.ts` que resuelva el repositorio activo según la variable de entorno `DATA_SOURCE_MODE`.
- [ ] **Tarea BE-3 (Etapa 1 Importación - Parseo):** Implementar la función pura `parsearLoteTexto` en `lib/importacion/parseador.ts` para interpretar líneas `ID; fecha; descripción; valor`, capturar valores de control declarados del extracto y reportar errores de sintaxis línea por línea.
- [ ] **Tarea BE-4 (Etapa 2 Importación - Reducción de Datos):** Implementar la función pura `reducirDatosSensibles` en `lib/importacion/sanitizador.ts` que enmascare con `***` cualquier secuencia de 6 o más dígitos consecutivos en la descripción.
- [ ] **Tarea BE-5 (Etapa 3 Importación - Clasificación Determinista):** Implementar `clasificarMovimientosLote` en `lib/importacion/clasificador.ts` evaluando la tabla cerrada de reglas por palabras clave (CERO IA), asignando categoría, subcategoría (`colchon` / `otros_ahorros`), o marcando `PENDIENTE` ante falta de regla o ambigüedad/conflicto múltiple.
- [ ] **Tarea BE-6 (Etapa 4 Importación - Verificación de Controles):** Implementar `verificarControlesLote` en `lib/importacion/verificador.ts` evaluando los 4 controles matemáticos (Control A: conteo de líneas, Control B: unicidad de IDs, Control C: total IDs únicos, Control D: cuadre exacto de ingresos y gastos) retornando estados VERDE/ROJO y diferencias numéricas exactas.
- [ ] **Tarea BE-7 (Etapa 5 Importación - Resumen y Trazabilidad):** Implementar `resumirLoteImportacion` en `lib/importacion/resumen.ts` agrupando montos por categoría con listas explícitas de `idsFuente` por cada rubro.
- [ ] **Tarea BE-8 (Etapa 6 Importación - Validación de Aprobación):** Implementar `validarAprobacionLote` en `lib/importacion/validador.ts` que verifique que los 4 controles estén en verde y no existan movimientos en estado `PENDIENTE`.
- [ ] **Tarea BE-9 (Métrica de Meses de Resguardo del Colchón):** Actualizar `lib/diagnostico.ts` para calcular formalmente los `Meses de Resguardo` ($\text{Colchón Acumulado} / G_{esenciales}$), incorporando las 4 fases y los textos empáticos sin juicios.
- [ ] **Tarea BE-10 (Route Handlers en Modo Local):** Implementar los Route Handlers `GET /api/movimientos`, `POST /api/movimientos`, `POST /api/movimientos/lote`, `DELETE /api/movimientos/[id]` y `GET /api/diagnostico` integrados con `getMovimientosRepository()`.

---

### Rol: `frontend`
- [ ] **Tarea FE-1 (Layout y Descargo Legal):** Crear el layout base (`app/layout.tsx`) con navegación accesible («Mi mes», «Importar», «Diagnóstico»), indicador de Modo Local y el descargo legal persistente en el pie de página: *«Orientación general, no asesoría financiera. Las decisiones son tuyas.»*.
- [ ] **Tarea FE-2 (Pantalla Importar `/importar`):** Construir `app/importar/page.tsx` con textarea para pegar lote delimitado, inputs numéricos para los tres valores de control del extracto ($N_{declarado}$, $I_{declarado}$, $G_{declarado}$), botón de carga de ejemplo de demostración y botón de procesamiento hacia la revisión.
- [ ] **Tarea FE-3 (Gestión de Estado de Importación):** Crear el hook/contexto en cliente (`lib/context/importacion-context.tsx`) para mantener los movimientos en memoria de navegador entre las etapas 1 a 6 sin persistencia anticipada en base de datos.
- [ ] **Tarea FE-4 (Pantalla Revisar y Aprobar `/importar/revision`):** Construir `app/importar/revision/page.tsx` con:
  - Semáforo visual de los 4 controles con reporte detallado de discrepancias en rojo.
  - Banner preventivo sobre privacidad y nombres propios.
  - Tabla interactiva con edición en línea de descripciones (*inline editing*).
  - Selectores desplegables para categorizar movimientos `PENDIENTE`.
  - Desglose de resumen financiero con trazabilidad interactiva por lista de IDs.
  - Botón de aprobación con bloqueo inmutable mientras existan controles en rojo o pendientes.
- [ ] **Tarea FE-5 (Pantalla «Mi mes» `/mi-mes`):** Construir la vista de control integral con selector de mes, tarjeta destacada con los Meses de Resguardo del colchón y mensajes constructivos, tarjetas de KPIs de balance y listado cronológico de movimientos.
- [ ] **Tarea FE-6 (Pantalla Diagnóstico `/diagnostico`):** Actualizar la vista de diagnóstico presupuestal 50/30/20 reflejando la subcategoría independiente del colchón.

---

### Rol: `pruebas`
- [ ] **Tarea QA-1 (Tests Unitarios Motor de Importación):** Crear suite de pruebas exhaustivas (`tests/unit/importacion.test.ts`) cubriendo:
  - Parseo correcto de líneas `ID; fecha; descripción; valor` y detección de líneas con errores.
  - Enmascaramiento de secuencias numéricas $\ge 6$ dígitos a `***` por `reducirDatosSensibles`.
  - Clasificación determinista con palabras clave de la tabla (incluyendo `fondo de emergencia` $\rightarrow$ `colchon`, `farmacia` $\rightarrow$ `esenciales`, `urgencia` $\rightarrow$ `imprevistos`).
  - Detección de casos `PENDIENTE` ante descripciones desconocidas o con conflictos múltiples contradictorios.
  - Evaluación exacta de los Controles A, B, C y D en `verificarControlesLote` ante lotes cuadrados y lotes con descuadres.
  - Consolidación de resumen con trazabilidad exacta de `idsFuente`.
  - Bloqueo estricto en `validarAprobacionLote` si hay un control en rojo o un movimiento pendiente.
- [ ] **Tarea QA-2 (Tests Repositorio Local):** Crear pruebas unitarias (`tests/unit/local-repo.test.ts`) para `LocalMovimientosRepository` validando listado por mes, persistencia individual, persistencia en lote y eliminación.
- [ ] **Tarea QA-3 (Tests Meses de Resguardo Colchón):** Crear pruebas unitarias (`tests/unit/colchon-resguardo.test.ts`) validando:
  - Cobertura de 0 meses $\rightarrow$ texto empático sin alarmas peyorativas.
  - Cobertura parcial ($< 1$ mes), base ($1$ a $3$ meses) y robusta ($\ge 3$ meses).
  - Caso borde sin gastos esenciales registrados ($G_{esenciales} = 0$).
- [ ] **Tarea QA-4 (Tests de Integración UI):** Diseñar pruebas de componentes e integración para el semáforo de revisión y la activación reactiva del botón de aprobación tras resolver el último pendiente.

---

### Rol: `base-datos` (Preparación para Etapa 2)
- [ ] **Tarea BD-1:** Mantener el script de migración SQL (`supabase/migrations/001_initial_schema.sql`) actualizado con el enumerado `subcategoria_movimiento` (`colchon`, `otros_ahorros`), restricciones de validación y políticas RLS.
- [ ] **Tarea BD-2:** Preparar el script de seed de datos (`supabase/seed.sql`) alineado con los datos de prueba del repositorio local para una transición transparente.
