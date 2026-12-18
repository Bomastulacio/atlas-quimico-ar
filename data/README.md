# Zonas de datos

El flujo de datos sigue una separación estricta por zonas para garantizar auditabilidad y evitar que contenido sin verificar llegue a producción:

```text
Fuentes oficiales primarias (INDEC, Energía, SAGyP, CNV, SEC, BCRA, IGN, Comtrade)
            │
            ▼
  Supabase Storage privado (atlas-raw-sources) + SHA-256
            │
            ▼
      data/staging/      ← Transformaciones normalizadas pendientes de verificación / PR
            │
            ▼
  Supabase Postgres 17   ← Fuente de verdad relacional (14 tablas + RLS)
            │
            ▼  npm run data:sync:supabase / npm run data:ingest
    data/validated/      ← ÚNICA zona liviana consumida por la web (vía src/data/)
```

## Reglas

- **Nunca editar `data/validated/` a mano** sin regenerar hashes y correr `npm run data:validate:strict`.
- Toda alta o actualización atómica pasa por `npm run data:ingest -- <spec.json> --dry-run --emit-sql <migracion.sql>`, migración en Supabase y resincronización con `npm run data:sync:supabase`.
- Todo commit que modifique `data/` debe ir separado de los commits de código y declarar la fuente exacta en el mensaje (Conventional Commits: `data(alcance): ...`).
