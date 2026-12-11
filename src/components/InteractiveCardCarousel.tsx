import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from './AtlasIcons';

interface InteractiveCardCarouselProps {
  slides: ReactNode[];
  slideKeys: string[];
  ariaLabel: string;
  title?: ReactNode;
  desktopCols?: 1 | 2 | 3;
  resetKey?: string | number;
  footerRight?: ReactNode;
}

export const InteractiveCardCarousel = memo(function InteractiveCardCarousel({
  slides,
  slideKeys,
  ariaLabel,
  title,
  desktopCols = 3,
  resetKey,
  footerRight,
}: InteractiveCardCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rafRef = useRef<number>(0);
  const suppressClickRef = useRef(false);

  const [cols, setCols] = useState<number>(desktopCols);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isDraggingMouse, setIsDraggingMouse] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReduced(motionMq.matches);
    const onMotion = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    motionMq.addEventListener('change', onMotion);

    const updateCols = () => {
      const w = window.innerWidth;
      if (w < 768) setCols(1);
      else if (w < 1280) setCols(Math.min(2, desktopCols));
      else setCols(desktopCols);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => {
      motionMq.removeEventListener('change', onMotion);
      window.removeEventListener('resize', updateCols);
    };
  }, [desktopCols]);

  const totalPages = Math.max(1, Math.ceil(slides.length / cols));
  const activePage = Math.min(totalPages - 1, Math.floor(activeSlideIdx / cols));

  const applyDepthAndMeasure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const trackRect = track.getBoundingClientRect();
    if (trackRect.width === 0) return;

    const isMobileFocus = cols === 1 && !prefersReduced && slides.length > 1;
    const trackCenter = trackRect.left + trackRect.width / 2;

    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < slides.length; i++) {
      const el = slideRefs.current[i];
      if (!el) continue;

      const r = el.getBoundingClientRect();
      if (cols === 1) {
        const d = Math.abs(r.left + r.width / 2 - trackCenter);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      } else {
        const d = Math.abs(r.left - trackRect.left);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      if (isMobileFocus) {
        const norm = Math.min(
          1.2,
          Math.abs(r.left + r.width / 2 - trackCenter) / Math.max(1, r.width * 0.92)
        );
        const scale = 1 - norm * 0.055;
        const opacity = 1 - norm * 0.22;
        el.style.transform = `scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
      } else {
        if (el.style.transform !== '') el.style.transform = '';
        if (el.style.opacity !== '') el.style.opacity = '';
      }
    }

    setActiveSlideIdx((prev) => (prev === closestIdx ? prev : closestIdx));
  }, [cols, prefersReduced, slides.length]);

  const scheduleMeasure = useCallback(() => {
    if (rafRef.current !== 0) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      applyDepthAndMeasure();
    });
  }, [applyDepthAndMeasure]);

  useEffect(() => {
    const track = trackRef.current;
    if (track) {
      track.scrollTo({ left: 0, behavior: 'auto' });
    }
    setActiveSlideIdx(0);
    const id = window.requestAnimationFrame(applyDepthAndMeasure);
    return () => {
      window.cancelAnimationFrame(id);
      if (rafRef.current !== 0) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [resetKey, slides.length, applyDepthAndMeasure]);

  useEffect(() => {
    applyDepthAndMeasure();
  }, [cols, prefersReduced, applyDepthAndMeasure]);

  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const track = trackRef.current;
      const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
      const targetEl = slideRefs.current[clamped];
      if (!track || !targetEl) return;

      const left =
        cols === 1
          ? targetEl.offsetLeft - (track.clientWidth - targetEl.clientWidth) / 2
          : targetEl.offsetLeft;
      track.scrollTo({
        left: Math.max(0, left),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
      setActiveSlideIdx(clamped);
    },
    [cols, prefersReduced, slides.length]
  );

  const handleStep = useCallback(
    (deltaPages: number) => {
      if (totalPages <= 1) return;
      const nextPage = (activePage + deltaPages + totalPages) % totalPages;
      scrollToSlide(nextPage * cols);
    },
    [activePage, cols, scrollToSlide, totalPages]
  );

  useEffect(() => {
    if (!isDraggingMouse) return;
    const onMove = (e: MouseEvent) => {
      const track = trackRef.current;
      if (!track || !dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      if (!dragRef.current.moved && Math.abs(dx) > 7) {
        dragRef.current.moved = true;
        track.style.scrollSnapType = 'none';
        track.style.scrollBehavior = 'auto';
      }
      if (dragRef.current.moved) {
        track.scrollLeft = dragRef.current.startScrollLeft - dx;
      }
    };
    const onUp = () => {
      const track = trackRef.current;
      if (track) {
        track.style.scrollSnapType = '';
        track.style.scrollBehavior = '';
      }
      if (dragRef.current.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 90);
      }
      dragRef.current.active = false;
      dragRef.current.moved = false;
      setIsDraggingMouse(false);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDraggingMouse]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || slides.length <= cols) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
    setIsDraggingMouse(true);
  };

  const slideWidthClass = useMemo(() => {
    if (desktopCols === 1) return 'w-full shrink-0 snap-center';
    if (desktopCols === 2) {
      return 'w-[88%] max-w-[344px] shrink-0 snap-center md:w-[calc((100%-1rem)/2)] md:max-w-none md:snap-start';
    }
    return 'w-[88%] max-w-[344px] shrink-0 snap-center md:w-[calc((100%-1rem)/2)] md:max-w-none md:snap-start xl:w-[calc((100%-2rem)/3)]';
  }, [desktopCols]);

  const progressPct = totalPages <= 1 ? 100 : ((activePage + 1) / totalPages) * 100;

  return (
    <div className="min-w-0 max-w-full space-y-4">
      {/* Cabecera de navegación y controles */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">{title}</div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="min-w-[3.75rem] text-right text-[12.5px] font-medium text-ink-muted tabular-nums">
            {activePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={totalPages <= 1}
            aria-label={`Anterior en ${ariaLabel}`}
            className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink shadow-2xs transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={totalPages <= 1}
            aria-label={`Siguiente en ${ariaLabel}`}
            className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink shadow-2xs transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pista horizontal con swipe táctil, mouse drag y profundidad por GPU */}
      <div
        ref={trackRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={scheduleMeasure}
        onMouseDown={handleMouseDown}
        onClickCapture={(e) => {
          if (suppressClickRef.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className={`atlas-no-scrollbar flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth py-1 ${
          desktopCols === 1 ? '' : 'px-[6vw] md:px-0'
        } ${
          slides.length > cols
            ? isDraggingMouse
              ? 'cursor-grabbing select-none'
              : 'md:cursor-grab'
            : ''
        }`}
      >
        {slides.map((slide, idx) => (
          <div
            key={slideKeys[idx] ?? idx}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            style={{ willChange: cols === 1 && !prefersReduced ? 'transform, opacity' : undefined }}
            className={`${slideWidthClass} transition-[box-shadow] duration-200`}
          >
            {slide}
          </div>
        ))}
      </div>

      {/* Indicador inferior: barra continua si hay muchas páginas o puntos clicables */}
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-3 pt-1">
        {totalPages <= 10 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToSlide(idx * cols)}
                  aria-label={`Ir a grupo ${idx + 1} de ${ariaLabel}`}
                  className={`h-2 cursor-pointer rounded-full transition-[transform,opacity,background-color,border-color,color,width] duration-200 ${
                    active ? 'w-7 bg-cobalt' : 'w-2 bg-rule-strong/25 hover:bg-cobalt/50'
                  }`}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-3">
            <div className="h-1.5 max-w-[180px] flex-1 overflow-hidden rounded-full bg-rule-strong/15">
              <div
                className="h-full rounded-sm bg-cobalt transition-[transform,opacity,background-color,border-color,color,width] duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11.5px] font-medium text-ink-muted">
              Deslizá horizontalmente
            </span>
          </div>
        )}

        {footerRight}
      </div>
    </div>
  );
});
