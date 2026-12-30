import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CornerDownLeft,
  FlaskConical,
  Layers,
  MapPin,
  Menu,
  Search,
  X,
} from './AtlasIcons';
import type { SearchIndexItem } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { AtlasToastHost } from './AtlasToastHost';
import { CompanyLogo } from './CompanyLogo';
import { ProductIcon } from './ProductIcon';

interface SiteHeaderProps {
  variant?: 'hero' | 'hero-light' | 'solid';
  searchItems?: SearchIndexItem[];
  searchCount?: number;
  currentPath?: string;
}

// Caché en memoria compartida entre navegaciones SPA/islas para evitar duplicar ~460 KB en cada HTML
let cachedRemoteSearchItems: SearchIndexItem[] | null = null;
let inFlightSearchIndex: Promise<SearchIndexItem[]> | null = null;

function loadSearchIndexClient(): Promise<SearchIndexItem[]> {
  if (cachedRemoteSearchItems) return Promise.resolve(cachedRemoteSearchItems);
  if (inFlightSearchIndex) return inFlightSearchIndex;
  inFlightSearchIndex = fetch('/search-index.json')
    .then((res) => (res.ok ? (res.json() as Promise<SearchIndexItem[]>) : []))
    .then((items) => {
      cachedRemoteSearchItems = Array.isArray(items) ? items : [];
      return cachedRemoteSearchItems;
    })
    .catch(() => {
      inFlightSearchIndex = null;
      return [];
    });
  return inFlightSearchIndex;
}

type SearchFilterKind = 'all' | 'cadena' | 'empresa' | 'territorio' | 'planta_proceso';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 34,
  mass: 0.8,
};

const KIND_LABEL: Record<SearchIndexItem['kind'], string> = {
  cadena: 'Cadena',
  proceso: 'Proceso',
  empresa: 'Empresa',
  planta: 'Planta',
  provincia: 'Provincia',
  departamento: 'Departamento',
};

const SEARCH_TABS: Array<{ id: SearchFilterKind; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'cadena', label: 'Cadenas' },
  { id: 'empresa', label: 'Empresas' },
  { id: 'territorio', label: 'Territorio' },
  { id: 'planta_proceso', label: 'Plantas y procesos' },
];

const SUGGESTED_QUERIES = ['YPF', 'Litio', 'CUIT', 'Bahía Blanca', 'Galvanizado', 'San Lorenzo'];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function matchesFilterKind(item: SearchIndexItem, filter: SearchFilterKind): boolean {
  if (filter === 'all') return true;
  if (filter === 'cadena') return item.kind === 'cadena';
  if (filter === 'empresa') return item.kind === 'empresa';
  if (filter === 'territorio') return item.kind === 'provincia' || item.kind === 'departamento';
  return item.kind === 'planta' || item.kind === 'proceso';
}

