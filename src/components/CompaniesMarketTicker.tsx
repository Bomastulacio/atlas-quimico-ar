import { memo, useMemo } from 'react';
import type { DolarSelector, EmpresaMercado, TipoCambioRegistro } from '@/schemas';
import { computeValuationArsUsd, formatMarketCap } from '@/lib/marketValuation';
import type { EmpresaConPlantas } from '@/data';
import { CompanyLogo } from './CompanyLogo';

interface CompaniesMarketTickerProps {
  empresas: EmpresaConPlantas[];
  liveMercadoById: Map<string, EmpresaMercado>;
  tiposCambio: TipoCambioRegistro[];
  dolarCasa: DolarSelector;
}

interface TickerEntry {
  empresaId: string;
  razonSocial: string;
  fallbackIconId?: string;
  tipoCapital: EmpresaConPlantas['empresa']['tipo_capital'];
  isListed: boolean;
  isGlobal: boolean;
  bolsa: string | null;
  ticker: string | null;
  varPct: number | null;
  marketCapUsdText: string | null;
}

function buildTickerItems(
  empresas: EmpresaConPlantas[],
  liveMercadoById: Map<string, EmpresaMercado>,
  tiposCambio: TipoCambioRegistro[],
  dolarCasa: DolarSelector
): { items: TickerEntry[]; listedCount: number; unlistedCount: number } {
  const listed: Array<{ entry: TickerEntry; capUsd: number; isDirect: boolean }> = [];
  const unlisted: Array<{ entry: TickerEntry; plants: number }> = [];

  for (const item of empresas) {
    const merc = liveMercadoById.get(item.empresa.empresa_id) ?? item.mercado;
    const isListed = Boolean(merc && merc.tipo_cotizacion !== 'no_cotiza');

    if (isListed && merc) {
      const val = computeValuationArsUsd(merc, tiposCambio, dolarCasa);
      listed.push({
        isDirect: merc.tipo_cotizacion === 'directa_local',
        capUsd: val?.marketCapUsd ?? 0,
        entry: {
          empresaId: item.empresa.empresa_id,
          razonSocial: item.empresa.razon_social,
          fallbackIconId: item.productos[0]?.icono_id,
          tipoCapital: item.empresa.tipo_capital,
          isListed: true,
          isGlobal: merc.tipo_cotizacion === 'matriz_global',
          bolsa: merc.bolsa,
          ticker: merc.ticker,
          varPct: merc.variacion_dia_pct,
          marketCapUsdText: val ? formatMarketCap(val.marketCapUsd, 'USD') : null,
        },
      });
    } else {
      unlisted.push({
        plants: item.plantas.length,
        entry: {
          empresaId: item.empresa.empresa_id,
          razonSocial: item.empresa.razon_social,
          fallbackIconId: item.productos[0]?.icono_id,
          tipoCapital: item.empresa.tipo_capital,
          isListed: false,
          isGlobal: false,
          bolsa: null,
          ticker: null,
          varPct: null,
          marketCapUsdText: null,
        },
      });
    }
  }

  listed.sort((a, b) => {
    if (a.isDirect !== b.isDirect) return a.isDirect ? -1 : 1;
    return b.capUsd - a.capUsd;
  });

  unlisted.sort((a, b) => {
    if (b.plants !== a.plants) return b.plants - a.plants;
    return a.entry.razonSocial.localeCompare(b.entry.razonSocial, 'es');
  });

  // Intercalado equilibrado (1 cotizante cada 2 no cotizantes al inicio) para garantizar presencia mixta en cada vista
  const merged: TickerEntry[] = [];
  let lIdx = 0;
  let uIdx = 0;

  while (lIdx < listed.length || uIdx < unlisted.length) {
    if (lIdx < listed.length) {
      merged.push(listed[lIdx]!.entry);
      lIdx++;
    }
    const batch = lIdx < listed.length ? 2 : unlisted.length - uIdx;
    for (let k = 0; k < batch && uIdx < unlisted.length; k++) {
      merged.push(unlisted[uIdx]!.entry);
      uIdx++;
    }
  }

  return {
    items: merged,
    listedCount: listed.length,
    unlistedCount: unlisted.length,
  };
}

function TickerTrack({
  items,
  ariaHidden = false,
}: {
  items: TickerEntry[];
  ariaHidden?: boolean;
}) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-2.5 pr-2.5"
    >
      {items.map((item) => {
        const hasVar = item.varPct !== null;
        const isPositive = (item.varPct ?? 0) >= 0;

        return (
          <div
            key={item.empresaId}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-md border border-rule/85 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(12,29,51,0.04)]"
          >
            <CompanyLogo
              empresaId={item.empresaId}
              empresaNombre={item.razonSocial}
              size="xs"
              fallbackIconId={item.fallbackIconId}
            />

            <span
              className="max-w-[210px] truncate whitespace-nowrap text-[12.5px] font-medium text-ink"
              title={item.razonSocial}
            >
              {item.razonSocial}
            </span>

            {item.isListed ? (
              <div className="flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                {item.bolsa && item.ticker && (
                  <span className="rounded-sm bg-stone-bg px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted">
                    {item.bolsa} · {item.ticker}
                  </span>
                )}
                {item.marketCapUsdText && (
                  <span className="text-[11.5px] font-medium text-cobalt">
                    {item.marketCapUsdText}
                  </span>
                )}
                {hasVar && (
                  <span
                    className={`rounded-sm px-1.5 py-0.5 text-[10.5px] font-medium ${
                      isPositive
                        ? 'bg-[#E7F6F1] text-emerald-react'
                        : 'bg-[#FDECEC] text-signal-red'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {item.varPct!.toLocaleString('es-AR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    %
                  </span>
                )}
              </div>
            ) : (
              <span className="whitespace-nowrap rounded-sm border border-rule/75 bg-stone-bg/85 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted">
                {item.tipoCapital === 'estatal' ? 'Estatal · No cotiza' : 'No cotiza'}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const CompaniesMarketTicker = memo(function CompaniesMarketTicker({
  empresas,
  liveMercadoById,
  tiposCambio,
  dolarCasa,
}: CompaniesMarketTickerProps) {
  const { items, listedCount, unlistedCount } = useMemo(
    () => buildTickerItems(empresas, liveMercadoById, tiposCambio, dolarCasa),
    [empresas, liveMercadoById, tiposCambio, dolarCasa]
  );

  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Cinta panorámica de empresas cotizantes y no cotizantes"
      className="cursor-default select-none overflow-hidden rounded-lg border border-rule bg-stone-tint/90 py-3"
    >
      <div className="mb-2.5 flex items-center justify-between gap-3 px-4 text-[11.5px] text-ink-muted tabular-nums">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
          <span>
            Panel continuo del universo relevado ({listedCount} cotizantes · {unlistedCount} no
            cotizantes)
          </span>
        </span>
        <span className="hidden text-[11px] text-ink-muted sm:inline">
          Pasá el cursor para pausar
        </span>
      </div>

      <div className="atlas-ticker">
        <div className="atlas-ticker-track">
          <TickerTrack items={items} />
          <TickerTrack items={items} ariaHidden />
        </div>
      </div>
    </div>
  );
});
