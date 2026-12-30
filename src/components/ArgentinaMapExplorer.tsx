import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule, geoPath, geoStereographic, geoTransverseMercator } from 'd3-geo';
import { AnimatePresence, motion, MotionConfig, useDragControls } from 'motion/react';
import { ArrowDown, Box, Layers, Minus, Plus, RotateCcw, X } from './AtlasIcons';
import type { Departamento, Planta, Producto } from '@/schemas';
import type {
  DepartamentosFeatureCollection,
  GeoManifest,
  MapaDepartamentoResumen,
  MapaProvinciaResumen,
  ProvinciasFeatureCollection,
} from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getPlantLocalActivity } from '@/lib/plantActivity';
import { buildProductPlantUrl, buildProductRouteUrl } from '@/lib/productLinks';
import { shortChainLabel } from '@/lib/chainLabels';
import { createScrollPassthroughController, getTouchPairMetrics, type TouchPairMetrics } from '@/lib/touchPinch';
import { prefetchProvinceGeo } from '@/lib/useProvinceDeptGeo';
import { ChainFilterBar } from './ChainFilterBar';
import { CompanyLogo } from './CompanyLogo';
import { MapProductTotem3D } from './MapProductTotem3D';
import { MobileNationalMapDock, NationalMapGlassRail } from './NationalMapGlassRail';
import { ProvinceFlag } from './ProvinceFlag';
import { ProvinceSidePanel } from './ProvinceSidePanel';

const LazyArgentinaMap3DStage = lazy(() => import('./ArgentinaMap3DStage'));

export { getCategoryAccent };

interface ArgentinaMapExplorerProps {
  continentalGeo: ProvinciasFeatureCollection;
  antartidaIslasGeo: ProvinciasFeatureCollection;
  departamentosGeo: DepartamentosFeatureCollection;
  provinciasData: MapaProvinciaResumen[];
  departamentosData: MapaDepartamentoResumen[];
  productos: Producto[];
  geoManifest: GeoManifest;
  esEjemplo: boolean;
  /** Modo protagónico a sangre (100% viewport sin recuadro contenedor) */
  fullBleed?: boolean;
  /** Pospone el montaje WebGL 3D hasta la primera interacción con la página */
  defer3D?: boolean;
  /** Notifica al escenario padre si hay una provincia o departamento abierto */
  onSelectionChange?: (hasSelection: boolean) => void;
}

const VIEW_WIDTH = 1120;
const VIEW_HEIGHT = 680;

const INSET_X = 638;
const INSET_Y = 500;
const INSET_W = 152;
const INSET_H = 160;

const MIN_ZOOM = 1;
const MAX_ZOOM = 18;

const PIN_OFFSETS: Record<string, [number, number]> = {
  '06': [12, 16],
  '26': [-6, 0],
  '38': [-5, -5],
  '66': [10, 8],
  '10': [-6, 5],
  '82': [4, 16],
  '22': [2, 2],
  '94': [-22, -4],
};

function getExtrusionSideColor(hex: string): string {
  switch (hex) {
    case '#0E6BA8':
      return '#062685';
    case '#0B7A53':
      return '#064932';
    case '#C86A11':
      return '#7B3E08';
    case '#D93025':
      return '#8B1B14';
    default:
      return '#7B808A';
  }
}

function getTipoZonaColor(tipo: Departamento['tipo_zona']): string {
  switch (tipo) {
    case 'polo_industrial':
      return '#0E6BA8';
    case 'minero':
      return '#0B7A53';
    case 'agro':
      return '#C86A11';
    case 'energetico':
      return '#D93025';
    default:
      return '#111214';
  }
}

const TIPO_ZONA_LABEL: Record<Departamento['tipo_zona'], string> = {
  polo_industrial: 'Polo industrial',
  minero: 'Zona minera',
  agro: 'Núcleo agroindustrial',
  energetico: 'Zona energética',
  mixto: 'Zona mixta',
};

interface TooltipState {
  provinciaId: string;
  departamentoId?: string;
  x: number;
  y: number;
  plantaNombre?: string;
  plantaDetalle?: string;
}

interface ViewportTransform {
  zoom: number;
  x: number;
  y: number;
}

type BoundsBox = [[number, number], [number, number]];

interface ScreenRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function rectsOverlap(a: ScreenRect, b: ScreenRect, pad = 6): boolean {
  return !(
    a.x1 + pad < b.x0 ||
    a.x0 - pad > b.x1 ||
    a.y1 + pad < b.y0 ||
    a.y0 - pad > b.y1
  );
}

function clampTransform(next: ViewportTransform): ViewportTransform {
  const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next.zoom));
  const marginX = VIEW_WIDTH * 0.45;
  const marginY = VIEW_HEIGHT * 0.4;
  const minX = VIEW_WIDTH - VIEW_WIDTH * z - marginX;
  const maxX = marginX;
  const minY = VIEW_HEIGHT - VIEW_HEIGHT * z - marginY;
  const maxY = marginY;
  return {
    zoom: z,
    x: Math.max(minX, Math.min(maxX, next.x)),
    y: Math.max(minY, Math.min(maxY, next.y)),
  };
}

