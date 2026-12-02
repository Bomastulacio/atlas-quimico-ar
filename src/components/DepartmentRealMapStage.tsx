import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Crosshair,
  Expand,
  Layers,
  Map as MapIcon,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Satellite,
} from 'lucide-react';
import type { Planta, Producto } from '@/schemas';
import type { DepartamentosFeatureCollection, MapaDepartamentoResumen } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getTouchPairMetrics, type TouchPairMetrics } from '@/lib/touchPinch';
import type { ProvinceShardCollection } from '@/lib/useProvinceDeptGeo';
import { CompanyLogo } from './CompanyLogo';

export type PlantaConEmpresaReal = Planta & { empresaNombre: string | null };

export interface DepartmentRealMapStageProps {
  departamento: MapaDepartamentoResumen;
  departamentosGeo: DepartamentosFeatureCollection;
  provinceShard: ProvinceShardCollection | null;
  plantas: PlantaConEmpresaReal[];
  productos: Producto[];
  selectedPlantaId: string | null;
  activeProductId: string | null;
  onSelectPlanta: (planta: PlantaConEmpresaReal) => void;
  onBackToProvincia: () => void;
  onBackToNacional: () => void;
  onSwitchTo3DRelief: () => void;
}

type BaseMapLayer = 'mapa' | 'satelite';

const TILE_SIZE = 256;
const PERSPECTIVE_PX = 1100;
const TILT_3D_DEG = 26;
const MIN_ZOOM = 9.5;
const MAX_ZOOM = 17.5;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lonLatToNorm(lon: number, lat: number): [number, number] {
  const safeLat = clamp(lat, -85.05112878, 85.05112878);
  const nx = (lon + 180) / 360;
  const sinLat = Math.sin((safeLat * Math.PI) / 180);
  const ny = 0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI);
  return [nx, ny];
}

function normToLonLat(nx: number, ny: number): [number, number] {
  const lon = nx * 360 - 180;
  const n = Math.PI - 2 * Math.PI * ny;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return [lon, lat];
}

