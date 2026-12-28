import { useEffect, useMemo, useRef, useState } from 'react';
import type { EmpresaConPlantas } from '@/data';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { CompanyLogo } from './CompanyLogo';

interface EconomyOrbitalIntroProps {
  empresas: EmpresaConPlantas[];
  totalEmpresas: number;
  gruposCount: number;
  cotizantesCount: number;
}

interface OrbitalCardSlot {
  empresaId: string;
  displayTitle?: string;
  sectorHint: string;
  side: 'left' | 'right';
  /** Posición horizontal en % desde el borde izquierdo o derecho del escenario (1280px+) */
  xPct: number;
  /** Posición vertical en % dentro del escenario sticky */
  yPct: number;
  /** Coordenadas de destino aproximadas en el viewBox SVG 1400x760 para la línea radial sutil */
  lineEndX: number;
  lineEndY: number;
  /** Escala máxima en el clímax del zoom-scroll (multi-plano Z) */
  peakScale: number;
  /** Multiplicador de profundidad para el paralaje suave con el puntero */
  depth: number;
  /** Desplazamiento inicial (convergencia desde el centro/fondo) */
  enterDx: number;
  enterDy: number;
  /** Vector radial de salida "fly-past" al atravesar la constelación */
  flyDx: number;
  flyDy: number;
  /** Pequeño desfase de entrada para lectura orgánica en ola */
  phaseOffset: number;
}

// 8 empresas emblemáticas en formato de tarjeta grande con datos reales (4 izquierda + 4 derecha).
// Distribuidas con zona central despejada para que el texto y las tarjetas nunca se solapen.
const ORBITAL_CARD_SLOTS: OrbitalCardSlot[] = [
  // Arco izquierdo (4 tarjetas amplias)
  {
    empresaId: 'ypf-sa',
    sectorHint: 'Refinación, gas y ductos',
    side: 'left',
    xPct: 6.5,
    yPct: 16,
    lineEndX: 295,
    lineEndY: 130,
    peakScale: 1.07,
    depth: 1.15,
    enterDx: 48,
    enterDy: 24,
    flyDx: -145,
    flyDy: -95,
    phaseOffset: 0.0,
  },
  {
    empresaId: 'loma-negra-ciasa',
    sectorHint: 'Cemento Portland',
    side: 'left',
    xPct: 1.2,
    yPct: 40,
    lineEndX: 230,
    lineEndY: 304,
    peakScale: 1.01,
    depth: 0.85,
    enterDx: 62,
    enterDy: 6,
    flyDx: -165,
    flyDy: -18,
    phaseOffset: 0.03,
  },
  {
    empresaId: 'aluar-saic',
    sectorHint: 'Aluminio primario',
    side: 'left',
    xPct: 5.8,
    yPct: 64,
    lineEndX: 290,
    lineEndY: 486,
    peakScale: 1.08,
    depth: 1.22,
    enterDx: 46,
    enterDy: -14,
    flyDx: -150,
    flyDy: 65,
    phaseOffset: 0.015,
  },
  {
    empresaId: 'mastellone-hnos-sa',
    displayTitle: 'Mastellone',
    sectorHint: 'Lácteos industriales',
    side: 'left',
    xPct: 13.5,
    yPct: 86,
    lineEndX: 390,
    lineEndY: 642,
    peakScale: 1.02,
    depth: 0.95,
    enterDx: 28,
    enterDy: -34,
    flyDx: -115,
    flyDy: 125,
    phaseOffset: 0.045,
  },
  // Arco derecho (4 tarjetas amplias, leve asimetría vertical para ritmo natural)
  {
    empresaId: 'ternium-argentina-sa',
    displayTitle: 'Ternium',
    sectorHint: 'Siderurgia y acero',
    side: 'right',
    xPct: 6.5,
    yPct: 17,
    lineEndX: 1105,
    lineEndY: 138,
    peakScale: 1.06,
    depth: 1.12,
    enterDx: -48,
    enterDy: 24,
    flyDx: 145,
    flyDy: -95,
    phaseOffset: 0.01,
  },
  {
    empresaId: 'pampa-energia-sa',
    sectorHint: 'Energía y petroquímica',
    side: 'right',
    xPct: 1.2,
    yPct: 41,
    lineEndX: 1170,
    lineEndY: 312,
    peakScale: 1.01,
    depth: 0.9,
    enterDx: -62,
    enterDy: 6,
    flyDx: 165,
    flyDy: -16,
    phaseOffset: 0.04,
  },
  {
    empresaId: 'quilmes-saicag',
    sectorHint: 'Maltería y cervecería',
    side: 'right',
    xPct: 5.8,
    yPct: 65,
    lineEndX: 1110,
    lineEndY: 494,
    peakScale: 1.07,
    depth: 1.18,
    enterDx: -46,
    enterDy: -14,
    flyDx: 150,
    flyDy: 68,
    phaseOffset: 0.025,
  },
  {
    empresaId: 'arcor-saic',
    sectorHint: 'Azúcar y alimentos',
    side: 'right',
    xPct: 13.5,
    yPct: 87,
    lineEndX: 1010,
    lineEndY: 648,
    peakScale: 1.02,
    depth: 0.92,
    enterDx: -28,
    enterDy: -34,
    flyDx: 115,
    flyDy: 125,
    phaseOffset: 0.055,
  },
];

