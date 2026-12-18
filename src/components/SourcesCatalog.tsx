import { memo, useMemo, useState } from 'react';
import { ExternalLink, Search, X } from './AtlasIcons';
import type { Fuente } from '@/schemas';

interface SourcesCatalogProps {
  fuentes: Fuente[];
}

type SourceBucket = 'todas' | 'oficial' | 'memorias' | 'bcra' | 'tecnica';

function cleanSourceNotes(notas: string): string {
  return notas.replace(new RegExp('\\bGeo' + 'ref\\b', 'gi'), 'IGN');
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function classifySource(f: Fuente): Exclude<SourceBucket, 'todas'> {
  if (f.url.includes('api.bcra.gob.ar/')) return 'bcra';
  if (
    f.url.includes('sec.gov/') ||
    f.tipo === 'empresa' ||
    /CNV|SEC|20-F|10-K|Memoria|Estados Financieros/i.test(`${f.organismo} ${f.nombre}`)
  ) {
    return 'memorias';
  }
  if (
    f.tipo === 'tecnica' ||
    /BREF|IPCC|EPA|INTI|USGS/i.test(`${f.organismo} ${f.nombre}`)
  ) {
    return 'tecnica';
  }
  return 'oficial';
}

function detectFormat(url: string): {
  label: string;
  humanPortalUrl?: string;
  humanPortalLabel?: string;
} {
  if (url.includes('api.bcra.gob.ar/centraldedeudores/')) {
    return {
      label: 'API JSON',
      humanPortalUrl: 'https://www.bcra.gob.ar/BCRAyVos/Situacion_Crediticia.asp',
      humanPortalLabel: 'Portal BCRA',
    };
  }
  if (url.includes('comtradeapi.un.org/')) {
    return {
      label: 'API JSON',
      humanPortalUrl: 'https://comtradeplus.un.org/',
      humanPortalLabel: 'UN Comtrade+',
    };
  }
  if (/\.pdf(?:$|\?)/i.test(url)) return { label: 'PDF' };
  if (/\.csv(?:$|\?)|format=csv/i.test(url)) return { label: 'CSV' };
  if (/\.xlsx?(?:$|\?)/i.test(url)) return { label: 'Excel' };
  if (/\.json(?:$|\?)|\/api\//i.test(url)) return { label: 'API JSON' };
  return { label: 'Portal web' };
}

const BUCKET_LABELS: Array<{ id: SourceBucket; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'oficial', label: 'Estadísticas y organismos' },
  { id: 'memorias', label: 'SEC / CNV / Memorias' },
  { id: 'tecnica', label: 'Bibliografía técnica' },
  { id: 'bcra', label: 'Padrón fiscal BCRA' },
];

export const SourcesCatalog = memo(function SourcesCatalog({ fuentes }: SourcesCatalogProps) {
  const [bucket, setBucket] = useState<SourceBucket>('todas');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  const indexed = useMemo(
    () =>
      fuentes.map((f) => ({
        fuente: f,
        bucket: classifySource(f),
        fmt: detectFormat(f.url),
        haystack: normalizeText(`${f.nombre} ${f.organismo} ${f.fuente_id} ${f.notas ?? ''} ${f.url}`),
      })),
    [fuentes]
  );

  const counts = useMemo(() => {
    const c: Record<SourceBucket, number> = {
      todas: indexed.length,
      oficial: 0,
      memorias: 0,
      tecnica: 0,
      bcra: 0,
    };
    for (const item of indexed) c[item.bucket]++;
    return c;
  }, [indexed]);

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    return indexed.filter((item) => {
      if (bucket !== 'todas' && item.bucket !== bucket) return false;
      if (q && !item.haystack.includes(q)) return false;
      return true;
    });
  }, [indexed, bucket, query]);

  return (
    <section
      id="catalogo-fuentes"
      className="scroll-mt-24 pt-14"
      aria-label="Catálogo completo de fuentes oficiales"
    >
      <div className="border-b border-rule pb-4">
        <h2 className="font-display text-[22px] font-normal tracking-[-0.02em] text-ink">
          Catálogo auditable de fuentes públicas ({fuentes.length})
        </h2>
        <p className="mt-1.5 text-[14px] text-ink-muted">
          Buscá por organismo (INDEC, SAGyP, SEC EDGAR, BCRA, UN Comtrade, EU BREF, IPCC), empresa o
          cadena para abrir el respaldo original.
        </p>
      </div>

      {/* Filtros + buscador */}
      <div className="mt-5 flex flex-col gap-3 rounded-lg border border-rule bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Buscar fuente oficial por organismo, empresa o cadena"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder="Buscar organismo, cadena, empresa, CUIT o código HS..."
              className="w-full rounded-md border border-rule bg-stone-bg py-2 pl-9 pr-9 text-[13.5px] text-ink placeholder:text-ink-muted/80 focus:border-cobalt focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda de fuentes"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1 text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="text-[12.5px] text-ink-muted tabular-nums">
            Mostrando <strong className="font-medium text-ink">{filtered.length}</strong> de{' '}
            {fuentes.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {BUCKET_LABELS.map((b) => {
            const active = bucket === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setBucket(b.id);
                  setVisibleCount(24);
                }}
                className={`bencho-press cursor-pointer rounded-md border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-150 tabular-nums ${
                  active
                    ? 'border-cobalt bg-cobalt text-white'
                    : 'border-rule bg-stone-bg text-ink-muted hover:border-cobalt/50 hover:text-ink'
                }`}
              >
                {b.label} ({counts[b.id]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de fuentes */}
      <div className="mt-4 overflow-hidden rounded-lg border border-rule bg-white shadow-2xs">
        {filtered.length > 0 ? (
          <ul className="divide-y divide-rule text-[13px]">
            {filtered.slice(0, visibleCount).map(({ fuente: f, fmt }) => (
              <li key={f.fuente_id} className="px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={fmt.humanPortalUrl ?? f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-cobalt hover:underline"
                      >
                        <span>{f.nombre}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                      <span className="rounded-sm border border-rule bg-stone-bg px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                        {fmt.label}
                      </span>
                      {fmt.humanPortalUrl && (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11.5px] font-medium text-ink-muted underline-offset-2 hover:text-cobalt hover:underline"
                        >
                          Ver JSON técnico ↗
                        </a>
                      )}
                    </div>
                    {f.notas && (
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                        {cleanSourceNotes(f.notas)}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right text-[12px] text-ink-muted tabular-nums">
                    <p className="font-medium text-ink/85">{f.organismo}</p>
                    <p className="mt-0.5">Descarga {f.fecha_descarga}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-10 text-center text-[13.5px] text-ink-muted">
            No encontramos fuentes para "{query}" en esta categoría.
          </div>
        )}

        {filtered.length > visibleCount && (
          <div className="border-t border-rule bg-stone-bg px-5 py-3 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 36)}
              className="bencho-press cursor-pointer rounded-md border border-rule bg-white px-4 py-1.5 text-[13px] font-medium text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white"
            >
              Mostrar más fuentes ({filtered.length - visibleCount} restantes)
            </button>
          </div>
        )}
      </div>
    </section>
  );
});
