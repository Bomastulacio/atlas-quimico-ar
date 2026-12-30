import { useEffect, useMemo, useRef } from 'react';
import { TrendingDown, TrendingUp } from './AtlasIcons';
import type {
  DolarSelector,
  EmpresaMercado,
  TipoCambioRegistro,
} from '@/schemas';
import { computeValuationArsUsd, formatMarketCap } from '@/lib/marketValuation';
import type { HomeShowcaseEmpresa } from '@/lib/ssrPayloads';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { CompanyLogo } from './CompanyLogo';

interface EconomyOrbitalIntroProps {
  empresas: HomeShowcaseEmpresa[];
  empresasMercado: EmpresaMercado[];
  tiposCambio: TipoCambioRegistro[];
  dolarCasa: DolarSelector;
  totalEmpresas: number;
  gruposCount: number;
  cotizantesCount: number;
}

// Primera oración fija en tinta plena; la segunda se enciende letra por letra en la mitad del scroll
const HEADLINE_LEAD = 'Quiénes operan la industria argentina.';
const HEADLINE_REVEAL = 'Sus plantas y cotización en bolsa.';
const HEADLINE_TEXT = `${HEADLINE_LEAD} ${HEADLINE_REVEAL}`;
const BASE_INK_OPACITY = 0.28;

// Orden curado de las 12 cotizantes verificadas para alternar líderes locales y matrices globales
const FEATURED_LISTED_ORDER: readonly string[] = [
  'ypf-sa',
  'pampa-energia-sa',
  'tgs-sa',
  'vista-energy-ar',
  'ternium-argentina-sa',
  'aluar-saic',
  'central-puerto-sa',
  'loma-negra-ciasa',
  'rio-tinto-litio-ar',
  'dow-pbbpolisur',
  'unipar-indupa',
  'molinos-agro-sa',
];

// Inclinaciones sutiles fijas por tarjeta (inspiración antiwebslop.com) que se atenúan al pasar por el centro
const CARD_TILTS_DEG: readonly number[] = [
  1.5, -2.1, 1.8, -2.4, 0.9, -1.7, 2.0, -1.2, -1.9, 1.4, -1.3, 1.6,
];

const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  'ypf-sa': 'YPF',
  'pampa-energia-sa': 'Pampa Energía',
  'tgs-sa': 'TGS',
  'vista-energy-ar': 'Vista Energy',
  'ternium-argentina-sa': 'Ternium',
  'aluar-saic': 'Aluar',
  'central-puerto-sa': 'Central Puerto',
  'loma-negra-ciasa': 'Loma Negra',
  'rio-tinto-litio-ar': 'Rio Tinto',
  'dow-pbbpolisur': 'Dow',
  'unipar-indupa': 'Unipar',
  'molinos-agro-sa': 'Molinos Agro',
};

