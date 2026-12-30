import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight } from './AtlasIcons';
import type { Producto } from '@/schemas';
import type { ChainCardSummary, ProcesoCompleto } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getCategoryMedia } from '@/lib/categoryMedia';
import { CATEGORIA_LABEL, CATEGORIA_ORDER } from '@/lib/chainLabels';
import { ImageAccordion, type ImageAccordionShot } from './ImageAccordion';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag, resolveProvinceIdsFromText } from './ProvinceFlag';

interface ProcessDeckPreviewProps {
  productos: Producto[];
  procesosVerificados?: ProcesoCompleto[];
  chainSummaries: ChainCardSummary[];
}

const CATEGORIA_META: Record<
  Producto['categoria'],
  {
    label: string;
    subtitle: string;
    shortSummary: string;
    naturalHeading: string;
    naturalLead: string;
  }
> = {
  metalurgia: {
    label: CATEGORIA_LABEL.metalurgia,
    subtitle: 'Aluminio primario, siderurgia de acero integrado, oro-plata doré, galvanizado y ferroaleaciones / CaC2',
    shortSummary: 'Aluminio, acero, ferroaleaciones y metales',
    naturalHeading: 'Qué produce la metalurgia en el país',
    naturalLead: 'Desde la electrólisis de aluminio en Puerto Madryn y altos hornos del Paraná hasta hornos de arco en Cuyo.',
  },
  mineria_quimica: {
    label: CATEGORIA_LABEL.mineria_quimica,
    subtitle: 'Litio y boratos en salares, ácido bórico, ciclo nuclear (UO2, D2O y radioisótopos), soda Solvay, cal, cemento, sal y vidrio',
    shortSummary: 'Litio, boratos, ciclo nuclear, vidrio y minerales',
    naturalHeading: 'Procesos de minería química y minerales',
    naturalLead: 'Salares de la Puna (litio y boratos), química del uranio y agua pesada, carbonato de sodio patagónico y hornos minerales.',
  },
  fertilizantes: {
    label: CATEGORIA_LABEL.fertilizantes,
    subtitle: 'Síntesis Haber-Bosch de urea, ácido sulfúrico y fertilizantes fosfatados',
    shortSummary: 'Urea granulada, amoníaco y fosfatados',
    naturalHeading: 'Insumos para nutrición de suelos',
    naturalLead: 'Síntesis de amoníaco y urea en Bahía Blanca junto con ácido sulfúrico y superfosfatos.',
  },
  agroindustria: {
    label: CATEGORIA_LABEL.agroindustria,
    subtitle: 'Soja, maní y biomasa, jugos y sidra del Alto Valle, hilatura y tintorería textil, frigoríficos, lácteos, arroz, pesca, lana, vinos, azúcar y yerba',
    shortSummary: 'Alimentos, jugos, maní, textiles, pesca y fibras',
    naturalHeading: 'Transformación de alimentos, aceites y fibras',
    naturalLead: 'Molienda oleaginosa y manisera, jugos del Alto Valle, hilatura y tintorería textil, pesca, lana, frigoríficos, lácteos e ingenios.',
  },
  petroquimica: {
    label: CATEGORIA_LABEL.petroquimica,
    subtitle: 'Refinación, etileno, PVC, metanol, GLP, ciclo combinado, química de Río Tercero, farma y pinturas',
    shortSummary: 'Refinación, polímeros, PAC/H2O2, pinturas y gas',
    naturalHeading: 'Destilerías, química base, polímeros y energía térmica',
    naturalLead: 'Conversión de crudo, gas criogénico, cloro-soda/PAC/H2O2 de Río Tercero, plásticos, pinturas y generación eléctrica.',
  },
  bioenergia: {
    label: CATEGORIA_LABEL.bioenergia,
    subtitle: 'Biodiésel FAME santafesino y bioetanol anhidro de maíz y caña de azúcar',
    shortSummary: 'Biodiésel de soja y bioetanol anhidro',
    naturalHeading: 'Combustibles renovables de origen agrícola',
    naturalLead: 'Transesterificación de aceite de soja a biodiésel y destilación de bioetanol de maíz y caña.',
  },
};

