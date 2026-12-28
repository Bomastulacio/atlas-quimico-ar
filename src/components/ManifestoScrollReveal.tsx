import { useEffect, useMemo, useRef } from 'react';

interface ManifestoScrollRevealProps {
  statement?: string;
}

const DEFAULT_STATEMENT =
  'Cada planta que aparece en el mapa muestra cómo se aprovechan los recursos de cada región para producir materiales y productos químicos que forman parte de la industria argentina: desde el litio del norte y el acero del Paraná hasta el petróleo, el gas y la energía que impulsan al país.';

// Micro-píxeles livianos y no invasivos: puntos y micro-cuadrantes finos que se disuelven
// antes de que la letra en Geist Serif alcance tinta plena.
const FINE_PIXEL_STAGES: ReadonlyArray<readonly string[]> = [
  ['·', '·', '▫', '⬝'],
  ['⁖', '∶', '░', '▘', '▝', '▖', '▗'],
  ['░', '▫', '▘', '▗', '·'],
];

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function finePixelFor(charIndex: number, stage: number, stepTick: number): string {
  const palette = FINE_PIXEL_STAGES[stage] ?? FINE_PIXEL_STAGES[0]!;
  const idx = (charIndex * 7 + stepTick * 3 + stage * 5) % palette.length;
  return palette[idx]!;
}

/**
 * Pausa narrativa compacta entre el Mapa 3D y los 6 sectores industriales:
 * arranca sobre lámina limpia (sin texto fantasma adelantado) y revela cada carácter
 * con un destello micro-pixelado celeste sutil que cristaliza en Geist Serif al scrollear,
 * sin dejar espacio vacío excesivo antes de `#procesos`.
 *
 * 100% conducido por refs directas con caché de estado (0 re-renders, 0 layout shift).
 */
