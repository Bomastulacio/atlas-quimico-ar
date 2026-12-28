import { useMemo } from 'react';
import { ArrowUp } from './AtlasIcons';
import type { CoberturaDetallada } from '@/data';

interface CompaniesCoverageSplitProps {
  cobertura: CoberturaDetallada;
  argentinaSilhouettePath: string;
}

export function CompaniesCoverageSplit({
  cobertura,
  argentinaSilhouettePath,
}: CompaniesCoverageSplitProps) {
  const regionStats = useMemo(() => {
    const plantsByRegion = new Map<string, number>();
    for (const reg of cobertura.porRegion) {
      plantsByRegion.set(reg.region, 0);
    }
    for (const prov of cobertura.provincias) {
      const r = prov.provincia.region;
      plantsByRegion.set(r, (plantsByRegion.get(r) ?? 0) + prov.plantasCount);
    }
    const maxPlants = Math.max(1, ...plantsByRegion.values());
    return cobertura.porRegion.map((reg) => {
      const plantasCount = plantsByRegion.get(reg.region) ?? 0;
      return {
        region: reg.region,
        provinciasTotal: reg.total,
        plantasCount,
        sharePct: Math.max(8, Math.round((plantasCount / maxPlants) * 100)),
      };
    });
  }, [cobertura]);

  const handleBackToMap = () => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('atlas:focus-map', { detail: { recenter: true } }));
  };

  return (
    <div className="relative overflow-hidden border-t border-ink/14 pt-12 sm:pt-14">
      {argentinaSilhouettePath && (
        <svg
          aria-hidden="true"
          viewBox="0 0 260 360"
          className="pointer-events-none absolute -bottom-12 right-4 hidden h-[340px] w-[245px] text-cobalt/[0.06] lg:block"
        >
          <path d={argentinaSilhouettePath} fill="currentColor" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      )}

      <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-end">
        {/* Columna principal: datos reales contados en prosa editorial en lugar de tira de 4 cajas KPI */}
        <div className="lg:col-span-7">
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.45rem)] font-normal leading-[1.08] tracking-[-0.024em] text-ink">
            Cobertura nacional con respaldo público
          </h2>

          <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.62] text-ink-muted tabular-nums">
            El relevamiento cubre las{' '}
            <strong className="font-medium text-ink">
              {cobertura.totales.provinciasConDatos} jurisdicciones
            </strong>{' '}
            del país con{' '}
            <strong className="font-medium text-ink">
              {cobertura.totales.cadenasVerificadas} cadenas industriales
            </strong>
            ,{' '}
            <strong className="font-medium text-ink">
              {cobertura.totales.plantasGeorreferenciadas} plantas
            </strong>{' '}
            en {cobertura.totales.departamentosConDatos} departamentos y{' '}
            <strong className="font-medium text-ink">
              {cobertura.totales.fuentesVerificadas} fuentes oficiales
            </strong>{' '}
            enlazadas a su organismo y año original.
          </p>

          <p className="mt-2.5 max-w-[54ch] text-[14.5px] leading-relaxed text-ink-muted">
            Cuando una cifra no existe en documentos públicos verificables, figura explícitamente sin
            datos.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={handleBackToMap}
              className="bencho-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-cobalt px-4.5 py-2.5 text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Volver al mapa 3D</span>
            </button>

            <a
              href="/cobertura"
              className="text-[13.5px] font-medium text-ink transition-colors duration-150 hover:text-cobalt"
            >
              Tablero de cobertura
            </a>
            <a
              href="/comparar"
              className="text-[13.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-cobalt"
            >
              Comparar regiones
            </a>
            <a
              href="/empresas"
              className="text-[13.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-cobalt"
            >
              Directorio de empresas
            </a>
          </div>
        </div>

        {/* Columna derecha: densidad regional limpia con filetes sobrios */}
        <div className="lg:col-span-5">
          <div className="mb-3 flex items-baseline justify-between text-[13px] text-ink-muted">
            <span className="font-medium text-ink">Plantas por región</span>
            <span className="tabular-nums">
              {cobertura.totales.departamentosConDatos} departamentos
            </span>
          </div>

          <ul className="divide-y divide-ink/10 border-y border-ink/14 text-[13.5px] tabular-nums">
            {regionStats.map((reg, idx) => {
              const staggerMs = [0, 45, 85, 120, 150, 175][idx] ?? 175;
              return (
                <li key={reg.region} className="flex items-center justify-between gap-4 py-2.5">
                  <span className="min-w-[84px] font-medium text-ink">{reg.region}</span>
                  <div
                    aria-hidden="true"
                    className="h-[4px] flex-1 overflow-hidden rounded-full bg-[#E3EFFA]"
                  >
                    <div
                      className="atlas-region-bar h-full rounded-full bg-cobalt/85"
                      style={{
                        width: `${reg.sharePct}%`,
                        transitionDelay: `${staggerMs}ms`,
                      }}
                    />
                  </div>
                  <span className="min-w-[78px] text-right text-[12.5px] text-ink-muted">
                    {reg.plantasCount} {reg.plantasCount === 1 ? 'planta' : 'plantas'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