const ChainSnapCard = memo(function ChainSnapCard({ item }: { item: ChainCardSummary }) {
  const { producto } = item;
  const accent = getCategoryAccent(producto.categoria);
  const provIds = resolveProvinceIdsFromText(item.jurisdicciones).slice(0, 3);

  return (
    <a
      href={`/productos/${producto.producto_id}`}
      className="bencho-press group flex h-[168px] w-[83%] shrink-0 snap-start flex-col justify-between rounded-[10px] border border-ink/12 bg-white/88 px-4 py-4 transition-[border-color,background-color] duration-150 hover:border-cobalt/45 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt sm:w-[calc((100%-1rem)/1.85)] lg:w-[calc((100%-2rem)/2.35)] sm:px-5"
    >
      <div className="flex items-start gap-3.5">
        <ProductSpecimen
          productoId={producto.producto_id}
          size="md"
          fallbackIconId={producto.icono_id}
          accentColor={accent}
          decorative
          className="mt-0.5 shrink-0"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="truncate font-display text-[17.5px] font-normal leading-snug tracking-[-0.015em] text-ink transition-colors duration-150 group-hover:text-cobalt">
              {producto.nombre}
            </h4>
            {producto.formula_quimica && (
              <span className="shrink-0 font-mono text-[11.5px] text-ink-muted tabular-nums">
                {producto.formula_quimica}
              </span>
            )}
          </div>

          <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink-muted">
            {producto.descripcion_corta}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2 text-[12.5px] tabular-nums">
        <div className="flex min-w-0 items-center gap-2 text-ink-muted">
          <span className="flex shrink-0 items-center gap-1">
            {provIds.map((pid) => (
              <ProvinceFlag key={pid} provinciaId={pid} size="xs" decorative />
            ))}
          </span>
          <span className="truncate">{item.jurisdicciones}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {item.metricaValor && item.metricaValor !== 'Sin datos' && (
            <span className="font-medium text-ink">{item.metricaValor}</span>
          )}
          <span className="font-medium text-cobalt transition-colors duration-150 group-hover:text-ink">
            Ver proceso
          </span>
        </div>
      </div>
    </a>
  );
});

function scrollTrackByCard(track: HTMLElement | null, direction: -1 | 1) {
  if (!track) return;
  const firstChild = track.firstElementChild as HTMLElement | null;
  const step = firstChild ? firstChild.offsetWidth + 16 : Math.round(track.clientWidth * 0.75);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollBy({
    left: direction * step,
    behavior: reduced ? 'auto' : 'smooth',
  });
}