const SECTOR_HINT_BY_ID: Record<string, string> = {
  'ypf-sa': 'Refinación y gas',
  'pampa-energia-sa': 'Energía y petroq.',
  'tgs-sa': 'Gas y GLP',
  'vista-energy-ar': 'Crudo Vaca Muerta',
  'ternium-argentina-sa': 'Acero integrado',
  'aluar-saic': 'Aluminio primario',
  'central-puerto-sa': 'Generación eléctrica',
  'loma-negra-ciasa': 'Cemento Portland',
  'rio-tinto-litio-ar': 'Carbonato de litio',
  'dow-pbbpolisur': 'Etileno y PE',
  'unipar-indupa': 'Cloro-Soda y PVC',
  'molinos-agro-sa': 'Soja y derivados',
};

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function formatUnitQuote(mercado: EmpresaMercado): string | null {
  if (mercado.ultimo_precio === null || !mercado.moneda_origen) return null;
  const price = mercado.ultimo_precio;
  const decimals = price >= 100 ? 0 : 2;
  const formatted = price.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${mercado.moneda_origen} ${formatted}`;
}

/**
 * Escena editorial de scroll horizontal conducido por el scroll vertical para `#economia`
 * (inspirada en la mecánica `pasan` de antiwebslop.com):
 * - El titular queda centrado en un escenario `sticky` a pantalla completa.
 * - Al bajar, las 12 empresas cotizantes reales (logo oficial PNG + ticker + valuación y variación)
 *   desfilan de derecha a izquierda en una única fila y se abren suavemente arriba y abajo
 *   al acercarse al centro con un aumento de escala orgánico.
 * - 100% conducido por `transform: translate3d(...) scale(...) rotate(...)` directo sobre refs DOM
 *   (0 re-renders React, 0 variables CSS heredadas, 60/120 fps GPU-only).
 */
export function EconomyOrbitalIntro({
  empresas,
  empresasMercado,
  tiposCambio,
  dolarCasa,
  totalEmpresas,
  gruposCount,
  cotizantesCount,
}: EconomyOrbitalIntroProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const filaRef = useRef<HTMLDivElement | null>(null);
  const cardBodyRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Tokenización por palabra solo para la segunda oración (evita cortes de palabra entre renglones)
  const { revealWords, totalRevealChars } = useMemo(() => {
    const rawWords = HEADLINE_REVEAL.split(' ');
    let cursor = 0;
    const words = rawWords.map((word) => ({
      word,
      chars: Array.from(word).map((ch) => ({ ch, index: cursor++ })),
    }));
    return { revealWords: words, totalRevealChars: cursor };
  }, []);

  const listedCards = useMemo(() => {
    const empresaById = new Map(empresas.map((e) => [e.empresa.empresa_id, e]));
    const liveById = new Map(empresasMercado.map((m) => [m.empresa_id, m]));

    const resolved: Array<{
      empresaId: string;
      entry: HomeShowcaseEmpresa;
      mercado: EmpresaMercado;
      displayName: string;
      sectorHint: string;
      valuationUsd: string | null;
      valuationArs: string | null;
      unitQuote: string | null;
      varPct: number | null;
      isGlobalParent: boolean;
      tickerBadge: string;
    }> = [];

    const seen = new Set<string>();
    const addById = (empresaId: string) => {
      if (seen.has(empresaId)) return;
      const entry = empresaById.get(empresaId);
      if (!entry) return;
      const mercado = liveById.get(empresaId) ?? entry.mercado;
      if (!mercado || mercado.tipo_cotizacion === 'no_cotiza') return;
      seen.add(empresaId);

      const val = computeValuationArsUsd(mercado, tiposCambio, dolarCasa);
      const tickerBadge =
        mercado.bolsa && mercado.ticker
          ? `${mercado.bolsa} ${mercado.ticker}`
          : mercado.ticker ?? 'Cotizante';

      resolved.push({
        empresaId,
        entry,
        mercado,
        displayName:
          DISPLAY_NAME_OVERRIDES[empresaId] ?? shortCompanyLabel(entry.empresa.razon_social),
        sectorHint:
          SECTOR_HINT_BY_ID[empresaId] ??
          entry.productos[0]?.nombre.split(',')[0]?.trim() ??
          'Industria nacional',
        valuationUsd: val ? formatMarketCap(val.marketCapUsd, 'USD') : null,
        valuationArs: val ? formatMarketCap(val.marketCapArs, 'ARS') : null,
        unitQuote: formatUnitQuote(mercado),
        varPct: mercado.variacion_dia_pct,
        isGlobalParent: mercado.tipo_cotizacion === 'matriz_global',
        tickerBadge,
      });
    };

    for (const id of FEATURED_LISTED_ORDER) addById(id);
    // Incluir automáticamente cualquier otra cotizante futura sin editar código
    for (const entry of empresas) addById(entry.empresa.empresa_id);

    return resolved;
  }, [empresas, empresasMercado, tiposCambio, dolarCasa]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const fila = filaRef.current;
    if (!track || !stage || !fila || typeof window === 'undefined') return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let lastFilaX = Number.NaN;
    const lastCardKey = new Array<string>(listedCards.length).fill('');
    const lastCharOpacity = new Float32Array(totalRevealChars).fill(-1);

    const resetStatic = () => {
      fila.style.transform = '';
      for (let i = 0; i < cardBodyRefs.current.length; i++) {
        const el = cardBodyRefs.current[i];
        if (el) el.style.transform = '';
        lastCardKey[i] = '';
      }
      for (let i = 0; i < totalRevealChars; i++) {
        const chEl = charRefs.current[i];
        if (chEl) chEl.style.opacity = '1';
        lastCharOpacity[i] = 1;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(1)';
      }
      lastFilaX = Number.NaN;
    };

    const update = () => {
      rafId = 0;
      if (mqReduced.matches) {
        resetStatic();
        return;
      }

      const stageW = stage.clientWidth || window.innerWidth;
      const stageH = stage.clientHeight || window.innerHeight;
      const trackRect = track.getBoundingClientRect();
      const stickyTop = 64;

      // Arranque suave apenas entra la sección y cierre limpio cuando termina el recorrido sticky
      const preEntryLead = Math.min(stageH * 0.42, 320);
      const startTop = stickyTop + preEntryLead;
      const endTop = stickyTop - Math.max(1, track.offsetHeight - stageH);
      const p = clamp01((startTop - trackRect.top) / Math.max(1, startTop - endTop));

      const isMobile = stageW < 640;
      const isTablet = stageW >= 640 && stageW < 1024;
      const cardW = isMobile ? 162 : isTablet ? 188 : 210;
      const gap = isMobile ? 12 : isTablet ? 14 : 18;
      const stride = cardW + gap;
      const totalFilaW =
        listedCards.length > 0 ? listedCards.length * cardW + (listedCards.length - 1) * gap : 0;

      // Posición inicial (entrando desde el borde derecho) hasta el cruce final por izquierda
      const startX = stageW * (isMobile ? 0.9 : 0.86);
      const endX = -(totalFilaW - stageW * (isMobile ? 0.2 : 0.24));
      const filaX = startX + p * (endX - startX);

      if (Math.abs(filaX - lastFilaX) > 0.25 || Number.isNaN(lastFilaX)) {
        lastFilaX = filaX;
        fila.style.transform = `translate3d(${filaX.toFixed(1)}px, 0, 0)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`;
      }

      // Barrido letra por letra sobre la segunda oración en el tramo medio del scroll (solo `opacity` en GPU)
      const textP = clamp01((p - 0.34) / 0.42);
      const sweepPos = textP * (totalRevealChars + 2.2);
      const edgeWindow = 2.4;
      for (let i = 0; i < totalRevealChars; i++) {
        const chEl = charRefs.current[i];
        if (!chEl) continue;
        const local = clamp01((sweepPos - i) / edgeWindow);
        const alpha =
          Math.round((BASE_INK_OPACITY + (1 - BASE_INK_OPACITY) * local) * 50) / 50;
        if (lastCharOpacity[i] !== alpha) {
          lastCharOpacity[i] = alpha;
          chEl.style.opacity = alpha >= 0.99 ? '1' : alpha.toFixed(2);
        }
      }

      // Meseta de separación vertical (cubre todo el ancho real del titular y botón sin solapes)
      // combinada con una campana central suave de escala y arco flotante orgánico
      const centerX = stageW * 0.5;
      const cardH = isMobile ? 156 : isTablet ? 178 : 200;
      const isShortViewport = stageH < 720;
      const maxScaleBoost = isMobile ? 0.08 : isShortViewport ? 0.11 : 0.15;

      const centerEl = centerRef.current;
      const centerHalfW = (centerEl?.offsetWidth ?? (isMobile ? 320 : 540)) * 0.5;
      const centerHalfH = (centerEl?.offsetHeight ?? (isMobile ? 190 : 170)) * 0.5;
      const scaledCardHalfH = cardH * (1 + maxScaleBoost) * 0.5;
      const scaledCardHalfW = cardW * (1 + maxScaleBoost) * 0.5;

      const padVertical = isMobile ? 22 : isShortViewport ? 14 : 26;
      const edgePad = isMobile ? 22 : isShortViewport ? 14 : 24;
      const minClearY = centerHalfH + scaledCardHalfH + padVertical;
      const maxFitY = Math.max(145, stageH * 0.5 - scaledCardHalfH - edgePad);
      const basePartY = Math.min(maxFitY, minClearY);
      const extraArch = Math.max(0, Math.min(isMobile ? 14 : 22, maxFitY - basePartY));

      const plateauHalf = centerHalfW + scaledCardHalfW + (isMobile ? 10 : 14);
      const flankSpan = isMobile ? 150 : Math.min(320, Math.max(200, stageW * 0.23));
      const outerRadius = plateauHalf + flankSpan;
      const scaleRadius = isMobile ? stageW * 0.68 : Math.min(540, Math.max(360, stageW * 0.42));

      for (let i = 0; i < listedCards.length; i++) {
        const cardEl = cardBodyRefs.current[i];
        if (!cardEl) continue;

        const cardCenterX = filaX + i * stride + cardW * 0.5;
        const dist = Math.abs(cardCenterX - centerX);

        let partBell: number;
        if (dist <= plateauHalf) {
          partBell = 1;
        } else if (dist >= outerRadius) {
          partBell = 0;
        } else {
          const t = (dist - plateauHalf) / flankSpan;
          partBell = 0.5 * (1 + Math.cos(Math.PI * t));
        }

        const scaleNorm = dist >= scaleRadius ? 1 : dist / scaleRadius;
        const scaleBell =
          scaleNorm >= 1 ? 0 : Math.pow(Math.cos(scaleNorm * (Math.PI * 0.5)), 1.6);

        const dir = i % 2 === 0 ? -1 : 1;
        const y = dir * Math.min(maxFitY, basePartY + extraArch * scaleBell) * partBell;
        const scale = 1 + maxScaleBoost * scaleBell;
        const baseTilt = CARD_TILTS_DEG[i % CARD_TILTS_DEG.length] ?? 0;
        const rot = baseTilt * (1 - scaleBell * 0.35);

        const key = `${y.toFixed(1)}|${scale.toFixed(3)}|${rot.toFixed(2)}`;
        if (lastCardKey[i] !== key) {
          lastCardKey[i] = key;
          cardEl.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        }
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    mqReduced.addEventListener('change', schedule);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      mqReduced.removeEventListener('change', schedule);
    };
  }, [listedCards.length, totalRevealChars]);

  return (
    <div
      ref={trackRef}
      className="atlas-pasan-track relative -mx-4 h-[215vh] sm:-mx-8 md:h-[275vh] lg:-mx-10"
    >
      <div
        ref={stageRef}
        className="atlas-pasan-stage sticky top-16 flex h-[calc(100svh-64px)] min-h-[540px] w-full flex-col items-center justify-center overflow-hidden"
      >
        {/* Núcleo editorial centrado: primera oración en tinta plena y segunda encendiéndose letra por letra en el medio del scroll */}
        <div
          ref={centerRef}
          className="pointer-events-none relative z-10 mx-auto flex max-w-[330px] flex-col items-center px-5 text-center sm:max-w-[500px] lg:max-w-[560px]"
        >
          <h2
            aria-label={HEADLINE_TEXT}
            className="font-display text-[clamp(1.65rem,3vw,2.65rem)] font-normal leading-[1.09] tracking-[-0.025em] text-ink"
          >
            <span aria-hidden="true">{HEADLINE_LEAD}</span>{' '}
            {revealWords.map((token, wIdx) => (
              <span key={`${wIdx}-${token.word}`} aria-hidden="true">
                <span className="inline-block whitespace-nowrap">
                  {token.chars.map(({ ch, index }) => (
                    <span
                      key={index}
                      ref={(node) => {
                        charRefs.current[index] = node;
                      }}
                      style={{ opacity: BASE_INK_OPACITY }}
                      className="atlas-pasan-char inline"
                    >
                      {ch}
                    </span>
                  ))}
                </span>
                {wIdx < revealWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h2>

          <div className="pointer-events-auto mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] tabular-nums">
            <span className="text-ink-muted">
              {totalEmpresas} empresas en {gruposCount} grupos, con {cotizantesCount} cotizantes en bolsa
            </span>
            <a
              href="/empresas"
              className="atlas-quote-glass-btn bencho-press inline-flex min-h-[40px] items-center rounded-full px-4 py-1.5 font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              Explorar directorio
            </a>
          </div>
        </div>

        {/* Fila horizontal única conducida por el scroll vertical: pares suben, impares bajan */}
        <div
          ref={filaRef}
          aria-label="Empresas cotizantes de la industria argentina con su valuación bursátil"
          style={{ transform: 'translate3d(100vw, 0, 0)' }}
          className="atlas-pasan-fila pointer-events-none absolute left-0 top-1/2 z-20 -mt-[78px] flex items-center gap-[12px] sm:-mt-[89px] sm:gap-[14px] lg:-mt-[100px] lg:gap-[18px]"
        >
          {listedCards.map((card, idx) => {
            const isPositive = (card.varPct ?? 0) >= 0;
            return (
              <div
                key={card.empresaId}
                className="atlas-pasan-slot h-[156px] w-[162px] flex-none sm:h-[178px] sm:w-[188px] lg:h-[200px] lg:w-[210px]"
              >
                <a
                  ref={(node) => {
                    cardBodyRefs.current[idx] = node;
                  }}
                  href={`/empresas/${card.empresaId}`}
                  className="atlas-quote-card pointer-events-auto flex h-full w-full flex-col justify-between rounded-[18px] p-3 text-left transition-[background-color,border-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt sm:rounded-[20px] sm:p-3.5 lg:p-4"
                >
                  {/* Fila superior: bolsa/ticker + variación diaria */}
                  <div className="flex items-center justify-between gap-1.5 tabular-nums">
                    <span className="truncate font-mono text-[10px] font-medium tracking-tight text-ink/70 sm:text-[10.5px]">
                      {card.tickerBadge}
                    </span>
                    {card.varPct !== null && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold sm:text-[11px] ${
                          isPositive ? 'text-emerald-react' : 'text-signal-red'
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        <span>
                          {isPositive ? '+' : ''}
                          {card.varPct.toLocaleString('es-AR', {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                          %
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Centro: logo corporativo oficial sobre insignia blanca nítida */}
                  <div className="my-auto flex items-center justify-center py-1">
                    <span className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-white/95 bg-white/92 p-1.5 shadow-[0_3px_10px_-4px_rgba(12,29,51,0.14),0_0_0_1px_rgba(12,29,51,0.05),inset_0_1px_0_rgba(255,255,255,1)] sm:h-14 sm:w-14 lg:h-[62px] lg:w-[62px] lg:rounded-[14px] lg:p-2">
                      <CompanyLogo
                        empresaId={card.empresaId}
                        empresaNombre={card.entry.empresa.razon_social}
                        size="lg"
                        fallbackIconId={card.entry.productos[0]?.icono_id}
                        eager
                        className="!h-full !w-full !border-0 !shadow-none"
                      />
                    </span>
                  </div>

                  {/* Base: empresa + valuación real en bolsa */}
                  <div className="border-t border-ink/10 pt-2 tabular-nums">
                    <div className="flex items-baseline justify-between gap-1.5">
                      <p className="truncate font-display text-[15px] font-normal leading-tight text-ink sm:text-[16.5px] lg:text-[17.5px]">
                        {card.displayName}
                      </p>
                      {card.isGlobalParent && (
                        <span className="shrink-0 text-[9.5px] font-medium text-ink/65">
                          Matriz
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-1.5">
                      <p className="truncate text-[12px] font-semibold text-cobalt sm:text-[13px]">
                        {card.valuationUsd ?? card.unitQuote ?? card.sectorHint}
                      </p>
                      {card.unitQuote && (
                        <span className="hidden shrink-0 text-[10.5px] text-ink/65 sm:inline">
                          {card.unitQuote}
                        </span>
                      )}
                    </div>
                  </div>
                </a>
              </div>
            );
          })}
        </div>

        {/* Hilo fino de avance del recorrido horizontal al pie del escenario sticky */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 z-10 h-[2px] w-28 -translate-x-1/2 overflow-hidden rounded-full bg-ink/10 sm:bottom-6 sm:w-36"
        >
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0.06)' }}
            className="h-full w-full origin-left rounded-full bg-cobalt/75"
          />
        </div>
      </div>
    </div>
  );
}
