# Reglas de Negocio y Lógica Financiera — «Finanzas Claras»

> **Descargo de Responsabilidad Obligatorio:**  
> *«Orientación general, no asesoría financiera. Las decisiones son tuyas.»*  
> Este mensaje debe mostrarse de manera visible y destacada en todas las interfaces de diagnóstico y resumen económico de la aplicación.

---

## Historial de Cambios

| Fecha | Versión | Responsable | Descripción y Justificación del Cambio |
| :--- | :--- | :--- | :--- |
| 2026-11-26 | 1.2 | Especialista de Negocio y Finanzas Personales | **Incorporación del Flujo de Importación de Movimientos en Seis Etapas:**<br>1. Definición detallada del flujo secuencial con estricta supervisión humana: Recibir, Reducir Datos, Clasificar, Verificar, Resumir y Revisar/Aprobar.<br>2. Reglas de sanitización automática de privacidad (enmascaramiento de $\ge 6$ dígitos) y advertencia de nombres propios con edición libre.<br>3. Motor determinista de clasificación por reglas fijas de palabras clave (CERO IA externa) con tratamiento obligatorio de ambigüedades como `PENDIENTE`.<br>4. Los cuatro controles matemáticos estrictos de calidad contable (A, B, C y D) frente a valores declarados del extracto.<br>5. Generación de resumen financiero con trazabilidad auditable id-por-id y neutralidad ética.<br>6. Soberanía humana innegociable: principio de no persistencia previa, recálculo reactivo, prohibición de ajustes forzados y bloqueo estricto ante pendientes o errores.<br>7. Análisis crítico exhaustivo sobre **a quién le puede fallar cada una de las reglas de importación**. |
| 2026-11-26 | 1.1 | Especialista de Negocio y Finanzas Personales | **Independización del Colchón y Métrica de Cobertura Esencial:**<br>1. Formalización del «Colchón (fondo de emergencia)» como subcategoría visible e independiente dentro de «Ahorro e Inversión», diferenciada nítidamente de «Otros ahorros e inversiones».<br>2. Definición matemática y funcional de la métrica de **Meses de Cobertura de Gastos Esenciales** ($\text{Colchón Acumulado} / G_{esenciales}$), con directrices de experiencia de usuario y tono 100 % empáticos, constructivos y sin juicios, especialmente para usuarios que inician con 0 meses.<br>3. Incorporación del análisis crítico de vulnerabilidad sobre **a quién le puede fallar la medición de meses de cobertura del colchón** (gastos esenciales atípicos/volátiles, personas sin capital previo, ingresos irregulares e inflación). |
| 2026-11-26 | 1.0 | Especialista de Negocio y Finanzas Personales | Creación inicial de las reglas de negocio, formulación del modelo presupuestario adaptado (50/30/20), taxonomía de categorías, lógica de diagnóstico mensual y alineación estricta con los principios de privacidad y mínima recolección de datos de [AGENTS.md](file:///c:/Users/andres.quintero/Downloads/PROYECTOS/AGENTS.md). |

---

## 1. Propósito y Filosofía del Modelo

El propósito de **«Finanzas Claras»** es brindar a cualquier persona u hogar —sin importar su nivel socioeconómico, formalidad laboral o nivel de ingresos— una herramienta transparente, empática, libre de juicios y sin recolección de datos sensibles, que transforme registros cotidianos de ingresos y gastos en un diagnóstico financiero comprensible, digno y accionable.

La Versión 1 del motor de diagnóstico adapta la regla clásica presupuestaria (50/30/20) bajo un enfoque humano, realista y progresivo:
1. **Esenciales:** Máximo el **50 %** de los ingresos.
2. **Ahorro e Inversión («Págate primero»):** Mínimo el **20 %** de los ingresos, con **prioridad y visibilidad independiente para el Colchón de Seguridad** frente a otras metas de ahorro o inversión patrimonial.
3. **Disfrute:** Máximo el **30 %** de los ingresos.
4. **Imprevistos:** Reconocidos como una categoría operativa de gasto que impacta directamente el saldo libre del período.
5. **Saldo Libre:** Diferencia neta entre los ingresos del mes y la totalidad de los gastos.

---

## 2. Requerimientos de Datos Mínimos y Privacidad

En estricto cumplimiento del principio de mínima recopilación estipulado en [AGENTS.md](file:///c:/Users/andres.quintero/Downloads/PROYECTOS/AGENTS.md), el motor de diagnóstico solo requiere los siguientes campos por cada transacción:

| Campo | Tipo | Obligatorio | Descripción / Valores permitidos |
| :--- | :--- | :--- | :--- |
| `id` | String | Sí | Identificador alfanumérico único por movimiento dentro del lote (ej. `001`, `TX-104`). |
| `fecha` | Date (YYYY-MM-DD) | Sí | Determina el mes calendario de imputación del movimiento. |
| `tipo` | String / Enum | Sí | `ingreso` o `gasto`. |
| `categoria` | String / Enum | Sí | `esenciales`, `ahorro_inversion`, `disfrute`, `imprevistos`. |
| `subcategoria` | String / Enum | Condicional | Para la categoría `ahorro_inversion`, es obligatoria para garantizar la independencia del Colchón: `colchon` (Fondo de emergencia) o `otros_ahorros` (Otras metas o inversiones). Para las demás categorías, es opcional o nulo. |
| `valor` | Numérico positivo ($> 0$) | Sí | Monto en la moneda local del usuario. |
| `descripcion` | String | No | Texto libre y breve opcional de uso exclusivo para el usuario (máx. 100 caracteres), sanitizado de secuencias numéricas sensibles. |

> [!IMPORTANT]
> **Datos Prohibidos:** El sistema nunca solicitará, procesará ni almacenará números de cuenta, entidades bancarias, números de tarjeta, documentos de identidad, saldos bancarios reales ni razones sociales de empleadores. Toda métrica se calcula exclusivamente a partir de los registros voluntarios ingresados por la persona usuaria.

---

## 3. Taxonomía y Clasificación de Movimientos

Para garantizar cálculos consistentes, cada movimiento registrado debe pertenecer a un tipo, categoría y subcategoría normalizada.

### 3.1 Ingresos
Todo dinero que entra efectivamente a la disponibilidad del usuario en el mes analizado:
- **Ingresos ordinarios:** Sueldo, salario, honorarios, jornal, pensión, ingresos por ventas recurrentes del negocio o actividad independiente.
- **Ingresos extraordinarios:** Bonificaciones, primas, horas extras, subsidios estatales, regalos en dinero, devoluciones o ventas ocasionales de bienes.

### 3.2 Categorías de Gasto

#### Categoría A: Esenciales (Meta sugerida: $\le 50\%$ de los ingresos)
Son aquellos compromisos que cubren las necesidades básicas de subsistencia y obligaciones contractuales indispensables. Si no se pagan, se pone en riesgo el bienestar, el techo, la salud o la estabilidad jurídica/financiera de la familia.
- **Vivienda:** Canon de arrendamiento, cuota hipotecaria, cuota de administración del edificio o conjunto.
- **Mercado (Alimentación y Aseo):** Compras de supermercado, plaza de mercado, carnicería, artículos de aseo personal y del hogar. *(Nota: Excluye comidas en restaurantes o domicilios por ocio).*
- **Transporte:** Pasajes de transporte público (metro, bus, colectivo), gasolina de vehículos usados para trabajo/movilidad diaria, mantenimiento preventivo indispensable.
- **Servicios:** Servicios públicos domiciliarios (agua, luz, gas natural), internet domiciliario esencial, plan básico de telefonía celular.
- **Salud:** Medicamentos periódicos, citas médicas copago, cuotas moderadoras, póliza de salud básica, tratamientos médicos obligatorios.
- **Deudas:** Cuotas mínimas mensuales de tarjetas de crédito, créditos de consumo, libranzas o préstamos personales.

#### Categoría B: Ahorro e Inversión («Págate Primero») (Meta sugerida: $\ge 20\%$ de los ingresos)
Fondos conscientemente apartados para el bienestar futuro, resiliencia económica o crecimiento patrimonial. Para evitar que el fondo de emergencia se confunda con metas de consumo o proyectos a largo plazo, este bloque se divide formalmente en dos subcategorías visibles e independientes:

1. **Subcategoría B.1: «Colchón (fondo de emergencia)» — Subcategoría Visible e Independiente:**
   - **Naturaleza:** Dinero blindado de alta liquidez y disponibilidad inmediata.
   - **Objetivo exclusivo:** Actuar como red de protección ante dos contingencias severas:
     1. Pérdida intempestiva de empleo, suspensión salarial o caída abrupta en los ingresos del negocio independiente.
     2. Emergencias graves que no admiten aplazamiento (salud urgente no cubierta, calamidad familiar o avería crítica para trabajar).
   - **Regla de Prioridad:** Es el primer hito financiero que debe construirse antes de comprometer fondos en metas secundarias o inversiones de riesgo.
   - **Visualización en interfaz:** Debe figurar con tarjeta propia, saldo acumulado independiente y métrica de meses de cobertura esencial, separado de cualquier otra meta.

2. **Subcategoría B.2: «Otros ahorros e inversiones»:**
   - **Naturaleza:** Ahorros con propósito específico o inversión patrimonial.
   - **Objetivos:** Metas familiares planeadas (educación, enganche de vivienda, vacaciones planificadas, reformas del hogar) o vehículos de inversión a mediano/largo plazo (CDTs, fondos indexados, aportes voluntarios a pensión).

#### Categoría C: Disfrute (Meta sugerida: $\le 30\%$ de los ingresos)
Gastos orientados a la recreación, ocio, bienestar emocional, estilo de vida y gratificación inmediata.
- Salidas a comer, restaurantes, bares, cafeterías, domicilios de comida rápida.
- Entretenimiento y cultura: Cines, conciertos, suscripciones de streaming (Netflix, Spotify, videojuegos), eventos recreativos.
- Cuidado personal no esencial: Salones de belleza, spas, compras de vestuario por gusto o moda.
- Viajes recreativos y pasatiempos.

#### Categoría D: Imprevistos (Control reactivo)
Gastos inesperados ocurridos en el mes que deben atenderse de inmediato:
- Reparaciones urgentes del hogar (daño de tubería, cerrajería, electrodoméstico indispensable descompuesto).
- Reparación mecánica imprevista del vehículo de trabajo/movilidad.
- Urgencias médicas de mascotas.
- Medicamentos extraordinarios por enfermedad aguda o accidente menor.

---

## 4. La Regla del «Colchón»: Definición, Metas y Métrica de Cobertura

### 4.1 ¿Qué es el Colchón en lenguaje cercano?
El **Colchón** es el «oxígeno financiero» del hogar. No es un ahorro para vacaciones ni dinero estéril; es el amortiguador indispensable para no caer en deudas asfixiantes, créditos rotativos o préstamos informales de usura («gota a gota») cuando la vida se complica.

### 4.2 Metas Recomendadas del Colchón (Enfoque Progresivo por Fases)
El valor objetivo del colchón no se fija en función del ingreso, sino de los **gastos esenciales mensuales** ($G_{esenciales}$), garantizando la supervivencia digna del hogar:

```mermaid
flowchart LR
    A["Fase 1: Micro-Colchón<br>(1 a 2 semanas esenciales)"] --> B["Fase 2: Colchón Base<br>(1 a 3 meses esenciales)"]
    B --> C["Fase 3: Colchón Robusto<br>(3 a 6 meses esenciales)"]
```

1. **Fase 1 — Micro-Colchón de Arranque:**  
   - **Meta:** Cubrir entre 1 y 2 semanas de comida y servicios básicos (o un monto alcanzable de arranque, ej. \$300.000 a \$600.000 COP).
   - **Propósito:** Amortiguar imprevistos menores sin desbaratar el mes ni endeudarse.
2. **Fase 2 — Colchón Base:**  
   - **Meta:** Cubrir de **1 a 3 meses de gastos esenciales** ($1 \times G_{esenciales}$ a $3 \times G_{esenciales}$).
   - **Propósito:** Ofrecer respaldo para buscar empleo o superar una baja temporal de ventas sin desesperación.
3. **Fase 3 — Colchón Robusto:**  
   - **Meta:** Cubrir de **3 a 6 meses de gastos esenciales** (hasta 6 meses en trabajadores independientes o con dependientes a cargo).
   - **Propósito:** Blindaje integral y tranquilidad para negociar condiciones laborales justas.

### 4.3 Métrica de Meses de Gastos Esenciales que Cubre el Colchón («Meses de Resguardo»)

La aplicación calcula y visualiza de manera destacada e independiente el indicador de respaldo real del hogar:

$$\text{Meses de Resguardo} = \frac{\text{Colchón Acumulado}}{G_{esenciales}}$$

Donde:
- **Colchón Acumulado:** Suma acumulada de todos los movimientos registrados con `categoria = 'ahorro_inversion'` y `subcategoria = 'colchon'`, descontando retiros o usos justificados del colchón registrados por el usuario.
- **$G_{esenciales}$:** Monto total de gastos esenciales del mes analizado (o el promedio de los últimos 3 meses cuando exista historial, para evitar distorsiones por meses atípicos).

#### Reglas de Cálculo e Interpretación Empática:
1. **Caso 0 Meses ($\text{Colchón Acumulado} = 0$):**
   - **Resultado:** $0.0 \text{ meses}$.
   - **Enfoque de UX y Tono:** **100 % libre de juicios, respetuoso y motivador.** La aplicación **jamás** debe mostrar indicadores en rojo de alarma, signos de peligro ni términos peyorativos («vulnerable», «insuficiente», «reprobado»).
   - **Mensaje constructivo:** *«Tu punto de partida está aquí. Todo gran colchón empieza con un primer paso. Cuando tus cuentas del mes dejen un margen, aparta una cantidad pequeña para inaugurar tu fondo de protección.»*
2. **Caso Cobertura Parcial ($0 < \text{Meses} < 1$):**
   - Resalta el avance con orgullo: *«Llevas {{meses}} meses ({{dias}} días) de tus gastos esenciales cubiertos. Tu micro-colchón ya te protege ante contingencias menores.»*
3. **Caso Cobertura Base ($1 \le \text{Meses} < 3$):**
   - Reconoce la estabilidad alcanzada: *«¡Gran respaldo! Tienes cubiertos {{meses}} meses de lo indispensable. Cuentas con un escudo sólido ante imprevistos laborales.»*
4. **Caso Cobertura Robusta ($\text{Meses} \ge 3$):**
   - Reconoce la solidez financiera: *«Excelente tranquilidad: Cuentas con {{meses}} meses de gastos esenciales en reserva. Tu hogar goza de alta autonomía y resiliencia.»*
5. **Caso Borde ($G_{esenciales} = 0$ en el mes analizado):**
   - Si no se han registrado gastos esenciales aún en el período, la métrica permanece en estado `PENDIENTE_GASTOS` con el texto: *«Registra tus gastos esenciales para calcular cuántos meses de resguardo cubre tu colchón.»*

---

## 5. Algoritmo y Reglas del Diagnóstico Financiero (Versión 1)

El diagnóstico se evalúa por **mes calendario** sobre los registros de ese período.

### 5.1 Fórmulas Base
Sea un mes $M$:
1. **Total Ingresos:**  
   $$I_{total} = \sum \text{Valor}(\text{tipo} = \text{'ingreso'})$$
2. **Total Gastos por Categoría y Subcategoría:**  
   $$G_{esenciales} = \sum \text{Valor}(\text{categoria} = \text{'esenciales'})$$  
   $$G_{colchon} = \sum \text{Valor}(\text{categoria} = \text{'ahorro\_inversion'} \land \text{subcategoria} = \text{'colchon'})$$  
   $$G_{otros\_ahorros} = \sum \text{Valor}(\text{categoria} = \text{'ahorro\_inversion'} \land \text{subcategoria} = \text{'otros\_ahorros'})$$  
   $$G_{ahorro} = G_{colchon} + G_{otros\_ahorros}$$  
   $$G_{disfrute} = \sum \text{Valor}(\text{categoria} = \text{'disfrute'})$$  
   $$G_{imprevistos} = \sum \text{Valor}(\text{categoria} = \text{'imprevistos'})$$
3. **Total Gastos del Mes:**  
   $$G_{total} = G_{esenciales} + G_{ahorro} + G_{disfrute} + G_{imprevistos}$$
4. **Saldo Libre:**  
   $$SaldoLibre = I_{total} - G_{total}$$

### 5.2 Evaluación de Porcentajes sobre Ingresos
Si $I_{total} > 0$:
- $\% Esenciales = \left( \frac{G_{esenciales}}{I_{total}} \right) \times 100$
- $\% Ahorro = \left( \frac{G_{ahorro}}{I_{total}} \right) \times 100$ (con desglose visible: $\% Colchón$ y $\% Otros Ahorros$)
- $\% Disfrute = \left( \frac{G_{disfrute}}{I_{total}} \right) \times 100$
- $\% Imprevistos = \left( \frac{G_{imprevistos}}{I_{total}} \right) \times 100$

### 5.3 Estados de la Evaluación

```mermaid
flowchart TD
    A[Inicio Cálculo Mensual] --> B{¿I_total > 0?}
    B -- No --> C[Estado: PENDIENTE]
    B -- Sí --> D[Calcular Porcentajes, Saldo Libre y Cobertura Colchón]
    D --> E{¿Saldo Libre < 0?}
    E -- Sí --> F[Estado General: DÉFICIT]
    E -- No --> G{¿Esenciales <= 50% && Ahorro >= 20% && Disfrute <= 30%?}
    G -- Sí --> H[Estado General: EQUILIBRADO / SALUDABLE]
    G -- No --> I[Estado General: EN AJUSTE]
```

#### Reglas de Decisión:
1. **Escenario Sin Ingresos Registrados:** Si $I_{total} = 0$, el estado general es `PENDIENTE`. No se calculan porcentajes.
2. **Escenario de Saldo Libre Negativo (Déficit):** Si $SaldoLibre < 0$, se activa la **Alerta de Déficit**.
3. **Escenario de Cumplimiento de Metas:**
   - **Esenciales:** $\le 50\%$ (Ideal), entre $51\%$ y $65\%$ (Alerta moderada), $> 65\%$ (Sobrecarga de gastos fijos).
   - **Ahorro e Inversión:** $\ge 20\%$ (Meta cumplida), entre $1\%$ y $19\%$ (Ahorro parcial), $0\%$ (Ahorro nulo). Se resalta individualmente la porción destinada a `colchon`.
   - **Disfrute:** $\le 30\%$ (Dentro de rango), $> 30\%$ (Excedido).

---

## 6. Flujo de Importación de Movimientos del Mes (Seis Etapas con Estricta Revisión Humana)

Para permitir que los usuarios carguen sus movimientos de forma ágil sin comprometer su privacidad ni la fidelidad de sus cuentas, «Finanzas Claras» define un **flujo cerrado de seis etapas**. El diseño operativo garantiza que la persona usuaria mantenga el control total y la soberanía sobre sus datos antes de que cualquier movimiento sea almacenado.

### 6.1 Tabla Resumen del Flujo de Importación

| Etapa | Nombre de la Etapa | Entrada Principal | Salida Producida | Responsable Principal |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **RECIBIR** | Texto pegado en área de texto (un movimiento por línea: `ID; fecha; descripción; valor`) y valores de control declarados del extracto bancario ($N_{declarado}$, $I_{declarado}$, $G_{declarado}$). | Lote de texto crudo segmentado por líneas y valores declarados de control en memoria. | **Usuario** |
| **2** | **REDUCIR DATOS** | Texto crudo de movimientos con posibles datos personales o números bancarios en la descripción. | Movimientos con descripciones sanitizadas (enmascaramiento automático de secuencias $\ge 6$ dígitos) y advertencia visible para edición manual de nombres propios. | **Sistema** (enmascara) y **Usuario** (revisa nombres) |
| **3** | **CLASIFICAR** | Movimientos sanitizados con descripciones depuradas. | Asignación determinista de `tipo`, `categoria`, `subcategoria` y `palabra_clave_coincidente` mediante reglas fijas locales (**CERO IA externa**). Estado `PENDIENTE` ante ambigüedad o ausencia de regla. | **Sistema** |
| **4** | **VERIFICAR** | Movimientos clasificados y valores de control declarados del extracto. | Semáforo de verificación de 4 controles matemáticos estrictos (A, B, C y D) con reporte visible de discrepancias exactas (Verde / Rojo). | **Sistema** |
| **5** | **RESUMIR** | Movimientos que superaron la verificación y clasificaciones asignadas. | Resumen consolidado de ingresos, gastos por categoría y saldo libre, acompañado de la trazabilidad auditable id-por-id sin juicios morales. | **Sistema** |
| **6** | **REVISAR Y APROBAR** | Resumen financiero, semáforo de 4 controles en verde y lista de movimientos sin ningún estado `PENDIENTE`. | Confirmación voluntaria explícita del usuario y persistencia definitiva del lote en la base de datos (o almacén local). | **Usuario** |

```mermaid
flowchart TD
    E1["1. RECIBIR<br>(Lote de texto + Control extracto)"] --> E2["2. REDUCIR DATOS<br>(Filtro de 6+ dígitos + Revisión nombres)"]
    E2 --> E3["3. CLASIFICAR<br>(Reglas fijas por palabras clave / CERO IA)"]
    E3 --> E4["4. VERIFICAR<br>(4 Controles matemáticos A, B, C, D)"]
    E4 --> E5["5. RESUMIR<br>(Agrupación por categorías con trazabilidad de IDs)"]
    E5 --> E6{"6. ¿4 Controles OK && Cero Pendientes?"}
    E6 -- No --> B["Bloqueo de Aprobación<br>(Botón deshabilitado hasta corrección manual)"]
    B --> E3
    E6 -- Sí --> A["Botón APROBAR Habilitado<br>(Usuario autoriza persistencia en BD)"]
```

---

### 6.2 Detalle Operativo de las Seis Etapas

#### ETAPA 1: RECIBIR
1. **Entrada de Texto Crudo:**
   - La persona pega el bloque de movimientos en un área de texto multilinea.
   - Cada movimiento debe ocupar exactamente una línea, con campos delimitados obligatoriamente por punto y coma (`;`):
     ```text
     ID; fecha; descripción; valor
     ```
   - **Formato de los campos por línea:**
     - `ID`: Código identificador alfanumérico único dentro del lote (ej. `001`, `TX-104`).
     - `fecha`: Fecha de la transacción en formato estándar `AAAA-MM-DD` (ej. `2026-11-05`).
     - `descripción`: Breve texto que explica el concepto o establecimiento de la transacción (ej. `Pago nómina quincenal`, `Supermercado La 14`).
     - `valor`: Importe numérico positivo ($> 0$), sin separadores de miles y con punto decimal opcional si aplica (ej. `1500000` o `45200.50`).
2. **Declaración Manual de Control del Extracto:**
   - Para garantizar que la persona no omita transacciones ni ingrese cifras erróneas, debe diligenciar obligatoriamente tres campos de control tomados de su extracto bancario o resumen de cuenta:
     - **Cantidad total de movimientos declarada ($N_{declarado}$):** Número entero positivo correspondiente al total de operaciones listadas en el extracto del mes.
     - **Total de ingresos declarados ($I_{declarado}$):** Suma monetaria total de abonos/créditos declarados en el extracto.
     - **Total de gastos declarados ($G_{declarado}$):** Suma monetaria total de cargos/débitos declarados en el extracto.
3. **Salida:** Lote de texto crudo segmentado en memoria junto con los tres valores declarados de control.

---

#### ETAPA 2: REDUCIR DATOS (Privacidad, Sanitización y Soberanía)
1. **Regla de Enmascaramiento Automático de Secuencias Numéricas:**
   - Antes de someter el texto a clasificación o almacenamiento, el sistema aplica una regla de sanitización de privacidad innegociable:
     $$\text{Toda secuencia de } 6 \text{ o más dígitos numéricos consecutivos en la descripción se reemplaza automáticamente por } \text{«***»}$$
   - **Expresión Regular Aplicada:** `/\b\d{6,}\b/g` (o `/\d{6,}/g` para mitigar secuencias unidas a guiones o prefijos).
   - **Propósito:** Ocultar de inmediato números de cuenta bancaria, dígitos de tarjetas de crédito o débito, códigos de autorización bancaria y números de documentos de identidad (cédulas) que frecuentemente vienen pegados en las descripciones crudas de los bancos.
2. **Advertencia de Nombres Propios y Edición Libre:**
   - La pantalla de revisión debe exhibir un aviso preventivo destacado:
     > [!IMPORTANT]
     > *«Protege tu privacidad: Algunas descripciones pueden incluir nombres de personas, empleadores o empresas. Puedes hacer clic en cualquier descripción para editarla o acortarla libremente antes de continuar.»*
   - Todas las celdas de descripción en la tabla de revisión deben ser campos editables en línea (*inline editing*).
3. **Salida:** Lista de movimientos en memoria con descripciones sanitizadas y campos de texto editables por el usuario.

---

#### ETAPA 3: CLASIFICAR (Reglas Fijas Deterministas por Palabras Clave — CERO IA Externa)
1. **Principio de Privacidad Absoluta y Determinismo:**
   - **No se utiliza ningún servicio externo de Inteligencia Artificial** (ni OpenAI, ni Anthropic, ni APIs de terceros ni modelos en la nube).
   - Ninguna descripción ni valor monetario viaja a servidores externos para su análisis.
   - El proceso de clasificación corre íntegramente en la lógica interna del sistema mediante una **tabla de reglas fijas deterministas de palabras clave**.
   - La búsqueda es totalmente **insensible a mayúsculas, minúsculas y tildes/acentos** (normalización Unicode NFD).
2. **Tabla Exhaustiva de Palabras Clave del Motor:**

| Palabra Clave / Frase | Tipo Asignado | Categoría Asignada | Subcategoría Asignada | Explicación / Alcance |
| :--- | :---: | :--- | :--- | :--- |
| **`fondo de emergencia`** | `gasto` | `ahorro_inversion` | `colchon` | **Caso obligatorio:** Blindaje para la reserva de emergencia. |
| **`colchon`** | `gasto` | `ahorro_inversion` | `colchon` | Sinónimo directo del fondo de contingencia. |
| **`farmacia`** | `gasto` | `esenciales` | — | **Caso obligatorio:** Salud indispensable (medicamentos). |
| **`urgencia`** | `gasto` | `imprevistos` | — | **Caso obligatorio:** Contingencia o avería súbita no presupuestada. |
| **`sueldo`** | `ingreso` | — | — | Ingreso laboral periódico ordinario. |
| **`nomina`** | `ingreso` | — | — | Abono empresarial de salarios. |
| **`honorarios`** | `ingreso` | — | — | Cobro por servicios profesionales independientes. |
| **`jornal`** | `ingreso` | — | — | Pago por día o labor agraria/operativa. |
| **`pension`** | `ingreso` | — | — | Ingreso por jubilación o sobrevivencia. |
| **`transferencia recibida`** | `ingreso` | — | — | Abono entre personas o clientes. |
| **`consignacion`** | `ingreso` | — | — | Depósito directo de efectivo. |
| **`prima`** | `ingreso` | — | — | Prestación legal o bono extraordinario. |
| **`arriendo`** | `gasto` | `esenciales` | — | Vivienda: Canon mensual de alquiler. |
| **`alquiler`** | `gasto` | `esenciales` | — | Vivienda: Canon o canon locativo. |
| **`hipoteca`** | `gasto` | `esenciales` | — | Vivienda: Cuota de crédito de vivienda. |
| **`administracion`** | `gasto` | `esenciales` | — | Vivienda: Cuota de copropiedad o edificio. |
| **`acueducto`** / **`agua`** | `gasto` | `esenciales` | — | Servicios públicos domiciliarios vitales. |
| **`luz`** / **`energia`** | `gasto` | `esenciales` | — | Servicios públicos de electricidad. |
| **`gas`** | `gasto` | `esenciales` | — | Servicios públicos domiciliarios. |
| **`internet`** / **`telefonia`** | `gasto` | `esenciales` | — | Conectividad y comunicaciones básicas. |
| **`mercado`** / **`supermercado`** | `gasto` | `esenciales` | — | Alimentación y aseo básico del hogar. |
| **`plaza`** / **`carniceria`** | `gasto` | `esenciales` | — | Abastecimiento alimentario indispensable. |
| **`transporte`** / **`metro`** / **`bus`** | `gasto` | `esenciales` | — | Movilidad cotidiana obligatoria. |
| **`gasolina`** / **`combustible`** | `gasto` | `esenciales` | — | Movilidad y operatividad vehicular. |
| **`drogueria`** / **`medico`** / **`eps`** | `gasto` | `esenciales` | — | Salud: Atención médica o suministros clínicos. |
| **`cuota credito`** / **`tarjeta`** | `gasto` | `esenciales` | — | Obligaciones y pasivos financieros indispensables. |
| **`cdt`** / **`fondo indexado`** | `gasto` | `ahorro_inversion` | `otros_ahorros` | Ahorro formal o inversión patrimonial. |
| **`inversion`** / **`fiducia`** | `gasto` | `ahorro_inversion` | `otros_ahorros` | Instrumentos de ahorro e inversión a plazo. |
| **`cine`** / **`teatro`** | `gasto` | `disfrute` | — | Ocio cultural y entretenimiento. |
| **`restaurante`** / **`cafeteria`** | `gasto` | `disfrute` | — | Salidas a comer y esparcimiento social. |
| **`cafe`** / **`bar`** / **`cerveza`** | `gasto` | `disfrute` | — | Consumo recreativo fuera de casa. |
| **`suscripcion`** / **`netflix`** / **`spotify`** | `gasto` | `disfrute` | — | Entretenimiento digital bajo demanda. |
| **`domicilio`** / **`rappi`** / **`uber eats`** | `gasto` | `disfrute` | — | Comida preparada por conveniencia y ocio. |
| **`ropa`** / **`vestuario`** | `gasto` | `disfrute` | — | Compras personales de moda/gusto. |
| **`viaje`** / **`vacaciones`** | `gasto` | `disfrute` | — | Turismo y descanso no esencial. |
| **`plomeria`** / **`cerrajeria`** | `gasto` | `imprevistos` | — | Averías de emergencia en el hogar. |
| **`taller mecanico`** / **`reparacion`** | `gasto` | `imprevistos` | — | Fallas súbitas mecánicas o del hogar. |
| **`calamidad`** / **`urgencia veterinaria`** | `gasto` | `imprevistos` | — | Sucesos intempestivos fuera del plan mensual. |

3. **Metadatos de Clasificación por Movimiento:**
   Por cada registro clasificado, el sistema almacena internamente:
   - `id`: Identificador original.
   - `tipo`: `ingreso` o `gasto`.
   - `categoria`: `esenciales`, `ahorro_inversion`, `disfrute`, `imprevistos` o `PENDIENTE`.
   - `subcategoria`: `colchon`, `otros_ahorros` o `null`.
   - `palabra_clave_coincidente`: La palabra o frase literal de la regla que motivó la propuesta (ej. `"farmacia"`, `"fondo de emergencia"`).
4. **Regla Obligatoria de Ambigüedad o Ausencia de Coincidencia:**
   - **Caso Sin Coincidencia:** Si ninguna regla fija coincide con el texto de la descripción, la categoría se marca obligatoriamente como **`PENDIENTE`**.
   - **Caso de Conflicto o Coincidencia Múltiple Discrepante:** Si una descripción contiene palabras clave que apuntan a categorías diferentes (por ejemplo, *«Mercado y restaurante de paso»*, donde coinciden *«mercado»* [Esenciales] y *«restaurante»* [Disfrute]), el sistema **no asume ninguna** y marca la transacción como **`PENDIENTE`** indicando el conflicto detectado.
   - **Prohibición de Categorización Fantasma:** ¡Bajo ninguna circunstancia el motor inventará o forzará una categoría no demostrada fehacientemente por las reglas!

---

#### ETAPA 4: VERIFICAR (Los Cuatro Controles Estrictos de Calidad Contable)
El sistema ejecuta automáticamente cuatro controles matemáticos de integridad antes de autorizar el avance:

```mermaid
flowchart TD
    subgraph Controles
        CA["Control A:<br>Líneas == N_declarado"]
        CB["Control B:<br>Cero IDs duplicados"]
        CC["Control C:<br>IDs únicos == N_declarado"]
        CD["Control D:<br>Sumas exactas (Ingresos y Gastos)"]
    end
    CA --> RES{"¿Todos OK?"}
    CB --> RES
    CC --> RES
    CD --> RES
    RES -- Sí --> V[Verde: Lote Cuadrado]
    RES -- No --> R[Rojo: Discrepancia Detallada]
```

1. **Control A (Conteo de Líneas vs. Cantidad Declarada):**
   - Evalúa: $\text{Líneas procesadas} = N_{declarado}$.
   - Condición de fallo: Si hay más o menos líneas que las informadas por el usuario en el extracto, se marca en **Rojo** indicando la diferencia: *«Se encontraron {{X}} líneas pero declaraste {{N}} movimientos (diferencia: {{X - N}}).»*
2. **Control B (Unicidad Absoluta de IDs):**
   - Evalúa: Que cada identificador (`ID`) figure exactamente una sola vez en el lote.
   - Condición de fallo: Si existen identificadores repetidos, se marca en **Rojo** listando expresamente cuáles IDs se encuentran duplicados: *«IDs duplicados encontrados: {{lista_ids}}.»*
3. **Control C (Cantidad de IDs Únicos vs. Declarada):**
   - Evalúa: $\text{Cantidad de IDs distintos} = N_{declarado}$.
   - Condición de fallo: Garantiza que no se haya suplido la falta de líneas inventando o repitiendo IDs. Si discrepa, se marca en **Rojo**.
4. **Control D (Cuadre Matemático Exacto de Sumas):**
   - Evalúa dos igualdades monetarias estrictas:
     $$\sum \text{Valor}(\text{tipo} = \text{'ingreso'}) = I_{declarado}$$
     $$\sum \text{Valor}(\text{tipo} = \text{'gasto'}) = G_{declarado}$$
   - Condición de fallo: Si la suma de ingresos calculada difiere de $I_{declarado}$, o si la suma de gastos calculada difiere de $G_{declarado}$ por cualquier importe ($> 0$), el control pasa a **Rojo** indicando el descuadre exacto en dinero:
     *«Descuadre en gastos: Calculado ${{G_{calc}}}$ vs. Declarado ${{G_{dec}}}$ (Diferencia: ${{G_{calc} - G_{dec}}})».*
5. **Salida:** Panel de diagnóstico de verificación con el estado individual de cada control (Verde / Rojo) y la explicación detallada de cada anomalía detectada.

---

#### ETAPA 5: RESUMIR (Consolidación y Trazabilidad Auditable)
1. **Agrupación y Totales:**
   - Presenta la consolidación del mes: Total Ingresos ($I_{total}$), Total Gastos ($G_{total}$), Saldo Libre ($SaldoLibre$) y la distribución por categorías:
     - Esenciales ($G_{esenciales}$)
     - Ahorro e Inversión ($G_{ahorro}$), con apertura visible de **Colchón ($G_{colchon}$)** y **Otros Ahorros ($G_{otros\_ahorros}$)**
     - Disfrute ($G_{disfrute}$)
     - Imprevistos ($G_{imprevistos}$)
2. **Trazabilidad Auditable Id-por-Id:**
   - La pantalla de resumen no es una «caja negra». Al lado de cada total por categoría debe desplegarse la lista explícita y auditable de los IDs de los movimientos que componen dicha cifra.
   - *Ejemplo visible:*
     > **Esenciales:** \$ 820.000 — *Compuesto por 4 movimientos (IDs: `002`, `007`, `012`, `015`)*.
     > **Colchón:** \$ 200.000 — *Compuesto por 1 movimiento (ID: `004`)*.
   - Al hacer clic en la lista de IDs, la interfaz resalta o despliega los registros involucrados para verificación visual inmediata.
3. **Principio Ético Fundamental:**
   - El resumen presenta datos contables fríos, objetivos y transparentes.
   - **No inventa causas** (no asume por qué el usuario gastó en algo).
   - **No hace promesas ilusorias** de rentabilidad futura ni soluciones mágicas.
   - **No juzga moralmente** el estilo de vida ni los hábitos de la persona usuaria.

---

#### ETAPA 6: REVISAR Y APROBAR (Soberanía y Revisión Humana Innegociable)
1. **Principio de No Persistencia Previa:**
   - Durante las etapas 1 a 5, **absolutamente nada se guarda en la base de datos** ni en el almacenamiento persistente.
   - Toda la información reside provisionalmente en la memoria del navegador/cliente. Si la persona cierra la ventana o recarga la página, ningún dato queda retenido en los servidores.
2. **Bloqueo Estricto de Aprobación:**
   - El botón interactivo de **«Aprobar e Importar Definitivamente»** permanece **totalmente deshabilitado y bloqueado** mientras se cumpla cualquiera de las siguientes condiciones:
     - Al menos uno de los cuatro controles (A, B, C o D) se encuentra en estado **Rojo**.
     - Existe al menos un movimiento con categoría en estado **`PENDIENTE`**.
   - Junto al botón bloqueado se muestra un mensaje informativo transparente:  
     *«No es posible importar aún: Resuelve los {{X}} movimientos con categoría PENDIENTE y subsana los controles marcados en rojo para poder continuar.»*
3. **Recálculo Reactivo en Tiempo Real:**
   - Cuando la persona usuaria modifica manualmente una categoría, asigna un movimiento pendiente, edita una descripción o ajusta un valor en la tabla de revisión:
     - Los 4 controles de verificación se reevalúan de manera instantánea.
     - El resumen y las listas de trazabilidad por ID se actualizan reactivamente sin recargar la página.
     - En el instante exacto en que todos los controles estén en Verde y no quede ningún movimiento `PENDIENTE`, el botón de aprobación se activa automáticamente.
4. **Prohibición Terminante de Ajustes Forzados:**
   - La aplicación **jamás** creará movimientos artificiales (como «ajuste por redondeo», «gasto no identificado» o «cuadre automático»).
   - La aplicación **jamás** alterará unilateralmente los importes digitados por el usuario para obligar a que las sumas cuadren. La integridad matemática debe provenir de la revisión consciente del usuario.

---

## 7. Análisis Crítico: «¿A quién le puede fallar cada una de estas reglas de importación?»

En consonancia con la filosofía de «Finanzas Claras», cada regla técnica del flujo de importación conlleva limitaciones inherentes frente a la diversidad de realidades de los usuarios. A continuación se analiza críticamente a quién le puede fallar cada etapa y cómo debe responder el sistema con empatía.

### 7.1 ¿A quién le puede fallar la regla del formato estricto «ID; fecha; descripción; valor» (Etapa 1)?
> **¿A quién le puede fallar?**
> 1. **Personas que copian directamente desde extractos bancarios en PDF o tablas web:**  
>    La inmensa mayoría de las entidades financieras generan extractos en tablas cuyos campos están separados por tabuladores, espacios múltiples o comas, no por punto y coma. Pedir a un usuario que transforme manualmente 50 líneas a formato punto y coma genera fatiga, frustración o abandono inmediato.
> 2. **Hogares y usuarios con baja alfabetización digital:**  
>    Distinguir entre un delimitador de campos (`;`) y separadores decimales (`,`) o de miles (`.`) resulta confuso. Un usuario que copie un importe como `1.500,50` puede romper el parseador de texto si este espera formato numérico plano.
> 3. **Movimientos con descripciones que contienen puntos y comas naturales:**  
>    Si el extracto bancario incluye descripciones como `Compra Éxito; punto de pago 04; Bogotá`, una división rígida por punto y coma interpretará erróneamente que hay 6 columnas en lugar de 4.

*Directriz de diseño y respuesta empática:*
- **Asistente de formato flexible:** El parser debe admitir delimitadores comunes (tabuladores, punto y coma o tuberías `|`) y detectar automáticamente el formato de pegado más probable.
- **Previsualización de errores de línea:** Si una línea no cumple la estructura, el sistema no rechaza todo el lote en silencio: resalta visualmente la línea fallida, indica qué campo faltó y ofrece una opción de corrección en un clic.

---

### 7.2 ¿A quién le puede fallar el enmascaramiento automático de secuencias de $\ge 6$ dígitos (Etapa 2)?
> **¿A quién le puede fallar?**
> 1. **Usuarios que identifican sus gastos mediante el número de referencia de factura:**  
>    En el pago de servicios públicos o matrículas escolares, la referencia numérica (ej. `Ref: 10495823`) es el único dato que le permite al usuario distinguir entre la factura del agua de la casa y la del negocio familiar. Reemplazarlo por `***` borra su contexto personal de control.
> 2. **Personas con transacciones que involucran nombres propios y razones sociales sin números:**  
>    El filtro de dígitos oculta cuentas bancarias o cédulas, pero es ciego ante descripciones con nombres completos sensibles (ej. *«Transferencia a Juan Pérez Gómez - Préstamo personal»* o *«Clínica de Fertilidad / Psiquiatría Dr. López»*). Un usuario confiado puede creer que el sistema «anonimizó todo» cuando solo enmascaró números.
> 3. **Descripciones con importes o fechas incrustadas en el texto:**  
>    En bancos que generan leyendas como `Compra 20261126 por 500000`, la regla puede enmascarar la fecha completa o el monto del texto auxiliar, generando una descripción incomprensible (`Compra *** por ***`).

*Directriz de diseño y respuesta empática:*
- **Transparencia radical:** Advertir claramente que el filtro protege únicamente secuencias numéricas y no nombres propios de personas o instituciones médicas/legales.
- **Edición amigable y reversible:** Permitir al usuario restaurar o ajustar manualmente la descripción sanitizada si el enmascaramiento ocultó una referencia necesaria para su propio orden mental.

---

### 7.3 ¿A quién le puede fallar la clasificación determinista por palabras clave fijas (Etapa 3)?
> **¿A quién le puede fallar?**
> 1. **Usuarios con extractos bancarios de redacción críptica o abreviada:**  
>    Muchos bancos registran transacciones con códigos ininteligibles como `POS 98342 COM-012`, `ACH TRF-4859`, `DEB CTA 2049` o el nombre del operador de datáfono (`CREDIRED`, `REDEBAN`) en lugar del nombre del comercio. Ninguna de estas palabras figurará en la tabla de reglas fijas, resultando en que la gran mayoría de movimientos queden en estado `PENDIENTE`.
> 2. **Economías de barrio e informales (pequeños comercios locales):**  
>    Las compras en «Minimarket Don Pedro», «Legumbrería La Bendición» o «Panadería Los Rosales» no contienen la palabra exacta `supermercado` o `mercado`, obligando a la persona a categorizar manualmente una y otra vez.
> 3. **Descripciones compuestas o híbridas:**  
>    Un pago a una gran superficie comercial donde la persona compró alimentos indispensables y ropa de moda (ej. *«Éxito compras mercado y ropa»*). La regla de coincidencia múltiple marcará `PENDIENTE` para no asumir, pero demandará tiempo de resolución humana.

*Directriz de diseño y respuesta empática:*
- **Asignación en bloque de pendientes:** La interfaz debe permitir filtrar todos los movimientos en estado `PENDIENTE` y aplicar una categoría con un solo clic a varios a la vez.
- **Cero reproches:** Explicar con sencillez: *«No reconocemos la palabra clave de este movimiento. Tu criterio es el mejor: dinos a qué categoría corresponde.»*

---

### 7.4 ¿A quién le puede fallar el cuadre exacto de sumas con el extracto bancario (Etapa 4)?
> **¿A quién le puede fallar?**
> 1. **Hogares afectados por micro-gravámenes bancarios ocultos (Gravamen 4x1000 / GMF, cuotas de manejo, IVA de comisión):**  
>    Muchos bancos descuentan el 4x1000 o comisiones de retiro al final del día o agrupadas en un concepto consolidado que el usuario no copió en el lote de texto. La suma de sus gastos calculada diferirá del débito total del extracto por \$2.400 o \$8.000 COP, bloqueando la importación.
> 2. **Transferencias entre cuentas propias o «bolsillos de ahorro»:**  
>    Si el usuario movió dinero de su cuenta corriente a su bolsillo de ahorros dentro del mismo banco, el extracto registra una salida (gasto) y una entrada (ingreso), inflando artificialmente ambos totales declarados sin que haya habido un ingreso ni gasto real externo.
> 3. **Redondeos por centavos y monedas extranjeras:**  
>    Compras internacionales o compras con cambio de divisa que generan pequeñas discrepancias de centavos entre el valor digitado y el valor consolidado del extracto.

*Directriz de diseño y respuesta empática:*
- **Diagnóstico guiado del descuadre:** Cuando exista diferencia monetaria en el Control D, la aplicación debe sugerir verificar deducciones bancarias típicas: *«¿Tu extracto incluye comisiones de cajero, cuota de manejo o impuesto bancario (4x1000) que falte por registrar?»*
- **Revisión sin frustración:** Mostrar con claridad meridiana el importe exacto del desfase para que el usuario identifique el registro faltante en segundos.

---

### 7.5 ¿A quién le puede fallar la trazabilidad auditable con listas de IDs en el resumen (Etapa 5)?
> **¿A quién le puede fallar?**
> 1. **Usuarios con alto volumen transaccional (más de 80 a 100 movimientos en el mes):**  
>    Para un comerciante independiente o una familia numerosa con decenas de pagos pequeños de pasajes y víveres, ver una lista de 45 IDs como `[001, 002, 004, 005, 008, ...]` resulta abrumadora y no aporta claridad visual si la interfaz no agrupa o colapsa los identificadores.
> 2. **Personas que utilizan lectores de pantalla o interfaces accesibles:**  
>    La lectura secuencial de decenas de códigos alfanuméricos por un sintetizador de voz degrada gravemente la experiencia de accesibilidad si no está estructurada con controles de resumen colapsables (*accordions* o *aria-expanded*).

*Directriz de diseño y respuesta empática:*
- **Trazabilidad colapsable e interactiva:** Mostrar por defecto el total y el conteo de transacciones (ej. *«Esenciales: $820.000 (18 movimientos)»*), permitiendo expandir la lista de IDs auditables a demanda o mediante una ventana modal de inspección.

---

### 7.6 ¿A quién le puede fallar el bloqueo estricto de aprobación ante pendientes o controles rojos (Etapa 6)?
> **¿A quién le puede fallar?**
> 1. **Personas con poco tiempo o fatiga mental:**  
>    Una persona que intenta ordenar sus finanzas tarde en la noche con 60 movimientos y encuentra 12 transacciones `PENDIENTE` que no sabe cómo clasificar puede sentirse atrapada si la aplicación no le permite guardar un borrador temporal o continuar en otro momento.
> 2. **Usuarios con descuadres irresolubles por errores del extracto bancario:**  
>    Si el extracto bancario de la entidad tiene un error de origen o redondeo que el usuario no puede explicar, la prohibición estricta de guardar le impide usar la aplicación para el resto de sus finanzas, generando rechazo hacia la herramienta.

*Directriz de diseño y respuesta empática:*
- **Opción de clasificar como «Gasto no categorizado / En revisión»:** Si el usuario no logra definir una categoría, permitirle resolver el estado `PENDIENTE` asignándolo de manera informada a una categoría provisional de revisión para que no se quede bloqueado.
- **Claridad pedagógica:** Mantener la prohibición de «ajustes automáticos mágicos», pero ofrecer al usuario la potestad de corregir el valor declarado de control en la Etapa 1 si identifica que su extracto incluía movimientos no aplicables.

---

## 8. Análisis Crítico de Vulnerabilidad Presupuestaria y Métricas

Toda directriz financiera tradicional parte de supuestos de estabilidad económica que muchas familias no comparten. En «Finanzas Claras», cada regla debe advertir a quién le puede fallar y cómo debe reaccionar el sistema.

### 8.1 ¿A quién le puede fallar la regla de medir «Meses de Cobertura del Colchón»?
> **¿A quién le puede fallar?**
> 1. **Hogares con gastos esenciales volátiles o atípicos en un mes particular:**  
>    Si un usuario paga en enero la matrícula escolar anual, compra los uniformes o cubre el impuesto predial dentro de esenciales, el divisor $G_{esenciales}$ se infla temporalmente de forma desproporcionada. Esto hace parecer erróneamente que sus meses de cobertura «cayeron en picada», generando una falsa sensación de alarma.
> 2. **Personas que inician en la aplicación con capital cero o en condición de vulnerabilidad:**  
>    Un usuario que vive al día y ve repetidamente en pantalla «0.0 meses de cobertura» puede experimentar frustración, estigma o sensación de exclusión si la métrica no viene acompañada de un mensaje empático y de un enfoque de pasos microscópicos (micro-colchón).
> 3. **Trabajadores informales, independientes o jornaleros con ingresos estacionales:**  
>    Sus gastos esenciales se mantienen todos los meses, pero sus ingresos llegan en bloques irregulares (épocas de cosecha, temporadas de fin de año o cobro de proyectos). Evaluar la cobertura del colchón con la misma vara en un mes de vacas flacas puede resultar desmotivante.
> 4. **Economías con alta inflación o rápida devaluación:**  
>    En contextos inflacionarios severos, un colchón ahorrado en moneda local pierde poder adquisitivo rápidamente si los gastos esenciales de alimentación y servicios se encarecen mes a mes, reduciendo los meses reales de resguardo aunque el monto nominal no haya variado.
> 5. **Hogares con redes informales o solidarias de protección:**  
>    Familias que no tienen un colchón monetario en dinero líquido, pero cuentan con redes familiares de apoyo mutuo (hospedaje solidario, préstamos familiares sin interés, cuidado compartido). Para ellos, la ausencia de saldo monetario no siempre significa desamparo total, aunque el sistema solo pueda medir lo financiero.

*Directriz de diseño y respuesta del sistema:*
- **Cálculo amortiguado:** Promediar los esenciales de los últimos 3 meses (cuando existan datos) para neutralizar picos atípicos.
- **Tono 100 % libre de juicios:** Tratar el «0 meses» como la línea de salida natural, no como una falta o un fracaso.
- **Visualización de días:** Cuando la cobertura sea inferior a 1 mes, mostrar el avance en días de cobertura (ej. «Tienes 8 días cubiertos») para celebrar victorias tempranas.

### 8.2 ¿A quién le puede fallar la regla del Colchón de Emergencia en general?
> **¿A quién le puede fallar?**
> - **Familias que viven de subsistencia:** Ahorrar 3 a 6 meses de gastos cuando los ingresos cubren con dificultad la comida del día es materialmente imposible.
> - **Personas con deudas de alta usura (tarjetas al 35%-45% o «gota a gota»):** Mantener un fondo de ahorro inmovilizado mientras los intereses de la deuda crecen exponencialmente destruye el patrimonio familiar.

*Directriz de diseño:* Priorizar un **Micro-Colchón básico** (1 semana o \$200.000 COP) para frenar nuevos endeudamientos, y volcar el resto a salir de la deuda usuraria.

### 8.3 Regla: «Esenciales hasta el 50 %»
> **¿A quién le puede fallar?**
> - **Hogares de ingresos bajos:** Los gastos indispensables absorben frecuentemente entre el 70 % y el 90 % del ingreso.
> - **Hogares monoparentales o con múltiples dependientes:** Gastos fijos muy altos con una única fuente de ingresos.
> - **Inquilinos en capitales con alquileres costosos:** El arriendo por sí solo supera con facilidad el 40 % del salario.

*Directriz de diseño:* No tildar al usuario de «desordenado»; indicar con empatía que sus gastos fijos son elevados y priorizar la cobertura segura de lo básico.

### 8.4 Regla: «Ahorro e inversión de al menos el 20 %»
> **¿A quién le puede fallar?**
> - **Hogares sin saldo libre disponible:** Quien no tiene excedente no puede ahorrar 20 % sin desatender necesidades vitales.
> - **Principiantes del hábito:** Fijar 20 % de golpe crea parálisis. Ahorrar el 1 % o el 3 % ya es un logro destacable.

*Directriz de diseño:* Motivar con mensajes graduales: «Cualquier aporte cuenta para iniciar».

### 8.5 Regla: «Disfrute hasta el 30 %»
> **¿A quién le puede fallar?**
> - **Familias vulnerables:** Si esenciales ocupa el 85 %, gastar el 30 % en disfrute causaría una quiebra inmediata.
> - **Hogares de altos ingresos:** Pueden gastar el 10 % en ocio y vivir holgadamente; no se les debe incitar a gastar más artificialmente.

*Directriz de diseño:* La métrica es un **techo de advertencia**, jamás una cuota mínima de consumo.

### 8.6 Categoría: «Imprevistos» y su impacto
> **¿A quién le puede fallar?**
> - **Familias sin reserva de liquidez:** El imprevisto se paga dejando de comer o con deudas informales costosas.
> - **Confusión conceptual:** Registrar gastos periódicos predecibles (útiles escolares, predial) como «imprevistos».

*Directriz de diseño:* Guiar al usuario para planificar gastos periódicos y reservar «imprevistos» para verdaderas emergencias.

---

## 9. Catálogo de Textos y Recomendaciones para la Interfaz (UX Copy)

Los mensajes deben ser constructivos, empáticos y completamente desprovistos de juicios morales.

### 9.1 Diagnóstico General del Mes

| Estado General | Condición | Título en Pantalla | Mensaje Explicativo / Recomendación |
| :--- | :--- | :--- | :--- |
| **PENDIENTE** | $I_{total} = 0$ | Ingresos no registrados | *«Aún no has registrado ingresos para este mes. Agrega tus entradas de dinero para calcular el diagnóstico de tu situación financiera.»* |
| **DÉFICIT** | $SaldoLibre < 0$ | Saldo en rojo este mes | *«Tus gastos superaron tus ingresos por {{monto_deficit}}. Es momento de revisar qué gastos no esenciales puedes pausar para no comprometer el próximo mes.»* |
| **EN EQUILIBRIO** | $SaldoLibre \ge 0$ y cumple las 3 metas | ¡Tus finanzas están balanceadas! | *«Excelente trabajo. Cubriste tus necesidades esenciales, mantuviste un espacio para el disfrute y lograste destinar al menos el 20 % a tu futuro y a tu colchón de seguridad.»* |
| **EN AJUSTE** | $SaldoLibre \ge 0$, pero incumple alguna meta | Mes con saldo positivo, pero en ajuste | *«Terminaste el mes con saldo positivo, pero algunas categorías están fuera de la proporción sugerida. Revisa el detalle abajo para identificar oportunidades de mejora.»* |

---

### 9.2 Textos para la Métrica del Colchón y Meses de Cobertura

La tarjeta de Colchón debe figurar de manera **independiente y destacada**, mostrando el saldo acumulado y los meses de cobertura calculados:

| Nivel de Cobertura | Condición | Tono y Etiqueta UI | Mensaje Empático en Pantalla |
| :--- | :--- | :--- | :--- |
| **Punto de Partida (0 meses)** | $\text{Colchón} = 0$ | Informativo / Neutro (Gris / Azul claro) | *«Punto de partida: Todo gran fondo de protección comienza con el primer paso. Cuando tus cuentas lo permitan, aparta una pequeña suma para iniciar tu micro-colchón.»* |
| **Micro-Colchón en Construcción** | $0 < \text{Meses} < 1$ | Motivador (Azul / Verde menta) | *«¡Micro-colchón en marcha! Tienes cubiertos {{meses}} meses (aprox. {{dias}} días) de tus gastos esenciales. Ya cuentas con respaldo ante imprevistos menores.»* |
| **Colchón Base** | $1 \le \text{Meses} < 3$ | Reconocimiento (Verde) | *«¡Gran tranquilidad! Tienes cubiertos {{meses}} meses de lo indispensable. Este fondo te da aire y respaldo sólido ante cambios laborales o comerciales.»* |
| **Colchón Robusto** | $\text{Meses} \ge 3$ | Consolidado (Verde destacado) | *«¡Respaldo blindado! Cuentas con {{meses}} meses de gastos esenciales en reserva. Tienes una base sólida para afrontar el futuro con serenidad y autonomía.»* |
| **Aporte al Colchón en el Mes** | $G_{colchon} > 0$ | Felicitación proactiva | *«Apartaste {{monto_colchon}} exclusivamente para tu colchón este mes. Estás priorizando tu tranquilidad y la de tu familia.»* |
| **Ahorro en Otras Metas** | $G_{otros\_ahorros} > 0$ | Impulso secundario | *«Destinaste {{monto_otros}} a tus proyectos e inversiones personales. Mantener tus metas activas impulsa tu progreso.»* |

---

### 9.3 Textos por Demás Categorías y Métricas

#### A. Saldo Libre ($SaldoLibre$)
- **Superávit ($SaldoLibre > 0$):**  
  *«Tienes un saldo a favor de {{saldo_libre}}. Este dinero extra te permite fortalecer tu colchón de seguridad o amortizar deudas pendientes.»*
- **Equilibrio justo ($SaldoLibre = 0$):**  
  *«Tus ingresos y gastos quedaron exactamente empatados. Procura crear un pequeño margen para amortiguar imprevistos futuros.»*
- **Déficit ($SaldoLibre < 0$):**  
  *«Alerta de déficit: Gastaste {{monto_deficit}} más de lo que ingresó. Te recomendamos pausar compras de disfrute y revisar compromisos aplazables.»*

#### B. Esenciales ($\% Esenciales$)
- **En rango ($\le 50\%$):**  
  *«Tus gastos básicos están controlados ({{porcentaje}}% de tus ingresos). Cuentas con buen margen para tus demás prioridades.»*
- **Advertencia moderada ($51\% - 65\%$):**  
  *«Tus compromisos esenciales ocupan el {{porcentaje}}% de tus ingresos. Es común en muchas familias, pero deja menos espacio para imprevistos o ahorro.»*
- **Crítico ($> 65\%$):**  
  *«Tus esenciales consumen el {{porcentaje}}% de lo que recibes. Tu presupuesto tiene poca flexibilidad. Enfócate en proteger lo indispensable (techo y comida).»*

#### C. Disfrute ($\% Disfrute$)
- **En rango ($\le 30\%$):**  
  *«Tus gastos de ocio y disfrute están dentro del límite sugerido ({{porcentaje}}%). Disfrutar de tus logros de forma planificada es clave para tu bienestar.»*
- **Excedido ($> 30\%$):**  
  *«El disfrute alcanzó el {{porcentaje}}% de tus ingresos. Date el gusto que mereces, pero mantén un ojo aquí para que no reduzca tu capacidad de fortalecer tu colchón.»*

#### D. Imprevistos ($\% Imprevistos$)
- **Sin imprevistos:**  
  *«No se registraron gastos imprevistos en este período.»*
- **Con imprevistos registrados:**  
  *«Registraste {{monto_imprevistos}} en imprevistos ({{porcentaje}}% de tus ingresos). Tu colchón de seguridad está diseñado precisamente para absorber estos impactos sin romper tu mes.»*

---

## 10. Estructura de Datos para Integración Técnica (Referencia para Backend)

### 10.1 Contrato del Diagnóstico Mensual
El contrato JSON de salida del cálculo mensual refleja formalmente la separación visible entre el Colchón y el resto del ahorro, además de la métrica de meses de cobertura esencial:

```json
{
  "periodo": "2026-11",
  "estado_general": "EQUILIBRADO | EN_AJUSTE | DEFICIT | PENDIENTE",
  "metricas": {
    "total_ingresos": 1500000,
    "total_gastos": 1250000,
    "saldo_libre": 250000,
    "es_deficit": false
  },
  "desglose_categorias": {
    "esenciales": {
      "monto": 700000,
      "porcentaje": 46.67,
      "meta_maxima": 50.0,
      "cumple_meta": true,
      "alerta": null
    },
    "ahorro_inversion": {
      "monto_total": 300000,
      "porcentaje_total": 20.0,
      "meta_minima": 20.0,
      "cumple_meta": true,
      "subcategorias": {
        "colchon": {
          "monto_mes": 200000,
          "porcentaje_mes": 13.33,
          "es_prioridad": true
        },
        "otros_ahorros": {
          "monto_mes": 100000,
          "porcentaje_mes": 6.67
        }
      },
      "alerta": null
    },
    "disfrute": {
      "monto": 200000,
      "porcentaje": 13.33,
      "meta_maxima": 30.0,
      "cumple_meta": true,
      "alerta": null
    },
    "imprevistos": {
      "monto": 50000,
      "porcentaje": 3.33,
      "alerta": "IMPREVISTOS_REGISTRADOS"
    }
  },
  "indicador_colchon": {
    "colchon_acumulado_historico": 1400000,
    "gasto_esencial_referencia": 700000,
    "meses_cobertura_esencial": 2.0,
    "dias_cobertura_esencial": 60,
    "fase_alcanzada": "COLCHON_BASE",
    "mensaje_cobertura": "¡Gran tranquilidad! Tienes cubiertos 2.0 meses de lo indispensable. Este fondo te da aire y respaldo sólido ante cambios laborales o comerciales."
  },
  "mensajes_ux": {
    "titulo": "¡Tus finanzas están balanceadas!",
    "resumen": "Excelente trabajo. Cubriste tus necesidades esenciales, mantuviste un espacio para el disfrute y lograste destinar al menos el 20 % a tu futuro y a tu colchón de seguridad.",
    "mensaje_colchon": "Apartaste $200.000 exclusivamente para tu colchón este mes. Estás priorizando tu tranquilidad y la de tu familia.",
    "disclaimer": "Orientación general, no asesoría financiera. Las decisiones son tuyas."
  }
}
```

### 10.2 Contrato del Flujo de Importación y Verificación (Etapas 1 a 6)
Estructura de datos utilizada por el frontend y las funciones del backend para procesar los lotes de movimientos en memoria antes de la aprobación:

```json
{
  "lote_control_declarado": {
    "cantidad_movimientos": 4,
    "total_ingresos": 1500000,
    "total_gastos": 800000
  },
  "movimientos_procesados": [
    {
      "id": "001",
      "fecha": "2026-11-05",
      "descripcion_original": "Pago nomina quincenal cta 1092834752",
      "descripcion_sanitizada": "Pago nomina quincenal cta ***",
      "valor": 1500000,
      "tipo": "ingreso",
      "categoria": null,
      "subcategoria": null,
      "palabra_clave_coincidente": "nomina",
      "estado_clasificacion": "CLASIFICADO"
    },
    {
      "id": "002",
      "fecha": "2026-11-08",
      "descripcion_original": "Aporte a mi fondo de emergencia personal",
      "descripcion_sanitizada": "Aporte a mi fondo de emergencia personal",
      "valor": 200000,
      "tipo": "gasto",
      "categoria": "ahorro_inversion",
      "subcategoria": "colchon",
      "palabra_clave_coincidente": "fondo de emergencia",
      "estado_clasificacion": "CLASIFICADO"
    },
    {
      "id": "003",
      "fecha": "2026-11-10",
      "descripcion_original": "Compra medicamentos farmacia San Jorge",
      "descripcion_sanitizada": "Compra medicamentos farmacia San Jorge",
      "valor": 120000,
      "tipo": "gasto",
      "categoria": "esenciales",
      "subcategoria": null,
      "palabra_clave_coincidente": "farmacia",
      "estado_clasificacion": "CLASIFICADO"
    },
    {
      "id": "004",
      "fecha": "2026-11-12",
      "descripcion_original": "Pago urgencia plomeria rotura tubo",
      "descripcion_sanitizada": "Pago urgencia plomeria rotura tubo",
      "valor": 480000,
      "tipo": "gasto",
      "categoria": "imprevistos",
      "subcategoria": null,
      "palabra_clave_coincidente": "urgencia",
      "estado_clasificacion": "CLASIFICADO"
    }
  ],
  "verificacion_controles": {
    "control_a_lineas": {
      "estado": "VERDE",
      "declarado": 4,
      "procesado": 4,
      "diferencia": 0
    },
    "control_b_ids_unicos": {
      "estado": "VERDE",
      "ids_duplicados": []
    },
    "control_c_conteo_ids": {
      "estado": "VERDE",
      "declarado": 4,
      "ids_unicos_encontrados": 4
    },
    "control_d_sumas": {
      "estado": "VERDE",
      "ingresos": {
        "declarado": 1500000,
        "calculado": 1500000,
        "diferencia": 0
      },
      "gastos": {
        "declarado": 800000,
        "calculado": 800000,
        "diferencia": 0
      }
    },
    "es_aprobable": true
  },
  "resumen_con_trazabilidad": {
    "total_ingresos": 1500000,
    "total_gastos": 800000,
    "saldo_libre": 700000,
    "desglose_con_ids": {
      "esenciales": {
        "monto": 120000,
        "movimiento_ids": ["003"]
      },
      "ahorro_inversion": {
        "monto_total": 200000,
        "subcategorias": {
          "colchon": {
            "monto": 200000,
            "movimiento_ids": ["002"]
          },
          "otros_ahorros": {
            "monto": 0,
            "movimiento_ids": []
          }
        }
      },
      "disfrute": {
        "monto": 0,
        "movimiento_ids": []
      },
      "imprevistos": {
        "monto": 480000,
        "movimiento_ids": ["004"]
      }
    }
  }
}
```

---

## 11. Mantenimiento y Evolución de las Reglas

1. **Futuras Versiones (V2+):**
   - Promedios móviles trimestrales automáticos para suavizar gastos esenciales estacionales en el cálculo de cobertura.
   - Umbrales flexibles y adaptativos para hogares con ingresos informales o estacionales.
   - Posibilidad de memorización de reglas de palabras clave locales y privadas en el almacenamiento del dispositivo del usuario (sin subir a la nube).
2. **Inmutabilidad de Principios de Privacidad y Soberanía Humana:**  
   Bajo ninguna circunstancia las futuras versiones solicitarán nombres de instituciones bancarias, claves, números de tarjeta, documentos de identidad ni saldos de cuentas externas. La privacidad del usuario y la soberanía de la revisión humana previa a la persistencia son innegociables.