export function ManifestoScrollReveal({
  statement = DEFAULT_STATEMENT,
}: ManifestoScrollRevealProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pixelRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Agrupamos por palabra para evitar cortes a mitad de palabra conservando el orden exacto de cada letra.
  const { wordTokens, totalChars } = useMemo(() => {
    const rawWords = statement.split(' ');
    let cursor = 0;
    const tokens = rawWords.map((word) => {
      const chars = Array.from(word).map((ch) => ({
        ch,
        index: cursor++,
      }));
      return { word, chars };
    });
    return { wordTokens: tokens, totalChars: cursor };
  }, [statement]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || typeof window === 'undefined') return;

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const stateCache = new Int32Array(totalChars).fill(-1);

    const setAllSolid = () => {
      for (let i = 0; i < totalChars; i++) {
        const chEl = charRefs.current[i];
        const pxEl = pixelRefs.current[i];
        if (chEl) {
          chEl.style.opacity = '1';
          chEl.style.transform = 'none';
        }
        if (pxEl) {
          pxEl.style.opacity = '0';
          pxEl.textContent = '';
        }
        stateCache[i] = 999;
      }
      if (needleRef.current) needleRef.current.style.transform = 'scaleY(1)';
    };

    if (mqReduced.matches) {
      setAllSolid();
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (mqReduced.matches) {
        setAllSolid();
        return;
      }

      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      let progress = 0;

      if (mqDesktop.matches) {
        // Recorrido sticky compacto (sin aire muerto abajo): acompaña ~2 vueltas de rueda
        const stageH = stage.offsetHeight || 340;
        const stickyTop = 120;
        const startTop = vh * 0.62;
        const endTop = stickyTop - Math.max(1, track.offsetHeight - stageH);
        progress = clamp01((startTop - rect.top) / Math.max(1, startTop - endTop));
      } else {
        // Móvil: flujo natural sin sticky
        const start = vh * 0.86;
        const end = vh * 0.14;
        progress = clamp01((start - rect.top) / Math.max(1, start - end + rect.height * 0.3));
      }

      // Frontera fina (~14-18 letras activas simultáneamente sobre texto que nace desde 0)
      const waveWindow = 0.075;
      const sweepSpan = 0.92;

      for (let i = 0; i < totalChars; i++) {
        const chEl = charRefs.current[i];
        const pxEl = pixelRefs.current[i];
        if (!chEl || !pxEl) continue;

        const charStart = (i / Math.max(1, totalChars)) * (sweepSpan - waveWindow);
        const local = (progress - charStart) / waveWindow;

        if (local <= 0) {
          // Oculto antes de revelarse: sin texto fantasma adelantando el contenido
          if (stateCache[i] !== 0) {
            chEl.style.opacity = '0';
            chEl.style.transform = 'translate3d(0, 3px, 0)';
            pxEl.style.opacity = '0';
            pxEl.textContent = '';
            stateCache[i] = 0;
          }
          continue;
        }

        if (local >= 1) {
          // Revelado completo: Geist Serif nítida al 100%
          if (stateCache[i] !== 999) {
            chEl.style.opacity = '1';
            chEl.style.transform = 'none';
            pxEl.style.opacity = '0';
            pxEl.textContent = '';
            stateCache[i] = 999;
          }
          continue;
        }

        // Materialización discreta en 8 micro-pasos: grano micro-pixelado celeste -> letra nítida
        const quant = Math.min(7, Math.floor(local * 8));
        const cacheKey = 10 + quant;
        if (stateCache[i] === cacheKey) continue;
        stateCache[i] = cacheKey;

        const t = (quant + 0.5) / 8;

        // El micro-píxel aparece delicado en la primera mitad (t < 0.65) y desaparece antes de fijar la letra
        let pixelOpacity = 0;
        let glyph = '';
        if (t < 0.68) {
          const stageIdx = t < 0.24 ? 0 : t < 0.48 ? 1 : 2;
          glyph = finePixelFor(i, stageIdx, quant);
          pixelOpacity =
            t < 0.28
              ? (t / 0.28) * 0.56
              : Math.max(0, ((0.68 - t) / 0.4) * 0.56);
        }

        // La letra emerge escalonada (efecto digital sutil) sin chocar con el grano
        const letterOpacity = t < 0.25 ? 0 : Math.min(1, (t - 0.25) / 0.72);
        const letterY = Math.round((1 - t) * 3);

        pxEl.textContent = glyph;
        pxEl.style.opacity = pixelOpacity.toFixed(2);
        pxEl.style.color = t < 0.45 ? '#0E6BA8' : '#48627F';

        chEl.style.opacity = letterOpacity.toFixed(3);
        chEl.style.transform = `translate3d(0, ${letterY}px, 0)`;
      }

      if (needleRef.current) {
        const needleT = clamp01((progress - 0.78) / 0.2);
        needleRef.current.style.transform = `scaleY(${(0.2 + needleT * 0.8).toFixed(4)})`;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    mqReduced.addEventListener('change', schedule);
    mqDesktop.addEventListener('change', schedule);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      mqReduced.removeEventListener('change', schedule);
      mqDesktop.removeEventListener('change', schedule);
    };
  }, [totalChars]);

  return (
    <div ref={trackRef} className="atlas-manifesto-track relative md:h-[132vh]">
      <div
        ref={stageRef}
        className="atlas-manifesto-stage relative mx-auto max-w-[1060px] pb-10 pt-14 sm:py-16 md:sticky md:top-[120px] md:py-10"
      >
        <p
          aria-label={statement}
          className="font-display text-[clamp(1.5rem,2.75vw,2.45rem)] font-normal leading-[1.2] tracking-[-0.022em] text-ink"
        >
          {wordTokens.map((token, wIdx) => (
            <span key={`${wIdx}-${token.word}`} className="inline-block whitespace-nowrap">
              {token.chars.map(({ ch, index }) => (
                <span key={index} className="relative inline-block">
                  <span
                    ref={(node) => {
                      charRefs.current[index] = node;
                    }}
                    style={{ opacity: 0 }}
                    className="inline-block"
                  >
                    {ch}
                  </span>
                  <span
                    ref={(node) => {
                      pixelRefs.current[index] = node;
                    }}
                    aria-hidden="true"
                    style={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-mono text-[0.46em] leading-none"
                  />
                </span>
              ))}
              {wIdx < wordTokens.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
        </p>

        {/* Hilo vertical compacto de transición directa hacia #procesos */}
        <div
          ref={needleRef}
          aria-hidden="true"
          style={{ transform: 'scaleY(0.2)' }}
          className="mt-7 h-10 w-px origin-top bg-gradient-to-b from-cobalt/65 via-cobalt/35 to-transparent sm:mt-8 sm:h-11"
        />
      </div>
    </div>
  );
}