export function ProcessDeckPreview({
  productos,
  chainSummaries,
}: ProcessDeckPreviewProps) {
  const [selectedCategory, setSelectedCategory] = useState<Producto['categoria']>('petroquimica');
  const chainsTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileTabRailRef = useRef<HTMLDivElement | null>(null);
  const mobileTabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileTabMountedRef = useRef(false);
  const [chainsNav, setChainsNav] = useState({ canPrev: false, canNext: true });

  const accordionItems = useMemo<ImageAccordionShot[]>(
    () =>
      CATEGORIA_ORDER.map((cat) => {
        const meta = CATEGORIA_META[cat];
        const media = getCategoryMedia(cat);
        return {
          id: cat,
          name: meta.label,
          subtitle: meta.shortSummary,
          src: media.jpg,
          webp: media.webp,
          alt: media.alt,
          width: media.width,
          height: media.height,
        };
      }),
    []
  );

  const activeChains = useMemo(
    () => chainSummaries.filter((item) => item.producto.categoria === selectedCategory),
    [chainSummaries, selectedCategory]
  );

  const activeMeta = CATEGORIA_META[selectedCategory];
  const activeShot = useMemo(
    () => accordionItems.find((item) => item.id === selectedCategory) ?? accordionItems[0]!,
    [accordionItems, selectedCategory]
  );

  // Centra la pestaña del sector activo solo en el riel horizontal móvil (nunca mueve el scroll vertical)
  useEffect(() => {
    const rail = mobileTabRailRef.current;
    const btn = mobileTabBtnRefs.current[selectedCategory];
    if (!rail || !btn || rail.scrollWidth <= rail.clientWidth + 4) {
      mobileTabMountedRef.current = true;
      return;
    }
    const targetLeft = Math.max(
      0,
      Math.min(
        rail.scrollWidth - rail.clientWidth,
        btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2
      )
    );
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({
      left: targetLeft,
      behavior: mobileTabMountedRef.current && !reduced ? 'smooth' : 'auto',
    });
    mobileTabMountedRef.current = true;
  }, [selectedCategory]);

  const syncTrackBounds = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const nextCanPrev = el.scrollLeft > 6;
    const nextCanNext = maxScroll - el.scrollLeft > 6;
    setChainsNav((prev) =>
      prev.canPrev === nextCanPrev && prev.canNext === nextCanNext
        ? prev
        : { canPrev: nextCanPrev, canNext: nextCanNext }
    );
  }, []);

  useEffect(() => {
    syncTrackBounds(chainsTrackRef.current);
    const onResize = () => syncTrackBounds(chainsTrackRef.current);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [syncTrackBounds]);

  useEffect(() => {
    const cEl = chainsTrackRef.current;
    if (!cEl) return;
    cEl.scrollTo({ left: 0, behavior: 'auto' });
    syncTrackBounds(cEl);
  }, [selectedCategory, syncTrackBounds]);

  const handleSelectAccordion = useCallback((id: string) => {
    if (CATEGORIA_ORDER.includes(id as Producto['categoria'])) {
      setSelectedCategory(id as Producto['categoria']);
    }
  }, []);

  const handleChainsTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const track = chainsTrackRef.current;
    if (!track) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollTrackByCard(track, 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollTrackByCard(track, -1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-7">
        {/* Cabecera limpia sin eyebrow redundante y acceso fijo al comparador */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.7rem)] font-normal leading-[1.07] tracking-[-0.026em] text-ink">
              Seis sectores que transforman las materias primas del país.
            </h2>
          </div>

          <a
            href="/comparar"
            className="bencho-press inline-flex min-h-[44px] items-center rounded-sm border border-ink/15 bg-white/85 px-4 py-2.5 text-[13.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
          >
            Comparar las {productos.length} cadenas
          </a>
        </div>

        {/* Vista móvil (< md): pestañas horizontales auto-centradas + fotografía apaisada 16:10 (sin tiras angostas) */}
        <div className="space-y-3.5 md:hidden">
          <div
            ref={mobileTabRailRef}
            role="tablist"
            aria-label="Elegir sector industrial"
            className="atlas-no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto overscroll-x-contain px-1 pb-0.5"
          >
            {CATEGORIA_ORDER.map((cat) => {
              const meta = CATEGORIA_META[cat];
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  ref={(el) => {
                    mobileTabBtnRefs.current[cat] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`bencho-press inline-flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'border-cobalt bg-cobalt text-white shadow-2xs'
                      : 'border-ink/14 bg-white/90 text-ink-muted hover:text-ink'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#0C1D33] shadow-[0_14px_32px_-20px_rgba(12,29,51,0.45)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeShot.id}
                initial={{ opacity: 0.35, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="absolute inset-0"
              >
                <picture className="block h-full w-full">
                  {activeShot.webp && <source srcSet={activeShot.webp} type="image/webp" />}
                  <img
                    src={activeShot.src}
                    alt={activeShot.alt}
                    width={activeShot.width}
                    height={activeShot.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </picture>
              </motion.div>
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081526]/88 via-[#081526]/42 to-transparent"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 px-4 pb-3.5 text-white">
              <div className="min-w-0">
                <p className="font-display text-[22px] font-normal leading-[1.08] tracking-[-0.02em] text-white">
                  {activeShot.name}
                </p>
                {activeShot.subtitle && (
                  <p className="mt-1 line-clamp-1 text-[12.5px] leading-snug text-white/85">
                    {activeShot.subtitle}
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full border border-white/20 bg-[#081526]/55 px-2.5 py-1 text-[11.5px] font-medium text-white/92 tabular-nums">
                {activeChains.length} {activeChains.length === 1 ? 'cadena' : 'cadenas'}
              </span>
            </div>
          </div>
        </div>

        {/* Vista desktop (md+): Bencho ImageAccordion en una sola banda de alto fijo con resortes acoplados */}
        <div className="hidden md:block">
          <ImageAccordion
            items={accordionItems}
            selectedId={selectedCategory}
            onSelect={handleSelectAccordion}
            open={58}
            reach={35}
            bounce={14}
            gap={10}
            className="h-[376px] w-full lg:h-[410px]"
            ariaLabel="Complejos industriales de Argentina"
          />
        </div>

        {/* Fila scroll-snap de procesos del sector elegido con altura reservada constante (0 salto) */}
        <div className="min-h-[244px] pt-1">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[21px] font-normal leading-snug tracking-[-0.016em] text-ink">
                {activeMeta.naturalHeading}
              </h3>
              <p className="mt-1 text-[14px] text-ink-muted">
                {activeMeta.naturalLead}
              </p>
            </div>

            <div
              className={`flex shrink-0 items-center gap-2 pt-0.5 transition-opacity duration-150 ${
                chainsNav.canPrev || chainsNav.canNext ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
              aria-hidden={!(chainsNav.canPrev || chainsNav.canNext) || undefined}
            >
              <button
                type="button"
                tabIndex={chainsNav.canPrev || chainsNav.canNext ? 0 : -1}
                disabled={!chainsNav.canPrev}
                onClick={() => scrollTrackByCard(chainsTrackRef.current, -1)}
                aria-label={`Ver procesos anteriores de ${activeMeta.label}`}
                className="bencho-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-ink/16 bg-white/90 text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt disabled:cursor-default disabled:opacity-35"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                tabIndex={chainsNav.canPrev || chainsNav.canNext ? 0 : -1}
                disabled={!chainsNav.canNext}
                onClick={() => scrollTrackByCard(chainsTrackRef.current, 1)}
                aria-label={`Ver más procesos de ${activeMeta.label}`}
                className="bencho-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-ink/16 bg-white/90 text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt disabled:cursor-default disabled:opacity-35"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={chainsTrackRef}
            role="region"
            aria-label={`Procesos de ${activeMeta.label}`}
            tabIndex={0}
            onKeyDown={handleChainsTrackKeyDown}
            onScroll={(e) => syncTrackBounds(e.currentTarget)}
            className="atlas-no-scrollbar flex h-[172px] snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overscroll-x-contain scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            {activeChains.map((item) => (
              <ChainSnapCard key={item.producto.producto_id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