const TITLE_WORDS = ['Quiénes', 'operan', 'la', 'industria', 'argentina'];

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function buildFootprintLine(entry: EmpresaConPlantas): string {
  const count = entry.plantas.length;
  const provs = entry.provincias.map((p) => p.nombre);
  if (count > 1) {
    const joined = provs.join(' y ');
    const provSummary =
      provs.length > 2 || (provs.length === 2 && joined.length > 18)
        ? `${provs.length} provincias`
        : provs.length > 0
          ? joined
          : 'Argentina';
    return `${count} plantas · ${provSummary}`;
  }
  const firstPlant = entry.plantas[0];
  if (firstPlant && provs[0]) {
    return `${firstPlant.localidad} · ${provs[0]}`;
  }
  return provs[0] ?? 'Operación nacional';
}

/**
 * Escena extendida de zoom-scroll / scrollytelling para `#economia` (inspirada en Telescope y Arrakis):
 * 1) Entrada: el título centrado se ilumina palabra por palabra y 8 tarjetas amplias emergen desde profundidad.
 * 2) Zoom-scroll de detalle: las tarjetas crecen en múltiples planos Z, trazan finas guías radiales y
 *    revelan dentro de cada marca su rubro y huella territorial real mientras la bajada cambia de acto.
 * 3) Fly-past: al seguir girando la rueda, las tarjetas se agrandan y pasan de largo hacia los bordes,
 *    despejando el escenario para el mazo de grupos (CardSwap) y las cotizantes.
 *
 * 100% conducido por refs en GPU (transform + opacity + strokeDashoffset, 0 re-renders durante el scroll).
 */