export function ArgentinaMapExplorer({
  continentalGeo,
  antartidaIslasGeo,
  departamentosGeo,
  provinciasData,
  departamentosData,
  productos,
  geoManifest,
  esEjemplo,
  fullBleed = false,
  defer3D = false,
  onSelectionChange,
}: ArgentinaMapExplorerProps) {
  const mapViewportRef = useRef<HTMLDivElement | null>(null);
  const sidePanelAnchorRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [selectedPlantaId, setSelectedPlantaId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredDeptId, setHoveredDeptId] = useState<string | null>(null);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const showAllDeptos = false;
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const [view, setView] = useState<ViewportTransform>({ zoom: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [is3D, setIs3D] = useState(true);
  const [userLocked2D, setUserLocked2D] = useState(false);
  const [isNarrowViewport, setIsNarrowViewport] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const drawerDragControls = useDragControls();
  const activePointers2DRef = useRef(new Set<number>());
  const suppress2DTapUntilRef = useRef(0);
  const viewZoomRef = useRef(view.zoom);
  viewZoomRef.current = view.zoom;

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const dataById = useMemo(
    () => new Map(provinciasData.map((item) => [item.provincia.provincia_id, item])),
    [provinciasData]
  );

  const deptById = useMemo(
    () => new Map(departamentosData.map((item) => [item.departamento.departamento_id, item])),
    [departamentosData]
  );

  const prodById = useMemo(
    () => new Map(productos.map((p) => [p.producto_id, p])),
    [productos]
  );

  const maxPlantsProv = useMemo(
    () => Math.max(1, ...provinciasData.map((p) => p.plantas.length)),
    [provinciasData]
  );

  const getChoroplethFill = useCallback(
    (plantCount: number) => {
      if (plantCount <= 0) return '#F3F7FB';
      const ratio = Math.sqrt(plantCount / maxPlantsProv);
      if (ratio >= 0.8) return '#275A91';
      if (ratio >= 0.52) return '#6799CA';
      if (ratio >= 0.34) return '#9AC0E2';
      if (ratio >= 0.22) return '#BED8EE';
      return '#DCEAF7';
    },
    [maxPlantsProv]
  );

  // Proyección Gauss-Krüger / Transverse Mercator centrada en lienzo panorámico
  const {
    pathContinental,
    pathAntartida,
    graticulePath,
    centroids,
    provBounds,
    deptCentroids,
    deptBounds,
    cabaPoint,
    plantPins,
  } = useMemo(() => {
    const projCont = geoTransverseMercator()
      .rotate([64, 0, 0])
      .fitExtent(
        [
          [340, 22],
          [780, 652],
        ],
        continentalGeo
      );
    const pCont = geoPath(projCont);

    const graticule = geoGraticule()
      .step([5, 5])
      .extent([
        [-88, -58],
        [-38, -18],
      ]);
    const gPath = pCont(graticule()) ?? '';

    const projAnt = geoStereographic()
      .rotate([50, 90, 0])
      .fitExtent(
        [
          [14, 24],
          [INSET_W - 14, INSET_H - 22],
        ],
        antartidaIslasGeo
      );
    const pAnt = geoPath(projAnt);

    const cMap = new Map<string, [number, number]>();
    const pBounds = new Map<string, BoundsBox>();
    for (const feat of continentalGeo.features) {
      const id = feat.properties.id;
      const raw = pCont.centroid(feat);
      if (Number.isFinite(raw[0]) && Number.isFinite(raw[1])) {
        const [dx, dy] = PIN_OFFSETS[id] ?? [0, 0];
        cMap.set(id, [raw[0] + dx, raw[1] + dy]);
      }
      const b = pCont.bounds(feat);
      if (Number.isFinite(b[0][0]) && Number.isFinite(b[1][0])) {
        pBounds.set(id, b as BoundsBox);
      }
    }

    const dMap = new Map<string, [number, number]>();
    const dBounds = new Map<string, BoundsBox>();
    for (const feat of departamentosGeo.features) {
      const id = feat.properties.id;
      const raw = pCont.centroid(feat);
      if (Number.isFinite(raw[0]) && Number.isFinite(raw[1])) {
        dMap.set(id, [raw[0], raw[1]]);
      }
      const b = pCont.bounds(feat);
      if (Number.isFinite(b[0][0]) && Number.isFinite(b[1][0])) {
        dBounds.set(id, b as BoundsBox);
      }
    }

    const cabaCoord = projCont([-58.44, -34.61]) ?? [350, 310];

    const projectedPlants = provinciasData.flatMap((provItem) =>
      provItem.plantas.flatMap((pl) => {
        const pt = projCont([pl.lon, pl.lat]);
        if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return [];
        return [{ planta: pl, x: pt[0], y: pt[1] }];
      })
    );

    return {
      pathContinental: pCont,
      pathAntartida: pAnt,
      graticulePath: gPath,
      centroids: cMap,
      provBounds: pBounds,
      deptCentroids: dMap,
      deptBounds: dBounds,
      cabaPoint: cabaCoord as [number, number],
      plantPins: projectedPlants,
    };
  }, [continentalGeo, antartidaIslasGeo, departamentosGeo, provinciasData]);

  const clientToSvgCoords = useCallback((clientX: number, clientY: number): [number, number] => {
    const container = mapViewportRef.current;
    if (!container) return [VIEW_WIDTH / 2, VIEW_HEIGHT / 2];
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return [VIEW_WIDTH / 2, VIEW_HEIGHT / 2];
    const useSlice = rect.width < 640;
    const scale = useSlice
      ? Math.max(rect.width / VIEW_WIDTH, rect.height / VIEW_HEIGHT)
      : Math.min(rect.width / VIEW_WIDTH, rect.height / VIEW_HEIGHT);
    const renderedW = VIEW_WIDTH * scale;
    const renderedH = VIEW_HEIGHT * scale;
    const offsetX = rect.left + (rect.width - renderedW) / 2;
    const offsetY = rect.top + (rect.height - renderedH) / 2;
    return [(clientX - offsetX) / scale, (clientY - offsetY) / scale];
  }, []);

  useEffect(() => {
    const el = mapViewportRef.current;
    if (!el || is3D) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && view.zoom <= 1.05) return;
      e.preventDefault();
      const [svgX, svgY] = clientToSvgCoords(e.clientX, e.clientY);
      const factor = Math.exp(-e.deltaY * 0.0018);

      setView((prev) => {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
        if (Math.abs(nextZoom - prev.zoom) < 0.001) return prev;
        const mapX = (svgX - prev.x) / prev.zoom;
        const mapY = (svgY - prev.y) / prev.zoom;
        return clampTransform({
          zoom: nextZoom,
          x: svgX - mapX * nextZoom,
          y: svgY - mapY * nextZoom,
        });
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [clientToSvgCoords, is3D, view.zoom]);

  // Pinch-zoom multitáctil 2D + passthrough de scroll 1 dedo cuando no hay zoom activo
  useEffect(() => {
    const el = mapViewportRef.current;
    if (!el || is3D) return;

    let pinchPrev: TouchPairMetrics | null = null;
    let isPinching = false;
    const scrollCtrl = createScrollPassthroughController();

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        scrollCtrl.cancel();
        isPinching = true;
        suppress2DTapUntilRef.current = performance.now() + 360;
        pinchPrev = getTouchPairMetrics(e.touches);
        dragRef.current.active = false;
        setIsDragging(false);
        return;
      }

      if (
        e.touches.length === 1 &&
        viewZoomRef.current <= 1.05 &&
        !(e.target as HTMLElement | null)?.closest('button')
      ) {
        scrollCtrl.onTouchStart(e.touches[0]!);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        const cur = getTouchPairMetrics(e.touches);
        if (!cur) return;
        if (!isPinching || !pinchPrev) {
          isPinching = true;
          pinchPrev = cur;
          return;
        }

        const factor = cur.dist / pinchPrev.dist;
        const [prevSvgX, prevSvgY] = clientToSvgCoords(pinchPrev.midX, pinchPrev.midY);
        const [curSvgX, curSvgY] = clientToSvgCoords(cur.midX, cur.midY);
        pinchPrev = cur;

        setView((prev) => {
          const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
          if (nextZoom <= 1.01) return { zoom: 1, x: 0, y: 0 };
          const mapX = (prevSvgX - prev.x) / prev.zoom;
          const mapY = (prevSvgY - prev.y) / prev.zoom;
          return clampTransform({
            zoom: nextZoom,
            x: curSvgX - mapX * nextZoom,
            y: curSvgY - mapY * nextZoom,
          });
        });
        return;
      }

      if (e.touches.length === 1 && viewZoomRef.current <= 1.05 && !isPinching) {
        const scrolled = scrollCtrl.onTouchMove(e.touches[0]!);
        if (scrolled && e.cancelable) {
          e.preventDefault();
          suppress2DTapUntilRef.current = performance.now() + 260;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2 && isPinching) {
        isPinching = false;
        pinchPrev = null;
        suppress2DTapUntilRef.current = performance.now() + 320;
      }
      if (e.touches.length === 0) {
        scrollCtrl.onTouchEnd();
      }
    };

    const onTouchCancel = () => {
      if (isPinching) {
        isPinching = false;
        pinchPrev = null;
        suppress2DTapUntilRef.current = performance.now() + 320;
      }
      scrollCtrl.cancel();
    };

    el.addEventListener('touchstart', onTouchStart, { capture: true, passive: false });
    el.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
    el.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
    el.addEventListener('touchcancel', onTouchCancel, { capture: true, passive: true });
    return () => {
      scrollCtrl.cancel();
      el.removeEventListener('touchstart', onTouchStart, true);
      el.removeEventListener('touchmove', onTouchMove, true);
      el.removeEventListener('touchend', onTouchEnd, true);
      el.removeEventListener('touchcancel', onTouchCancel, true);
    };
  }, [clientToSvgCoords, is3D]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsNarrowViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPlantaId(null);
        setSelectedDeptId(null);
        setSelectedId(null);
        setView({ zoom: 1, x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-fit cartográfico preciso que deja aire a la derecha para el drawer lateral en desktop
  const fitBoundsView = useCallback(
    (bounds: BoundsBox | undefined, fallbackPt: [number, number] | undefined, fillRatio: number, minZ: number, maxZ: number) => {
      const isDesktopDrawer = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const targetCenterX = isDesktopDrawer ? VIEW_WIDTH * 0.34 : VIEW_WIDTH * 0.5;
      const effectiveW = isDesktopDrawer ? VIEW_WIDTH * 0.62 : VIEW_WIDTH;

      if (bounds) {
        const bw = Math.max(4, bounds[1][0] - bounds[0][0]);
        const bh = Math.max(4, bounds[1][1] - bounds[0][1]);
        const cx = (bounds[0][0] + bounds[1][0]) / 2;
        const cy = (bounds[0][1] + bounds[1][1]) / 2;
        const rawZ = Math.min((effectiveW * fillRatio) / bw, (VIEW_HEIGHT * fillRatio) / bh);
        const z = Math.max(minZ, Math.min(maxZ, rawZ));
        setView(
          clampTransform({
            zoom: z,
            x: targetCenterX - cx * z,
            y: VIEW_HEIGHT * 0.51 - cy * z,
          })
        );
        return;
      }
      if (fallbackPt) {
        setView(
          clampTransform({
            zoom: minZ,
            x: targetCenterX - fallbackPt[0] * minZ,
            y: VIEW_HEIGHT * 0.51 - fallbackPt[1] * minZ,
          })
        );
      }
    },
    []
  );

  const zoomToProvincia = useCallback(
    (provinciaId: string, boost = 1) => {
      const b = provBounds.get(provinciaId);
      const pt = centroids.get(provinciaId);
      fitBoundsView(b, pt, 0.56 * boost, 2.0 * boost, 5.4 * boost);
    },
    [provBounds, centroids, fitBoundsView]
  );

  const zoomToDepartamento = useCallback(
    (deptId: string, boost = 1) => {
      const b = deptBounds.get(deptId);
      const pt = deptCentroids.get(deptId);
      fitBoundsView(b, pt, 0.42 * boost, 5.2 * boost, 14.5);
    },
    [deptBounds, deptCentroids, fitBoundsView]
  );

  const userLocked2DRef = useRef(userLocked2D);
  userLocked2DRef.current = userLocked2D;
  const initialUrlAppliedRef = useRef(false);

  // Selección directa desde URL (?provincia=22&departamento=22105) o buscador Ctrl+K
  useEffect(() => {
    const selectFromExternal = (provId: string | null) => {
      if (!provId || !dataById.has(provId)) return;
      setSelectedDeptId(null);
      setSelectedId(provId);
      if (!userLocked2DRef.current) setIs3D(true);
      zoomToProvincia(provId);
    };

    const selectDeptFromExternal = (deptId: string | null) => {
      if (!deptId) return;
      const info = deptById.get(deptId);
      if (!info) return;
      setSelectedId(info.provincia.provincia_id);
      setSelectedDeptId(deptId);
      if (!userLocked2DRef.current) setIs3D(true);
      zoomToDepartamento(deptId);
    };

    if (!initialUrlAppliedRef.current) {
      initialUrlAppliedRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const initialDept = params.get('departamento');
      const initialProv = params.get('provincia');
      if (initialDept) {
        selectDeptFromExternal(initialDept);
      } else if (initialProv) {
        selectFromExternal(initialProv);
      }
    }

    const onExternalSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ provinciaId?: string }>).detail;
      if (detail?.provinciaId) selectFromExternal(detail.provinciaId);
    };

    const onExternalDeptSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ provinciaId?: string; departamentoId?: string }>).detail;
      if (detail?.departamentoId) selectDeptFromExternal(detail.departamentoId);
    };

    window.addEventListener('atlas:select-provincia', onExternalSelect);
    window.addEventListener('atlas:select-departamento', onExternalDeptSelect);
    return () => {
      window.removeEventListener('atlas:select-provincia', onExternalSelect);
      window.removeEventListener('atlas:select-departamento', onExternalDeptSelect);
    };
  }, [dataById, deptById, zoomToProvincia, zoomToDepartamento]);

  useEffect(() => {
    if (selectedId === null) {
      setMobileSheetOpen(false);
    }
  }, [selectedId]);

  useEffect(() => {
    if (!mobileSheetOpen || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileSheetOpen]);

  const resetView = useCallback(() => {
    setView({ zoom: 1, x: 0, y: 0 });
    setSelectedPlantaId(null);
    setSelectedDeptId(null);
    setSelectedId(null);
    setMobileSheetOpen(false);
  }, []);

  useEffect(() => {
    onSelectionChange?.(selectedId !== null);
  }, [onSelectionChange, selectedId]);

  useEffect(() => {
    const onRecenter = () => {
      resetView();
    };
    window.addEventListener('atlas:recenter-map', onRecenter);
    return () => window.removeEventListener('atlas:recenter-map', onRecenter);
  }, [resetView]);

  const handleStepZoom = (factor: number) => {
    setView((prev) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * factor));
      if (nextZoom <= 1.01) return { zoom: 1, x: 0, y: 0 };
      const cx = VIEW_WIDTH / 2;
      const cy = VIEW_HEIGHT / 2;
      const mapX = (cx - prev.x) / prev.zoom;
      const mapY = (cy - prev.y) / prev.zoom;
      return clampTransform({
        zoom: nextZoom,
        x: cx - mapX * nextZoom,
        y: cy - mapY * nextZoom,
      });
    });
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointers2DRef.current.add(e.pointerId);
    if (activePointers2DRef.current.size >= 2) {
      dragRef.current.active = false;
      setIsDragging(false);
      suppress2DTapUntilRef.current = performance.now() + 360;
      return;
    }
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: view.x,
      startY: view.y,
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointers2DRef.current.size >= 2) return;
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;

    const dxScreen = e.clientX - dragRef.current.startClientX;
    const dyScreen = e.clientY - dragRef.current.startClientY;

    if (!dragRef.current.moved && Math.hypot(dxScreen, dyScreen) > 5) {
      dragRef.current.moved = true;
      setIsDragging(true);
      setTooltip(null);
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (dragRef.current.moved) {
      const container = mapViewportRef.current;
      const rect = container?.getBoundingClientRect();
      const scale = rect ? Math.min(rect.width / VIEW_WIDTH, rect.height / VIEW_HEIGHT) : 1;
      const dxSvg = dxScreen / (scale || 1);
      const dySvg = dyScreen / (scale || 1);

      setView((prev) =>
        clampTransform({
          zoom: prev.zoom,
          x: dragRef.current.startX + dxSvg,
          y: dragRef.current.startY + dySvg,
        })
      );
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointers2DRef.current.delete(e.pointerId);
    if (!dragRef.current.active) return;
    if (dragRef.current.moved && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 0);
  };

  const handleStageDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (performance.now() < suppress2DTapUntilRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;

    if (selectedDeptId !== null && selectedId !== null) {
      setSelectedDeptId(null);
      zoomToProvincia(selectedId);
      return;
    }

    if (is3D || selectedId !== null || view.zoom > 1.15) {
      resetView();
      return;
    }

    const [svgX, svgY] = clientToSvgCoords(e.clientX, e.clientY);
    setView((prev) => {
      const nextZoom = Math.min(MAX_ZOOM, prev.zoom * 1.8);
      const mapX = (svgX - prev.x) / prev.zoom;
      const mapY = (svgY - prev.y) / prev.zoom;
      return clampTransform({
        zoom: nextZoom,
        x: svgX - mapX * nextZoom,
        y: svgY - mapY * nextZoom,
      });
    });
  };

  // Drill-down progresivo por click: 1° click -> Provincia | 2° click -> Departamento (zoom profundo + 3D)
  const handleSelectProvincia = useCallback(
    (provinciaId: string | null) => {
      if (dragRef.current.moved || performance.now() < suppress2DTapUntilRef.current) return;

      if (provinciaId === null) {
        resetView();
        return;
      }

      // Si estaba en un departamento de esta provincia, un click sobre el resto de la provincia sube al nivel provincial
      if (provinciaId === selectedId && selectedDeptId !== null) {
        setSelectedPlantaId(null);
        setSelectedDeptId(null);
        zoomToProvincia(provinciaId);
        return;
      }

      if (provinciaId === selectedId && selectedDeptId === null) {
        resetView();
        return;
      }

      prefetchProvinceGeo(provinciaId);
      setSelectedPlantaId(null);
      setSelectedDeptId(null);
      setSelectedId(provinciaId);
      if (!userLocked2D) setIs3D(true);
      zoomToProvincia(provinciaId);
    },
    [resetView, selectedId, selectedDeptId, userLocked2D, zoomToProvincia]
  );

  const handleSelectDepartamento = useCallback(
    (deptId: string | null) => {
      if (dragRef.current.moved || performance.now() < suppress2DTapUntilRef.current) return;
      if (deptId === null) {
        setSelectedPlantaId(null);
        setSelectedDeptId(null);
        if (selectedId) zoomToProvincia(selectedId);
        return;
      }
      const info = deptById.get(deptId);
      if (!info) return;
      prefetchProvinceGeo(info.provincia.provincia_id);
      setSelectedPlantaId(null);
      setSelectedId(info.provincia.provincia_id);
      setSelectedDeptId(deptId);
      if (!userLocked2D) setIs3D(true);
      zoomToDepartamento(deptId);
    },
    [deptById, selectedId, userLocked2D, zoomToProvincia, zoomToDepartamento]
  );

  const handleSelectPlanta3D = useCallback(
    (planta: Planta & { empresaNombre: string | null }) => {
      prefetchProvinceGeo(planta.provincia_id);
      setSelectedId(planta.provincia_id);
      if (planta.departamento_id) {
        setSelectedDeptId(planta.departamento_id);
        zoomToDepartamento(planta.departamento_id);
      } else {
        zoomToProvincia(planta.provincia_id);
      }
      setSelectedPlantaId((curr) => (curr === planta.planta_id ? null : planta.planta_id));
    },
    [zoomToDepartamento, zoomToProvincia]
  );

  const handleSelectPlantaFromPanel = useCallback(
    (plantaId: string | null, deptId?: string | null) => {
      setSelectedPlantaId(plantaId);
      if (deptId && deptById.has(deptId)) {
        const info = deptById.get(deptId)!;
        setSelectedId(info.provincia.provincia_id);
        setSelectedDeptId(deptId);
        zoomToDepartamento(deptId);
      }
    },
    [deptById, zoomToDepartamento]
  );

  const handleZoomToSelected = useMemo(
    () => (selectedId ? () => zoomToProvincia(selectedId, 1.25) : undefined),
    [selectedId, zoomToProvincia]
  );

  const handleZoomToDepartamento = useMemo(
    () => (selectedDeptId ? () => zoomToDepartamento(selectedDeptId, 1.35) : undefined),
    [selectedDeptId, zoomToDepartamento]
  );

  const handleClearProductFilter = useCallback(() => {
    setActiveProductId(null);
  }, []);

  const handleCloseMobileSheet = useCallback(() => {
    setMobileSheetOpen(false);
  }, []);

  const handleProvincePointerMove = (
    e: React.PointerEvent,
    provinciaId: string,
    plantaMeta?: { nombre: string; detalle: string }
  ) => {
    if (isDragging) return;
    prefetchProvinceGeo(provinciaId);
    const rect = mapViewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoveredId(provinciaId);
    setHoveredDeptId(null);
    setTooltip({
      provinciaId,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      plantaNombre: plantaMeta?.nombre,
      plantaDetalle: plantaMeta?.detalle,
    });
  };

  const handleDeptPointerMove = (
    e: React.PointerEvent,
    deptId: string,
    provinciaId: string
  ) => {
    if (isDragging) return;
    const rect = mapViewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoveredId(provinciaId);
    setHoveredDeptId(deptId);
    setTooltip({
      provinciaId,
      departamentoId: deptId,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const clearHover = () => {
    setHoveredId(null);
    setHoveredDeptId(null);
    setTooltip(null);
  };

  const getProvinceVisual = (provinciaId: string) => {
    const info = dataById.get(provinciaId);
    const isSelected = selectedId === provinciaId;
    const isHovered = hoveredId === provinciaId && hoveredDeptId === null;
    const hasReliableDepts = (info?.departamentosConfiables.length ?? 0) > 0;
    const plantCount = info?.plantas.length ?? 0;
    const allProds = info?.dominante ? [info.dominante, ...info.secundarios] : [];

    const matchesFilter =
      activeProductId !== null && allProds.some((p) => p.producto_id === activeProductId);
    const filteredProduct = activeProductId ? (prodById.get(activeProductId) ?? null) : null;

    const activeAccent =
      matchesFilter && filteredProduct
        ? getCategoryAccent(filteredProduct.categoria)
        : '#1B437E';

    let fill = getChoroplethFill(plantCount);
    let stroke = plantCount > 0 ? '#698CAE' : '#B7CAE0';
    let strokeWidth = 0.85;

    // Atenuar suavemente provincias vecinas cuando hay una provincia enfocada
    if (selectedId !== null && !isSelected) {
      fill = plantCount > 0 ? '#EEF4FA' : '#F6F9FC';
      stroke = '#C3D5E8';
      strokeWidth = 0.7;
    }

    if (activeProductId !== null && selectedId === null) {
      if (matchesFilter) {
        fill = activeAccent;
        stroke = '#FFFFFF';
        strokeWidth = 1.25;
      } else {
        fill = '#F2F6FA';
        stroke = '#C5D6E8';
        strokeWidth = 0.7;
      }
    }

    if (isHovered && !isSelected) {
      fill = '#1B437E';
      stroke = '#FFFFFF';
      strokeWidth = 1.45;
    }

    if (isSelected) {
      fill = hasReliableDepts ? '#EDF5FD' : '#1B437E';
      stroke = hasReliableDepts ? '#1B437E' : '#FFFFFF';
      strokeWidth = 1.9;
    }

    return { fill, stroke, strokeWidth, isSelected, isHovered, matchesFilter, activeAccent };
  };

  const selectedData = selectedId ? (dataById.get(selectedId) ?? null) : null;
  const selectedDeptData = selectedDeptId ? (deptById.get(selectedDeptId) ?? null) : null;
  const hoveredData = tooltip && !isDragging ? (dataById.get(tooltip.provinciaId) ?? null) : null;
  const hoveredDeptData =
    tooltip?.departamentoId && !isDragging ? (deptById.get(tooltip.departamentoId) ?? null) : null;
  const selectedDeptFeature = selectedDeptId
    ? departamentosGeo.features.find((f) => f.properties.id === selectedDeptId) ?? null
    : null;

  // Escala constante en píxeles de pantalla (1/zoom): evita que íconos o carteles exploten al acercar a 10x-18x!
  const unitScale = 1 / view.zoom;
  const provLift = 9 * unitScale;
  const deptLift = 7 * unitScale;

  const showDepartamentosLayer = showAllDeptos || view.zoom >= 1.75 || selectedId !== null;

  const visibleDepartamentoFeatures = useMemo(() => {
    if (!showDepartamentosLayer) return [];
    return departamentosGeo.features.filter((feat) => {
      const info = deptById.get(feat.properties.id);
      if (!info) return false;
      if (activeProductId !== null) {
        if (!info.productos.some((p) => p.producto_id === activeProductId)) return false;
      }
      // Si hay una provincia seleccionada (y no se activó "ver todos"), mostrar solo los departamentos de esa provincia!
      if (selectedId !== null && !showAllDeptos) {
        return feat.properties.provincia_id === selectedId;
      }
      return true;
    });
  }, [showDepartamentosLayer, departamentosGeo, deptById, activeProductId, selectedId, showAllDeptos]);

  // Motor determinista de tótems 3D y etiquetas con detección de colisiones 2D en pantalla
  // (Preparado para escalar a 24 provincias y cientos de departamentos/plantas sin superposiciones!)
  const { visibleTotems, approvedLabels } = useMemo(() => {
    const isLocalFocus = selectedDeptId !== null || view.zoom >= 4.0;
    const placed: ScreenRect[] = [];

    const toScreen = (mx: number, my: number): [number, number] => [
      mx * view.zoom + view.x,
      my * view.zoom + view.y,
    ];

    const totems: Array<{
      key: string;
      x: number;
      y: number;
      liftY: number;
      productoId: string;
      categoria: Producto['categoria'];
      isSelected: boolean;
      provinciaId: string;
      deptId: string | null;
      title: string;
      subtitle: string;
    }> = [];

    if (isLocalFocus) {
      // 1) Tótems 3D en plantas georreferenciadas del ámbito enfocado (manteniendo vecinos de la misma provincia clickeables)
      for (const { planta, x, y } of plantPins) {
        if (activeProductId !== null && planta.producto_id !== activeProductId) continue;
        if (selectedId !== null && planta.provincia_id !== selectedId) continue;

        const [sx, sy] = toScreen(x, y);
        if (sx < -40 || sx > VIEW_WIDTH + 40 || sy < -40 || sy > VIEW_HEIGHT + 40) continue;

        const isSelPlanta = selectedDeptId !== null && selectedDeptId === planta.departamento_id;
        const totemRect: ScreenRect = isSelPlanta
          ? { x0: sx - 26, y0: sy - 32, x1: sx + 26, y1: sy + 18 }
          : { x0: sx - 20, y0: sy - 24, x1: sx + 20, y1: sy + 14 };
        if (placed.some((r) => rectsOverlap(r, totemRect, 4))) continue;
        placed.push(totemRect);

        const prod = prodById.get(planta.producto_id);
        if (!prod) continue;
        const parentProvLift = selectedId === planta.provincia_id && is3D ? -provLift : 0;
        const parentDeptLift =
          selectedDeptId && planta.departamento_id === selectedDeptId && is3D ? -deptLift : 0;

        const cleanPlantSubtitle = planta.nombre
          .replace(` (${planta.localidad})`, '')
          .trim();

        totems.push({
          key: `totem-pl-${planta.planta_id}`,
          x,
          y,
          liftY: parentProvLift + parentDeptLift,
          productoId: prod.producto_id,
          categoria: prod.categoria,
          isSelected: isSelPlanta,
          provinciaId: planta.provincia_id,
          deptId: planta.departamento_id ?? null,
          title: planta.localidad,
          subtitle: cleanPlantSubtitle,
        });
      }

      // 2) Tótems 3D en departamentos productivos sin planta puntual (ej. Mayor L. J. Fontana en Chaco)
      for (const feat of visibleDepartamentoFeatures) {
        const deptId = feat.properties.id;
        if (selectedDeptId !== null && deptId !== selectedDeptId) continue;
        const info = deptById.get(deptId);
        if (!info || info.plantas.length > 0 || info.productos.length === 0) continue;
        const pt = deptCentroids.get(deptId);
        if (!pt) continue;

        const [sx, sy] = toScreen(pt[0], pt[1]);
        if (sx < -40 || sx > VIEW_WIDTH + 40 || sy < -40 || sy > VIEW_HEIGHT + 40) continue;

        const isSelDept = selectedDeptId === deptId;
        const totemRect: ScreenRect = isSelDept
          ? { x0: sx - 26, y0: sy - 32, x1: sx + 26, y1: sy + 18 }
          : { x0: sx - 20, y0: sy - 24, x1: sx + 20, y1: sy + 14 };
        if (placed.some((r) => rectsOverlap(r, totemRect, 4))) continue;
        placed.push(totemRect);

        const prod = info.productos[0]!;
        const parentProvLift = selectedId === info.provincia.provincia_id && is3D ? -provLift : 0;
        const ownDeptLift = isSelDept && is3D ? -deptLift : 0;

        totems.push({
          key: `totem-dept-${deptId}`,
          x: pt[0],
          y: pt[1],
          liftY: parentProvLift + ownDeptLift,
          productoId: prod.producto_id,
          categoria: prod.categoria,
          isSelected: isSelDept,
          provinciaId: info.provincia.provincia_id,
          deptId,
          title: info.departamento.nombre,
          subtitle: TIPO_ZONA_LABEL[info.departamento.tipo_zona],
        });
      }
    }

    // Candidatos de etiquetas ordenados por prioridad jerárquica
    interface LabelCandidate {
      key: string;
      priority: number;
      x: number;
      y: number;
      liftY: number;
      offsetYScreen: number;
      text: string;
      subtext?: string;
      variant: 'selected-dept' | 'dept' | 'plant';
    }

    const candidates: LabelCandidate[] = [];

    // Etiquetas de tótems activos (cuando hay foco local)
    for (const t of totems) {
      candidates.push({
        key: `lbl-${t.key}`,
        priority: t.isSelected ? 100 : 80,
        x: t.x,
        y: t.y,
        liftY: t.liftY,
        offsetYScreen: t.isSelected ? -44 : -34,
        text: t.title,
        subtext: view.zoom >= 5.2 ? t.subtitle : undefined,
        variant: t.isSelected ? 'selected-dept' : 'plant',
      });
    }

    // Etiquetas de departamentos visibles (en nivel provincial o zoom intermedio)
    if (selectedId !== null || view.zoom >= 2.2) {
      for (const feat of visibleDepartamentoFeatures) {
        const deptId = feat.properties.id;
        const info = deptById.get(deptId);
        const pt = deptCentroids.get(deptId);
        if (!info || !pt) continue;
        // Si ya tiene tótem en este departamento, el tótem ya aporta su etiqueta limpia
        if (totems.some((t) => t.deptId === deptId)) continue;

        const isSel = selectedDeptId === deptId;
        const isHov = hoveredDeptId === deptId;
        if (selectedDeptId !== null && !isSel && !isHov && view.zoom < 5.5) continue;

        const parentProvLift = selectedId === info.provincia.provincia_id && is3D ? -provLift : 0;
        const ownDeptLift = isSel && is3D ? -deptLift : 0;

        candidates.push({
          key: `lbl-dept-${deptId}`,
          priority: isSel ? 95 : isHov ? 90 : info.plantas.length > 0 ? 68 : 60,
          x: pt[0],
          y: pt[1],
          liftY: parentProvLift + ownDeptLift,
          offsetYScreen: isSel ? -16 : 0,
          text: info.departamento.nombre,
          variant: isSel ? 'selected-dept' : 'dept',
        });
      }
    }

    candidates.sort((a, b) => b.priority - a.priority);

    const finalLabels: Array<LabelCandidate & { width: number; height: number }> = [];
    for (const c of candidates) {
      const [sx, sy] = toScreen(c.x, c.y + c.liftY);
      if (sx < 24 || sx > VIEW_WIDTH - 24 || sy < 36 || sy > VIEW_HEIGHT - 20) continue;

      const textLen = Math.max(c.text.length, c.subtext ? Math.min(38, c.subtext.length) * 0.84 : 0);
      const w = Math.round(Math.max(68, textLen * 6.3 + 18));
      const h = c.subtext ? 28 : 18;

      // Posicionamiento multi-ancla determinista: si el centro colisiona con un vecino cercano,
      // prueba desplazamiento superior o inferior antes de descartar la etiqueta
      const candidateOffsets =
        c.variant === 'dept'
          ? [c.offsetYScreen, c.offsetYScreen - 20, c.offsetYScreen + 20]
          : [c.offsetYScreen];

      for (const tryOffsetY of candidateOffsets) {
        const cy = sy + tryOffsetY;
        const rect: ScreenRect = {
          x0: sx - w / 2,
          y0: cy - h / 2,
          x1: sx + w / 2,
          y1: cy + h / 2,
        };
        if (!placed.some((r) => rectsOverlap(r, rect, 5))) {
          placed.push(rect);
          finalLabels.push({ ...c, offsetYScreen: tryOffsetY, width: w, height: h });
          break;
        }
      }
    }

    return { visibleTotems: totems, approvedLabels: finalLabels };
  }, [
    selectedDeptId,
    selectedId,
    hoveredDeptId,
    view.zoom,
    view.x,
    view.y,
    plantPins,
    activeProductId,
    prodById,
    is3D,
    provLift,
    deptLift,
    visibleDepartamentoFeatures,
    deptById,
    deptCentroids,
  ]);

  const hoveredFeature =
    hoveredId && hoveredId !== selectedId
      ? continentalGeo.features.find((f) => f.properties.id === hoveredId) ?? null
      : null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={
          fullBleed
            ? 'relative flex h-full w-full flex-col overflow-hidden bg-[#EEF5FC] md:min-h-[580px]'
            : 'relative flex w-full flex-col overflow-hidden bg-[#EEF5FC]'
        }
      >
        {/* Encabezado y controles flotantes sobre el lienzo sin encuadrar el mapa */}
        <div
          className={`pointer-events-none z-30 flex flex-col items-center gap-2.5 px-4 transition-[padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] sm:gap-3 sm:px-8 lg:px-10 ${
            fullBleed
              ? selectedData
                ? 'pb-1.5 pt-3 sm:pb-2 sm:pt-5 md:absolute md:inset-x-0 md:top-16 md:pt-5'
                : 'pb-2 pt-4 sm:pt-5 md:absolute md:inset-x-0 md:top-16 md:pt-5'
              : 'pb-3 pt-6'
          } ${selectedData ? 'lg:pr-[452px] xl:pr-[480px]' : ''}`}
        >
          <div
            className={`mx-auto flex w-full max-w-[1600px] flex-col gap-2 sm:gap-3 ${
              selectedData
                ? 'items-center lg:flex-row lg:items-start lg:justify-between'
                : 'items-center md:relative'
            }`}
          >
            <div className={selectedData ? 'text-center lg:text-left' : 'text-center'}>
              <h2
                className={`font-display font-normal leading-[1.06] tracking-[-0.024em] text-ink ${
                  selectedData
                    ? 'text-[1.45rem] sm:text-[clamp(1.85rem,3vw,2.55rem)]'
                    : 'text-[clamp(1.85rem,3vw,2.55rem)]'
                }`}
              >
                Mapa productivo
              </h2>
              <p
                className={`mt-1 text-[14px] text-ink-muted sm:text-[14.5px] ${
                  selectedData ? 'hidden md:block' : ''
                }`}
              >
                {selectedDeptData
                  ? `${selectedDeptData.departamento.nombre}, ${selectedDeptData.provincia.nombre} · ${selectedDeptData.plantas.length} ${selectedDeptData.plantas.length === 1 ? 'planta verificada' : 'plantas verificadas'}`
                  : selectedData
                    ? `${selectedData.provincia.nombre} · ${selectedData.plantas.length} ${selectedData.plantas.length === 1 ? 'planta' : 'plantas'} en ${selectedData.departamentosConfiables.length} ${selectedData.departamentosConfiables.length === 1 ? 'departamento' : 'departamentos'}`
                    : activeProductId
                      ? `Filtrando por ${shortChainLabel(prodById.get(activeProductId) ?? productos[0]!)} en todo el país.`
                      : 'Seleccioná una provincia para explorar las industrias.'}
              </p>
            </div>

            <div
              className={`pointer-events-auto flex shrink-0 flex-wrap items-center justify-center gap-2 ${
                selectedData ? 'lg:pt-1' : 'md:absolute md:right-0 md:top-1'
              }`}
            >
              <ChainFilterBar
                compact
                alignPopover="right"
                productos={productos}
                selectedProductId={activeProductId}
                onSelectProduct={setActiveProductId}
                layoutId="map-chain-filter"
                ariaLabel="Filtrar mapa por cadena productiva"
              />

              <div
                role="group"
                aria-label="Perspectiva cartográfica"
                className="atlas-map-glass-pill flex overflow-hidden rounded-lg p-0.5 text-[13px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIs3D(false);
                    setUserLocked2D(true);
                  }}
                  aria-pressed={!is3D}
                  className={`min-h-[34px] cursor-pointer rounded-sm px-3 py-1 font-medium transition-colors duration-150 sm:min-h-0 sm:px-2.5 ${
                    !is3D ? 'bg-ink text-white shadow-2xs' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIs3D(true);
                    setUserLocked2D(false);
                  }}
                  aria-pressed={is3D}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm px-3 py-1 font-medium transition-colors duration-150 sm:min-h-0 sm:px-2.5 ${
                    is3D ? 'bg-cobalt text-white shadow-2xs' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  3D
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lienzo protagonista full-bleed edge-to-edge + Drawer lateral deslizable bajo demanda */}
        <div
          className={`relative w-full flex-1 overflow-hidden ${
            fullBleed ? 'min-h-0 md:h-full' : 'min-h-[540px]'
          }`}
        >
          <div
            ref={mapViewportRef}
            onPointerDown={is3D ? undefined : handleStagePointerDown}
            onPointerMove={is3D ? undefined : handleStagePointerMove}
            onPointerUp={is3D ? undefined : endDrag}
            onPointerCancel={is3D ? undefined : endDrag}
            onDoubleClick={is3D ? undefined : handleStageDoubleClick}
            className={`relative flex h-full w-full flex-col overflow-hidden select-none bg-[#EEF5FC] ${
              is3D ? '' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={
              is3D
                ? undefined
                : {
                    touchAction: 'none',
                    backgroundImage:
                      'radial-gradient(ellipse 75% 75% at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(238,245,252,0.94) 68%, rgba(226,238,250,0.96) 100%), repeating-linear-gradient(to right, rgba(12,29,51,0.03) 0px, rgba(12,29,51,0.03) 1px, transparent 1px, transparent 64px), repeating-linear-gradient(to bottom, rgba(12,29,51,0.025) 0px, rgba(12,29,51,0.025) 1px, transparent 1px, transparent 64px)',
                  }
            }
          >
            {is3D ? (
              defer3D ? (
                <div className="flex h-[480px] items-center justify-center bg-[#EEF5FC] text-[14px] font-medium text-ink-muted md:h-full">
                  Iniciando relieve cartográfico 3D...
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="flex h-[480px] items-center justify-center bg-[#EEF5FC] text-[14px] font-medium text-ink-muted md:h-full">
                      Iniciando relieve cartográfico 3D...
                    </div>
                  }
                >
                  <LazyArgentinaMap3DStage
                    fullBleed={fullBleed}
                    continentalGeo={continentalGeo}
                    departamentosGeo={departamentosGeo}
                    provinciasData={provinciasData}
                    departamentosData={departamentosData}
                    productos={productos}
                    selectedId={selectedId}
                    selectedDeptId={selectedDeptId}
                    selectedPlantaId={selectedPlantaId}
                    activeProductId={activeProductId}
                    showAllDeptos={showAllDeptos}
                    onSelectProvincia={handleSelectProvincia}
                    onSelectDepartamento={handleSelectDepartamento}
                    onSelectPlanta={handleSelectPlanta3D}
                  />
                </Suspense>
              )
            ) : (
              <div
                className={`relative flex items-center justify-center overflow-hidden ${
                  fullBleed
                    ? selectedData
                      ? 'h-[330px] sm:h-[480px] md:h-full md:pt-28'
                      : 'h-[385px] sm:h-[520px] md:h-full md:pt-28'
                    : 'h-[380px] sm:h-[600px] lg:h-[680px]'
                }`}
              >
                <div className="h-full w-full">
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                    preserveAspectRatio={isNarrowViewport ? 'xMidYMid slice' : 'xMidYMid meet'}
                    role="img"
                    aria-label="Mapa interactivo bicontinental de provincias y departamentos argentinos con cadenas productivas"
                    className="h-full w-full"
                    onPointerLeave={clearHover}
                    onClick={(e) => {
                      if (e.target === e.currentTarget && !dragRef.current.moved && selectedId) {
                        resetView();
                      }
                    }}
                  >
                    <defs>
                      <filter id="land-shadow" x="-8%" y="-8%" width="120%" height="120%">
                        <feDropShadow
                          dx="0"
                          dy="5"
                          stdDeviation="6"
                          floodColor="#1B437E"
                          floodOpacity="0.09"
                        />
                      </filter>

                      <filter id="prov-active-glow" x="-25%" y="-25%" width="150%" height="150%">
                        <feDropShadow
                          dx="0"
                          dy="4"
                          stdDeviation="7"
                          floodColor="#0E6BA8"
                          floodOpacity="0.34"
                        />
                      </filter>
                    </defs>

                    <g
                      style={{
                        transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
                        transformOrigin: '0px 0px',
                        transition: isDragging
                          ? 'none'
                          : 'transform 340ms cubic-bezier(0.23, 1, 0.32, 1)',
                      }}
                    >
                      <path
                        d={graticulePath}
                        fill="none"
                        stroke="rgba(12, 29, 51, 0.045)"
                        strokeWidth={0.8 * unitScale}
                      />

                      {/* 1. Base continental coroplética de las 24 jurisdicciones */}
                      <g filter="url(#land-shadow)">
                        {continentalGeo.features.map((feat) => {
                          const id = feat.properties.id;
                          const d = pathContinental(feat) ?? '';
                          const visual = getProvinceVisual(id);

                          return (
                            <path
                              key={id}
                              d={d}
                              fill={visual.fill}
                              stroke={visual.stroke}
                              strokeWidth={visual.strokeWidth * unitScale}
                              strokeLinejoin="round"
                              className="cursor-pointer transition-colors duration-150 focus:outline-none"
                              tabIndex={0}
                              role="button"
                              aria-label={`${feat.properties.nombre} (${dataById.get(id)?.plantas.length ?? 0} plantas)`}
                              aria-pressed={visual.isSelected}
                              onPointerMove={(e) => handleProvincePointerMove(e, id)}
                              onPointerLeave={clearHover}
                              onClick={() => handleSelectProvincia(id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handleSelectProvincia(id);
                                }
                              }}
                            />
                          );
                        })}
                      </g>

                      {/* 2. Capa luminosa elevada para la provincia bajo el cursor (halo limpio sin recorte vecino) */}
                      {hoveredFeature && hoveredId && hoveredDeptId === null && (
                        <path
                          d={pathContinental(hoveredFeature) ?? ''}
                          fill="#1B437E"
                          stroke="#FFFFFF"
                          strokeWidth={1.55 * unitScale}
                          strokeLinejoin="round"
                          filter="url(#prov-active-glow)"
                          className="pointer-events-none"
                        />
                      )}

                      {/* 3. Polígonos departamentales no seleccionados (claros y nítidos sobre la piedra provincial) */}
                      {visibleDepartamentoFeatures.length > 0 && (
                        <g aria-label="Departamentos con datos productivos confiables">
                          {visibleDepartamentoFeatures.map((feat) => {
                            const deptId = feat.properties.id;
                            if (deptId === selectedDeptId) return null;

                            const provId = feat.properties.provincia_id;
                            const info = deptById.get(deptId);
                            if (!info) return null;

                            const d = pathContinental(feat) ?? '';
                            const isDeptHovered = hoveredDeptId === deptId;
                            const isParentLifted = selectedId === provId && is3D;
                            const liftY = isParentLifted ? -provLift : 0;
                            const zonaColor = getTipoZonaColor(info.departamento.tipo_zona);

                            return (
                              <g
                                key={`dept-${deptId}`}
                                transform={liftY !== 0 ? `translate(0, ${liftY})` : undefined}
                                className="cursor-pointer"
                                role="button"
                                tabIndex={0}
                                aria-label={`Departamento ${info.departamento.nombre}, ${info.provincia.nombre}`}
                                onPointerMove={(e) => {
                                  e.stopPropagation();
                                  handleDeptPointerMove(e, deptId, provId);
                                }}
                                onPointerLeave={clearHover}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectDepartamento(deptId);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleSelectDepartamento(deptId);
                                  }
                                }}
                              >
                                <path
                                  d={d}
                                  fill={zonaColor}
                                  fillOpacity={isDeptHovered ? 0.58 : 0.28}
                                  stroke={isDeptHovered ? '#111214' : zonaColor}
                                  strokeWidth={(isDeptHovered ? 1.8 : 1.25) * unitScale}
                                  strokeLinejoin="round"
                                />
                              </g>
                            );
                          })}
                        </g>
                      )}

                      {/* 4. Extrusión 3D propia del Departamento Seleccionado (escalón elevado sobre la provincia!) */}
                      {selectedDeptFeature && selectedDeptData && (() => {
                        const d = pathContinental(selectedDeptFeature) ?? '';
                        const zonaColor = getTipoZonaColor(selectedDeptData.departamento.tipo_zona);
                        const sideColor = getExtrusionSideColor(zonaColor);
                        const baseLift = selectedId === selectedDeptData.provincia.provincia_id && is3D ? -provLift : 0;
                        const ownLift = is3D ? deptLift : 0;
                        const steps = [4, 3, 2, 1];

                        return (
                          <g
                            key={`extrude-dept-${selectedDeptData.departamento.departamento_id}`}
                            transform={baseLift !== 0 ? `translate(0, ${baseLift})` : undefined}
                            className="cursor-pointer"
                            onPointerMove={(e) => {
                              e.stopPropagation();
                              handleDeptPointerMove(
                                e,
                                selectedDeptData.departamento.departamento_id,
                                selectedDeptData.provincia.provincia_id
                              );
                            }}
                            onPointerLeave={clearHover}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectDepartamento(null);
                            }}
                          >
                            {is3D &&
                              steps.map((step) => {
                                const dy = -ownLift + (step / steps.length) * ownLift;
                                const dx = (step / steps.length) * 1.4 * unitScale;
                                return (
                                  <path
                                    key={step}
                                    d={d}
                                    transform={`translate(${dx}, ${dy})`}
                                    fill={sideColor}
                                    stroke={sideColor}
                                    strokeWidth={0.9 * unitScale}
                                    strokeLinejoin="round"
                                  />
                                );
                              })}
                            <path
                              d={d}
                              transform={ownLift !== 0 ? `translate(0, ${-ownLift})` : undefined}
                              fill={zonaColor}
                              fillOpacity={0.82}
                              stroke="#FFFFFF"
                              strokeWidth={2.2 * unitScale}
                              strokeLinejoin="round"
                            />
                          </g>
                        );
                      })()}

                      {/* 5. Callout limpio de CABA (solo en vista nacional / foco en CABA) */}
                      {(selectedId === null || selectedId === '02') && view.zoom < 3.2 && (() => {
                        const cabaVis = getProvinceVisual('02');
                        const boxX = cabaPoint[0] + 34 * unitScale;
                        const boxY = cabaPoint[1] - 10 * unitScale;
                        return (
                          <g
                            className="cursor-pointer"
                            onPointerMove={(e) => handleProvincePointerMove(e, '02')}
                            onPointerLeave={clearHover}
                            onClick={() => handleSelectProvincia('02')}
                          >
                            <line
                              x1={cabaPoint[0]}
                              y1={cabaPoint[1]}
                              x2={boxX}
                              y2={boxY + 10 * unitScale}
                              stroke="#698CAE"
                              strokeWidth={0.9 * unitScale}
                              strokeDasharray={`${2.2 * unitScale} ${2.2 * unitScale}`}
                            />
                            <circle
                              cx={cabaPoint[0]}
                              cy={cabaPoint[1]}
                              r={2.8 * unitScale}
                              fill={cabaVis.isSelected || cabaVis.isHovered ? '#1B437E' : '#0E6BA8'}
                            />
                            <g transform={`translate(${boxX}, ${boxY}) scale(${unitScale})`}>
                              <rect
                                width={48}
                                height={20}
                                rx={10}
                                fill={cabaVis.isSelected || cabaVis.isHovered ? '#1B437E' : '#FFFFFF'}
                                stroke={cabaVis.isSelected || cabaVis.isHovered ? '#1B437E' : '#B7CAE0'}
                                strokeWidth={1}
                              />
                              <text
                                x={24}
                                y={13.5}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontFamily="IBM Plex Sans, sans-serif"
                                fontWeight="500"
                                fill={cabaVis.isSelected || cabaVis.isHovered ? '#FFFFFF' : '#0C1D33'}
                              >
                                CABA
                              </text>
                            </g>
                          </g>
                        );
                      })()}

                      {/* 6. Constelación sutil de plantas en la provincia iluminada o seleccionada */}
                      {plantPins.map(({ planta, x, y }) => {
                        if (activeProductId !== null && activeProductId !== planta.producto_id) {
                          return null;
                        }
                        if (visibleTotems.some((t) => t.key === `totem-pl-${planta.planta_id}`)) {
                          return null;
                        }

                        const isProvHovered =
                          selectedId === null && hoveredId === planta.provincia_id;
                        const isProvSelected = selectedId === planta.provincia_id;
                        const isFilteredMatch =
                          selectedId === null && activeProductId === planta.producto_id;

                        // En vista nacional limpia solo brillan las plantas de la provincia bajo el cursor o filtro activo
                        if (!isProvHovered && !isProvSelected && !isFilteredMatch) {
                          return null;
                        }

                        const capDetalle =
                          planta.capacidad.estado === 'dato'
                            ? `${planta.localidad} · ${planta.capacidad.valor.toLocaleString('es-AR')} ${planta.capacidad.unidad}`
                            : planta.localidad;

                        if (isProvHovered && !isProvSelected) {
                          return (
                            <g
                              key={`planta-star-${planta.planta_id}`}
                              transform={`translate(${x}, ${y}) scale(${unitScale})`}
                              className="pointer-events-none"
                            >
                              <circle r={3.4} fill="#7CC4FA" fillOpacity={0.35} />
                              <circle r={1.55} fill="#FFFFFF" fillOpacity={0.95} />
                            </g>
                          );
                        }

                        return (
                          <g
                            key={`planta-dot-${planta.planta_id}`}
                            transform={`translate(${x}, ${y}) scale(${unitScale})`}
                            className="cursor-pointer"
                            onPointerMove={(e) => {
                              e.stopPropagation();
                              handleProvincePointerMove(e, planta.provincia_id, {
                                nombre: planta.nombre,
                                detalle: capDetalle,
                              });
                            }}
                            onPointerLeave={clearHover}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (planta.departamento_id) {
                                handleSelectDepartamento(planta.departamento_id);
                              } else {
                                handleSelectProvincia(planta.provincia_id);
                              }
                            }}
                          >
                            <circle r={6.5} fill="#0E6BA8" fillOpacity={0.2} />
                            <circle
                              r={3.2}
                              fill={isFilteredMatch ? '#FFFFFF' : '#0E6BA8'}
                              stroke={isFilteredMatch ? '#0E6BA8' : '#FFFFFF'}
                              strokeWidth={1.25}
                            />
                          </g>
                        );
                      })}

                      {/* 8. Tótems isométricos 3D por actividad productiva (en zoom departamental / local) */}
                      {visibleTotems.map((totem) => (
                        <g
                          key={totem.key}
                          transform={`translate(${totem.x}, ${totem.y + totem.liftY}) scale(${unitScale * (totem.isSelected ? 1.32 : 1)})`}
                          className="cursor-pointer"
                          onPointerMove={(e) => {
                            e.stopPropagation();
                            if (totem.deptId) {
                              handleDeptPointerMove(e, totem.deptId, totem.provinciaId);
                            } else {
                              handleProvincePointerMove(e, totem.provinciaId, {
                                nombre: totem.title,
                                detalle: totem.subtitle,
                              });
                            }
                          }}
                          onPointerLeave={clearHover}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (totem.deptId) {
                              handleSelectDepartamento(totem.deptId);
                            } else {
                              handleSelectProvincia(totem.provinciaId);
                            }
                          }}
                        >
                          <MapProductTotem3D
                            productoId={totem.productoId}
                            categoria={totem.categoria}
                            isSelected={totem.isSelected}
                          />
                        </g>
                      ))}

                      {/* 9. Capa única de etiquetas sin colisiones (tamaño constante en pantalla) */}
                      {approvedLabels.map((lbl) => {
                        const isPrimary = lbl.variant === 'selected-dept';
                        return (
                          <g
                            key={lbl.key}
                            transform={`translate(${lbl.x}, ${lbl.y + lbl.liftY}) scale(${unitScale})`}
                            className="pointer-events-none"
                          >
                            <g transform={`translate(0, ${lbl.offsetYScreen})`}>
                              <rect
                                x={-lbl.width / 2}
                                y={-lbl.height / 2}
                                width={lbl.width}
                                height={lbl.height}
                                rx={5}
                                fill={isPrimary ? '#0C1D33' : '#FFFFFF'}
                                fillOpacity={0.96}
                                stroke={isPrimary ? '#FFFFFF' : '#94B3D1'}
                                strokeWidth={isPrimary ? 1.2 : 0.9}
                              />
                              <text
                                x={0}
                                y={lbl.subtext ? -1.5 : 3.5}
                                textAnchor="middle"
                                fontSize="10.2"
                                fontFamily="IBM Plex Sans, sans-serif"
                                fontWeight="500"
                                fill={isPrimary ? '#FFFFFF' : '#0C1D33'}
                              >
                                {lbl.text}
                              </text>
                              {lbl.subtext && (
                                <text
                                  x={0}
                                  y={10}
                                  textAnchor="middle"
                                  fontSize="8.6"
                                  fontFamily="IBM Plex Sans, sans-serif"
                                  fill={isPrimary ? '#D5E4F4' : '#48627F'}
                                >
                                  {lbl.subtext.length > 38
                                    ? `${lbl.subtext.slice(0, 37)}…`
                                    : lbl.subtext}
                                </text>
                              )}
                            </g>
                          </g>
                        );
                      })}
                    </g>

                    {/* Recuadro Bicontinental IGN limpio (solo en vista general desktop) */}
                    {(() => {
                      const tdfVis = getProvinceVisual('94');
                      const showFullInset =
                        view.zoom <= 1.25 && !is3D && selectedId === null && !isNarrowViewport;
                      return (
                        <g
                          transform={`translate(${INSET_X}, ${INSET_Y})`}
                          style={{
                            opacity: showFullInset ? 1 : 0,
                            pointerEvents: showFullInset ? 'auto' : 'none',
                            transition: 'opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
                          }}
                          className="cursor-pointer"
                          onPointerMove={(e) => handleProvincePointerMove(e, '94')}
                          onPointerLeave={clearHover}
                          onClick={() => handleSelectProvincia('94')}
                        >
                          <rect
                            width={INSET_W}
                            height={INSET_H}
                            rx={8}
                            fill="#F7FBFE"
                            fillOpacity={0.94}
                            stroke={tdfVis.isSelected || tdfVis.isHovered ? '#1B437E' : '#CBE0F2'}
                            strokeWidth={1}
                          />
                          <text
                            x={10}
                            y={16}
                            fontSize="9"
                            fontFamily="IBM Plex Sans, sans-serif"
                            fontWeight="500"
                            fill="#48627F"
                          >
                            Antártida e Islas del Atl. Sur
                          </text>

                          {antartidaIslasGeo.features.map((feat, idx) => (
                            <path
                              key={`ant-${idx}`}
                              d={pathAntartida(feat) ?? ''}
                              fill={tdfVis.fill}
                              stroke={tdfVis.stroke}
                              strokeWidth={0.8}
                              strokeLinejoin="round"
                            />
                          ))}

                          <text
                            x={10}
                            y={INSET_H - 8}
                            fontSize="8.2"
                            fontFamily="IBM Plex Sans, sans-serif"
                            fill="#6A85A0"
                          >
                            Ley 26.651 · IGN
                          </text>
                        </g>
                      );
                    })()}
                  </svg>
                </div>

                {/* Escala coroplética limpia abajo a la izquierda (fiel al boceto) */}
                <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex items-center gap-2.5 rounded-lg border border-rule/90 bg-white/95 px-3 py-2 text-[12px] text-ink-muted shadow-xs">
                  {activeProductId ? (
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: getCategoryAccent(
                            prodById.get(activeProductId)?.categoria ?? 'petroquimica'
                          ),
                        }}
                      />
                      <span>
                        {shortChainLabel(prodById.get(activeProductId) ?? productos[0]!)}
                      </span>
                    </span>
                  ) : (
                    <>
                      <span>Menor</span>
                      <span
                        aria-hidden="true"
                        className="h-2 w-16 rounded-full"
                        style={{
                          background:
                            'linear-gradient(90deg, #DCEAF7 0%, #8EB9E0 52%, #1B437E 100%)',
                        }}
                      />
                      <span>Mayor</span>
                    </>
                  )}
                </div>

                {/* Controles mínimos de zoom abajo a la derecha (se corren a la izquierda si el drawer está abierto) */}
                <div
                  className={`absolute bottom-4 z-20 flex flex-col items-end gap-2 transition-[right] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    selectedData ? 'right-4 lg:right-[444px] xl:right-[472px]' : 'right-4'
                  }`}
                >
                  {(view.zoom > 1.2 || selectedId !== null) && (
                    <div className="flex items-center gap-1.5">
                      {selectedDeptId && selectedData && (
                        <button
                          type="button"
                          onClick={() => handleSelectDepartamento(null)}
                          className="bencho-press cursor-pointer rounded-md border border-rule bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                        >
                          ← {selectedData.provincia.nombre}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={resetView}
                        aria-label="Restablecer vista del país completo"
                        className="bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">País completo</span>
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col overflow-hidden rounded-lg border border-rule bg-white shadow-xs">
                    <button
                      type="button"
                      onClick={() => handleStepZoom(1.45)}
                      aria-label="Acercar mapa"
                      className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border-b border-rule/80 text-ink transition-colors duration-150 hover:bg-stone-bg hover:text-cobalt"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepZoom(1 / 1.45)}
                      aria-label="Alejar mapa"
                      className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center text-ink transition-colors duration-150 hover:bg-stone-bg hover:text-cobalt"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pista discreta inferior para continuar hacia cadenas y red empresaria (solo vista nacional desktop) */}
            {fullBleed && !selectedData && (
              <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 hidden justify-center md:flex">
                <a
                  href="#procesos"
                  onClick={(e) => {
                    const target = document.getElementById('procesos');
                    if (target) {
                      e.preventDefault();
                      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  className="atlas-map-glass-pill bencho-press pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-cobalt"
                >
                  <span>Deslizá para ver cadenas y red empresaria</span>
                  <ArrowDown className="h-3.5 w-3.5 text-cobalt" />
                </a>
              </div>
            )}

            {/* Guía rápida móvil «Qué se produce» + selector de provincias cuando no hay provincia abierta */}
            {!selectedData && (
              <MobileNationalMapDock
                provinciasData={provinciasData}
                productos={productos}
                activeProductId={activeProductId}
                onSelectProduct={setActiveProductId}
                onSelectProvincia={(pid) => handleSelectProvincia(pid)}
                onSelectPlanta={handleSelectPlanta3D}
              />
            )}

            {/* Barra inferior compacta para celular (< lg) con orientación por partido/polo y acceso directo al Sheet */}
            {selectedData && (() => {
              const activePlanta = selectedPlantaId
                ? selectedData.plantas.find((p) => p.planta_id === selectedPlantaId) ?? null
                : null;
              const activeProd = activePlanta
                ? prodById.get(activePlanta.producto_id) ?? selectedData.dominante
                : selectedDeptData?.productos[0] ?? selectedData.dominante;
              const targetPlantas = selectedDeptData ? selectedDeptData.plantas : selectedData.plantas;
              const productHref = activePlanta
                ? buildProductPlantUrl(activePlanta)
                : activeProd
                  ? buildProductRouteUrl(activeProd.producto_id)
                  : null;

              // En vista provincial multi-partido mostramos polos/partidos ordenados por plantas
              // para ubicarse geográficamente en 1 toque; al entrar a un partido mostramos sus fábricas.
              const showDeptsRail =
                !selectedDeptData && selectedData.departamentosConfiables.length > 1;
              const sortedDepts = showDeptsRail
                ? selectedData.departamentosConfiables
                    .map((dept) => {
                      const deptPlantas = selectedData.plantas.filter(
                        (pl) => pl.departamento_id === dept.departamento_id
                      );
                      return { dept, plantas: deptPlantas };
                    })
                    .sort(
                      (a, b) =>
                        b.plantas.length - a.plantas.length ||
                        a.dept.nombre.localeCompare(b.dept.nombre, 'es')
                    )
                : [];

              return (
                <div className="border-t border-rule bg-white px-4 pb-4 pt-3 shadow-[0_-10px_24px_-16px_rgba(12,29,51,0.18)] lg:hidden">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <ProvinceFlag
                        provinciaId={selectedData.provincia.provincia_id}
                        size="sm"
                        decorative
                        className="mt-0.5 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-[17px] font-normal leading-tight text-ink">
                          {activePlanta
                            ? activePlanta.nombre
                            : selectedDeptData
                              ? `${selectedDeptData.departamento.nombre} (${selectedData.provincia.nombre})`
                              : selectedData.provincia.nombre}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-ink-muted tabular-nums">
                          {activePlanta
                            ? `${activePlanta.localidad} · ${activePlanta.empresaNombre ?? 'Operador verificado'}`
                            : selectedDeptData
                              ? `${TIPO_ZONA_LABEL[selectedDeptData.departamento.tipo_zona]} · ${selectedDeptData.plantas.length} ${selectedDeptData.plantas.length === 1 ? 'planta' : 'plantas'}`
                              : `${selectedData.plantas.length} ${selectedData.plantas.length === 1 ? 'planta' : 'plantas'} en ${selectedData.departamentosConfiables.length} ${selectedData.departamentosConfiables.length === 1 ? 'partido' : 'partidos'} · tocá un polo para acercar`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={resetView}
                      aria-label="Cerrar selección móvil"
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-stone-subtle hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Carril horizontal: polos/partidos en vista provincial o fábricas dentro de un partido */}
                  {showDeptsRail ? (
                    <div className="atlas-no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5">
                      {sortedDepts.map(({ dept, plantas: deptPlantas }) => {
                        const lead = deptPlantas[0];
                        const leadProd = lead ? prodById.get(lead.producto_id) : undefined;
                        const leadAccent = leadProd
                          ? getCategoryAccent(leadProd.categoria)
                          : '#0E6BA8';
                        return (
                          <button
                            key={dept.departamento_id}
                            type="button"
                            onClick={() => handleSelectDepartamento(dept.departamento_id)}
                            className="bencho-press inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-rule bg-[#F6FAFE] py-1 pl-1.5 pr-3 text-[12px] font-medium text-ink transition-colors hover:border-cobalt/55 hover:bg-white"
                          >
                            {lead && (
                              <CompanyLogo
                                empresaId={lead.empresa_id}
                                empresaNombre={lead.empresaNombre}
                                size="xs"
                                accentColor={leadAccent}
                                fallbackIconId={leadProd?.icono_id}
                              />
                            )}
                            <span className="whitespace-nowrap">{dept.nombre}</span>
                            {deptPlantas.length > 0 && (
                              <span className="rounded-full bg-cobalt/12 px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-cobalt tabular-nums">
                                {deptPlantas.length}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    targetPlantas.length > 0 && (
                      <div className="atlas-no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5">
                        {targetPlantas.map((pl) => {
                          const isSel = selectedPlantaId === pl.planta_id;
                          const pObj = prodById.get(pl.producto_id);
                          const plAccent = pObj ? getCategoryAccent(pObj.categoria) : '#0E6BA8';
                          const activity = getPlantLocalActivity(pl, pObj);
                          return (
                            <button
                              key={pl.planta_id}
                              type="button"
                              onClick={() => handleSelectPlanta3D(pl)}
                              className={`bencho-press inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-[12px] font-medium transition-colors ${
                                isSel
                                  ? 'border-cobalt bg-cobalt text-white shadow-2xs'
                                  : 'border-rule bg-[#F6FAFE] text-ink hover:border-cobalt/55'
                              }`}
                            >
                              <CompanyLogo
                                empresaId={pl.empresa_id}
                                empresaNombre={pl.empresaNombre}
                                size="xs"
                                accentColor={plAccent}
                                fallbackIconId={pObj?.icono_id}
                              />
                              <span className="whitespace-nowrap">
                                {pl.localidad} · {activity.badge}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )
                  )}

                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMobileSheetOpen(true)}
                      className="bencho-press inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-cobalt px-4 py-2 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#0B5688]"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Ver plantas y productos</span>
                    </button>
                    {productHref && (
                      <a
                        href={productHref}
                        className="bencho-press inline-flex min-h-[44px] shrink-0 items-center rounded-sm border border-cobalt/35 bg-[#EBF4FC] px-4 py-2 text-[13px] font-medium text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                      >
                        3D y PFD
                      </a>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Tarjeta flotante contextual fiel al boceto (solo desktop 2D) */}
            <AnimatePresence>
              {!is3D && tooltip && hoveredData && (
                <motion.div
                  key={`${hoveredData.provincia.provincia_id}-${tooltip.departamentoId ?? 'prov'}`}
                  initial={{ opacity: 0, scale: 0.96, y: 3 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                  style={{
                    left: Math.min(
                      tooltip.x + 18,
                      (mapViewportRef.current?.clientWidth ?? 600) - (selectedData ? 660 : 250)
                    ),
                    top: Math.max(tooltip.y - 24, 24),
                  }}
                  className="atlas-surface-panel pointer-events-none absolute z-30 hidden w-56 rounded-xl bg-white px-4 py-3 text-ink sm:block"
                >
                  <p className="text-[14.5px] font-semibold leading-snug text-ink">
                    {tooltip.plantaNombre ??
                      (hoveredDeptData
                        ? hoveredDeptData.departamento.nombre
                        : hoveredData.provincia.nombre)}
                  </p>
                  {tooltip.plantaDetalle ? (
                    <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
                      {tooltip.plantaDetalle}
                    </p>
                  ) : hoveredDeptData ? (
                    <div className="mt-1 space-y-1 text-[13px] text-ink-muted tabular-nums">
                      <p>
                        {hoveredDeptData.plantas.length}{' '}
                        {hoveredDeptData.plantas.length === 1 ? 'planta' : 'plantas'} ·{' '}
                        {TIPO_ZONA_LABEL[hoveredDeptData.departamento.tipo_zona]}
                      </p>
                      <p className="pt-0.5 font-medium text-cobalt">Abrir detalle →</p>
                    </div>
                  ) : (
                    <div className="mt-1 space-y-1.5 text-[13px] text-ink-muted tabular-nums">
                      <p>
                        {hoveredData.plantas.length}{' '}
                        {hoveredData.plantas.length === 1 ? 'planta' : 'plantas'} ·{' '}
                        {hoveredData.departamentosConfiables.length}{' '}
                        {hoveredData.departamentosConfiables.length === 1 ? 'depto' : 'deptos'}
                      </p>
                      <p className="font-medium text-cobalt">Ver detalle →</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Guía lateral flotante tipo glass en vista nacional (margen izquierdo, libre de Argentina) */}
          <AnimatePresence>
            {!selectedData && (
              <NationalMapGlassRail
                provinciasData={provinciasData}
                productos={productos}
                activeProductId={activeProductId}
                onSelectProduct={setActiveProductId}
                onSelectProvincia={(pid) => handleSelectProvincia(pid)}
                onSelectPlanta={handleSelectPlanta3D}
                fullBleed={fullBleed}
              />
            )}
          </AnimatePresence>

          {/* Hoja lateral flotante tipo glass en desktop (emerge al seleccionar una provincia) */}
          <AnimatePresence>
            {selectedData && (
              <motion.aside
                key="desktop-province-drawer"
                ref={sidePanelAnchorRef}
                id="panel-territorial"
                aria-label={`Detalle territorial de ${selectedData.provincia.nombre}`}
                initial={{ x: 36, opacity: 0, scale: 0.985 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ x: 36, opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                className={`atlas-map-glass absolute bottom-4 right-4 z-30 hidden w-[404px] flex-col overflow-hidden rounded-[22px] lg:flex xl:w-[432px] ${
                  fullBleed ? 'top-[76px]' : 'top-4'
                }`}
              >
                <ProvinceSidePanel
                  selected={selectedData}
                  selectedDepartamento={selectedDeptData}
                  selectedPlantaId={selectedPlantaId}
                  activeProductId={activeProductId}
                  activeProductName={
                    activeProductId
                      ? (() => {
                          const pr = prodById.get(activeProductId);
                          return pr ? shortChainLabel(pr) : activeProductId;
                        })()
                      : null
                  }
                  onClearProductFilter={handleClearProductFilter}
                  allProvincias={provinciasData}
                  onSelectProvincia={handleSelectProvincia}
                  onSelectDepartamento={handleSelectDepartamento}
                  onSelectPlantaId={handleSelectPlantaFromPanel}
                  onZoomToSelected={handleZoomToSelected}
                  onZoomToDepartamento={handleZoomToDepartamento}
                  esEjemplo={esEjemplo}
                  geoManifest={geoManifest}
                  categoryAccent={getCategoryAccent}
                  glassSurface
                  onCloseDrawer={resetView}
                />
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Sheet deslizable para celular con pestañas Plantas / Cadenas / Resumen */}
      <AnimatePresence>
        {mobileSheetOpen && selectedData && (
          <div className="lg:hidden">
            <motion.div
              key="mobile-sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 z-50 bg-[#0C1D33]/45 backdrop-blur-[2px]"
            />
            <motion.div
              key="mobile-sheet-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={`Ficha de ${selectedDeptData ? selectedDeptData.departamento.nombre : selectedData.provincia.nombre}`}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={drawerDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.65 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 75 || info.velocity.y > 320) {
                  setMobileSheetOpen(false);
                }
              }}
              className="atlas-surface-panel fixed inset-x-0 bottom-0 z-50 flex h-[82dvh] max-h-[82dvh] flex-col overflow-hidden rounded-t-[26px] bg-white"
            >
              <div
                role="button"
                tabIndex={0}
                onPointerDown={(e) => drawerDragControls.start(e)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMobileSheetOpen(false);
                  }
                }}
                aria-label="Deslizar hacia abajo para cerrar ficha"
                className="flex shrink-0 touch-none select-none cursor-grab items-center justify-center border-b border-rule/60 bg-stone-bg/60 py-2.5 active:cursor-grabbing"
              >
                <span className="h-1.5 w-11 rounded-full bg-rule-strong/30" />
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain">
                <ProvinceSidePanel
                  selected={selectedData}
                  selectedDepartamento={selectedDeptData}
                  selectedPlantaId={selectedPlantaId}
                  activeProductId={activeProductId}
                  activeProductName={
                    activeProductId
                      ? (() => {
                          const pr = prodById.get(activeProductId);
                          return pr ? shortChainLabel(pr) : activeProductId;
                        })()
                      : null
                  }
                  onClearProductFilter={handleClearProductFilter}
                  allProvincias={provinciasData}
                  onSelectProvincia={handleSelectProvincia}
                  onSelectDepartamento={handleSelectDepartamento}
                  onSelectPlantaId={handleSelectPlantaFromPanel}
                  onZoomToSelected={handleZoomToSelected}
                  onZoomToDepartamento={handleZoomToDepartamento}
                  esEjemplo={esEjemplo}
                  geoManifest={geoManifest}
                  categoryAccent={getCategoryAccent}
                  compactMobileTabs
                  onCloseDrawer={handleCloseMobileSheet}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