function projectPerspective(
  dx: number,
  dy: number,
  tiltDeg: number
): { sx: number; sy: number; scale: number } {
  if (tiltDeg <= 0.05) {
    return { sx: dx, sy: dy, scale: 1 };
  }
  const rad = (tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const z = dy * sinT;
  const denom = Math.max(220, PERSPECTIVE_PX - z);
  const scale = PERSPECTIVE_PX / denom;
  return {
    sx: dx * scale,
    sy: dy * cosT * scale,
    scale,
  };
}

function invertPerspective(
  ux: number,
  uy: number,
  tiltDeg: number
): { dx: number; dy: number } {
  if (tiltDeg <= 0.05) {
    return { dx: ux, dy: uy };
  }
  const rad = (tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const denom = PERSPECTIVE_PX * cosT + uy * sinT;
  const safeDenom = Math.abs(denom) < 40 ? 40 : denom;
  const dy = (uy * PERSPECTIVE_PX) / safeDenom;
  const z = dy * sinT;
  const s = PERSPECTIVE_PX / Math.max(220, PERSPECTIVE_PX - z);
  return { dx: ux / s, dy };
}

function shortEmpresa(pl: PlantaConEmpresaReal): string {
  if (pl.empresaNombre) {
    return pl.empresaNombre
      .replace(
        /\s*S\.A\.I\.C\.A\.?|\s*S\.A\.I\.C\.?|\s*C\.I\.A\.S\.A\.?|\s*S\.A\.U\.?|\s*S\.A\.?|\s*S\.R\.L\.?|\s*Pty\.?\s*Limited\.?/gi,
        ''
      )
      .replace(/\s*\([^)]*\)/g, '')
      .trim()
      .slice(0, 24);
  }
  return pl.nombre.split('(')[0]!.trim().slice(0, 24);
}

function shortSpecialty(pl: PlantaConEmpresaReal, prod?: Producto): string {
  const n = pl.nombre.toLowerCase();
  if (n.includes('unipar')) return 'Cloro-PVC';
  if (n.includes('dow')) return 'Polietileno';
  if (n.includes('cie')) return 'BTX Ensenada';
  if (n.includes('puerto general san mart') || n.includes('pgsm')) return 'Estireno PGSM';
  if (n.includes('zárate') || n.includes('zarate')) return 'Poliestireno';
  if (n.includes('ramallo')) return 'Ramallo';
  if (n.includes('amalí') || n.includes("l'amali") || n.includes('amali')) return "L'Amalí";
  if (n.includes('timbúes') || n.includes('timbues')) return 'Crushing Timbúes';
  if (n.includes('biodi') || prod?.producto_id === 'biodiesel') return 'Biodiésel';
  if (prod?.producto_id === 'polipropileno') return 'Polipropileno';
  if (prod?.producto_id === 'soja') return 'Soja / molienda';
  if (prod?.producto_id === 'urea') return 'Urea granulada';
  if (prod?.producto_id === 'petroquimica') return 'Petroquímica';
  return prod?.nombre.split(' ')[0] ?? pl.localidad;
}

function computeNiceScaleBar(lat: number, zoom: number): { label: string; widthPx: number } {
  const metersPerPx = (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);
  const targetMeters = metersPerPx * 92;
  const steps = [50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000];
  let best = steps[0]!;
  for (const s of steps) {
    if (s <= targetMeters * 1.35) best = s;
  }
  const widthPx = Math.round(best / Math.max(0.01, metersPerPx));
  const label = best >= 1000 ? `${best / 1000} km` : `${best} m`;
  return { label, widthPx: clamp(widthPx, 44, 140) };
}

function tileUrl(layer: BaseMapLayer, z: number, x: number, y: number): string {
  if (layer === 'satelite') {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;
}

export const DepartmentRealMapStage = memo(function DepartmentRealMapStage({
  departamento,
  departamentosGeo,
  provinceShard,
  plantas,
  productos,
  selectedPlantaId,
  activeProductId,
  onSelectPlanta,
  onBackToProvincia,
  onBackToNacional,
  onSwitchTo3DRelief,
}: DepartmentRealMapStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [stageSize, setStageSize] = useState({ w: 920, h: 680 });
  const [layer, setLayer] = useState<BaseMapLayer>('mapa');
  const [isTilted3D, setIsTilted3D] = useState(true);
  const [tiltDeg, setTiltDeg] = useState(TILT_3D_DEG);
  const [wheelUnlocked, setWheelUnlocked] = useState(false);
  const [wheelHint, setWheelHint] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [failedTiles, setFailedTiles] = useState(0);

  const prodById = useMemo(
    () => new Map(productos.map((p) => [p.producto_id, p])),
    [productos]
  );

  const visiblePlantas = useMemo(
    () =>
      activeProductId
        ? plantas.filter((p) => p.producto_id === activeProductId)
        : plantas,
    [plantas, activeProductId]
  );

  const activeList = visiblePlantas.length > 0 ? visiblePlantas : plantas;

  const computeFitView = useCallback(
    (list: PlantaConEmpresaReal[], w: number, h: number) => {
      if (list.length === 0) {
        return { centerNx: lonLatToNorm(-60, -34)[0], centerNy: lonLatToNorm(-60, -34)[1], zoom: 12.5 };
      }
      let minNx = Infinity;
      let maxNx = -Infinity;
      let minNy = Infinity;
      let maxNy = -Infinity;
      for (const pl of list) {
        const [nx, ny] = lonLatToNorm(pl.lon, pl.lat);
        if (nx < minNx) minNx = nx;
        if (nx > maxNx) maxNx = nx;
        if (ny < minNy) minNy = ny;
        if (ny > maxNy) maxNy = ny;
      }
      const centerNx = (minNx + maxNx) * 0.5;
      const centerNy = (minNy + maxNy) * 0.5;

      const spanNx = Math.max(0.000018, maxNx - minNx);
      const spanNy = Math.max(0.000018, maxNy - minNy);
      const usableW = Math.max(260, w * 0.46);
      const usableH = Math.max(220, h * 0.42);
      const zx = Math.log2(usableW / (TILE_SIZE * spanNx));
      const zy = Math.log2(usableH / (TILE_SIZE * spanNy));
      const fitZoom = clamp(Math.min(zx, zy), 11.0, list.length === 1 ? 15.2 : 16.0);
      return { centerNx, centerNy, zoom: fitZoom };
    },
    []
  );

  const [cam, setCam] = useState(() =>
    computeFitView(activeList, stageSize.w, stageSize.h)
  );

  const deptId = departamento.departamento.departamento_id;

  // Re-encuadrar automáticamente al cambiar de departamento o filtro activo
  useEffect(() => {
    setCam(computeFitView(activeList, stageSize.w, stageSize.h));
    setFailedTiles(0);
  }, [deptId, activeProductId, computeFitView]);

  // Centrar suavemente si se selecciona una planta puntual desde el panel lateral cuando estaba fuera de cuadro
  useEffect(() => {
    if (!selectedPlantaId) return;
    const pl = activeList.find((x) => x.planta_id === selectedPlantaId);
    if (!pl) return;
    const [nx, ny] = lonLatToNorm(pl.lon, pl.lat);
    setCam((prev) => {
      const worldSize = TILE_SIZE * Math.pow(2, prev.zoom);
      const dx = (nx - prev.centerNx) * worldSize;
      const dy = (ny - prev.centerNy) * worldSize;
      const { sx, sy } = projectPerspective(dx, dy, tiltDeg);
      if (Math.abs(sx) < stageSize.w * 0.34 && Math.abs(sy) < stageSize.h * 0.3) {
        return prev;
      }
      return {
        ...prev,
        centerNx: nx,
        centerNy: ny,
      };
    });
  }, [selectedPlantaId]);

  // Medición responsiva del viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      setStageSize({
        w: Math.max(280, el.clientWidth),
        h: Math.max(360, el.clientHeight),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Transición suave a 60 fps entre 3D inclinado (26°) y 2D plano (0°)
  useEffect(() => {
    const target = isTilted3D ? TILT_3D_DEG : 0;
    let raf = 0;
    const step = () => {
      setTiltDeg((curr) => {
        const diff = target - curr;
        if (Math.abs(diff) < 0.25) return target;
        raf = window.requestAnimationFrame(step);
        return curr + diff * 0.24;
      });
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [isTilted3D]);

  // Zoom no invasivo con rueda (AGENTS.md §5)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let hintTimer: number | undefined;

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !wheelUnlocked && !isFullscreen) {
        setWheelHint(true);
        window.clearTimeout(hintTimer);
        hintTimer = window.setTimeout(() => setWheelHint(false), 2100);
        return;
      }

      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const ux = e.clientX - rect.left - rect.width * 0.5;
      const uy = e.clientY - rect.top - rect.height * 0.5;
      const { dx, dy } = invertPerspective(ux, uy, tiltDeg);

      const deltaZ = -e.deltaY * 0.0022;
      setCam((prev) => {
        const nextZoom = clamp(prev.zoom + deltaZ, MIN_ZOOM, MAX_ZOOM);
        if (Math.abs(nextZoom - prev.zoom) < 0.0005) return prev;
        const oldWorld = TILE_SIZE * Math.pow(2, prev.zoom);
        const newWorld = TILE_SIZE * Math.pow(2, nextZoom);
        const anchorNx = prev.centerNx + dx / oldWorld;
        const anchorNy = prev.centerNy + dy / oldWorld;
        return {
          zoom: nextZoom,
          centerNx: anchorNx - dx / newWorld,
          centerNy: anchorNy - dy / newWorld,
        };
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(hintTimer);
      el.removeEventListener('wheel', onWheel);
    };
  }, [wheelUnlocked, isFullscreen, tiltDeg]);

  // Arrastre 1:1 respetando perspectiva + pellizco multitáctil 2 dedos
  const markersOverlayRef = useRef<HTMLDivElement | null>(null);
  const activePointersRef = useRef(new Set<number>());
  const suppressPlantClickUntilRef = useRef(0);
  const tiltDegRef = useRef(tiltDeg);
  tiltDegRef.current = tiltDeg;

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    lastPlaneDx: number;
    lastPlaneDy: number;
  }>({ active: false, pointerId: -1, lastPlaneDx: 0, lastPlaneDy: 0 });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let pinchPrev: TouchPairMetrics | null = null;
    let isPinching = false;

    const setMarkersInteractive = (enabled: boolean) => {
      const layer = markersOverlayRef.current;
      if (!layer) return;
      if (enabled) layer.classList.remove('pointer-events-none-children');
      else layer.classList.add('pointer-events-none-children');
    };

    const stopPinch = () => {
      if (!isPinching) return;
      isPinching = false;
      pinchPrev = null;
      suppressPlantClickUntilRef.current = performance.now() + 340;
      setMarkersInteractive(true);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        isPinching = true;
        dragRef.current.active = false;
        setIsDragging(false);
        suppressPlantClickUntilRef.current = performance.now() + 380;
        pinchPrev = getTouchPairMetrics(e.touches);
        setMarkersInteractive(false);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length < 2) return;
      if (e.cancelable) e.preventDefault();
      const cur = getTouchPairMetrics(e.touches);
      if (!cur) return;
      if (!isPinching || !pinchPrev) {
        isPinching = true;
        pinchPrev = cur;
        setMarkersInteractive(false);
        return;
      }

      const rect = el.getBoundingClientRect();
      const prevUx = pinchPrev.midX - rect.left - rect.width * 0.5;
      const prevUy = pinchPrev.midY - rect.top - rect.height * 0.5;
      const curUx = cur.midX - rect.left - rect.width * 0.5;
      const curUy = cur.midY - rect.top - rect.height * 0.5;
      const tDeg = tiltDegRef.current;
      const prevPlane = invertPerspective(prevUx, prevUy, tDeg);
      const curPlane = invertPerspective(curUx, curUy, tDeg);
      const deltaZ = Math.log2(Math.max(0.25, Math.min(4, cur.dist / pinchPrev.dist)));
      pinchPrev = cur;

      setCam((prev) => {
        const nextZoom = clamp(prev.zoom + deltaZ, MIN_ZOOM, MAX_ZOOM);
        const oldWorld = TILE_SIZE * Math.pow(2, prev.zoom);
        const newWorld = TILE_SIZE * Math.pow(2, nextZoom);
        const anchorNx = prev.centerNx + prevPlane.dx / oldWorld;
        const anchorNy = prev.centerNy + prevPlane.dy / oldWorld;
        return {
          zoom: nextZoom,
          centerNx: clamp(anchorNx - curPlane.dx / newWorld, 0.05, 0.95),
          centerNy: clamp(anchorNy - curPlane.dy / newWorld, 0.05, 0.95),
        };
      });
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) stopPinch();
    };

    const onTouchCancel = () => {
      stopPinch();
    };

    el.addEventListener('touchstart', onTouchStart, { capture: true, passive: false });
    el.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
    el.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
    el.addEventListener('touchcancel', onTouchCancel, { capture: true, passive: true });
    return () => {
      stopPinch();
      el.removeEventListener('touchstart', onTouchStart, true);
      el.removeEventListener('touchmove', onTouchMove, true);
      el.removeEventListener('touchend', onTouchEnd, true);
      el.removeEventListener('touchcancel', onTouchCancel, true);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.add(e.pointerId);
    if (activePointersRef.current.size >= 2) {
      dragRef.current.active = false;
      setIsDragging(false);
      suppressPlantClickUntilRef.current = performance.now() + 360;
      return;
    }
    if (e.button > 0) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ux = e.clientX - rect.left - rect.width * 0.5;
    const uy = e.clientY - rect.top - rect.height * 0.5;
    const { dx, dy } = invertPerspective(ux, uy, tiltDeg);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastPlaneDx: dx,
      lastPlaneDy: dy,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.size >= 2) return;
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ux = e.clientX - rect.left - rect.width * 0.5;
    const uy = e.clientY - rect.top - rect.height * 0.5;
    const { dx, dy } = invertPerspective(ux, uy, tiltDeg);
    const deltaX = dx - dragRef.current.lastPlaneDx;
    const deltaY = dy - dragRef.current.lastPlaneDy;
    dragRef.current.lastPlaneDx = dx;
    dragRef.current.lastPlaneDy = dy;

    setCam((prev) => {
      const worldSize = TILE_SIZE * Math.pow(2, prev.zoom);
      return {
        ...prev,
        centerNx: clamp(prev.centerNx - deltaX / worldSize, 0.05, 0.95),
        centerNy: clamp(prev.centerNy - deltaY / worldSize, 0.05, 0.95),
      };
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  // Polígono oficial IGN Georef del departamento para dibujarlo sobre el mapa real
  const deptGeometry = useMemo(() => {
    if (provinceShard && provinceShard.provincia_id === departamento.provincia.provincia_id) {
      const match = provinceShard.features.find((f) => f.properties.id === deptId);
      if (match) return match.geometry;
    }
    const fallback = departamentosGeo.features.find((f) => f.properties.id === deptId);
    return fallback?.geometry ?? null;
  }, [provinceShard, departamentosGeo, departamento.provincia.provincia_id, deptId]);

  const worldSize = TILE_SIZE * Math.pow(2, cam.zoom);
  const maxTileZ = 17;
  const tileZ = clamp(Math.floor(cam.zoom), 9, maxTileZ);
  const tileScale = Math.pow(2, cam.zoom - tileZ);
  const tilesCountPerAxis = 1 << tileZ;
  const tilesWorld = TILE_SIZE * tilesCountPerAxis;
  const centerTxPx = cam.centerNx * tilesWorld;
  const centerTyPx = cam.centerNy * tilesWorld;

  // Rango visible en plano expandido para no cortar esquinas al inclinar 26°
  const { tileMinX, tileMaxX, tileMinY, tileMaxY } = useMemo(() => {
    const corners: Array<[number, number]> = [
      [-stageSize.w * 0.5, -stageSize.h * 0.5],
      [stageSize.w * 0.5, -stageSize.h * 0.5],
      [-stageSize.w * 0.5, stageSize.h * 0.5],
      [stageSize.w * 0.5, stageSize.h * 0.5],
    ];
    let minDx = Infinity;
    let maxDx = -Infinity;
    let minDy = Infinity;
    let maxDy = -Infinity;
    for (const [ux, uy] of corners) {
      const { dx, dy } = invertPerspective(ux, uy, tiltDeg);
      if (dx < minDx) minDx = dx;
      if (dx > maxDx) maxDx = dx;
      if (dy < minDy) minDy = dy;
      if (dy > maxDy) maxDy = dy;
    }
    const padPx = TILE_SIZE * 0.75;
    const leftTx = Math.floor((centerTxPx + (minDx - padPx) / tileScale) / TILE_SIZE);
    const rightTx = Math.floor((centerTxPx + (maxDx + padPx) / tileScale) / TILE_SIZE);
    const topTy = Math.floor((centerTyPx + (minDy - padPx) / tileScale) / TILE_SIZE);
    const bottomTy = Math.floor((centerTyPx + (maxDy + padPx) / tileScale) / TILE_SIZE);
    return {
      tileMinX: leftTx,
      tileMaxX: rightTx,
      tileMinY: clamp(topTy, 0, tilesCountPerAxis - 1),
      tileMaxY: clamp(bottomTy, 0, tilesCountPerAxis - 1),
    };
  }, [stageSize.w, stageSize.h, tiltDeg, centerTxPx, centerTyPx, tileScale, tilesCountPerAxis]);

  const tiles = useMemo(() => {
    const out: Array<{
      key: string;
      url: string;
      left: number;
      top: number;
      size: number;
    }> = [];
    const tilePxScaled = TILE_SIZE * tileScale;
    for (let ty = tileMinY; ty <= tileMaxY; ty++) {
      for (let tx = tileMinX; tx <= tileMaxX; tx++) {
        const wrappedX = ((tx % tilesCountPerAxis) + tilesCountPerAxis) % tilesCountPerAxis;
        out.push({
          key: `${layer}-${tileZ}-${wrappedX}-${ty}`,
          url: tileUrl(layer, tileZ, wrappedX, ty),
          left: (tx * TILE_SIZE - centerTxPx) * tileScale,
          top: (ty * TILE_SIZE - centerTyPx) * tileScale,
          size: tilePxScaled + 0.75,
        });
      }
    }
    return out;
  }, [layer, tileZ, tileMinX, tileMaxX, tileMinY, tileMaxY, tilesCountPerAxis, centerTxPx, centerTyPx, tileScale]);

  // SVG path del límite oficial IGN proyectado sobre el plano Web Mercator
  const deptBoundaryPath = useMemo(() => {
    if (!deptGeometry || (deptGeometry.type !== 'Polygon' && deptGeometry.type !== 'MultiPolygon')) {
      return '';
    }
    const polys =
      deptGeometry.type === 'Polygon'
        ? [deptGeometry.coordinates as number[][][]]
        : (deptGeometry.coordinates as number[][][][]);
    const chunks: string[] = [];
    for (const poly of polys) {
      for (const ring of poly) {
        if (!ring || ring.length < 3) continue;
        const cmds: string[] = [];
        for (let i = 0; i < ring.length; i++) {
          const [lon, lat] = ring[i]!;
          const [nx, ny] = lonLatToNorm(lon, lat);
          const dx = (nx - cam.centerNx) * worldSize;
          const dy = (ny - cam.centerNy) * worldSize;
          cmds.push(`${i === 0 ? 'M' : 'L'}${dx.toFixed(1)},${dy.toFixed(1)}`);
        }
        cmds.push('Z');
        chunks.push(cmds.join(''));
      }
    }
    return chunks.join(' ');
  }, [deptGeometry, cam.centerNx, cam.centerNy, worldSize]);

  // Posiciones exactas en pantalla + separación en abanico sin solapamiento para tarjetas con logo
  const projectedMarkers = useMemo(() => {
    const raw = activeList.map((pl) => {
      const prod = prodById.get(pl.producto_id);
      const accent = prod ? getCategoryAccent(prod.categoria) : '#0A42E0';
      const [nx, ny] = lonLatToNorm(pl.lon, pl.lat);
      const dx = (nx - cam.centerNx) * worldSize;
      const dy = (ny - cam.centerNy) * worldSize;
      const { sx, sy } = projectPerspective(dx, dy, tiltDeg);
      const ax = stageSize.w * 0.5 + sx;
      const ay = stageSize.h * 0.5 + sy;
      const empresaLabel = shortEmpresa(pl);
      const specLabel = shortSpecialty(pl, prod);
      const estW = clamp(Math.max(150, (empresaLabel.length + specLabel.length) * 6.4 + 62), 150, 260);
      return {
        pl,
        prod,
        accent,
        ax,
        ay,
        empresaLabel,
        specLabel,
        isSelected: selectedPlantaId === pl.planta_id,
        estW,
        estH: 46,
      };
    });

    // Priorizar la planta seleccionada para que nunca se mueva de su mejor lugar
    raw.sort((a, b) => Number(b.isSelected) - Number(a.isSelected));

    const cxAvg = raw.reduce((s, m) => s + m.ax, 0) / Math.max(1, raw.length);
    const cyAvg = raw.reduce((s, m) => s + m.ay, 0) / Math.max(1, raw.length);

    const placedBoxes: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];

    return raw.map((m, idx) => {
      const outDx = m.ax - cxAvg;
      const outDy = m.ay - cyAvg;
      const outLen = Math.hypot(outDx, outDy);
      const angle =
        outLen > 8
          ? Math.atan2(outDy, outDx)
          : -Math.PI / 2 + (idx * Math.PI * 2) / Math.max(1, raw.length);

      const radial = raw.length > 1 ? 48 : 38;
      const baseDx = Math.cos(angle) * radial * 1.15;
      const baseDy = Math.sin(angle) * radial * 0.85 - 24;

      const candidates: Array<[number, number]> = [
        [baseDx, baseDy],
        [0, -44],
        [baseDx * 1.45, baseDy - 22],
        [-baseDx * 1.2, baseDy - 22],
        [0, 44],
        [-78, -32],
        [78, -32],
        [-78, 34],
        [78, 34],
        [0, -86],
        [0, 86],
      ];

      let chosenX = clamp(m.ax + baseDx, m.estW * 0.5 + 12, stageSize.w - m.estW * 0.5 - 12);
      let chosenY = clamp(m.ay + baseDy, 74, stageSize.h - 56);

      for (const [ox, oy] of candidates) {
        const cx = clamp(m.ax + ox, m.estW * 0.5 + 12, stageSize.w - m.estW * 0.5 - 12);
        const cy = clamp(m.ay + oy, 74, stageSize.h - 56);
        const box = {
          x0: cx - m.estW * 0.5,
          y0: cy - m.estH * 0.5,
          x1: cx + m.estW * 0.5,
          y1: cy + m.estH * 0.5,
        };
        const overlaps = placedBoxes.some(
          (b) => !(box.x1 + 8 < b.x0 || box.x0 - 8 > b.x1 || box.y1 + 8 < b.y0 || box.y0 - 8 > b.y1)
        );
        if (!overlaps) {
          chosenX = cx;
          chosenY = cy;
          placedBoxes.push(box);
          break;
        }
      }

      return { ...m, cardX: chosenX, cardY: chosenY };
    });
  }, [activeList, prodById, cam.centerNx, cam.centerNy, worldSize, tiltDeg, stageSize.w, stageSize.h, selectedPlantaId]);

  const selectedPlant = useMemo(
    () => activeList.find((p) => p.planta_id === selectedPlantaId) ?? null,
    [activeList, selectedPlantaId]
  );

  const [centerLon, centerLat] = useMemo(
    () => normToLonLat(cam.centerNx, cam.centerNy),
    [cam.centerNx, cam.centerNy]
  );
  const scaleBar = useMemo(
    () => computeNiceScaleBar(selectedPlant?.lat ?? centerLat, cam.zoom),
    [selectedPlant?.lat, centerLat, cam.zoom]
  );

  const toggleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) void el.requestFullscreen?.();
    else void document.exitFullscreen?.();
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`relative w-full overflow-hidden select-none ${
        layer === 'satelite' ? 'bg-[#161B22]' : 'bg-[#DFE4EA]'
      } ${isFullscreen ? 'h-screen' : 'h-[520px] sm:h-[640px] lg:h-[720px]'} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* Capa cartográfica real + límite oficial IGN Georef en perspectiva 3D/2D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0"
        style={{
          transform: `perspective(${PERSPECTIVE_PX}px) rotateX(${tiltDeg.toFixed(2)}deg)`,
          transformOrigin: '0px 0px',
        }}
      >
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            loading="eager"
            decoding="async"
            onError={() => setFailedTiles((c) => c + 1)}
            style={{
              position: 'absolute',
              left: `${t.left.toFixed(2)}px`,
              top: `${t.top.toFixed(2)}px`,
              width: `${t.size.toFixed(2)}px`,
              height: `${t.size.toFixed(2)}px`,
              maxWidth: 'none',
            }}
          />
        ))}

        {deptBoundaryPath && (
          <svg
            aria-hidden="true"
            viewBox="-2400 -2400 4800 4800"
            className="pointer-events-none absolute"
            style={{
              left: '-2400px',
              top: '-2400px',
              width: '4800px',
              height: '4800px',
            }}
          >
            <path
              d={deptBoundaryPath}
              fill={layer === 'satelite' ? 'rgba(59,130,246,0.06)' : 'rgba(10,66,224,0.06)'}
              stroke={layer === 'satelite' ? '#93C5FD' : '#0A42E0'}
              strokeWidth={1.8}
              strokeDasharray="6 4"
            />
          </svg>
        )}
      </div>

      {/* Respaldo discreto si el usuario está sin conexión */}
      {failedTiles > 6 && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 border border-rule bg-stone-surface/92 px-3 py-1.5 text-[12px] text-ink-muted shadow-xs">
          Cartografía base externa sin conexión · Mostrando límites IGN y coordenadas WGS84
        </div>
      )}

      {/* Tallos y puntos exactos WGS84 sobre el mapa real */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
      >
        {projectedMarkers.map((m) => (
          <g key={`pin-${m.pl.planta_id}`}>
            <line
              x1={m.ax}
              y1={m.ay}
              x2={m.cardX}
              y2={m.cardY}
              stroke={m.isSelected ? m.accent : layer === 'satelite' ? '#FFFFFF' : '#111214'}
              strokeWidth={m.isSelected ? 2 : 1.5}
              opacity={0.85}
            />
            {m.isSelected && (
              <circle
                cx={m.ax}
                cy={m.ay}
                r={12}
                fill={m.accent}
                fillOpacity={0.22}
                stroke={m.accent}
                strokeWidth={1.4}
              />
            )}
            <circle
              cx={m.ax}
              cy={m.ay}
              r={m.isSelected ? 6 : 4.8}
              fill={m.accent}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </g>
        ))}
      </svg>

      {/* Emblemas con logo PNG original anclados a cada fábrica */}
      <div ref={markersOverlayRef} className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
        {projectedMarkers.map((m) => (
          <button
            key={m.pl.planta_id}
            type="button"
            onPointerDown={(e) => {
              if (activePointersRef.current.size > 0) return;
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (performance.now() < suppressPlantClickUntilRef.current) return;
              onSelectPlanta(m.pl);
            }}
            style={{
              transform: `translate3d(${m.cardX.toFixed(1)}px, ${m.cardY.toFixed(1)}px, 0) translate(-50%, -50%)`,
              willChange: 'transform',
            }}
            className={`group pointer-events-auto absolute left-0 top-0 inline-flex cursor-pointer items-center gap-2 rounded-lg border p-1 pr-2.5 text-left transition-colors duration-150 ${
              m.isSelected
                ? 'border-ink bg-ink text-white shadow-xl ring-2 ring-white'
                : 'border-ink/25 bg-white/96 text-ink shadow-[0_6px_18px_rgba(17,18,20,0.18)] hover:border-ink hover:bg-ink hover:text-white'
            }`}
          >
            <CompanyLogo
              empresaId={m.pl.empresa_id}
              empresaNombre={m.pl.empresaNombre}
              size="sm"
              accentColor={m.accent}
              fallbackIconId={m.prod?.icono_id}
            />
            <span className="flex flex-col leading-tight">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: m.accent }}
                />
                <span className="text-[11.5px] font-semibold tracking-[-0.01em]">
                  {m.empresaLabel}
                </span>
              </span>
              <span
                className={`mt-0.5 whitespace-nowrap text-[10px] font-medium ${
                  m.isSelected ? 'text-white/75' : 'text-ink-muted group-hover:text-white/75'
                }`}
              >
                {m.specLabel}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Navegación superior izquierda (compatible con breadcrumb de ArgentinaMapExplorer) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute left-4 top-13 z-20 flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          onClick={onBackToNacional}
          className="bencho-press cursor-pointer border border-ink bg-ink px-2.5 py-1 text-[12px] font-medium text-white shadow-xs transition-colors duration-150 hover:bg-cobalt"
        >
          ← Volver al país
        </button>
        <button
          type="button"
          onClick={onBackToProvincia}
          className="bencho-press cursor-pointer border border-rule bg-stone-surface/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-xs transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          ← {departamento.provincia.nombre}
        </button>
        <button
          type="button"
          onClick={onSwitchTo3DRelief}
          className="bencho-press inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-stone-surface/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-ink hover:text-cobalt"
        >
          <Box className="h-3.5 w-3.5" />
          <span>Ver relieve 3D</span>
        </button>
      </div>

      {/* Conmutadores arriba a la derecha: Mapa real / Satélite + 3D inclinado / 2D plano */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute right-4 top-4 z-20 flex flex-wrap items-center gap-2"
      >
        <div
          role="group"
          aria-label="Capa de mapa base"
          className="inline-flex border border-rule bg-stone-surface/95 p-0.5 text-[12px] font-medium shadow-xs"
        >
          <button
            type="button"
            onClick={() => setLayer('mapa')}
            className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 transition-colors duration-150 ${
              layer === 'mapa' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span>Mapa</span>
          </button>
          <button
            type="button"
            onClick={() => setLayer('satelite')}
            className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 transition-colors duration-150 ${
              layer === 'satelite' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Satellite className="h-3.5 w-3.5" />
            <span>Satélite</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Inclinación del mapa real"
          className="inline-flex border border-rule bg-stone-surface/95 p-0.5 text-[12px] font-medium shadow-xs"
        >
          <button
            type="button"
            onClick={() => setIsTilted3D(true)}
            className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 transition-colors duration-150 ${
              isTilted3D ? 'bg-cobalt text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>3D inclinado</span>
          </button>
          <button
            type="button"
            onClick={() => setIsTilted3D(false)}
            className={`inline-flex cursor-pointer items-center gap-1 px-2.5 py-1 transition-colors duration-150 ${
              !isTilted3D ? 'bg-cobalt text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <span>2D plano</span>
          </button>
        </div>
      </div>

      {/* Controles laterales derechos */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute right-3.5 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1.5"
      >
        <button
          type="button"
          onClick={() => setCam((c) => ({ ...c, zoom: clamp(c.zoom + 0.85, MIN_ZOOM, MAX_ZOOM) }))}
          aria-label="Acercar mapa real"
          title="Acercar"
          className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border border-rule bg-stone-surface/95 text-ink shadow-xs transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setCam((c) => ({ ...c, zoom: clamp(c.zoom - 0.85, MIN_ZOOM, MAX_ZOOM) }))}
          aria-label="Alejar mapa real"
          title="Alejar"
          className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border border-rule bg-stone-surface/95 text-ink shadow-xs transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setCam(computeFitView(activeList, stageSize.w, stageSize.h))}
          aria-label="Encuadrar todas las fábricas del departamento"
          title="Encuadrar fábricas"
          className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border border-rule bg-stone-surface/95 text-ink shadow-xs transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-pressed={wheelUnlocked}
          onClick={() => setWheelUnlocked((v) => !v)}
          title={wheelUnlocked ? 'Rueda libre activa' : 'Activar zoom directo con rueda'}
          className={`bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border text-[10px] font-semibold shadow-xs transition-colors duration-150 ${
            wheelUnlocked
              ? 'border-cobalt bg-cobalt text-white'
              : 'border-rule bg-stone-surface/95 text-ink hover:bg-ink hover:text-white'
          }`}
        >
          Z
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver mapa en pantalla completa'}
          title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border border-rule bg-stone-surface/95 text-ink shadow-xs transition-colors duration-150 hover:bg-ink hover:text-white"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onBackToProvincia}
          aria-label="Volver al relieve provincial"
          title="Volver a la provincia"
          className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center border border-ink bg-ink text-white shadow-xs transition-colors duration-150 hover:bg-cobalt"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {wheelHint && (
        <div className="pointer-events-none absolute bottom-14 left-1/2 z-30 -translate-x-1/2 rounded-md border border-ink bg-ink/94 px-3 py-1.5 text-[12px] font-medium text-white shadow-md">
          Usá Ctrl + rueda para acercar o activá Rueda libre (Z) a la derecha
        </div>
      )}

      {/* Telemetría inferior: escala métrica + WGS84 + atribución cartográfica */}
      <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
        <div className="inline-flex items-center gap-3 border border-rule bg-stone-surface/94 px-2.5 py-1 text-ink shadow-2xs">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className="inline-block h-1.5 border-b-2 border-l border-r border-ink"
              style={{ width: `${scaleBar.widthPx}px` }}
            />
            <span>{scaleBar.label}</span>
          </span>
          <span className="text-rule-strong/35">|</span>
          <span className="text-ink-muted">
            {selectedPlant
              ? `${shortEmpresa(selectedPlant)}: ${selectedPlant.lat.toFixed(4)}, ${selectedPlant.lon.toFixed(4)}`
              : `WGS84 ${centerLat.toFixed(4)}, ${centerLon.toFixed(4)}`}
          </span>
        </div>

        <div className="border border-rule bg-stone-surface/94 px-2.5 py-1 text-ink-muted shadow-2xs">
          {layer === 'satelite' ? '© Esri World Imagery' : '© Esri · OpenStreetMap'} · IGN Georef
        </div>
      </div>
    </div>
  );
});

export default DepartmentRealMapStage;