export function EconomyOrbitalIntro({
  empresas,
  totalEmpresas,
  gruposCount,
  cotizantesCount,
}: EconomyOrbitalIntroProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<SVGSVGElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const beatOneRef = useRef<HTMLParagraphElement | null>(null);
  const beatTwoRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const detailRefs = useRef<Array<HTMLDivElement | null>>([]);
  const radialLineRefs = useRef<Array<SVGLineElement | null>>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const resolvedCards = useMemo(() => {
    const byId = new Map(empresas.map((e) => [e.empresa.empresa_id, e]));
    return ORBITAL_CARD_SLOTS.map((slot) => {
      const entry = byId.get(slot.empresaId);
      if (!entry) return null;
      return {
        ...slot,
        entry,
        label: slot.displayTitle ?? shortCompanyLabel(entry.empresa.razon_social),
        footprint: buildFootprintLine(entry),
      };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [empresas]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || typeof window === 'undefined') return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');

    let targetMx = 0;
    let targetMy = 0;
    let curMx = 0;
    let curMy = 0;
    let rafId = 0;

    const applyVisuals = (p: number, mx: number, my: number, isStatic: boolean) => {
      // 1) Título centrado palabra por palabra (completo antes de p=0.25 para aterrizaje nítido por ancla)
      const totalWords = TITLE_WORDS.length;
      for (let i = 0; i < totalWords; i++) {
        const wEl = wordRefs.current[i];
        if (!wEl) continue;
        if (isStatic) {
          wEl.style.opacity = '1';
          wEl.style.transform = 'none';
          continue;
        }
        const wStart = 0.02 + (i / totalWords) * 0.14;
        const wEnd = wStart + 0.11;
        const wt = easeOutCubic((p - wStart) / (wEnd - wStart));
        wEl.style.opacity = (0.2 + wt * 0.8).toFixed(3);
        wEl.style.transform = `translate3d(0, ${((1 - wt) * 12).toFixed(1)}px, 0)`;
      }

      // 3) Relevo narrativo central (Acto 1 -> Acto 2 en p = 0.40..0.52)
      if (beatOneRef.current && beatTwoRef.current) {
        if (isStatic) {
          beatOneRef.current.style.opacity = '0';
          beatOneRef.current.style.pointerEvents = 'none';
          beatTwoRef.current.style.opacity = '1';
          beatTwoRef.current.style.transform = 'none';
          beatTwoRef.current.style.pointerEvents = 'auto';
        } else {
          const b1In = easeOutCubic((p - 0.1) / 0.16);
          const swapT = easeInOutCubic((p - 0.4) / 0.12);
          const b1Op = b1In * (1 - swapT);
          const b2Op = swapT;

          beatOneRef.current.style.opacity = b1Op.toFixed(3);
          beatOneRef.current.style.transform = `translate3d(0, ${((1 - b1In) * 10 - swapT * 10).toFixed(1)}px, 0)`;
          beatOneRef.current.style.pointerEvents = b1Op > 0.35 ? 'auto' : 'none';

          beatTwoRef.current.style.opacity = b2Op.toFixed(3);
          beatTwoRef.current.style.transform = `translate3d(0, ${((1 - swapT) * 12).toFixed(1)}px, 0)`;
          beatTwoRef.current.style.pointerEvents = b2Op > 0.35 ? 'auto' : 'none';
        }
      }

      // 3) Retiro limpio del núcleo central en el tramo fly-past (p = 0.74..1.0)
      if (centerRef.current) {
        if (isStatic) {
          centerRef.current.style.transform = 'none';
          centerRef.current.style.opacity = '1';
        } else {
          const exitT = easeInOutCubic((p - 0.74) / 0.26);
          const cScale = 1 - exitT * 0.045;
          centerRef.current.style.transform = `translate3d(0, ${(-exitT * 24).toFixed(1)}px, 0) scale(${cScale.toFixed(4)})`;
          centerRef.current.style.opacity = (1 - exitT * 0.85).toFixed(3);
        }
      }

      // 6) Anillos orbitales + 8 guías radiales SVG
      if (ringRef.current) {
        if (isStatic) {
          ringRef.current.style.opacity = '0.9';
          ringRef.current.style.transform = 'none';
        } else {
          const ringIn = easeOutCubic((p - 0.04) / 0.26);
          const ringZoom = easeInOutCubic((p - 0.28) / 0.38);
          const ringFly = easeInOutCubic((p - 0.68) / 0.32);
          const rScale = 0.86 + ringIn * 0.14 + ringZoom * 0.08 + ringFly * 0.36;
          const rOp = ringIn * (1 - ringFly * 0.92);
          ringRef.current.style.opacity = rOp.toFixed(3);
          ringRef.current.style.transform = `scale(${rScale.toFixed(4)})`;
        }
      }

      const lineDraw = isStatic ? 1 : easeOutCubic((p - 0.28) / 0.24);
      const lineOut = isStatic ? 0 : easeInOutCubic((p - 0.68) / 0.22);
      for (let i = 0; i < radialLineRefs.current.length; i++) {
        const ln = radialLineRefs.current[i];
        if (!ln) continue;
        const dashOffset = (1 - lineDraw) * 240;
        ln.style.strokeDashoffset = dashOffset.toFixed(1);
        ln.style.opacity = (lineDraw * (1 - lineOut) * 0.42).toFixed(3);
      }

      // 7) 8 tarjetas grandes de empresas:
      //    - Entrada desde profundidad (p = 0.04..0.28): scale 0.68 -> 0.92, convergen a órbita.
      //    - Zoom-scroll de detalle (p = 0.28..0.64): scale 0.92 -> peakScale (1.02..1.08),
      //      mientras se revela el bloque de detalles internos (rubro + huella territorial).
      //    - Fly-past (p = 0.68..1.00): scale peakScale -> peakScale + 0.22 y barren hacia afuera.
      for (let i = 0; i < resolvedCards.length; i++) {
        const cardNode = cardRefs.current[i];
        const detailNode = detailRefs.current[i];
        const cfg = resolvedCards[i];
        if (!cardNode || !cfg) continue;

        if (isStatic) {
          cardNode.style.opacity = '1';
          cardNode.style.transform = 'none';
          if (detailNode) {
            detailNode.style.opacity = '1';
            detailNode.style.transform = 'none';
          }
          continue;
        }

        const enterT = easeOutCubic((p - (0.04 + cfg.phaseOffset)) / 0.22);
        const zoomT = easeInOutCubic((p - (0.26 + cfg.phaseOffset * 0.6)) / 0.34);
        const flyT = easeInOutCubic((p - (0.68 + cfg.phaseOffset * 0.45)) / 0.32);

        // Paralaje de puntero se atenúa suavemente al salir en fly-past
        const pointerWeight = 1 - flyT;
        const mouseX = mx * 13 * cfg.depth * pointerWeight;
        const mouseY = my * 9 * cfg.depth * pointerWeight;

        const tx = (1 - enterT) * cfg.enterDx + flyT * cfg.flyDx + mouseX;
        const ty = (1 - enterT) * cfg.enterDy + flyT * cfg.flyDy + mouseY;
        const scale =
          0.66 +
          enterT * 0.25 +
          zoomT * (cfg.peakScale - 0.91) +
          flyT * 0.22;
        const opacity = clamp01(0.05 + enterT * 0.95) * (1 - flyT * 0.98);

        cardNode.style.opacity = opacity.toFixed(3);
        cardNode.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

        if (detailNode) {
          const detT = easeOutCubic((p - (0.31 + cfg.phaseOffset * 0.7)) / 0.18);
          detailNode.style.opacity = (0.28 + detT * 0.72).toFixed(3);
          detailNode.style.transform = `translate3d(0, ${((1 - detT) * 7).toFixed(1)}px, 0)`;
        }
      }
    };

    const computeScrollProgress = () => {
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const stageH = stage.offsetHeight || Math.max(600, vh - 76);
      const stickyTop = 76;
      const startTop = vh * 0.72;
      const endTop = stickyTop - Math.max(1, track.offsetHeight - stageH);
      return clamp01((startTop - rect.top) / Math.max(1, startTop - endTop));
    };

    const tick = () => {
      rafId = 0;
      const isStatic = mqReduced.matches || !mqDesktop.matches;
      if (isStatic) {
        applyVisuals(0.55, 0, 0, true);
        return;
      }

      const scrollP = computeScrollProgress();
      curMx += (targetMx - curMx) * 0.11;
      curMy += (targetMy - curMy) * 0.11;

      applyVisuals(scrollP, curMx, curMy, false);

      if (Math.abs(targetMx - curMx) > 0.004 || Math.abs(targetMy - curMy) > 0.004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        curMx = targetMx;
        curMy = targetMy;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!mqFine.matches || mqReduced.matches || !mqDesktop.matches) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetMx = Math.max(-1, Math.min(1, nx));
      targetMy = Math.max(-1, Math.min(1, ny));
      schedule();
    };

    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      schedule();
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave, { passive: true });
    mqReduced.addEventListener('change', schedule);
    mqDesktop.addEventListener('change', schedule);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      mqReduced.removeEventListener('change', schedule);
      mqDesktop.removeEventListener('change', schedule);
    };
  }, [resolvedCards]);

  return (
    <div ref={trackRef} className="atlas-orbital-track relative overflow-x-clip lg:h-[255vh]">
      <div
        ref={stageRef}
        className="atlas-orbital-stage relative mx-auto flex max-w-[1400px] flex-col items-center justify-center py-6 lg:sticky lg:top-[76px] lg:h-[calc(100dvh-76px)] lg:max-h-[820px] lg:min-h-[620px] lg:py-0"
      >
        {/* Anillos orbitales + guías radiales trazadas con el scroll (solo desktop) */}
        <svg
          ref={ringRef}
          aria-hidden="true"
          viewBox="0 0 1400 760"
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none absolute inset-0 hidden h-full w-full text-ink/[0.09] lg:block"
        >
          <ellipse
            cx="700"
            cy="380"
            rx="540"
            ry="305"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
          <ellipse
            cx="700"
            cy="380"
            rx="330"
            ry="205"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 7"
            opacity="0.7"
          />
          {resolvedCards.map((card, idx) => {
            const dx = card.lineEndX - 700;
            const dy = card.lineEndY - 380;
            const k = 1 / Math.max(0.001, Math.hypot(dx / 330, dy / 205));
            const sx = 700 + dx * k;
            const sy = 380 + dy * k;
            return (
              <g key={`line-${card.empresaId}`}>
                <line
                  ref={(node) => {
                    radialLineRefs.current[idx] = node;
                  }}
                  x1={sx.toFixed(1)}
                  y1={sy.toFixed(1)}
                  x2={card.lineEndX}
                  y2={card.lineEndY}
                  stroke="#0E6BA8"
                  strokeWidth="1"
                  strokeDasharray="240"
                  strokeDashoffset="240"
                  opacity="0"
                />
                <circle
                  cx={sx.toFixed(1)}
                  cy={sy.toFixed(1)}
                  r="2.4"
                  fill="#0E6BA8"
                  opacity="0.32"
                />
              </g>
            );
          })}
        </svg>

        {/* 8 tarjetas amplias de empresas con zoom-scroll multi-plano y detalles reales (solo desktop) */}
        <div
          aria-label="Empresas emblemáticas de la industria argentina"
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          {resolvedCards.map((card, idx) => {
            const isHovered = hoveredIdx === idx;
            const posStyle =
              card.side === 'left'
                ? { left: `${card.xPct}%`, top: `${card.yPct}%` }
                : { right: `${card.xPct}%`, top: `${card.yPct}%` };

            return (
              <div
                key={card.empresaId}
                style={posStyle}
                className={`pointer-events-auto absolute -translate-y-1/2 ${isHovered ? 'z-30' : 'z-10'}`}
              >
                <div
                  ref={(node) => {
                    cardRefs.current[idx] = node;
                  }}
                >
                  <a
                    href={`/empresas/${card.empresaId}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
                    className="atlas-orbital-card bencho-press group block w-[198px] rounded-[16px] border border-ink/12 bg-white/95 p-3.5 shadow-[0_18px_40px_-20px_rgba(12,29,51,0.26),0_1px_3px_rgba(12,29,51,0.06)] transition-[transform,border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt xl:w-[232px] xl:p-4"
                  >
                    {/* Cabecera de marca con logo grande y nombre claro */}
                    <div className="flex items-center gap-3">
                      <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[11px] border border-ink/10 bg-[#FAFCFE] p-1.5 xl:h-[56px] xl:w-[56px]">
                        <CompanyLogo
                          empresaId={card.empresaId}
                          empresaNombre={card.entry.empresa.razon_social}
                          size="lg"
                          fallbackIconId={card.entry.productos[0]?.icono_id}
                          eager
                          className="!h-full !w-full !border-0 !shadow-none"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[17px] font-normal leading-tight text-ink transition-colors duration-150 group-hover:text-cobalt xl:text-[18.5px]">
                          {card.label}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                          {card.sectorHint}
                        </p>
                      </div>
                    </div>

                    {/* Banda de detalle real revelada progresivamente al avanzar el zoom-scroll */}
                    <div
                      ref={(node) => {
                        detailRefs.current[idx] = node;
                      }}
                      className="mt-3 border-t border-ink/10 pt-2.5 text-[11.5px] text-ink-muted tabular-nums"
                    >
                      <span className="block truncate">{card.footprint}</span>
                    </div>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Núcleo editorial centrado: título directo + relevo narrativo limpio de 2 tiempos */}
        <div
          ref={centerRef}
          className="relative z-20 mx-auto max-w-[440px] text-center xl:max-w-[500px]"
        >
          <h2 className="font-display text-[clamp(2.15rem,3.9vw,3.45rem)] font-normal leading-[1.05] tracking-[-0.028em] text-ink">
            {TITLE_WORDS.map((word, idx) => (
              <span
                key={word}
                ref={(node) => {
                  wordRefs.current[idx] = node;
                }}
                className="inline-block"
              >
                {word}
                {idx < TITLE_WORDS.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
          </h2>

          {/* Relevo de dos tiempos en desktop sin saltos de altura ni micro-instrucciones */}
          <div className="relative mt-5 hidden min-h-[126px] lg:block">
            <p
              ref={beatOneRef}
              className="absolute inset-x-0 top-0 mx-auto max-w-[42ch] text-balance text-[16px] leading-relaxed text-ink-muted"
            >
              Detrás de cada complejo fabril, grandes operadoras coordinan plantas, energía,
              ductos y logística en todo el país.
            </p>

            <div
              ref={beatTwoRef}
              className="absolute inset-x-0 top-0 flex flex-col items-center space-y-4 opacity-0"
            >
              <p className="mx-auto max-w-[43ch] text-balance text-[15.5px] leading-relaxed text-ink-muted tabular-nums">
                Relevamos {totalEmpresas} empresas en actividad, {gruposCount} grupos con compañías
                vinculadas y {cotizantesCount} que cotizan en bolsa.
              </p>

              <a
                href="/empresas"
                className="bencho-press inline-flex min-h-[44px] items-center rounded-sm border border-ink/16 bg-white/95 px-4.5 py-2 text-[13.5px] font-medium text-ink shadow-[0_6px_18px_-10px_rgba(12,29,51,0.2)] transition-colors duration-150 hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Explorar las {totalEmpresas} empresas
              </a>
            </div>
          </div>

          {/* Copy y CTA directos para móvil/tablet (< 1024px) */}
          <div className="mt-4 space-y-5 lg:hidden">
            <p className="mx-auto max-w-[44ch] text-balance text-[15px] leading-relaxed text-ink-muted tabular-nums">
              Detrás de muchos complejos, un mismo grupo coordina plantas, ductos, energía y
              logística. Relevamos {totalEmpresas} empresas en actividad, {gruposCount} grupos con
              compañías vinculadas y {cotizantesCount} que cotizan en bolsa.
            </p>
            <div>
              <a
                href="/empresas"
                className="bencho-press inline-flex min-h-[44px] items-center rounded-sm border border-ink/16 bg-white/92 px-4.5 py-2 text-[13.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
              >
                Explorar las {totalEmpresas} empresas
              </a>
            </div>
          </div>
        </div>

        {/* Grilla amplia de 8 marcas con sus detalles reales en móvil/tablet (< 1024px) */}
        <div
          aria-label="Empresas emblemáticas de la industria argentina"
          className="mt-7 grid w-full max-w-[600px] grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden"
        >
          {resolvedCards.map((card) => (
            <a
              key={`mob-${card.empresaId}`}
              href={`/empresas/${card.empresaId}`}
              className="bencho-press flex items-center gap-3 rounded-[12px] border border-ink/12 bg-white/94 p-3 shadow-[0_6px_18px_-12px_rgba(12,29,51,0.18)] transition-colors duration-150 hover:border-cobalt"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[9px] border border-ink/10 bg-[#FAFCFE] p-1.5">
                <CompanyLogo
                  empresaId={card.empresaId}
                  empresaNombre={card.entry.empresa.razon_social}
                  size="md"
                  fallbackIconId={card.entry.productos[0]?.icono_id}
                  eager
                  className="!h-full !w-full !border-0 !shadow-none"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[16px] font-normal leading-tight text-ink">
                  {card.label}
                </p>
                <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                  {card.sectorHint} · {card.footprint}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
