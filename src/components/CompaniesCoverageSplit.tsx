import { memo, useCallback, useMemo, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { CoberturaDetallada, EmpresaConPlantas } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getCategoryMedia } from '@/lib/categoryMedia';
import { CompanyLogo } from './CompanyLogo';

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
      className="bencho-press group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-rule/90 bg-[#F6FAFE] p-4 transition-colors duration-150 hover:border-cobalt/65 hover:bg-white hover:shadow-[0_12px_26px_-16px_rgba(14,107,168,0.28)]"
    >
      {/* Filete cromático discreto en borde izquierdo */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[3px] opacity-80 transition-opacity duration-150 group-hover:opacity-100"
        style={{ backgroundColor: accent }}
      />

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
            className="h-full w-full object-cover object-center opacity-[0.16] transition-all duration-300 group-hover:scale-105 group-hover:opacity-[0.3]"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-[#F6FAFE] via-[#F6FAFE]/85 to-[#F6FAFE]/25 group-hover:from-white group-hover:via-white/85" />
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
        <div className="min-w-0">
          <h3 className="font-display text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink group-hover:text-cobalt">
            {item.empresa.razon_social}
          </h3>
          <p className="mt-1 text-[13px] font-normal text-ink-muted">
            {item.productos.map((p) => p.nombre).join(' · ')}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-normal text-ink-muted tabular-nums">
        <span>
          {item.provincias.map((p) => p.nombre).join(', ')} · {item.plantas.length}{' '}
          {item.plantas.length === 1 ? 'planta' : 'plantas'}
        </span>
        <div className="flex items-center gap-1">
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

  const handleHoverRegions = useCallback((regs: string[]) => {
    setHoveredRegions(regs);
  }, []);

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
    return empresaEntries.filter((e) => e.regSet.has(selectedRegion as (typeof e.item.provincias)[number]['region']));
  }, [empresaEntries, selectedRegion]);

  const hoveredSet = useMemo(() => new Set(hoveredRegions), [hoveredRegions]);
  const pctCobertura = Math.round(
    (cobertura.totales.provinciasConDatos / cobertura.totales.totalProvincias) * 100
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Columna izquierda scrolleable con las tarjetas de empresas */}
      <div className="flex flex-col justify-between rounded-2xl border border-rule bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-7 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-[22px] font-medium leading-[1.15] tracking-[-0.022em] text-ink">
                  Empresas predominantes y plantas
                </h2>
                {selectedRegion && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegion(null)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cobalt/35 bg-[#EBF4FC] px-2.5 py-0.5 text-[12px] font-medium text-cobalt hover:bg-cobalt hover:text-white"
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

          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {visibleEmpresas.map(({ item, regions }) => (
              <li key={item.empresa.empresa_id}>
                <CompanyHighlightCard
                  item={item}
                  regions={regions}
                  onHoverRegions={handleHoverRegions}
                />
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 border-t border-rule pt-4 text-[13px] font-normal text-ink-muted tabular-nums">
          {selectedRegion
            ? `Mostrando ${visibleEmpresas.length} de ${empresas.length} operadoras en ${selectedRegion} · `
            : ''}
          {cobertura.totales.empresasVerificadas} empresas verificadas ·{' '}
          {cobertura.totales.plantasGeorreferenciadas} plantas georreferenciadas
        </p>
      </div>

      {/* Columna derecha fija (sticky) en marino Pantone profundo + silueta territorial */}
      <aside className="relative overflow-hidden rounded-2xl border border-[#245A8E]/40 bg-gradient-to-br from-[#0B233B] via-[#103254] to-[#15426E] p-6 text-white shadow-[0_26px_60px_-24px_rgba(11,35,59,0.52)] sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
        {/* Silueta SVG oficial de Argentina en celeste translúcido */}
        {argentinaSilhouettePath && (
          <svg
            aria-hidden="true"
            viewBox="0 0 260 360"
            className="pointer-events-none absolute -right-4 top-6 h-[320px] w-[230px] text-[#7CC4FA]/[0.09]"
          >
            <path d={argentinaSilhouettePath} fill="currentColor" stroke="currentColor" strokeWidth="1" />
          </svg>
        )}

        <div className="relative z-10">
          <div className="border-b border-white/14 pb-4">
            <h2 className="font-display text-[22px] font-medium leading-[1.15] tracking-[-0.022em] text-white">
              Indicador de cobertura
            </h2>
            <p className="mt-1 text-[14px] font-normal text-[#CBE2F7]/80">
              Donde faltan datos confiables, el atlas lo declara sin estimaciones.
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between text-[14px] tabular-nums">
              <span className="font-normal text-white/90">Cobertura jurisdiccional verificada</span>
              <span className="font-display text-[20px] font-medium tracking-[-0.02em] text-[#7CC4FA]">
                {cobertura.totales.provinciasConDatos} / {cobertura.totales.totalProvincias} ({pctCobertura}%)
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5AB2F7] to-[#87CEFA] shadow-[0_0_16px_rgba(124,196,250,0.6)]"
                style={{ width: `${pctCobertura}%` }}
              />
            </div>
            <p className="mt-3 text-[13px] font-normal text-[#CBE2F7]/75 tabular-nums">
              {cobertura.totales.departamentosConDatos} departamentos confiables ·{' '}
              {cobertura.totales.provinciasSinDatos} provincias sin datos ·{' '}
              {cobertura.totales.fuentesVerificadas} fuentes con SHA-256.
            </p>
          </div>

          {/* Desglose interactivo por región (se ilumina al pasar sobre empresas y filtra con click) */}
          <div className="mt-5">
            <p className="mb-2 text-[12px] font-medium text-[#9EC9EE]">
              Regiones (click para filtrar empresas)
            </p>
            <ul className="divide-y divide-white/10 rounded-xl border border-white/12 bg-white/[0.04] text-[13px] tabular-nums">
              {cobertura.porRegion.map((reg) => {
                const isSelected = selectedRegion === reg.region;
                const isHovered = hoveredSet.has(reg.region);
                const isHighlighted = isSelected || isHovered;
                return (
                  <li key={reg.region}>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedRegion((curr) => (curr === reg.region ? null : reg.region))
                      }
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors duration-150 ${
                        isSelected
                          ? 'bg-white/14 text-white'
                          : isHovered
                            ? 'bg-white/[0.08] text-white'
                            : 'text-white/85 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-medium">
                        <span
                          className={`h-2 w-2 rounded-full transition-colors duration-150 ${
                            isHighlighted ? 'bg-ochre-metal' : 'bg-[#7CC4FA]'
                          }`}
                        />
                        <span>{reg.region}</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/12">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              isHighlighted
                                ? 'bg-ochre-metal shadow-[0_0_10px_rgba(217,93,36,0.65)]'
                                : reg.conDatos > 0
                                  ? 'bg-[#64B5F6]'
                                  : 'bg-white/25'
                            }`}
                            style={{ width: `${reg.porcentaje}%` }}
                          />
                        </div>
                        <span className="w-16 text-right text-[#CBE2F7]/85">
                          {reg.conDatos} de {reg.total}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 border-t border-white/14 pt-4">
            <a
              href="/cobertura"
              className="bencho-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-ochre-metal px-4 py-2.5 text-[13px] font-medium text-white shadow-sm transition-colors duration-150 hover:bg-[#BF4E1B]"
            >
              <span>Ver tablero de cobertura y faltantes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
