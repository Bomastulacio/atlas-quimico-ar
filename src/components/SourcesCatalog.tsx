import { memo, useMemo, useState } from 'react';
import { ExternalLink, Search, X } from './AtlasIcons';
import type { Fuente } from '@/schemas';

interface SourcesCatalogProps {
  fuentes: Fuente[];
  /** Cuando true omite el título duplicado porque se monta dentro de la pestaña Fuentes públicas */
  embedded?: boolean;
}

type SourceBucket = 'todas' | 'oficial' | 'memorias' | 'tecnica' | 'bcra';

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
} {
  if (url.includes('api.bcra.gob.ar/centraldedeudores/')) {
    return {
      label: 'BCRA',
      humanPortalUrl: 'https://www.bcra.gob.ar/BCRAyVos/Situacion_Crediticia.asp',
    };
  }
  if (url.includes('comtradeapi.un.org/')) {
    return {
      label: 'Comtrade',
      humanPortalUrl: 'https://comtradeplus.un.org/',
    };
  }
  if (/\.pdf(?:$|\?)/i.test(url)) return { label: 'PDF' };
  if (/\.csv(?:$|\?)|format=csv/i.test(url)) return { label: 'CSV' };
  if (/\.xlsx?(?:$|\?)/i.test(url)) return { label: 'Excel' };
  if (/\.json(?:$|\?)|\/api\//i.test(url)) return { label: 'API' };
  return { label: 'Portal web' };
}

const BUCKET_LABELS: Array<{ id: SourceBucket; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'oficial', label: 'Organismos oficiales' },
  { id: 'memorias', label: 'SEC y CNV' },
  { id: 'tecnica', label: 'Bibliografía técnica' },
  { id: 'bcra', label: 'Padrón BCRA' },
];

export const SourcesCatalog = memo(function SourcesCatalog({
  fuentes,
  embedded = false,
}: SourcesCatalogProps) {
  const [bucket, setBucket] = useState<SourceBucket>('todas');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);

  const indexed = useMemo(
    () =>
      fuentes.map((f) => ({
        fuente: f,
        bucket: classifySource(f),
        fmt: detectFormat(f.url),
        haystack: normalizeText(
          `${f.nombre} ${f.organismo} ${f.fuente_id} ${f.notas ?? ''} ${f.url}`
        ),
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
      className={embedded ? 'scroll-mt-24 space-y-4' : 'scroll-mt-24 pt-12 space-y-4'}
      aria-label="Catálogo completo de fuentes oficiales"
    >
      {!embedded && (
        <div className="border-b border-rule pb-4">
          <h2 className="font-display text-[22px] font-normal tracking-[-0.02em] text-ink">
            Fuentes públicas ({fuentes.length})
          </h2>
          <p className="mt-1.5 text-[14px] text-ink-muted">
            Buscá por organismo, empresa o cadena para abrir el respaldo original.
          </p>
        </div>
      )}

      {/* Filtros y buscador en barra glass unificada */}
      <div className="atlas-map-glass-pill flex flex-col gap-3 rounded-[16px] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt/75" />
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Buscar fuente oficial por organismo, empresa o cadena"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder="Buscar organismo (INDEC, SAGyP, SEC, BCRA), empresa o cadena..."
              className="w-full rounded-[11px] border border-white/80 bg-white/75 py-2 pl-9 pr-9 text-[13.5px] text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07)] placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda de fuentes"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-sm p-1 text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="text-[12.5px] text-ink-muted tabular-nums">
            <strong className="font-medium text-ink">{filtered.length}</strong> de {fuentes.length}
          </span>
        </div>

        <div className="atlas-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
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
                className={`bencho-press shrink-0 cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors duration-150 tabular-nums ${
                  active
                    ? 'bg-cobalt text-white shadow-2xs'
                    : 'border border-white/80 bg-white/70 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white hover:text-ink'
                }`}
              >
                {b.label} ({counts[b.id]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista editorial limpia de fuentes */}
      <div className="overflow-hidden rounded-[18px] border border-white/85 bg-white/85 shadow-[0_0_0_1px_rgba(12,29,51,0.07),0_16px_40px_-24px_rgba(12,29,51,0.16)]">
        {filtered.length > 0 ? (
          <ul className="divide-y divide-rule/75 text-[13.5px]">
            {filtered.slice(0, visibleCount).map(({ fuente: f, fmt }) => (
              <li key={f.fuente_id} className="px-4 py-3.5 transition-colors hover:bg-[#F7FBFF] sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={fmt.humanPortalUrl ?? f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-cobalt hover:underline"
                      >
                        <span>{f.nombre}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-cobalt/75" />
                      </a>
                      <span className="text-[11.5px] text-ink-muted">{fmt.label}</span>
                    </div>
                    {f.notas && (
                      <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">
                        {cleanSourceNotes(f.notas)}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right text-[12px] text-ink-muted tabular-nums">
                    <p className="font-medium text-ink/85">{f.organismo}</p>
                    <p className="mt-0.5">{f.fecha_descarga}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-10 text-center text-[13.5px] text-ink-muted">
            No encontramos fuentes para “{query}” en esta categoría.
          </div>
        )}

        {filtered.length > visibleCount && (
          <div className="border-t border-rule/75 bg-[#F4F9FD]/85 px-5 py-3.5 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 36)}
              className="bencho-press cursor-pointer rounded-full border border-rule bg-white px-4 py-1.5 text-[13px] font-medium text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt hover:text-white"
            >
              Mostrar más fuentes ({filtered.length - visibleCount} restantes)
            </button>
          </div>
        )}
      </div>
    </section>
  );
});
