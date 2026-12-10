import { memo, useCallback, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from './AtlasIcons';
import type { CoberturaDetallada, EmpresaConPlantas } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getCategoryMedia } from '@/lib/categoryMedia';
import { CompanyLogo } from './CompanyLogo';
import { InteractiveCardCarousel } from './InteractiveCardCarousel';

const DESKTOP_PAGE_SIZE = 8;
const MOBILE_GROUP_SIZE = 3;

interface CompaniesCoverageSplitProps {
  empresas: EmpresaConPlantas[];
  cobertura: CoberturaDetallada;
  argentinaSilhouettePath: string;
}

interface CompanyHighlightCardProps {
  item: EmpresaConPlantas;
  regions: string[];
  onHoverRegions: (regions: string[]) => void;
}

const CompanyHighlightCard = memo(function CompanyHighlightCard({
  item,
  regions,
  onHoverRegions,
}: CompanyHighlightCardProps) {
  const dominantProd = item.productos[0];
  const categoria = dominantProd?.categoria ?? 'petroquimica';
  const accent = getCategoryAccent(categoria);
  const media = getCategoryMedia(categoria);

  return (
    <a
      href={`/empresas/${item.empresa.empresa_id}`}
      onMouseEnter={() => onHoverRegions(regions)}
      onFocus={() => onHoverRegions(regions)}
      onMouseLeave={() => onHoverRegions([])}
      onBlur={() => onHoverRegions([])}
      className="bencho-press group relative flex h-[128px] flex-col justify-between overflow-hidden rounded-md border border-rule/90 bg-stone-tint p-4 transition-colors duration-150 hover:border-cobalt/65 hover:bg-white hover:shadow-[0_4px_12px_-6px_rgba(12,29,51,0.14)]"
    >
      {/* Franja fotográfica industrial sutilmente fundida sobre el borde derecho */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 top-0 w-28 overflow-hidden"
      >
        <picture className="block h-full w-full">
          <source srcSet={media.webp} type="image/webp" />
          <img
            src={media.jpg}
            alt=""
            width={media.width}
            height={media.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-[0.16] transition-[transform,opacity,background-color,border-color,color,width] duration-300 group-hover:scale-105 group-hover:opacity-[0.3]"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-stone-tint via-stone-tint/85 to-stone-tint/25 group-hover:from-white group-hover:via-white/85" />
      </div>

      <div className="relative z-10 flex items-start gap-3">
        <CompanyLogo
          empresaId={item.empresa.empresa_id}
          empresaNombre={item.empresa.razon_social}
          size="sm"
          accentColor={accent}
          fallbackIconId={dominantProd?.icono_id}
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[15px] font-normal leading-snug tracking-[-0.01em] text-ink group-hover:text-cobalt">
            {item.empresa.razon_social}
          </h3>
          <p className="mt-1 truncate text-[13px] font-normal text-ink-muted">
            {item.productos.map((p) => p.nombre).join(' · ')}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-3 flex items-center justify-between gap-2 text-[11.5px] font-normal text-ink-muted tabular-nums">
        <span className="truncate">
          {item.provincias.map((p) => p.nombre).join(', ')} · {item.plantas.length}{' '}
          {item.plantas.length === 1 ? 'planta' : 'plantas'}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {item.mercado && item.mercado.tipo_cotizacion !== 'no_cotiza' && item.mercado.ticker && (
            <span className="rounded-md border border-cobalt/25 bg-[#EBF4FC] px-1.5 py-0.5 font-medium text-cobalt">
              {item.mercado.ticker}
            </span>
          )}
          {item.vinculosB2BCount > 0 && (
            <span className="rounded-md border border-ochre-metal/25 bg-[#FDF0E9] px-1.5 py-0.5 font-medium text-ochre-metal">
              {item.vinculosB2BCount} B2B
            </span>
          )}
        </div>
      </div>
    </a>
  );
});

export function CompaniesCoverageSplit({
  empresas,
  cobertura,
  argentinaSilhouettePath,
}: CompaniesCoverageSplitProps) {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [hoveredRegions, setHoveredRegions] = useState<string[]>([]);
  const [desktopPage, setDesktopPage] = useState(0);
  const [showAllDesktop, setShowAllDesktop] = useState(false);
  const companiesPanelRef = useRef<HTMLDivElement | null>(null);

  const handleHoverRegions = useCallback((regs: string[]) => {
    setHoveredRegions(regs);
  }, []);

  const scrollToCompaniesOnMobile = useCallback(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;
    requestAnimationFrame(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      companiesPanelRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, []);

  const handleToggleRegion = useCallback(
    (region: string | null, options?: { scrollToCompanies?: boolean }) => {
      setSelectedRegion((curr) => {
        const next = region === null || curr === region ? null : region;
        if (options?.scrollToCompanies) {
          scrollToCompaniesOnMobile();
        }
        return next;
      });
      setDesktopPage(0);
    },
    [scrollToCompaniesOnMobile]
  );

  const empresaEntries = useMemo(
    () =>
      empresas.map((item) => {
        const regSet = new Set(item.provincias.map((p) => p.region));
        return {
          item,
          regions: [...regSet],
          regSet,
        };
      }),
    [empresas]
  );

  const visibleEmpresas = useMemo(() => {
    if (!selectedRegion) return empresaEntries;
    return empresaEntries.filter((e) =>
      e.regSet.has(selectedRegion as (typeof e.item.provincias)[number]['region'])
    );
  }, [empresaEntries, selectedRegion]);

  const mobileGroupedSlides = useMemo(() => {
    const groups: Array<typeof visibleEmpresas> = [];
    for (let i = 0; i < visibleEmpresas.length; i += MOBILE_GROUP_SIZE) {
      groups.push(visibleEmpresas.slice(i, i + MOBILE_GROUP_SIZE));
    }
    return groups;
  }, [visibleEmpresas]);

  const desktopTotalPages = Math.max(1, Math.ceil(visibleEmpresas.length / DESKTOP_PAGE_SIZE));
  const safeDesktopPage = Math.min(desktopPage, desktopTotalPages - 1);
  const desktopVisibleSlice = useMemo(() => {
    if (showAllDesktop) return visibleEmpresas;
    const start = safeDesktopPage * DESKTOP_PAGE_SIZE;
    return visibleEmpresas.slice(start, start + DESKTOP_PAGE_SIZE);
  }, [visibleEmpresas, safeDesktopPage, showAllDesktop]);

  const hoveredSet = useMemo(() => new Set(hoveredRegions), [hoveredRegions]);

  const regionStats = useMemo(() => {
    const empByRegion = new Map<string, number>();
    const plantsByRegion = new Map<string, number>();
    for (const reg of cobertura.porRegion) {
      empByRegion.set(reg.region, 0);
      plantsByRegion.set(reg.region, 0);
    }
    for (const entry of empresaEntries) {
      for (const r of entry.regions) {
        empByRegion.set(r, (empByRegion.get(r) ?? 0) + 1);
      }
    }
    for (const prov of cobertura.provincias) {
      const r = prov.provincia.region;
      plantsByRegion.set(r, (plantsByRegion.get(r) ?? 0) + prov.plantasCount);
    }
    const maxPlants = Math.max(1, ...plantsByRegion.values());
    return cobertura.porRegion.map((reg) => {
      const empresasCount = empByRegion.get(reg.region) ?? 0;
      const plantasCount = plantsByRegion.get(reg.region) ?? 0;
      return {
        ...reg,
        empresasCount,
        plantasCount,
        sharePct: Math.max(8, Math.round((plantasCount / maxPlants) * 100)),
      };
    });
  }, [cobertura, empresaEntries]);

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Columna izquierda compacta con swipe por tandas en mobile y paginación en desktop */}
      <div
        ref={companiesPanelRef}
        className="flex min-w-0 scroll-mt-20 flex-col justify-between border-t-2 border-ink pt-5 lg:col-span-7"
      >
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-[22px] font-normal leading-[1.15] tracking-[-0.022em] text-ink">
                  Empresas predominantes y plantas
                </h2>
                {selectedRegion && (
                  <button
                    type="button"
                    onClick={() => handleToggleRegion(null)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-cobalt/35 bg-[#EBF4FC] px-2.5 py-0.5 text-[12px] font-medium text-cobalt hover:bg-cobalt hover:text-white"
                  >
                    <span>Región {selectedRegion}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-[14px] font-normal text-ink-muted">
                Solo hechos verificables con fuente pública, sin facturación ni cuotas estimadas.
              </p>
            </div>
            <a href="/empresas" className="text-[13px] font-medium text-cobalt hover:underline">
              Ver directorio →
            </a>
          </div>

          {/* Filtro rápido por región para celular (arriba de las tarjetas) */}
          <div className="atlas-no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
            <button
              type="button"
              onClick={() => handleToggleRegion(null)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                selectedRegion === null
                  ? 'border-cobalt bg-cobalt text-white'
                  : 'border-rule bg-[#F6FAFE] text-ink-muted'
              }`}
            >
              Todas ({empresas.length})
            </button>
            {cobertura.porRegion
              .filter((r) => r.conDatos > 0)
              .map((reg) => {
                const active = selectedRegion === reg.region;
                return (
                  <button
                    key={reg.region}
                    type="button"
                    onClick={() => handleToggleRegion(reg.region)}
                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                      active
                        ? 'border-cobalt bg-cobalt text-white'
                        : 'border-rule bg-[#F6FAFE] text-ink-muted'
                    }`}
                  >
                    {reg.region}
                  </button>
                );
              })}
          </div>

          {/* Vista celular compacta: carrusel de tandas de 3 empresas (~460px de altura total) */}
          <div className="mt-4 sm:hidden">
            <InteractiveCardCarousel
              ariaLabel="Empresas predominantes verificadas"
              desktopCols={1}
              resetKey={selectedRegion ?? 'todas'}
              title={
                <span className="text-[12.5px] font-medium text-ink-muted tabular-nums">
                  Deslizá para recorrer las {visibleEmpresas.length} operadoras
                </span>
              }
              slides={mobileGroupedSlides.map((group, slideIdx) => (
                <ul key={slideIdx} className="space-y-2.5">
                  {group.map(({ item, regions }) => (
                    <li key={item.empresa.empresa_id}>
                      <CompanyHighlightCard
                        item={item}
                        regions={regions}
                        onHoverRegions={handleHoverRegions}
                      />
                    </li>
                  ))}
                </ul>
              ))}
              slideKeys={mobileGroupedSlides.map((_, idx) => `${selectedRegion ?? 'all'}-${idx}`)}
            />
          </div>

          {/* Vista tablet/desktop compacta: grilla 2×4 paginada (alineada al panel de cobertura) */}
          <div className="hidden sm:block">
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {desktopVisibleSlice.map(({ item, regions }) => (
                <li key={item.empresa.empresa_id}>
                  <CompanyHighlightCard
                    item={item}
                    regions={regions}
                    onHoverRegions={handleHoverRegions}
                  />
                </li>
              ))}
            </ul>

            {visibleEmpresas.length > DESKTOP_PAGE_SIZE && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {!showAllDesktop ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDesktopPage((p) => (p - 1 + desktopTotalPages) % desktopTotalPages)
                      }
                      aria-label="Página anterior de empresas"
                      className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-[12.5px] font-medium text-ink-muted tabular-nums">
                      Página {safeDesktopPage + 1} de {desktopTotalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDesktopPage((p) => (p + 1) % desktopTotalPages)}
                      aria-label="Página siguiente de empresas"
                      className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[12.5px] text-ink-muted tabular-nums">
                    Mostrando todas las {visibleEmpresas.length} operadoras
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowAllDesktop((v) => !v)}
                  className="cursor-pointer text-[12.5px] font-medium text-cobalt hover:underline"
                >
                  {showAllDesktop
                    ? 'Compactar a 8 por vista'
                    : `Ver las ${visibleEmpresas.length} operadoras juntas`}
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 border-t border-rule pt-4 text-[13px] font-normal text-ink-muted tabular-nums">
          {selectedRegion
            ? `Mostrando ${visibleEmpresas.length} de ${empresas.length} operadoras en ${selectedRegion} · `
            : ''}
          {cobertura.totales.empresasVerificadas} empresas verificadas ·{' '}
          {cobertura.totales.plantasGeorreferenciadas} plantas georreferenciadas
        </p>
      </div>

      {/* Columna derecha fija (sticky) en porcelana + Pantone Celeste editorial */}
      <aside className="relative overflow-hidden rounded-lg border border-rule bg-white text-ink shadow-[0_1px_2px_rgba(12,29,51,0.04),0_12px_28px_-16px_rgba(14,107,168,0.16)] lg:sticky lg:top-24 lg:col-span-5">
        {/* Cabecera editorial con tinte Pantone Celeste suave y silueta oficial de Argentina */}
        <div className="relative overflow-hidden border-b border-rule bg-gradient-to-br from-[#EEF6FD] via-[#F6FAFE] to-white px-6 pb-5 pt-6 sm:px-7">
          {argentinaSilhouettePath && (
            <svg
              aria-hidden="true"
              viewBox="0 0 260 360"
              className="pointer-events-none absolute -right-6 -top-2 h-[270px] w-[196px] text-cobalt/[0.08]"
            >
              <path d={argentinaSilhouettePath} fill="currentColor" stroke="currentColor" strokeWidth="0.9" />
            </svg>
          )}

          <div className="relative z-10">
            <h2 className="font-display text-[22px] font-normal leading-[1.15] tracking-[-0.02em] text-ink">
              Cobertura territorial
            </h2>
            <p className="mt-1.5 max-w-[38ch] text-[13.5px] leading-relaxed text-ink-muted">
              Registros públicos de todo el país, sin estimaciones ni cifras completadas.
            </p>

            {/* 3 métricas clave sin redundancias ni barras al 100% */}
            <dl className="mt-5 grid grid-cols-3 divide-x divide-rule/80 border-t border-rule/80 pt-4 tabular-nums">
              <div className="pr-3">
                <dd className="font-display text-[24px] font-normal leading-none tracking-[-0.02em] text-cobalt">
                  {cobertura.totales.provinciasConDatos}
                </dd>
                <dt className="mt-1.5 text-[12px] text-ink-muted">Jurisdicciones</dt>
              </div>
              <div className="px-3">
                <dd className="font-display text-[24px] font-normal leading-none tracking-[-0.02em] text-ink">
                  {cobertura.totales.departamentosConDatos}
                </dd>
                <dt className="mt-1.5 text-[12px] text-ink-muted">Departamentos</dt>
              </div>
              <div className="pl-3">
                <dd className="font-display text-[24px] font-normal leading-none tracking-[-0.02em] text-ink">
                  {cobertura.totales.fuentesVerificadas}
                </dd>
                <dt className="mt-1.5 text-[12px] text-ink-muted">Fuentes públicas</dt>
              </div>
            </dl>
          </div>
        </div>

        {/* Distribución regional proporcional a la densidad industrial real */}
        <div className="px-6 py-5 sm:px-7">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <p className="text-[12px] font-medium text-ink-muted">
              Distribución por región
            </p>
            {selectedRegion ? (
              <button
                type="button"
                onClick={() => handleToggleRegion(null)}
                className="cursor-pointer text-[12px] font-medium text-cobalt hover:underline"
              >
                Ver todas
              </button>
            ) : (
              <span className="text-[11.5px] text-ink-muted/85">Plantas · Operadoras</span>
            )}
          </div>

          <ul className="divide-y divide-rule/75 border-y border-rule/75 text-[13px] tabular-nums">
            {regionStats.map((reg) => {
              const isSelected = selectedRegion === reg.region;
              const isHovered = hoveredSet.has(reg.region);
              const isHighlighted = isSelected || isHovered;
              return (
                <li key={reg.region}>
                  <button
                    type="button"
                    onClick={() => handleToggleRegion(reg.region, { scrollToCompanies: true })}
                    aria-pressed={isSelected}
                    className={`group relative flex w-full cursor-pointer items-center justify-between gap-3 px-2.5 py-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#EBF4FC] text-ink'
                        : isHovered
                          ? 'bg-[#F4F9FE] text-ink'
                          : 'text-ink hover:bg-[#F7FBFE]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-1 left-0 w-[2.5px] rounded-full transition-opacity duration-150 ${
                        isSelected
                          ? 'bg-cobalt opacity-100'
                          : isHovered
                            ? 'bg-cobalt/65 opacity-100'
                            : 'bg-cobalt opacity-0'
                      }`}
                    />
                    <div className="min-w-0">
                      <span
                        className={`block font-medium leading-tight transition-colors duration-150 ${
                          isSelected ? 'text-cobalt' : 'text-ink group-hover:text-cobalt'
                        }`}
                      >
                        {reg.region}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-ink-muted">
                        {reg.sinDatos > 0
                          ? `${reg.conDatos} de ${reg.total} prov.`
                          : `${reg.total} ${reg.total === 1 ? 'provincia' : 'provincias'}`}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="hidden h-[5px] w-20 overflow-hidden rounded-full bg-[#E5EFF8] sm:block"
                      >
                        <div
                          className={`h-full rounded-full transition-[width,background-color] duration-200 ${
                            isHighlighted ? 'bg-cobalt' : 'bg-[#6FA8D2]'
                          }`}
                          style={{ width: `${reg.sharePct}%` }}
                        />
                      </div>
                      <div className="min-w-[98px] text-right leading-tight">
                        <span className="font-medium text-ink">
                          {reg.plantasCount} {reg.plantasCount === 1 ? 'planta' : 'plantas'}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] text-ink-muted">
                          {reg.empresasCount} {reg.empresasCount === 1 ? 'empresa' : 'empresas'}
                        </span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {cobertura.totales.provinciasSinDatos > 0 && (
            <p className="mt-3 text-[12px] text-ink-muted tabular-nums">
              Restan {cobertura.totales.provinciasSinDatos} jurisdicciones pendientes de relevamiento.
            </p>
          )}
        </div>

        {/* Pie sobrio en cobalto oficial */}
        <div className="border-t border-rule/80 bg-[#F8FBFE] px-6 py-4 sm:px-7">
          <a
            href="/cobertura"
            className="bencho-press inline-flex w-full items-center justify-center gap-2 rounded-md bg-cobalt px-4 py-2.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
          >
            <span>Explorar cobertura por provincia</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </aside>
    </div>
  );
}
