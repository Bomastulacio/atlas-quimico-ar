import { useCallback, useEffect, useRef, useState } from 'react';
import type { Producto } from '@/schemas';
import type {
  DepartamentosFeatureCollection,
  GeoManifest,
  MapaDepartamentoResumen,
  MapaProvinciaResumen,
  ProvinciasFeatureCollection,
} from '@/data';
import { ArgentinaMapExplorer } from './ArgentinaMapExplorer';

interface HeroMapStageProps {
  continentalGeo: ProvinciasFeatureCollection;
  antartidaIslasGeo: ProvinciasFeatureCollection;
  departamentosGeo: DepartamentosFeatureCollection;
  provinciasData: MapaProvinciaResumen[];
  departamentosData: MapaDepartamentoResumen[];
  productos: Producto[];
  geoManifest: GeoManifest;
  esEjemplo: boolean;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Punto ideal dentro de la meseta interactiva (p = 0.48..1.00) con amplio margen arriba y abajo
const PLATEAU_SWEET_SPOT = 0.68;

// Segmentos exactos del titular para preservar el split telescópico del scroll
const HERO_TITLE_FULL = 'Mapa productivo e industrial de Argentina';
const HERO_TOP_TEXT = 'Mapa productivo';
const HERO_LEFT_TEXT = 'e industrial';
const HERO_RIGHT_TEXT = 'de Argentina';
const HERO_CHAR_STAGGER_MS = 20; // 36 letras x 20 ms + 200 ms = 900 ms (< 1 s)
const HERO_CHAR_DURATION_MS = 200;
const HERO_TOP_COUNT = HERO_TOP_TEXT.replace(/\s+/g, '').length; // 14
const HERO_LEFT_COUNT = HERO_LEFT_TEXT.replace(/\s+/g, '').length; // 11
const HERO_RIGHT_COUNT = HERO_RIGHT_TEXT.replace(/\s+/g, '').length; // 11
const HERO_LAST_CHAR_INDEX = HERO_TOP_COUNT + HERO_LEFT_COUNT + HERO_RIGHT_COUNT - 1; // 35

function renderBaselineChars(
  text: string,
  startIndex: number,
  onLastCharEnd?: () => void
) {
  const words = text.split(' ');
  let cursor = startIndex;
  return words.map((word, wIdx) => {
    const chars = Array.from(word).map((ch) => ({ ch, idx: cursor++ }));
    return (
      <span key={`${startIndex}-${wIdx}`} aria-hidden="true">
        <span className="inline-block whitespace-nowrap">
          {chars.map(({ ch, idx }) => (
            <span
              key={idx}
              className="inline-block overflow-y-clip align-baseline py-[0.16em] -my-[0.16em]"
            >
              <span
                className="atlas-hero-char inline-block"
                style={{ animationDelay: `${idx * HERO_CHAR_STAGGER_MS}ms` }}
                onAnimationEnd={idx === HERO_LAST_CHAR_INDEX ? onLastCharEnd : undefined}
              >
                {ch}
              </span>
            </span>
          ))}
        </span>
        {wIdx < words.length - 1 ? ' ' : ''}
      </span>
    );
  });
}

/**
 * Escenario unificado Acto 1 -> Acto 2:
 * El Hero fotográfico oscuro con título centrado en Geist Serif se abre al scrollear
 * (estilo portal Telescope) revelando de una sola vez el Mapa 3D real a pantalla completa,
 * con meseta interactiva generosa (sin zona muerta ni recorte superior), bloqueo de cierre
 * mientras hay una provincia abierta y re-centrado automático al volver desde abajo.
 */
export function HeroMapStage({
  continentalGeo,
  antartidaIslasGeo,
  departamentosGeo,
  provinciasData,
  departamentosData,
  productos,
  geoManifest,
  esEjemplo,
}: HeroMapStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const topLineRef = useRef<HTMLSpanElement | null>(null);
  const splitRowRef = useRef<HTMLSpanElement | null>(null);
  const wordLeftRef = useRef<HTMLSpanElement | null>(null);
  const wordRightRef = useRef<HTMLSpanElement | null>(null);
  const supportRef = useRef<HTMLDivElement | null>(null);
  const mapPortalRef = useRef<HTMLDivElement | null>(null);
  const mapInnerRef = useRef<HTMLDivElement | null>(null);

  const [titlePhase, setTitlePhase] = useState<'plain' | 'animating' | 'done'>('plain');
  const [lockedTitleHeight, setLockedTitleHeight] = useState<number | null>(null);
  const [map3DReady, setMap3DReady] = useState(false);
  const finishTimerRef = useRef<number | null>(null);

  // Difiere la descarga/extrusión WebGL 3D hasta la primera interacción o llegada directa al mapa
  // para evitar el bloqueo de hilo principal mientras el usuario ve el Hero fotográfico inicial.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (
      window.scrollY > 4 ||
      window.location.hash === '#mapa' ||
      params.has('provincia') ||
      params.has('departamento')
    ) {
      setMap3DReady(true);
      return;
    }
    const unlock = () => setMap3DReady(true);
    window.addEventListener('scroll', unlock, { passive: true, once: true });
    window.addEventListener('wheel', unlock, { passive: true, once: true });
    window.addEventListener('touchstart', unlock, { passive: true, once: true });
    window.addEventListener('atlas:focus-map', unlock, { once: true });
    window.addEventListener('atlas:select-provincia', unlock, { once: true });
    window.addEventListener('atlas:select-departamento', unlock, { once: true });
    return () => {
      window.removeEventListener('scroll', unlock);
      window.removeEventListener('wheel', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('atlas:focus-map', unlock);
      window.removeEventListener('atlas:select-provincia', unlock);
      window.removeEventListener('atlas:select-departamento', unlock);
    };
  }, []);

  const finishTitleAnimation = useCallback(() => {
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    setTitlePhase('done');
    setLockedTitleHeight(null);
  }, []);

  // Animación letra por letra tras cargar Geist Serif, con retorno limpio a texto normal en < 1 s
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const clearPending = () =>
      document.documentElement.classList.remove('atlas-hero-title-pending');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.scrollY >= 40) {
      clearPending();
      setTitlePhase('done');
      return;
    }

    let cancelled = false;
    const fontsReady =
      document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
          ])
        : Promise.resolve();

    void fontsReady.then(() => {
      if (cancelled) return;
      if (window.scrollY >= 40) {
        clearPending();
        setTitlePhase('done');
        return;
      }
      const h = headingRef.current?.getBoundingClientRect().height;
      if (h && h > 0) setLockedTitleHeight(Math.round(h));
      setTitlePhase('animating');
      window.requestAnimationFrame(() => {
        if (!cancelled) clearPending();
      });
      const totalMs = HERO_LAST_CHAR_INDEX * HERO_CHAR_STAGGER_MS + HERO_CHAR_DURATION_MS + 40;
      finishTimerRef.current = window.setTimeout(() => {
        if (!cancelled) finishTitleAnimation();
      }, totalMs);
    });

    return () => {
      cancelled = true;
      clearPending();
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
    };
  }, [finishTitleAnimation]);
  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);

  const hasSelectionRef = useRef(false);
  const lastProgressRef = useRef(-1);
  const leftBelowMapRef = useRef(false);
  const forceSyncRef = useRef<(() => void) | null>(null);

  const getPlateauScrollY = useCallback((ratio = PLATEAU_SWEET_SPOT) => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return 0;
    const travel = Math.max(1, track.offsetHeight - window.innerHeight);
    return track.offsetTop + Math.round(travel * ratio);
  }, []);

  const handleSelectionChange = useCallback(
    (hasSelection: boolean) => {
      const prev = hasSelectionRef.current;
      hasSelectionRef.current = hasSelection;
      if (typeof window === 'undefined') return;

      const track = trackRef.current;
      const mqDesktop = window.matchMedia('(min-width: 768px)');
      const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (!track || !mqDesktop.matches || mqReduced.matches) return;

      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, track.offsetHeight - window.innerHeight);
      const currentP = clamp01(-rect.top / travel);

      if (hasSelection && !prev) {
        // Si el usuario seleccionó cerca del borde inferior o recién al abrir, asentar el mapa
        // limpiamente en el centro de la meseta para que el título y el Drawer queden 100% encuadrados
        const clippedBelow = rect.bottom < window.innerHeight - 2;
        if (clippedBelow || currentP < 0.54) {
          window.scrollTo({ top: getPlateauScrollY(0.72), behavior: 'smooth' });
        }
      } else if (!hasSelection && prev) {
        // Si cerró la provincia tras haber scrolleado hacia arriba con el portal bloqueado,
        // recolocar el scroll silenciosamente en la meseta sin salto visual antes de liberar el Hero
        if (currentP < 0.52 && window.scrollY > 16) {
          window.scrollTo({
            top: getPlateauScrollY(0.64),
            behavior: 'instant' as ScrollBehavior,
          });
        }
      }

      forceSyncRef.current?.();
    },
    [getPlateauScrollY]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;

    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = 0;
    let lastProgress = -1;
    let lastLocked: boolean | null = null;
    let lastLightHeader: boolean | null = null;
    let lastScrollY = window.scrollY;

    const emitHeaderSurface = (light: boolean) => {
      if (lastLightHeader === light) return;
      lastLightHeader = light;
      window.dispatchEvent(new CustomEvent('atlas:hero-surface', { detail: { light } }));
    };

    const resetStaticMode = () => {
      if (heroBgRef.current) heroBgRef.current.style.transform = '';
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = '';
        heroOverlayRef.current.style.visibility = '';
        heroOverlayRef.current.style.pointerEvents = '';
      }
      if (topLineRef.current) {
        topLineRef.current.style.transform = '';
        topLineRef.current.style.opacity = '';
      }
      if (splitRowRef.current) splitRowRef.current.style.transform = '';
      if (wordLeftRef.current) {
        wordLeftRef.current.style.transform = '';
        wordLeftRef.current.style.opacity = '';
      }
      if (wordRightRef.current) {
        wordRightRef.current.style.transform = '';
        wordRightRef.current.style.opacity = '';
      }
      if (supportRef.current) {
        supportRef.current.style.transform = '';
        supportRef.current.style.opacity = '';
        supportRef.current.style.pointerEvents = '';
      }
      if (mapPortalRef.current) {
        mapPortalRef.current.style.opacity = '';
        mapPortalRef.current.style.clipPath = '';
        mapPortalRef.current.style.pointerEvents = '';
      }
      if (mapInnerRef.current) mapInnerRef.current.style.transform = '';
      if (ringOuterRef.current) ringOuterRef.current.style.opacity = '0';
      if (ringInnerRef.current) ringInnerRef.current.style.opacity = '0';
      lastProgress = -1;
      lastProgressRef.current = -1;
      lastLocked = null;
      lastLightHeader = null;
    };

    const applyProgress = (p: number, lockOpen: boolean) => {
      // Si hay una provincia abierta y el usuario no volvió al tope absoluto, mantener el mapa
      // 100% abierto, nítido e interactivo sin disparar el cierre inverso del Hero sobre el Drawer
      if (lockOpen) {
        if (heroOverlayRef.current) {
          heroOverlayRef.current.style.opacity = '0';
          heroOverlayRef.current.style.visibility = 'hidden';
          heroOverlayRef.current.style.pointerEvents = 'none';
        }
        if (mapPortalRef.current) {
          mapPortalRef.current.style.opacity = '1';
          mapPortalRef.current.style.clipPath = '';
          mapPortalRef.current.style.pointerEvents = 'auto';
        }
        if (mapInnerRef.current) {
          mapInnerRef.current.style.transform = '';
        }
        if (ringOuterRef.current) ringOuterRef.current.style.opacity = '0';
        if (ringInnerRef.current) ringInnerRef.current.style.opacity = '0';
        emitHeaderSurface(true);
        return;
      }

      // Fase 1 (0 -> 0.24): despeje limpio del titular superior, bajada y botones
      const p1 = easeOutCubic(clamp01(p / 0.24));
      // Fase 2 (0.08 -> 0.48): apertura del portal Telescope al 100%; luego meseta interactiva (0.48 -> 1.00)
      const p2Raw = clamp01((p - 0.08) / 0.4);
      const p2 = easeInOutCubic(p2Raw);

      if (heroBgRef.current) {
        heroBgRef.current.style.transform = `scale(${(1 + 0.055 * p1).toFixed(4)})`;
      }

      if (topLineRef.current) {
        const opTop = Math.max(0, 1 - p1 * 1.45);
        topLineRef.current.style.transform = `translate3d(0, ${(-32 * p1).toFixed(1)}px, 0)`;
        topLineRef.current.style.opacity = opTop.toFixed(3);
      }

      if (splitRowRef.current) {
        splitRowRef.current.style.transform = `translate3d(0, ${(-22 * p1).toFixed(1)}px, 0)`;
      }

      const vw = window.innerWidth;
      const splitEase = easeOutCubic(clamp01(p2Raw * 1.15));
      const splitTravel = Math.min(vw * 0.5, 680);
      const wordFade = clamp01(1 - Math.max(0, (p2Raw - 0.34) / 0.34));
      if (wordLeftRef.current) {
        wordLeftRef.current.style.transform = `translate3d(${(-splitTravel * splitEase).toFixed(1)}px, 0, 0)`;
        wordLeftRef.current.style.opacity = wordFade.toFixed(3);
      }
      if (wordRightRef.current) {
        wordRightRef.current.style.transform = `translate3d(${(splitTravel * splitEase).toFixed(1)}px, 0, 0)`;
        wordRightRef.current.style.opacity = wordFade.toFixed(3);
      }

      if (supportRef.current) {
        const opSup = Math.max(0, 1 - p1 * 1.65);
        supportRef.current.style.transform = `translate3d(0, ${(18 * p1).toFixed(1)}px, 0)`;
        supportRef.current.style.opacity = opSup.toFixed(3);
        supportRef.current.style.pointerEvents = opSup < 0.08 ? 'none' : 'auto';
      }

      // Desbloqueo inmediato apenas el portal alcanza el borde visual (p >= 0.46, p2 >= 0.99): 0 zona muerta
      const mapInteractive = p >= 0.46;
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = mapInteractive ? '0' : '1';
        heroOverlayRef.current.style.visibility = mapInteractive ? 'hidden' : 'visible';
        heroOverlayRef.current.style.pointerEvents = p > 0.14 ? 'none' : 'auto';
      }

      if (mapPortalRef.current) {
        if (p <= 0.015) {
          mapPortalRef.current.style.opacity = '0';
          mapPortalRef.current.style.clipPath = 'inset(45% 47% 45% 47% round 14px)';
          mapPortalRef.current.style.pointerEvents = 'none';
        } else if (mapInteractive) {
          mapPortalRef.current.style.opacity = '1';
          mapPortalRef.current.style.clipPath = '';
          mapPortalRef.current.style.pointerEvents = 'auto';
        } else {
          const portalAlpha = clamp01((p - 0.05) / 0.14);
          const insetY = 44 * (1 - p2);
          const insetX = 46 * (1 - p2);
          const radius = Math.round(16 * (1 - p2));
          mapPortalRef.current.style.opacity = portalAlpha.toFixed(3);
          mapPortalRef.current.style.clipPath = `inset(${insetY.toFixed(2)}% ${insetX.toFixed(2)}% ${insetY.toFixed(2)}% ${insetX.toFixed(2)}% round ${radius}px)`;
          mapPortalRef.current.style.pointerEvents = 'none';
        }
      }

      if (mapInnerRef.current) {
        if (mapInteractive) {
          mapInnerRef.current.style.transform = '';
        } else {
          const innerScale = 0.88 + 0.12 * p2;
          mapInnerRef.current.style.transform = `scale(${innerScale.toFixed(4)})`;
        }
      }

      // Aros telescópicos finos solo durante la apertura intermedia
      const ringBell = mapInteractive ? 0 : Math.sin(clamp01((p2Raw - 0.04) / 0.78) * Math.PI);
      if (ringOuterRef.current) {
        ringOuterRef.current.style.opacity = (ringBell * 0.28).toFixed(3);
        ringOuterRef.current.style.transform = `scale(${(0.28 + p2 * 0.82).toFixed(3)})`;
      }
      if (ringInnerRef.current) {
        ringInnerRef.current.style.opacity = (ringBell * 0.45).toFixed(3);
        ringInnerRef.current.style.transform = `scale(${(0.2 + p2 * 0.88).toFixed(3)})`;
      }

      // Header cambia de blanco sobre oscuro a tinta sobre claro justo cuando el portal llega arriba
      emitHeaderSurface(p2 >= 0.72);
    };

    const tick = (force = false) => {
      rafId = 0;
      if (!mqDesktop.matches || mqReduced.matches) {
        if (lastProgress !== -1) resetStaticMode();
        return;
      }

      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const travel = Math.max(1, track.offsetHeight - vh);
      const nextP = clamp01(-rect.top / travel);

      // Si el usuario bajó a las secciones inferiores (#procesos / #economia) y luego vuelve
      // hacia arriba al mapa, re-centrar automáticamente la cámara nacional del mapa
      if (rect.bottom < vh * 0.32) {
        leftBelowMapRef.current = true;
      } else if (leftBelowMapRef.current && rect.bottom >= vh * 0.74) {
        leftBelowMapRef.current = false;
        window.dispatchEvent(new CustomEvent('atlas:recenter-map'));
      }

      // Si el usuario con provincia abierta scrolleó intencionalmente desde el mapa hasta el tope absoluto,
      // cerrar limpiamente la selección para devolverle el Hero completo sin recortar el Drawer
      const curScrollY = window.scrollY;
      const scrolledUpToTop = lastScrollY > 24 && curScrollY <= 12;
      lastScrollY = curScrollY;
      if (hasSelectionRef.current && scrolledUpToTop) {
        hasSelectionRef.current = false;
        window.dispatchEvent(new CustomEvent('atlas:recenter-map'));
      }

      const shouldLockOpen = hasSelectionRef.current && curScrollY > 12;
      if (!force && Math.abs(nextP - lastProgress) < 0.0004 && shouldLockOpen === lastLocked) {
        return;
      }
      lastProgress = nextP;
      lastProgressRef.current = nextP;
      lastLocked = shouldLockOpen;
      applyProgress(nextP, shouldLockOpen);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(() => tick(false));
    };

    forceSyncRef.current = () => tick(true);

    if (mqDesktop.matches && !mqReduced.matches) {
      applyProgress(0, false);
      tick(true);
    } else {
      resetStaticMode();
    }

    // Si alguien llegó con #mapa o ?provincia= / ?departamento=, saltar al centro de la meseta interactiva
    const params = new URLSearchParams(window.location.search);
    if (
      mqDesktop.matches &&
      !mqReduced.matches &&
      (window.location.hash === '#mapa' || params.has('provincia') || params.has('departamento'))
    ) {
      window.scrollTo({
        top: getPlateauScrollY(PLATEAU_SWEET_SPOT),
        behavior: 'instant' as ScrollBehavior,
      });
      tick(true);
    }

    const onFocusMap = (ev: Event) => {
      const detail = (ev as CustomEvent<{ recenter?: boolean }>).detail;
      if (detail?.recenter) {
        window.dispatchEvent(new CustomEvent('atlas:recenter-map'));
      }
      if (mqDesktop.matches && !mqReduced.matches) {
        window.scrollTo({
          top: getPlateauScrollY(PLATEAU_SWEET_SPOT),
          behavior: 'smooth',
        });
      } else {
        mapPortalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('atlas:focus-map', onFocusMap);
    mqDesktop.addEventListener('change', schedule);
    mqReduced.addEventListener('change', schedule);

    return () => {
      forceSyncRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('atlas:focus-map', onFocusMap);
      mqDesktop.removeEventListener('change', schedule);
      mqReduced.removeEventListener('change', schedule);
    };
  }, [getPlateauScrollY]);

  return (
    <div ref={trackRef} className="atlas-hero-track relative w-full overflow-x-clip md:h-[250dvh]">
      {/* Ancla #mapa en el centro exacto de la meseta interactiva desktop (p = 0.68) y tope del mapa mobile */}
      <div
        id="mapa"
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-[calc(100lvh-64px)] h-px w-px md:top-[102dvh]"
      />

      <div className="relative w-full md:sticky md:top-0 md:h-[100dvh] md:overflow-hidden">
        {/* CAPA HERO OSCURA (sin z-index en el wrapper para que heroOverlayRef en z-30 flote sobre el portal z-20) */}
        <section
          aria-label="Presentación del Atlas Químico Argentino"
          className="atlas-hero-mobile-full relative flex w-full flex-col items-center justify-start overflow-hidden bg-hero-dark text-white md:absolute md:inset-0 md:h-full md:justify-center md:overflow-visible"
        >
          <div ref={heroBgRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-hidden">
            <picture className="block h-full w-full">
              <source srcSet="/images/hero-atlas-industria.webp" type="image/webp" />
              <img
                src="/images/hero-atlas-industria.jpg"
                alt=""
                aria-hidden="true"
                width="1376"
                height="768"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center opacity-88"
              />
            </picture>
          </div>

          {/* Scrims editoriales centrados para lectura limpia del título y la bajada sobre la fotografía */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#0A0D12]/82 via-[#0A0D12]/52 to-[#0D1117]/90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 64% 52% at 50% 50%, rgba(8,12,18,0.8) 0%, rgba(8,12,18,0.44) 52%, rgba(10,13,18,0.56) 100%)',
            }}
          />

          {/* Aros telescópicos sutiles que acompañan la apertura del portal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden items-center justify-center md:flex"
          >
            <div
              ref={ringOuterRef}
              className="absolute h-[84vh] w-[92vw] rounded-[18px] border border-white/25"
              style={{ opacity: 0 }}
            />
            <div
              ref={ringInnerRef}
              className="absolute h-[80vh] w-[90vw] rounded-[14px] border border-sky-light/35"
              style={{ opacity: 0 }}
            />
          </div>

          {/* Titular y bajada centrados en el marco visible 100svh en mobile y centrados en el portal desktop */}
          <div
            ref={heroOverlayRef}
            className="relative z-30 mx-auto flex min-h-[100svh] w-full max-w-[1100px] flex-col items-center justify-center px-5 pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pt-[calc(5rem+env(safe-area-inset-top,0px))] text-center sm:px-8 md:min-h-0 md:pb-8 md:pt-14"
          >
            <h1
              ref={headingRef}
              data-hero-title=""
              aria-label={HERO_TITLE_FULL}
              style={lockedTitleHeight ? { minHeight: `${lockedTitleHeight}px` } : undefined}
              className="font-display text-[clamp(2.55rem,5.4vw,4.85rem)] font-normal leading-[1.04] tracking-[-0.026em] text-white [text-shadow:0_2px_22px_rgba(8,12,18,0.5)] [text-wrap:initial]"
            >
              <span ref={topLineRef} className="block">
                {titlePhase === 'animating'
                  ? renderBaselineChars(HERO_TOP_TEXT, 0)
                  : HERO_TOP_TEXT}
              </span>
              <span
                ref={splitRowRef}
                className="mt-0.5 inline-flex flex-wrap items-center justify-center gap-x-[0.28em]"
              >
                <span ref={wordLeftRef} className="inline-block">
                  {titlePhase === 'animating'
                    ? renderBaselineChars(HERO_LEFT_TEXT, HERO_TOP_COUNT)
                    : HERO_LEFT_TEXT}
                </span>
                <span ref={wordRightRef} className="inline-block">
                  {titlePhase === 'animating'
                    ? renderBaselineChars(
                        HERO_RIGHT_TEXT,
                        HERO_TOP_COUNT + HERO_LEFT_COUNT,
                        finishTitleAnimation
                      )
                    : HERO_RIGHT_TEXT}
                </span>
              </span>
            </h1>

            <div ref={supportRef} className="mt-6 flex flex-col items-center">
              <div className="atlas-hero-support flex flex-col items-center">
                <p className="max-w-[44ch] text-balance text-[16px] font-normal leading-[1.58] text-white/95 [text-shadow:0_1px_14px_rgba(8,12,18,0.82)] sm:text-[18px]">
                  Qué fabrica el país, qué procesos químicos transforman cada insumo y cuánto
                  comercio exterior genera, con fuentes oficiales verificables en cada cifra.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CAPA MAPA REAL A PANTALLA COMPLETA (en desktop se abre por portal desde el centro en 1 solo scroll) */}
        <section
          aria-label="Mapa productivo interactivo de Argentina"
          ref={mapPortalRef}
          className="relative w-full scroll-mt-16 md:absolute md:inset-0 md:z-20 md:h-full md:scroll-mt-0"
        >
          <div ref={mapInnerRef} className="h-full w-full">
            <ArgentinaMapExplorer
              fullBleed
              defer3D={!map3DReady}
              onSelectionChange={handleSelectionChange}
              continentalGeo={continentalGeo}
              antartidaIslasGeo={antartidaIslasGeo}
              departamentosGeo={departamentosGeo}
              provinciasData={provinciasData}
              departamentosData={departamentosData}
              productos={productos}
              geoManifest={geoManifest}
              esEjemplo={esEjemplo}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