export function SiteHeader({
  variant = 'solid',
  searchItems,
  searchCount,
  currentPath = '/',
}: SiteHeaderProps) {
  const [headerTone, setHeaderTone] = useState<'top' | 'hero-glass' | 'solid'>(
    variant === 'solid' ? 'solid' : 'top'
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filterKind, setFilterKind] = useState<SearchFilterKind>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadedItems, setLoadedItems] = useState<SearchIndexItem[]>(
    () => searchItems ?? cachedRemoteSearchItems ?? []
  );
  const [loadingItems, setLoadingItems] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchOpenRef = useRef(searchOpen);
  searchOpenRef.current = searchOpen;
  const [instantPalette, setInstantPalette] = useState(false);

  const effectiveSearchItems = searchItems ?? loadedItems;
  const totalSearchCount =
    effectiveSearchItems.length > 0 ? effectiveSearchItems.length : (searchCount ?? 0);

  const ensureSearchLoaded = () => {
    if (searchItems || cachedRemoteSearchItems) {
      if (!searchItems && cachedRemoteSearchItems && loadedItems.length === 0) {
        setLoadedItems(cachedRemoteSearchItems);
      }
      return;
    }
    setLoadingItems(true);
    void loadSearchIndexClient().then((items) => {
      setLoadedItems(items);
      setLoadingItems(false);
    });
  };

  const isDarkSurface = variant === 'hero' && headerTone !== 'solid' && !mobileMenuOpen;
  const isHeroGlass = variant === 'hero' && headerTone === 'hero-glass' && !mobileMenuOpen;
  const isLightTop = variant === 'hero-light' && headerTone === 'top' && !mobileMenuOpen;

  // Sincroniza la barra de estado de iOS Safari (reemplazando meta theme-color + fondo raíz html) y Android Chrome
  useEffect(() => {
    const surfaceColor = isDarkSurface ? '#0d1117' : isLightTop ? '#f5f9fd' : '#ffffff';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta && meta.content !== surfaceColor) {
      const next = document.createElement('meta');
      next.name = 'theme-color';
      next.content = surfaceColor;
      meta.replaceWith(next);
    }
    if (variant === 'hero') {
      document.documentElement.style.backgroundColor = isDarkSurface ? '#0d1117' : '#ffffff';
    }
  }, [isDarkSurface, isLightTop, variant]);

  useEffect(() => {
    if (variant === 'solid') {
      setHeaderTone('solid');
      return;
    }
    let heroLightOverride: boolean | null = null;
    const syncTone = () => {
      const y = window.scrollY;
      if (variant === 'hero-light') {
        const next: 'top' | 'solid' = y > 24 ? 'solid' : 'top';
        setHeaderTone((prev) => (prev === next ? prev : next));
        return;
      }
      if (heroLightOverride !== null) {
        const next: 'top' | 'hero-glass' | 'solid' = heroLightOverride
          ? 'solid'
          : y > 24
            ? 'hero-glass'
            : 'top';
        setHeaderTone((prev) => (prev === next ? prev : next));
        return;
      }
      const heroThreshold = Math.max(window.innerHeight * 0.84, 480);
      const next: 'top' | 'hero-glass' | 'solid' =
        y >= heroThreshold ? 'solid' : y > 36 ? 'hero-glass' : 'top';
      setHeaderTone((prev) => (prev === next ? prev : next));
    };
    const onHeroSurface = (ev: Event) => {
      const detail = (ev as CustomEvent<{ light?: boolean }>).detail;
      if (typeof detail?.light === 'boolean') {
        heroLightOverride = detail.light;
        syncTone();
      }
    };
    syncTone();
    window.addEventListener('scroll', syncTone, { passive: true });
    window.addEventListener('resize', syncTone, { passive: true });
    window.addEventListener('atlas:hero-surface', onHeroSurface);
    return () => {
      window.removeEventListener('scroll', syncTone);
      window.removeEventListener('resize', syncTone);
      window.removeEventListener('atlas:hero-surface', onHeroSurface);
    };
  }, [variant]);

  // Atajos globales Ctrl+K / Cmd+K / "/" sin animación para respuesta instantánea de teclado
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setInstantPalette(true);
        setSearchOpen((prev) => !prev);
        setMobileMenuOpen(false);
      } else if (
        e.key === '/' &&
        !searchOpenRef.current &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT' &&
        !(document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        e.preventDefault();
        setInstantPalette(true);
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setActiveIdx(0);
      ensureSearchLoaded();
      const id = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
    setQuery('');
    setFilterKind('all');
  }, [searchOpen]);

  const indexedSearchItems = useMemo(
    () =>
      searchOpen
        ? effectiveSearchItems.map((item) => ({
            item,
            titleNorm: normalizeText(item.title),
            subtitleNorm: normalizeText(item.subtitle),
            keywordsNorm: normalizeText(item.keywords),
          }))
        : [],
    [searchOpen, effectiveSearchItems]
  );

  const defaultSuggestions = useMemo(() => {
    if (!searchOpen) return [];
    const scoped = effectiveSearchItems.filter((item) => matchesFilterKind(item, filterKind));
    if (filterKind !== 'all') return scoped.slice(0, 10);
    const cadenas = scoped.filter((i) => i.kind === 'cadena').slice(0, 4);
    const empresas = scoped.filter((i) => i.kind === 'empresa' && i.metaBadge).slice(0, 3);
    const provs = scoped
      .filter((i) => i.kind === 'provincia' && ['26', '06', '82', '38'].includes(i.provinciaId ?? ''))
      .slice(0, 3);
    return [...cadenas, ...empresas, ...provs].slice(0, 10);
  }, [searchOpen, effectiveSearchItems, filterKind]);

  const filteredItems = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return defaultSuggestions;
    const scored: Array<{ item: SearchIndexItem; score: number }> = [];
    for (const entry of indexedSearchItems) {
      if (!matchesFilterKind(entry.item, filterKind)) continue;
      let score = 0;
      if (entry.titleNorm === q) score = 100;
      else if (entry.titleNorm.startsWith(q)) score = 80;
      else if (entry.titleNorm.includes(q)) score = 60;
      else if (entry.subtitleNorm.includes(q)) score = 35;
      else if (entry.keywordsNorm.includes(q)) score = 15;
      if (score > 0) scored.push({ item: entry.item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 14).map((s) => s.item);
  }, [query, filterKind, defaultSuggestions, indexedSearchItems]);

  const navigateToItem = (item: SearchIndexItem) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (
      item.kind === 'departamento' &&
      item.departamentoId &&
      item.provinciaId &&
      window.location.pathname === '/'
    ) {
      window.dispatchEvent(
        new CustomEvent('atlas:select-departamento', {
          detail: { provinciaId: item.provinciaId, departamentoId: item.departamentoId },
        })
      );
      document.getElementById('mapa')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (item.kind === 'provincia' && item.provinciaId && window.location.pathname === '/') {
      window.dispatchEvent(
        new CustomEvent('atlas:select-provincia', { detail: { provinciaId: item.provinciaId } })
      );
      document.getElementById('mapa')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    window.location.href = item.href;
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filteredItems.length > 0 ? (i + 1) % filteredItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) =>
        filteredItems.length > 0 ? (i - 1 + filteredItems.length) % filteredItems.length : 0
      );
    } else if (e.key === 'Enter' && filteredItems[activeIdx]) {
      e.preventDefault();
      navigateToItem(filteredItems[activeIdx]);
    }
  };

  const renderResultLeading = (item: SearchIndexItem, isSelected: boolean) => {
    if (item.empresaId) {
      return <CompanyLogo empresaId={item.empresaId} empresaNombre={item.title} size="sm" />;
    }
    const accent = item.categoria ? getCategoryAccent(item.categoria) : '#0E6BA8';
    const icon = item.iconId ? (
      <ProductIcon iconId={item.iconId} size={15} />
    ) : item.kind === 'provincia' || item.kind === 'departamento' ? (
      <MapPin className="h-4 w-4" />
    ) : item.kind === 'empresa' || item.kind === 'planta' ? (
      <Building2 className="h-4 w-4" />
    ) : item.kind === 'proceso' ? (
      <FlaskConical className="h-4 w-4" />
    ) : (
      <Layers className="h-4 w-4" />
    );

    return (
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
          isSelected
            ? 'border-cobalt/30 bg-cobalt text-white'
            : 'border-rule/70 bg-stone-bg text-ink'
        }`}
        style={!isSelected && item.categoria ? { color: accent } : undefined}
      >
        {icon}
      </span>
    );
  };

  const positionClass =
    variant === 'hero' || variant === 'hero-light' ? 'fixed inset-x-0 top-0' : 'sticky top-0';

  return (
    <MotionConfig reducedMotion="user">
      <header
        className={`${positionClass} z-40 pt-[env(safe-area-inset-top,0px)] transition-[background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          isDarkSurface
            ? isHeroGlass
              ? 'border-b border-white/10 bg-[#0D1117]/75 text-white backdrop-blur-md'
              : 'border-b border-transparent bg-gradient-to-b from-[#0D1117]/88 via-[#0D1117]/40 to-transparent text-white md:bg-none'
            : isLightTop
              ? 'border-b border-transparent bg-transparent text-ink'
              : 'border-b border-rule/90 bg-white/92 text-ink backdrop-blur-md shadow-[0_4px_20px_-6px_rgba(12,29,51,0.08)]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          {/* Cabecera editorial asimétrica: marca + divisor fino + 4 destinos reales a la izquierda */}
          <div className="flex min-w-0 items-center gap-6 lg:gap-7">
            <a
              href="/"
              className="flex min-w-0 shrink-0 items-center font-display text-[16px] font-normal tracking-[-0.022em] sm:text-[18px]"
            >
              <span className="truncate">Atlas Químico Argentino</span>
            </a>

            <span
              aria-hidden="true"
              className={`hidden h-4 w-px md:block ${
                isDarkSurface ? 'bg-white/25' : 'bg-ink/15'
              }`}
            />

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-5 text-[13.5px] md:flex"
            >
              <a
                href={currentPath === '/' ? '#mapa' : '/#mapa'}
                onClick={
                  currentPath === '/'
                    ? (e) => {
                        e.preventDefault();
                        window.dispatchEvent(
                          new CustomEvent('atlas:focus-map', { detail: { recenter: true } })
                        );
                      }
                    : undefined
                }
                className={`transition-colors duration-150 ${
                  isDarkSurface
                    ? 'text-white/82 hover:text-white'
                    : 'text-ink-muted hover:text-cobalt'
                }`}
              >
                Mapa
              </a>
              <a
                href="/empresas"
                className={`transition-colors duration-150 ${
                  currentPath.startsWith('/empresas')
                    ? isDarkSurface
                      ? 'font-medium text-white'
                      : 'font-medium text-cobalt'
                    : isDarkSurface
                      ? 'text-white/82 hover:text-white'
                      : 'text-ink-muted hover:text-cobalt'
                }`}
              >
                Empresas
              </a>
              <a
                href="/comparar"
                className={`transition-colors duration-150 ${
                  currentPath === '/comparar'
                    ? isDarkSurface
                      ? 'font-medium text-white'
                      : 'font-medium text-cobalt'
                    : isDarkSurface
                      ? 'text-white/82 hover:text-white'
                      : 'text-ink-muted hover:text-cobalt'
                }`}
              >
                Comparar
              </a>
              <a
                href="/cobertura"
                className={`transition-colors duration-150 ${
                  currentPath === '/cobertura'
                    ? isDarkSurface
                      ? 'font-medium text-white'
                      : 'font-medium text-cobalt'
                    : isDarkSurface
                      ? 'text-white/82 hover:text-white'
                      : 'text-ink-muted hover:text-cobalt'
                }`}
              >
                Cobertura
              </a>
            </nav>
          </div>

          {/* Disparador compacto de búsqueda a la derecha (sin barra falsa gigante de plantilla SaaS) */}
          <button
            type="button"
            onMouseEnter={ensureSearchLoaded}
            onFocus={ensureSearchLoaded}
            onClick={() => {
              setInstantPalette(false);
              setSearchOpen(true);
            }}
            aria-label="Buscar cadenas, empresas, CUIT, provincias o plantas (Ctrl+K)"
            className={`bencho-press hidden cursor-pointer items-center gap-2 rounded-sm border px-3 py-1.5 text-[13px] transition-colors duration-150 md:inline-flex ${
              isDarkSurface
                ? 'border-white/22 bg-white/10 text-white/92 hover:border-white/45 hover:bg-white/18'
                : 'border-ink/14 bg-white/75 text-ink hover:border-cobalt/55 hover:bg-white'
            }`}
          >
            <Search
              className={`h-3.5 w-3.5 shrink-0 ${isDarkSurface ? 'text-sky-light' : 'text-cobalt'}`}
            />
            <span className="font-normal">Buscar</span>
            <kbd
              className={`ml-1 rounded px-1.5 py-0.5 font-mono text-[10.5px] tracking-tight ${
                isDarkSurface
                  ? 'bg-white/15 text-white/80'
                  : 'border border-ink/12 bg-stone-bg text-ink-muted'
              }`}
            >
              Ctrl K
            </kbd>
          </button>

          {/* Controles mobile compactos (área táctil >= 40-44 px) */}
          <div className="flex min-w-[138px] items-center justify-end gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => {
                setInstantPalette(false);
                setMobileMenuOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Abrir buscador"
              className={`bencho-press inline-flex min-h-[40px] min-w-[88px] cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-[13px] font-medium transition-colors duration-150 ${
                isDarkSurface
                  ? 'border-white/25 bg-white/15 text-white backdrop-blur-md'
                  : 'border-rule bg-stone-bg text-ink'
              }`}
            >
              <Search className={`h-3.5 w-3.5 ${isDarkSurface ? 'text-sky-light' : 'text-cobalt'}`} />
              <span>Buscar</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className={`bencho-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 ${
                isDarkSurface ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-stone-subtle'
              }`}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menú desplegable mobile en GPU (transform + opacity, cero reflow de height) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.985 }}
              transition={{ duration: 0.17, ease: EASE_OUT }}
              className="atlas-surface-panel absolute inset-x-0 top-full z-40 origin-top bg-white text-ink md:hidden"
            >
              <div className="space-y-4 px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-4">
                <div className="flex flex-col gap-0.5 border-b border-rule pb-3 text-[15px] font-medium">
                  <a
                    href={currentPath === '/' ? '#mapa' : '/#mapa'}
                    onClick={(e) => {
                      setMobileMenuOpen(false);
                      if (currentPath === '/') {
                        e.preventDefault();
                        window.dispatchEvent(
                          new CustomEvent('atlas:focus-map', { detail: { recenter: true } })
                        );
                      }
                    }}
                    className="flex min-h-[44px] items-center text-ink hover:text-cobalt"
                  >
                    Mapa
                  </a>
                  <a
                    href="/comparar"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center ${
                      currentPath === '/comparar'
                        ? 'font-medium text-cobalt'
                        : 'text-ink hover:text-cobalt'
                    }`}
                  >
                    Cadena de valor y comparador
                  </a>
                  <a
                    href="/empresas"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center ${
                      currentPath.startsWith('/empresas')
                        ? 'font-medium text-cobalt'
                        : 'text-ink hover:text-cobalt'
                    }`}
                  >
                    Empresas, CUIT y plantas
                  </a>
                  <a
                    href="/cobertura"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center ${
                      currentPath === '/cobertura'
                        ? 'font-medium text-cobalt'
                        : 'text-ink hover:text-cobalt'
                    }`}
                  >
                    Cobertura de datos
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setInstantPalette(false);
                    setMobileMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="bencho-press flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border border-rule bg-stone-bg px-4 py-2.5 text-[14px] font-medium text-ink"
                >
                  <span className="inline-flex items-center gap-2">
                    <Search className="h-4 w-4 text-cobalt" />
                    <span>Buscar en todo el atlas</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-cobalt" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Command Palette Frosted Glass (instantáneo con atajos de teclado; ease-out rápido al hacer click) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            key="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: instantPalette ? 0 : 0.14, ease: EASE_OUT }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#071626]/55 px-4 pb-[env(safe-area-inset-bottom,0px)] pt-[calc(1.25rem+env(safe-area-inset-top,0px))] backdrop-blur-md sm:pt-20"
            role="dialog"
            aria-modal="true"
            aria-label="Buscador del Atlas Químico Argentino"
          >
            <motion.div
              key="search-dialog"
              initial={
                instantPalette
                  ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, scale: 0.965, y: -8, filter: 'blur(3px)' }
              }
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                instantPalette
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.975, y: -4, filter: 'blur(2px)' }
              }
              transition={{ duration: instantPalette ? 0 : 0.16, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="atlas-surface-panel w-full max-w-2xl origin-center overflow-hidden rounded-lg bg-white/95 text-ink backdrop-blur-xl"
            >
              {/* Barra superior de búsqueda */}
              <div className="flex items-center gap-3 border-b border-rule/80 bg-gradient-to-r from-[#F2F8FD] to-white px-4 py-3.5 sm:px-5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt/10 text-cobalt">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  ref={inputRef}
                  type="search"
                  enterKeyHint="search"
                  aria-label="Buscar cadena, empresa, CUIT, ticker, provincia o planta"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Buscar cadena, empresa, CUIT, ticker, provincia o planta..."
                  className="w-full bg-transparent text-[15px] text-ink placeholder:text-ink-muted/80 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIdx(0);
                      inputRef.current?.focus();
                    }}
                    className="cursor-pointer rounded-md px-2 py-1 text-[12px] font-medium text-ink-muted hover:bg-stone-subtle hover:text-ink"
                  >
                    Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Cerrar buscador"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-rule bg-white text-ink-muted transition-colors duration-150 hover:border-cobalt/40 hover:text-ink sm:h-8 sm:w-8"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Píldoras de filtro por tipo de entidad */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule/70 bg-stone-bg/65 px-4 py-2.5 sm:px-5">
                <div
                  role="tablist"
                  aria-label="Filtrar búsqueda por tipo"
                  className="atlas-no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto"
                >
                  {SEARCH_TABS.map((tab) => {
                    const active = filterKind === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setFilterKind(tab.id);
                          setActiveIdx(0);
                        }}
                        className={`relative shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[12.5px] font-medium transition-colors duration-150 ${
                          active ? 'text-white' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="search-kind-tab"
                            transition={SPRING_TAB}
                            className="absolute inset-0 rounded-lg bg-cobalt shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {!query.trim() && (
                  <div className="hidden items-center gap-1.5 sm:flex">
                    <span className="text-[11px] font-medium text-ink-muted">Sugerencias:</span>
                    {SUGGESTED_QUERIES.slice(0, 4).map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setQuery(term);
                          setActiveIdx(0);
                          inputRef.current?.focus();
                        }}
                        className="cursor-pointer rounded-sm border border-rule bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-ink-muted transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Lista de resultados */}
              <div className="atlas-no-scrollbar max-h-[56dvh] space-y-1 overflow-y-auto p-2.5">
                {loadingItems && effectiveSearchItems.length === 0 ? (
                  <div className="rounded-md bg-stone-bg/70 px-4 py-8 text-center">
                    <p className="text-[13.5px] font-medium text-ink-muted">
                      Cargando índice de búsqueda...
                    </p>
                  </div>
                ) : filteredItems.length > 0 ? (
                  filteredItems.map((item, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => navigateToItem(item)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors duration-100 ${
                          isSelected
                            ? 'bg-[#E6F1FB] text-ink ring-1 ring-cobalt/35'
                            : 'bg-transparent text-ink hover:bg-stone-bg/80'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {renderResultLeading(item, isSelected)}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-[14px] font-medium text-ink">
                                {item.title}
                              </p>
                              {item.metaBadge && item.metaBadge !== KIND_LABEL[item.kind] && (
                                <span className="shrink-0 rounded-md border border-rule bg-white px-1.5 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
                                  {item.metaBadge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11.5px] font-medium ${
                              isSelected
                                ? 'bg-cobalt text-white'
                                : 'bg-stone-subtle/80 text-ink-muted'
                            }`}
                          >
                            {KIND_LABEL[item.kind]}
                          </span>
                          {isSelected && (
                            <CornerDownLeft className="hidden h-3.5 w-3.5 text-cobalt sm:inline-block" />
                          )}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-md bg-stone-bg/70 px-4 py-8 text-center">
                    <p className="text-[14px] font-medium text-ink">
                      No encontramos coincidencias para "{query}".
                    </p>
                    <p className="mt-1 text-[12.5px] text-ink-muted">
                      Probá con otro término o seleccioná una búsqueda rápida:
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {SUGGESTED_QUERIES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            setFilterKind('all');
                            setActiveIdx(0);
                          }}
                          className="cursor-pointer rounded-sm border border-rule bg-white px-3 py-1 text-[12px] font-medium text-cobalt hover:border-cobalt"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Pie técnico de Command Palette */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule/80 bg-[#F3F8FD] px-4 py-2.5 text-[12px] text-ink-muted tabular-nums sm:px-5">
                <div className="hidden items-center gap-3 sm:flex">
                  <span>Usá ↑ ↓ para navegar</span>
                  <span>Enter para abrir</span>
                  <span>Esc para cerrar</span>
                </div>
                <span className="font-medium text-ink">
                  {totalSearchCount} registros verificados
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AtlasToastHost />
    </MotionConfig>
  );
}
