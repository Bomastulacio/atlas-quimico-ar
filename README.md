<div align="center">

<img src="public/og-atlas-quimico.png" alt="Atlas Químico Argentino — Mapa productivo, ingeniería de procesos y red B2B" width="100%" />

<br />
<br />

# Atlas Químico Argentino

**Ingeniería de procesos químicos, cartografía industrial 3D, comercio exterior y red corporativa de la República Argentina, con trazabilidad criptográfica (`SHA-256`) en cada cifra.**

[![Demo en Vivo](https://img.shields.io/badge/Demo_en_Producción-atlas--quimico--ar.vercel.app-0E6BA8?style=for-the-badge&logo=vercel&logoColor=white)](https://atlas-quimico-ar.vercel.app)
[![CI Status](https://img.shields.io/github/actions/workflow/status/Bomastulacio/atlas-quimico-ar/ci.yml?branch=main&style=for-the-badge&label=CI%20%C2%B7%20Lint%20%2B%20Tests%20%2B%20E2E&logo=githubactions&logoColor=white)](https://github.com/Bomastulacio/atlas-quimico-ar/actions/workflows/ci.yml)
[![Watchdog](https://img.shields.io/github/actions/workflow/status/Bomastulacio/atlas-quimico-ar/watchdog.yml?branch=main&style=for-the-badge&label=Watchdog%20SEC%2FBCRA&logo=radar&logoColor=white)](https://github.com/Bomastulacio/atlas-quimico-ar/actions/workflows/watchdog.yml)

<br />

### Stack Tecnológico

![Astro 5](https://img.shields.io/badge/Astro_5-BC52EE?style=flat-square&logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript 5.8](https://img.shields.io/badge/TypeScript_5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![D3-Geo](https://img.shields.io/badge/D3--Geo-F9A03C?style=flat-square&logo=d3dotjs&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow_13-FF0072?style=flat-square&logo=react&logoColor=white)
![Motion](https://img.shields.io/badge/Motion_12-0055FF?style=flat-square&logo=framer&logoColor=white)
<br />
![Supabase](https://img.shields.io/badge/Supabase_Postgres_17-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Python 3.12](https://img.shields.io/badge/Python_3.12-3776AB?style=flat-square&logo=python&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square&logo=langchain&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_GenAI_SDK-4285F4?style=flat-square&logo=googlegemini&logoColor=white)
![Pydantic v2](https://img.shields.io/badge/Pydantic_v2-E92063?style=flat-square&logo=pydantic&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Pytest](https://img.shields.io/badge/Pytest-0A9EDC?style=flat-square&logo=pytest&logoColor=white)
![uv](https://img.shields.io/badge/uv-DE5FE9?style=flat-square&logo=astral&logoColor=white)

<br />

`24/24 Jurisdicciones` · `57/57 Departamentos IGN` · `29 Cadenas Químicas` · `81 Plantas WGS84` · `39 PFDs ISO 10628` · `23 Escenas 3D` · `77 Empresas` · `222 Fuentes SHA-256`

[Explorar la web](https://atlas-quimico-ar.vercel.app) · [Arquitectura](#-arquitectura-end-to-end) · [Pipeline IA + Verificadores Químicos](#-ingeniería-química--pipeline-offline-de-agentes-langgraph) · [Modelo de Datos](#-modelo-relacional-supabase-postgres-17) · [Cómo correrlo](#-ejecución-y-verificación-local)

</div>

---

## Sobre mí y el origen del proyecto

Soy estudiante de **Ingeniería Química en la UTN FRBA** *(Universidad Tecnológica Nacional — Facultad Regional Buenos Aires)*.

Este proyecto nació de una pregunta recurrente durante la cursada: al estudiar balances de materia y energía, termodinámica, reactores químicos y operaciones unitarias, la mayoría de los ejemplos se quedan en el pizarrón o en literatura extranjera. Quise llevar esas dudas a la realidad industrial del país y responder con evidencia verificable **qué fabrica Argentina, en qué complejo fabril, mediante qué ruta tecnológica, con qué balance estequiométrico y energético, y cuánto valor comercial genera**.

Al mismo tiempo, quise unir mi formación en ingeniería química con mi pasión por la **programación y la inteligencia artificial aplicada**, diseñando una arquitectura donde **los LLMs nunca inventan cifras ni balances**: todo pasa por verificadores deterministas (balances atómicos IUPAC, estequiometría, validación de CUITs y geometría *point-in-polygon*) antes de llegar a producción.

---

## Recorrido visual de la plataforma

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/01-mapa-3d.png" alt="Mapa territorial 3D interactivo de Argentina" />
      <br />
      <strong>1. Cartografía oficial 3D / 2D y Mapa Real</strong><br />
      <sub>24 jurisdicciones y 57 departamentos IGN en proyección bicontinental. Navegación <em>País → Provincia → Departamento → Planta</em> con conmutación a Mapa Real satelital/calle en polos multi-planta.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/02-simulacion-3d.png" alt="Simulador 3D interactivo de Aluar Puerto Madryn" />
      <br />
      <strong>2. 23 Simuladores 3D de planta (Inkworks-Atlas)</strong><br />
      <sub>Escenas Three.js en corte con carcasas translúcidas, flujos animados de materia/energía, reacciones balanceadas paso a paso y exportación directa a <code>PNG</code> y video <code>WebM</code> a 60 fps.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/03-pfd-iso10628.png" alt="Diagramas PFD ISO 10628 multi-ruta en Petroquímica" />
      <br />
      <strong>3. 39 Diagramas PFD ISO 10628 multi-ruta</strong><br />
      <sub>Planos de ingeniería 100% declarativos con tabla de corrientes (T, P, fase, reciclos), límites de batería, vista BFD en React Flow y pestañas por tecnología/localidad sin mezclar plantas.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/04-red-b2b.png" alt="Diagrama interactivo de red B2B y grupos societarios" />
      <br />
      <strong>4. Red B2B verificada y valuación en vivo</strong><br />
      <sub>42 vínculos cliente-proveedor extraídos exclusivamente de balances CNV/SEC (ductos, energía, insumos) + 77 empresas con CUIT BCRA y cotización BYMA/NYSE/B3 convertida a dólar CCL/MEP/Oficial.</sub>
    </td>
  </tr>
</table>

---

## Alcance actual del dataset verificado

Cada número se valida automáticamente en cada build mediante `npm run data:validate:strict` y coincide 1:1 con la base de datos en **Supabase (Postgres 17)**:

| Dimensión | Métrica real | Detalle de verificación |
| :--- | :---: | :--- |
| **Jurisdicciones** | **24 / 24** | 23 provincias + CABA en proyección bicontinental IGN (incluye Antártida e Islas del Atlántico Sur). |
| **Departamentos / Partidos** | **57 / 57** | Polígonos oficiales Georef IGN (`24` shards provinciales) con al menos 1 planta georreferenciada. |
| **Cadenas industriales** | **29** | Agrupadas en 6 rubros: Metalurgia, Minería química, Fertilizantes, Agroindustria, Petroquímica y Bioenergía. |
| **Plantas y unidades** | **81 / 104** | Coordenadas `WGS84` verificadas *point-in-polygon* + `104` `unidades_planta` que separan procesos por ciudad. |
| **Ingeniería de procesos** | **39 PFDs · 23 3D** | `39` PFDs ISO 10628 con chequeo topológico in/out + `23` mecanismos 3D interactivos en Three.js. |
| **Empresas y red B2B** | **77 · 42 B2B** | `74` CUITs validados con dígito verificador módulo 11 ante BCRA + `66` archivos PNG oficiales auditados (y aliases societarios). |
| **Fuentes primarias** | **222** | INDEC, Energía, SAGyP, Minería/SIACAM, IGN, BCRA, UN Comtrade, USGS, IPCC, EU BREF, CNV y SEC EDGAR con `SHA-256`. |

---

## Arquitectura End-to-End

La arquitectura separa estrictamente la **ingesta y verificación offline** (donde operan los agentes de IA y los verificadores químicos) de la **entrega estática en producción** (donde el navegador jamás toca la base de datos ni ejecuta LLMs):

```mermaid
flowchart LR
    subgraph EXT["1. Fuentes Primarias Verificables"]
        F1["Organismos Oficiales<br/>INDEC · Energía · SAGyP · IGN · BCRA"]
        F2["Bases Técnicas y Comex<br/>UN Comtrade · USGS · IPCC · EU BREF"]
        F3["Reportes Auditados<br/>CNV · SEC EDGAR 20-F / 10-K"]
    end

    subgraph PIPE["2. Pipeline Offline · Python + LangGraph"]
        D1["Descarga en memoria +<br/>Hash SHA-256 + Anti-Injection"]
        A1["Agentes 1 y 2<br/>Extracción y Borrador PFD"]
        V6["6 Verificadores Químicos<br/>Deterministas IUPAC / Masa"]
        A3["Agente 3 Verificador<br/>Contexto Limpio Aislado"]
        HUM{"Aprobación Humana<br/>interrupt() / PR"}
    end

    subgraph DB["3. Fuente de Verdad · Supabase"]
        PG[("PostgreSQL 17<br/>14 Tablas + RLS")]
        ST[("Storage Privado<br/>atlas-raw-sources")]
        EF["Edge Function<br/>market-quotes<br/>Yahoo + DolarApi"]
    end

    subgraph WEB["4. Build Estático + Producción · Vercel"]
        VAL["Gates de Build<br/>atlas:lint · validate:strict<br/>Vitest · Astro Check · E2E CDP"]
        AST["Astro 5 Static Site<br/>110 páginas · Three.js · D3 · React Flow"]
        USR["Usuario Desktop / Mobile iOS & Android"]
    end

    EXT --> D1
    D1 --> ST
    D1 --> A1 --> V6 --> A3 --> HUM
    HUM -- "APROBADO" --> PG
    PG -- "Snapshot validado<br/>data/validated/*.json" --> VAL --> AST --> USR
    EF -. "Cotizaciones y dólar vivo<br/>cache 15 min" .-> USR
```

---

## Ingeniería Química + Pipeline Offline de Agentes (`LangGraph`)

En `pipeline/` implementé un flujo cíclico con **Harness Engineering**: todo lo que puede resolverse con física, química o validación estructural corre en **código Python determinista**, reservando el LLM únicamente para lectura estructurada y síntesis de procesos.

```mermaid
flowchart TD
    S["fetch_sources<br/>Whitelist dominios + SHA-256"] --> P["parse_sources<br/>PDF / CSV / HTML en &lt;untrusted_source&gt;"]
    P --> AG1["Agente 1 · Extractor de Datos<br/>(Gemini + Caché SHA-256)"]
    AG1 --> G1{"validate_data_gate<br/>Pydantic v2 + CUIT mod 11<br/>+ Trazabilidad obligatoria"}
    G1 -- "Error de esquema (max 2)" --> AG1
    G1 -- "OK" --> AG2["Agente 2 · Ingeniero de Procesos<br/>(Reacciones, T/P, PFD)"]
    AG2 --> G2{"chemical_verify_gate<br/>6 Verificadores Químicos<br/>Deterministas"}
    G2 -- "Desbalance atómico / energético" --> AG2
    G2 -- "OK" --> AG3["Agente 3 · Auditor Independiente<br/>(Cero acceso al razonamiento previo)"]
    AG3 --> EXP["export_staging<br/>SQL + JSON + Reporte"]
    EXP --> INT(["interrupt() · Revisión Humana"])
```

### Los 6 Verificadores Químicos Deterministas (`pipeline/src/atlas_pipeline/chem/verifiers.py`)

| # | Verificador | Qué demuestra determinísticamente |
| :---: | :--- | :--- |
| **1** | **Balance atómico IUPAC** | Conservación exacta de átomos por elemento (`H, Li, C, N, O, Na, Al, Si, P, S, Cl, Ca, Fe, Zn...`) y masa molar en cada reacción global. |
| **2** | **Balance de masa global** | Coherencia másica entre corrientes de entrada, productos, reciclos y purgas a lo largo de la cadena. |
| **3** | **Estequiometría y rendimiento** | Verifica que el rendimiento real nunca supere el límite teórico y que el consumo de insumo sea ≥ al mínimo estequiométrico. |
| **4** | **Orden de magnitud energético** | Contrasta `MWh/t` o `GJ/t` contra rangos publicados citados (`IPCC`, `EU BREF`, `IAI`, `Ullmann`). |
| **5** | **Topología de grafo y unidades** | Detecta equipos huérfanos, nodos sin entrada/salida, ciclos inexplicados y discrepancias de unidades. |
| **6** | **Plausibilidad territorial y comercial** | Cruza existencia real de plantas georreferenciadas contra partidas arancelarias NCM/HS y flujos de comercio exterior. |

### Controles de Seguridad, Costo y Mantenimiento Continuo
- **Zero-Trust & Anti Prompt Injection:** lista blanca estricta de dominios oficiales (`harness/security.py`), cercado XML `<untrusted_source>` y permisos mínimos de herramientas por agente.
- **Control de Presupuesto y Cuota:** `ExecutionBudget` con topes duros de pasos y llamadas LLM, `TokenBucketRateLimiter` con *backoff* exponencial y **caché por hash SHA-256** (re-ejecutar sobre fuentes sin cambios consume **0 tokens**).
- **Watchdog semanal automático (`.github/workflows/watchdog.yml`):** audita con **0 tokens LLM** si aparecieron nuevos Form 20-F/10-K en SEC EDGAR, cambios de estado en BCRA o enlaces rotos en las `222` fuentes.

---

## Modelo Relacional (`Supabase Postgres 17`)

Toda la plataforma se apoya en **14 tablas normalizadas** (más `atlas_manifest`) con integridad referencial estricta y políticas **RLS** de solo lectura pública:

```mermaid
erDiagram
    fuentes ||--o{ provincias : "respalda"
    fuentes ||--o{ empresas : "audita"
    fuentes ||--o{ plantas : "georreferencia"
    fuentes ||--o{ procesos : "documenta"
    fuentes ||--o{ produccion : "cita"
    fuentes ||--o{ comercio_exterior : "cita"

    provincias ||--o{ departamentos : "contiene"
    provincias ||--o{ productos_zonas : "ubica"
    departamentos ||--o{ productos_zonas : "localiza"
    departamentos ||--o{ plantas : "aloja"

    productos ||--o{ productos_zonas : "produce_en"
    productos ||--o{ procesos : "transforma_via"
    productos ||--o{ plantas : "fabrica"
    productos ||--o{ produccion : "registra"
    productos ||--o{ comercio_exterior : "comercia"

    procesos ||--o{ pasos_proceso : "detalla"
    procesos ||--o{ conexiones_proceso : "conecta"

    empresas ||--o{ plantas : "opera"
    empresas ||--o{ vinculos_b2b : "provee_o_compra"
    plantas ||--o{ unidades_planta : "integra_unidades"
    procesos ||--o{ unidades_planta : "ejecuta_ruta"
```

---

## Stack Tecnológico Detallado (y por qué cada elección)

| Capa | Tecnologías y versiones | Decisión de ingeniería |
| :--- | :--- | :--- |
| **Web & SSG** | **Astro 5** (`output: "static"`), **React 19**, **TypeScript 5.8**, **MDX** | Cero consultas SQL desde el navegador, HTML pre-renderizado (`110` rutas), hidratación parcial (`client:idle` / `client:visible`) y plantilla única dinámica `[slug].astro`. |
| **UI & Mobile** | **Tailwind CSS v4**, **Motion 12**, **Geist Serif + IBM Plex Sans** | Sistema editorial Pantone Celeste con `CLS ~ 0`, `scrollbar-gutter: stable`, `100svh` + `viewport-fit=cover` + `theme-color` dinámico en iOS Safari y `touch-action: pan-y` en lienzos interactivos. |
| **3D, Cartografía y Grafos** | **Three.js 0.187**, **d3-geo 3.1**, **@xyflow/react 13**, **Esri Tiles** | Lazy-loading con `manualChunks` separados (`three-vendor`, `xyflow-vendor`, `d3-vendor`, `motion-vendor`) para no penalizar páginas que no cargan 3D ni grafos. |
| **Datos y Tiempo Real** | **Supabase Postgres 17**, **Edge Functions (Deno)**, **Zod 3.24**, **Sharp** | Fuente de verdad SQL con RLS + Edge Function `market-quotes` (Yahoo Finance + DolarApi con caché 15 min) + capa única de lectura `O(N)` indexada por `Map` en `src/data/index.ts`. |
| **IA Offline & Química** | **Python 3.12 (`uv`)**, **LangGraph 0.3**, **google-genai**, **Pydantic v2** | Orquestación stateful con checkpointer SQLite, 6 verificadores deterministas de ingeniería química, Agente 3 ciego e `interrupt()` humano. |
| **QA, Linting & CI/CD** | **Vitest**, **Pytest**, **Chrome Headless CDP (`qa:e2e`)**, **GitHub Actions**, **Vercel** | 45 tests TS + 31 tests Python + linter arquitectónico (`atlas:lint`) + validador de hashes/geometría (`data:validate:strict`) + E2E real sobre `dist/` (14 desktop + 4 mobile `390px`). |

---

## Cómo lo fui construyendo (evolución del sistema)

1. **Contratos y disciplina de datos primero:** definí el esquema relacional de 14 tablas y el tipo `Medicion<T>` (`dato | sin_datos`) para garantizar que ningún hueco estadístico se complete con estimaciones.
2. **Cartografía oficial IGN y lectura `O(N)`:** procesé los límites oficiales de Georef en proyección bicontinental y particioné los 24 shards departamentales para mantener la carga inicial veloz.
3. **Ingeniería de procesos en la web:** diseñé un motor declarativo para PFDs ISO 10628 (`ProcessPfdDiagram.tsx`) y un kit reutilizable de plantas 3D (`inkworks-kit.ts` + `ProcessAnatomy3DPlayer.tsx`) con protección ante pérdida de contexto WebGL.
4. **Pipeline LangGraph con verificación determinista:** construí el motor offline en Python con los 6 verificadores químicos, caché `SHA-256`, watchdog y aislamiento estricto del verificador.
5. **Escala nacional, doble lectura territorial/corporativa y pulido mobile:** completé la cobertura **24/24 provincias** y **57/57 departamentos**, incorporé `unidades_planta` y `Modo Foco` (para que cada localidad muestre solo sus procesos y capacidades), sumé la red B2B auditable, el catálogo buscable de 222 fuentes en `/cobertura` y optimicé rendimiento y UX táctil en mobile.

---

## Preguntas frecuentes (FAQ técnico)

<details>
<summary><strong>1. ¿Por qué hay campos declarados explícitamente como "sin datos"?</strong></summary>

Porque en ingeniería y estadística pública **estimar sin fuente primaria equivale a inventar**. Cuando un organismo oficial o memoria auditada no desagrega producción anual por planta o capacidad nominal, el esquema exige registrar `valor: null` (`estado: "sin_datos"`) y documentar la causa. Ningún agente tiene permiso para rellenar valores faltantes.
</details>

<details>
<summary><strong>2. ¿Cómo se evita que la IA alucine cifras o balances químicos?</strong></summary>

1. Toda descarga externa se realiza con código determinista que calcula su `SHA-256` y la aísla en `<untrusted_source>`.
2. Todo proceso pasa por los **6 verificadores deterministas** (`chem/verifiers.py`: balance atómico IUPAC, masa, estequiometría y energía).
3. El **Agente 3** audita el resultado con contexto limpio (sin ver el razonamiento de los Agentes 1 y 2) y el flujo frena en `interrupt()` para revisión humana.
</details>

<details>
<summary><strong>3. ¿Por qué Astro estático si ya existe Supabase Postgres 17?</strong></summary>

Para combinar la solidez relacional de Postgres como fuente de verdad con la velocidad, estabilidad (`CLS ~ 0`) y seguridad de un sitio estático: el navegador jamás consulta la base SQL ni expone credenciales. Solo las cotizaciones bursátiles y el tipo de cambio vivo pasan por la Edge Function `market-quotes`.
</details>

<details>
<summary><strong>4. ¿Cómo se evita mezclar capacidades o procesos entre distintas ciudades de una misma cadena?</strong></summary>

A través de `unidades_planta` y el `Modo Foco` (`ProductHeroContext.tsx`): una cadena como *Petroquímica* o *Litio* agrupa rutas distintas (por ejemplo, Steam Cracking en Bahía Blanca vs. Refinación en Campana/La Plata, o Litio Solar en Jujuy vs. DLE en Catamarca/Salta). Al enfocar una planta puntual, la UI filtra estrictamente sus unidades, su PFD y sus KPIs locales.
</details>

<details>
<summary><strong>5. ¿Qué criterio determina si un vínculo B2B entra al grafo?</strong></summary>

Únicamente evidencia pública auditable (balances CNV, Form 20-F/10-K en SEC EDGAR o resoluciones oficiales con URL, fecha y `SHA-256`). Nunca se agregan relaciones cliente-proveedor por inferencia o comentarios de mercado.
</details>

---

## Estructura del repositorio

```text
├── src/
│   ├── components/         # Mapa 3D/2D (Three.js + Esri), 23 escenas 3D, PFD ISO, Red B2B y UI
│   ├── content/productos/  # Ensayos técnicos MDX con estequiometría y contexto territorial
│   ├── data/               # Capa única O(N) indexada por Map + config de vistas + 45 tests Vitest
│   ├── layouts/            # BaseLayout (SEO, Open Graph, safe-areas iOS/Android, theme-color)
│   ├── lib/                # Kit 3D Inkworks, actividad por planta, logos PNG, banderas y especímenes
│   ├── pages/              # Rutas Astro estáticas (/, /comparar, /empresas, /cobertura, [slug])
│   └── schemas/            # Contratos Zod tipados de las 14 tablas y PFDs ISO 10628
├── data/
│   └── validated/          # Única zona JSON validada consumida en build + GeoJSON IGN oficial
├── pipeline/               # Pipeline offline Python 3.12 + LangGraph + 6 verificadores químicos + 31 pytest
├── scripts/                # Ingesta atómica (data:ingest), atlas:lint, qa:e2e CDP, watchdog y sync assets
├── supabase/
│   ├── migrations/         # Migraciones SQL Postgres 17 (14 tablas + Storage + RLS)
│   ├── functions/          # Edge Function market-quotes (Yahoo Finance + DolarApi)
│   └── seed.sql            # Seed idempotente generado determinísticamente
└── docs/                   # Especificación de datos, arquitectura, rendimiento y capturas
```

---

## Ejecución y verificación local

### 1. Sitio web, validación estricta y QA E2E

```bash
# Instalar dependencias Node
npm install

# Servidor de desarrollo local
npm run dev

# Suite completa de controles (idéntica a GitHub Actions CI)
npm run atlas:lint           # Paleta, tipografía, arquitectura y límites de bundle
npm run data:validate:strict # Hashes SHA-256, CUIT mod 11, point-in-polygon 81/81 y 39 PFDs
npm test                     # 45 tests unitarios y de contrato (Vitest)
npm run check                # Verificación de tipos Astro + TypeScript
npm run build                # Build estático de producción (110 páginas)
npm run qa:e2e               # Auditoría Chrome headless vía CDP (14 desktop + 4 mobile 390px)
```

### 2. Pipeline offline de agentes y verificadores químicos (`pipeline/`)

```bash
cd pipeline

# Instalar entorno Python aislado con uv
uv sync --dev

# Ejecutar suite de verificadores químicos, seguridad y evaluaciones (31 tests)
uv run pytest -v

# Auditar fuentes vivas sin consumo de tokens (0 LLM)
uv run atlas-pipeline watch --only-official --fail-on-broken

# Correr extracción y verificación determinista sobre una cadena
uv run atlas-pipeline run --producto aluminio --only-official --deterministic-only
```

---

## Documentación técnica complementaria

- [Diseño relacional de datos y trazabilidad](docs/datos.md)
- [Arquitectura técnica y decisiones de sistema](docs/arquitectura.md)
- [Métricas y estándares de rendimiento (`CLS`, lazy loading y `O(N)`)](docs/rendimiento.md)
- [Pipeline offline LangGraph y Harness Engineering](pipeline/README.md)
- [Flujo de zonas de datos (`raw/`, `staging/`, `validated/`)](data/README.md)

---

<div align="center">
  <sub>Desarrollado en Buenos Aires · Ingeniería Química (UTN FRBA) + Arquitectura de Datos Verificables + IA Aplicada.</sub>
</div>
