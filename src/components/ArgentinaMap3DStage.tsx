import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoTransverseMercator } from 'd3-geo';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Compass,
  Expand,
  Map as MapIcon,
  Minimize2,
  Minus,
  MousePointerClick,
  Plus,
  RotateCcw,
} from './AtlasIcons';
import type { Departamento, Planta, Producto } from '@/schemas';
import type {
  DepartamentosFeatureCollection,
  MapaDepartamentoResumen,
  MapaProvinciaResumen,
  ProvinciasFeatureCollection,
} from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getPlantLocalActivity } from '@/lib/plantActivity';
import { createScrollPassthroughController, getTouchPairMetrics, type TouchPairMetrics } from '@/lib/touchPinch';
import { prefetchProvinceGeo, useProvinceDeptGeo } from '@/lib/useProvinceDeptGeo';
import { CompanyLogo } from './CompanyLogo';

const LazyDepartmentRealMapStage = lazy(() => import('./DepartmentRealMapStage'));

type PlantaConEmpresa = Planta & { empresaNombre: string | null };

export interface ArgentinaMap3DStageProps {
  continentalGeo: ProvinciasFeatureCollection;
  departamentosGeo: DepartamentosFeatureCollection;
  provinciasData: MapaProvinciaResumen[];
  departamentosData: MapaDepartamentoResumen[];
  productos: Producto[];
  selectedId: string | null;
  selectedDeptId: string | null;
  selectedPlantaId: string | null;
  activeProductId: string | null;
  showAllDeptos: boolean;
  onSelectProvincia: (provinciaId: string | null) => void;
  onSelectDepartamento: (deptId: string | null) => void;
  onSelectPlanta: (planta: PlantaConEmpresa) => void;
  /** Modo a pantalla completa edge-to-edge sin caja contenedora */
  fullBleed?: boolean;
}

interface OverlayDescriptor {
  key: string;
  kind: 'prov' | 'caba' | 'dept-active' | 'dept-context' | 'plant' | 'plant-cluster';
  priority: number;
  wx: number;
  wz: number;
  provId: string;
  deptId?: string;
  planta?: PlantaConEmpresa;
  secondaryPlanta?: PlantaConEmpresa;
  isNeighbor?: boolean;
  title: string;
  specialty?: string;
  badgeCount?: number;
  clusterCount?: number;
  compactPin?: boolean;
  compactCluster?: boolean;
  accent: string;
  iconoId?: string;
  isSelected: boolean;
  estW: number;
  estH: number;
  approxArea?: number;
  fanIndex?: number;
  fanTotal?: number;
}

interface GeoBounds2D {
  centroid: [number, number];
  bounds: [[number, number], [number, number]];
}

interface BuiltGeoEntry {
  geo: THREE.ExtrudeGeometry;
  topEdges: THREE.BufferGeometry;
  centroid: [number, number];
  bounds: [[number, number], [number, number]];
}

interface PrismRecord {
  id: string;
  kind: 'provincia' | 'depto';
  provinciaId: string;
  nombre: string;
  activo: boolean;
  mesh: THREE.Mesh;
  topMat: THREE.MeshLambertMaterial;
  sideMat: THREE.MeshLambertMaterial;
  edgeLines: THREE.LineSegments;
  edgeMat: THREE.LineBasicMaterial;
  centroid: [number, number];
  bounds: [[number, number], [number, number]];
  currentH: number;
  targetH: number;
}

const PROJ_W = 570;
const PROJ_H = 756;
const WORLD_SCALE = 0.042;
const CENTER_PX = 285;
const CENTER_PY = 378;

const NATIONAL_TARGET: [number, number, number] = [0.0, 0.25, -0.35];
const NATIONAL_DIST = 45.5;
const NATIONAL_POLAR_DEG = 35;
const NATIONAL_AZIM_DEG = -8;

// Alturas arquitectónicas balanceadas: relieve suave por densidad industrial y emergencia limpia al hover/click
const H_NEIGHBOR_DIM = 0.14;
const H_STONE_BASE = 0.24;
const H_COLOR_REST = 0.28;
const H_HOVER_SUBTLE = 0.56;
const H_CLICK_SELECTED = 0.78;

interface ProvReliefSpec {
  top: string;
  side: string;
  edge: string;
  edgeOpacity: number;
  height: number;
}

function getProvChoropleth3D(plantCount: number, maxPlants: number): ProvReliefSpec {
  if (plantCount <= 0) {
    return { top: '#F3F7FC', side: '#CBDCEB', edge: '#9BB6D0', edgeOpacity: 0.55, height: 0.18 };
  }
  const ratio = Math.sqrt(plantCount / Math.max(1, maxPlants));
  if (ratio >= 0.8) {
    return { top: '#1C4B84', side: '#0F2E56', edge: '#FFFFFF', edgeOpacity: 0.85, height: 0.72 };
  }
  if (ratio >= 0.52) {
    return { top: '#4B84BD', side: '#2C5E92', edge: '#FFFFFF', edgeOpacity: 0.78, height: 0.55 };
  }
  if (ratio >= 0.34) {
    return { top: '#86B4DF', side: '#5A8AB9', edge: '#FFFFFF', edgeOpacity: 0.72, height: 0.43 };
  }
  if (ratio >= 0.22) {
    return { top: '#BED9F1', side: '#8AB0D4', edge: '#759BC0', edgeOpacity: 0.65, height: 0.33 };
  }
  return { top: '#DCEBF8', side: '#ABC6E0', edge: '#89A9C9', edgeOpacity: 0.62, height: 0.25 };
}

// Cachés en memoria a nivel módulo para evitar recalcular geometrías y reducir draw calls al entrar a cada provincia
const provBuiltGeoCache = new Map<string, BuiltGeoEntry>();
const deptBuiltGeoCache = new Map<string, BuiltGeoEntry>();
const deptBounds2DCache = new Map<string, GeoBounds2D>();
const mergedContextLinesCache = new Map<string, THREE.BufferGeometry>();

// Tablas estáticas de candidatos para anticolisión (0 asignaciones por frame en projectOverlaysImperative)
const COMPACT_PIN_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0, -28],
  [28, -14],
  [-28, -14],
  [28, 16],
  [-28, 16],
  [0, 30],
  [44, 0],
  [-44, 0],
  [42, -28],
  [-42, -28],
  [42, 30],
  [-42, 30],
  [0, -52],
  [0, 54],
  [64, -12],
  [-64, -12],
  [64, 24],
  [-64, 24],
];

const FULL_PIN_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [-36, -24],
  [36, -24],
  [-64, 8],
  [64, 8],
  [-40, 34],
  [40, 34],
  [0, -48],
  [-86, -30],
  [86, -30],
  [116, 12],
  [-116, 12],
  [-84, 52],
  [84, 52],
  [0, 60],
  [136, -34],
  [-136, -34],
  [-136, 44],
  [136, 44],
  [0, -84],
  [0, 92],
  [-160, -12],
  [160, -12],
];

// En móvil (< 640px) desplazamientos cortos (<= 24 px) para que ningún polo
// se teletransporte a otra zona de la provincia ni cruce líneas guía.
const MOBILE_NAMED_PIN_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0, -18],
  [20, -10],
  [-20, -10],
  [0, 18],
  [24, 12],
  [-24, 12],
];

const DEPT_ACTIVE_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 14],
  [0, -18],
  [0, 32],
];

function darkerSideHex(hex: string): string {
  switch (hex.toUpperCase()) {
    case '#0E6BA8':
    case '#3B6AE6':
      return '#082E9E';
    case '#0B7A53':
    case '#238B65':
      return '#075238';
    case '#C86A11':
    case '#D47B26':
      return '#894709';
    case '#D93025':
    case '#DE4B41':
      return '#941F18';
    default:
      return '#BFC5D0';
  }
}

function softRestSurfaceHex(hex: string, strength: 'prov' | 'dept'): string {
  // En vista nacional usamos un tinte arquitectónico suave; en vista provincial un tono pleno calmo
  if (strength === 'dept') {
    switch (hex.toUpperCase()) {
      case '#0E6BA8':
        return '#3B6AE6';
      case '#0B7A53':
        return '#238B65';
      case '#C86A11':
        return '#D47B26';
      case '#D93025':
        return '#DE4B41';
      default:
        return hex;
    }
  }
  switch (hex.toUpperCase()) {
    case '#0E6BA8':
      return '#DCE5FA';
    case '#0B7A53':
      return '#D9EDE5';
    case '#C86A11':
      return '#F4E5D4';
    case '#D93025':
      return '#F7DFDD';
    default:
      return '#F4F4F1';
  }
}

function getZoneHex(tipo: Departamento['tipo_zona']): string {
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
      return '#0E6BA8';
  }
}

function shortEmpresaOrPlanta(pl: PlantaConEmpresa): string {
  if (pl.empresaNombre) {
    return pl.empresaNombre
      .replace(
        /\s*S\.A\.I\.C\.A\.?|\s*S\.A\.I\.C\.?|\s*C\.I\.A\.S\.A\.?|\s*S\.A\.U\.?|\s*S\.A\.?|\s*S\.R\.L\.?|\s*Pty\.?\s*Limited\.?/gi,
        ''
      )
      .replace(/\s*\([^)]*\)/g, '')
      .trim()
      .slice(0, 22);
  }
  return pl.nombre.split('(')[0]!.trim().slice(0, 22);
}

function shortPlantSpecialty(pl: PlantaConEmpresa, prod: Producto): string {
  return getPlantLocalActivity(pl, prod).badge;
}

function signedRingArea(pts: Array<[number, number]>): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]!;
    const [x2, y2] = pts[(i + 1) % pts.length]!;
    a += x1 * y2 - x2 * y1;
  }
  return a * 0.5;
}

function projectRingToShapePts(
  ring: number[][],
  proj: (coord: [number, number]) => [number, number] | null
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (const coord of ring) {
    if (coord.length < 2) continue;
    const p = proj([coord[0]!, coord[1]!]);
    if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
    const sx = (p[0] - CENTER_PX) * WORLD_SCALE;
    const sy = -(p[1] - CENTER_PY) * WORLD_SCALE;
    const prev = pts[pts.length - 1];
    // Simplificación sutil de vértices sub-píxel (~0.1px en pantalla) para cortar triángulos sin perder precisión
    if (!prev || Math.hypot(sx - prev[0], sy - prev[1]) > 0.004) {
      pts.push([sx, sy]);
    }
  }
  if (pts.length > 2) {
    const first = pts[0]!;
    const last = pts[pts.length - 1]!;
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.004) {
      pts.pop();
    }
  }
  return pts;
}

function buildExtrudedPrismGeometry(
  cacheKey: string,
  cacheMap: Map<string, BuiltGeoEntry>,
  geometry: { type: string; coordinates?: unknown } | null | undefined,
  proj: (coord: [number, number]) => [number, number] | null
): BuiltGeoEntry | null {
  const cached = cacheMap.get(cacheKey);
  if (cached) return cached;

  if (!geometry || (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')) {
    return null;
  }
  const polys =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);
  const shapes: THREE.Shape[] = [];

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let bestArea = 0;
  let bestCx = 0;
  let bestCz = 0;

  for (const poly of polys) {
    if (!poly[0]) continue;
    const outerPts = projectRingToShapePts(poly[0], proj);
    if (outerPts.length < 3) continue;
    const area = Math.abs(signedRingArea(outerPts));
    if (area < 0.00008) continue;

    if (area > bestArea) {
      bestArea = area;
      let cx = 0;
      let cy = 0;
      for (const [x, y] of outerPts) {
        cx += x;
        cy += y;
      }
      bestCx = cx / outerPts.length;
      bestCz = -(cy / outerPts.length);
    }

    for (const [x, y] of outerPts) {
      const wz = -y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (wz < minZ) minZ = wz;
      if (wz > maxZ) maxZ = wz;
    }

    const shape = new THREE.Shape();
    shape.moveTo(outerPts[0]![0], outerPts[0]![1]);
    for (let i = 1; i < outerPts.length; i++) {
      shape.lineTo(outerPts[i]![0], outerPts[i]![1]);
    }
    shape.closePath();

    for (let h = 1; h < poly.length; h++) {
      const holePts = projectRingToShapePts(poly[h]!, proj);
      if (holePts.length < 3 || Math.abs(signedRingArea(holePts)) < 0.00014) continue;
      const holePath = new THREE.Path();
      holePath.moveTo(holePts[0]![0], holePts[0]![1]);
      for (let i = 1; i < holePts.length; i++) {
        holePath.lineTo(holePts[i]![0], holePts[i]![1]);
      }
      holePath.closePath();
      shape.holes.push(holePath);
    }

    shapes.push(shape);
  }

  if (shapes.length === 0 || !Number.isFinite(minX)) return null;

  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 1,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const edgePositions: number[] = [];
  for (const s of shapes) {
    const pts = s.getPoints(1);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      edgePositions.push(a.x, 0, -a.y, b.x, 0, -b.y);
    }
  }
  const topEdges = new THREE.BufferGeometry();
  topEdges.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));

  const entry: BuiltGeoEntry = {
    geo,
    topEdges,
    centroid: [bestCx, bestCz],
    bounds: [
      [minX, minZ],
      [maxX, maxZ],
    ],
  };
  cacheMap.set(cacheKey, entry);
  return entry;
}

// Cálculo puramente matemático 2D (centroides y bounds sin ExtrudeGeometry) para render React instantáneo
function computeGeoBounds2D(
  cacheKey: string,
  geometry: { type: string; coordinates?: unknown } | null | undefined,
  proj: (coord: [number, number]) => [number, number] | null
): GeoBounds2D | null {
  const cached = deptBounds2DCache.get(cacheKey);
  if (cached) return cached;

  const builtCached = deptBuiltGeoCache.get(cacheKey);
  if (builtCached) {
    const res: GeoBounds2D = { centroid: builtCached.centroid, bounds: builtCached.bounds };
    deptBounds2DCache.set(cacheKey, res);
    return res;
  }

  if (!geometry || (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')) {
    return null;
  }
  const polys =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let bestArea = 0;
  let bestCx = 0;
  let bestCz = 0;

  for (const poly of polys) {
    if (!poly[0]) continue;
    const outerPts = projectRingToShapePts(poly[0], proj);
    if (outerPts.length < 3) continue;
    const area = Math.abs(signedRingArea(outerPts));
    if (area < 0.00008) continue;

    if (area > bestArea) {
      bestArea = area;
      let cx = 0;
      let cy = 0;
      for (const [x, y] of outerPts) {
        cx += x;
        cy += y;
      }
      bestCx = cx / outerPts.length;
      bestCz = -(cy / outerPts.length);
    }

    for (const [x, y] of outerPts) {
      const wz = -y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (wz < minZ) minZ = wz;
      if (wz > maxZ) maxZ = wz;
    }
  }

  if (!Number.isFinite(minX)) return null;
  const res: GeoBounds2D = {
    centroid: [bestCx, bestCz],
    bounds: [
      [minX, minZ],
      [maxX, maxZ],
    ],
  };
  deptBounds2DCache.set(cacheKey, res);
  return res;
}

// Graba los límites de todos los partidos vecinos en 1 solo LineSegments (0 triángulos, 0 ExtrudeGeometry, 1 draw call)
function buildMergedContextLines(
  cacheKey: string,
  items: Array<{ geometry: { type: string; coordinates?: unknown } | null | undefined }>,
  proj: (coord: [number, number]) => [number, number] | null
): THREE.BufferGeometry | null {
  const cached = mergedContextLinesCache.get(cacheKey);
  if (cached) return cached;

  const edgePositions: number[] = [];

  for (const item of items) {
    const geometry = item.geometry;
    if (!geometry || (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')) continue;
    const polys =
      geometry.type === 'Polygon'
        ? [geometry.coordinates as number[][][]]
        : (geometry.coordinates as number[][][][]);

    for (const poly of polys) {
      if (!poly[0]) continue;
      const outerPts = projectRingToShapePts(poly[0], proj);
      if (outerPts.length < 3) continue;
      if (Math.abs(signedRingArea(outerPts)) < 0.00008) continue;

      for (let i = 0; i < outerPts.length; i++) {
        const a = outerPts[i]!;
        const b = outerPts[(i + 1) % outerPts.length]!;
        edgePositions.push(a[0], 0, -a[1], b[0], 0, -b[1]);
      }
    }
  }

  if (edgePositions.length === 0) return null;

  const topEdges = new THREE.BufferGeometry();
  topEdges.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  mergedContextLinesCache.set(cacheKey, topEdges);
  return topEdges;
}

export const ArgentinaMap3DStage = memo(function ArgentinaMap3DStage({
  continentalGeo,
  departamentosGeo,
  provinciasData,
  departamentosData,
  productos,
  selectedId,
  selectedDeptId,
  selectedPlantaId,
  activeProductId,
  showAllDeptos,
  onSelectProvincia,
  onSelectDepartamento,
  onSelectPlanta,
  fullBleed = false,
}: ArgentinaMap3DStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelsOverlayRef = useRef<HTMLDivElement | null>(null);
  const compassIconRef = useRef<SVGSVGElement | null>(null);
  const tooltipElRef = useRef<HTMLDivElement | null>(null);
  const tooltipDotRef = useRef<HTMLSpanElement | null>(null);
  const tooltipTitleRef = useRef<HTMLParagraphElement | null>(null);
  const tooltipSubRef = useRef<HTMLParagraphElement | null>(null);
  const tooltipActionRef = useRef<HTMLParagraphElement | null>(null);
  const suppressTapUntilRef = useRef<number>(0);

  // Mapas imperativos de nodos DOM para proyectar etiquetas a 60 fps SIN disparar renders de React al hacer zoom/pan
  const labelElsRef = useRef(new Map<string, HTMLElement>());
  const leaderLineElsRef = useRef(new Map<string, SVGLineElement>());
  const leaderDotElsRef = useRef(new Map<string, SVGCircleElement>());

  const [wheelUnlocked, setWheelUnlocked] = useState(false);
  const [wheelHint, setWheelHint] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [isCompactStage, setIsCompactStage] = useState(false);
  const [showAllPlantLabels, setShowAllPlantLabels] = useState(false);
  const [touchFreeOrbit, setTouchFreeOrbit] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [realMapOverride, setRealMapOverride] = useState<'auto' | 'force-real' | 'force-3d'>('auto');

  const { shard: provinceShard, loading: loadingShard } = useProvinceDeptGeo(selectedId);

  useEffect(() => {
    setRealMapOverride('auto');
  }, [selectedDeptId]);

  useEffect(() => {
    setShowAllPlantLabels(false);
  }, [selectedId]);

  const dataById = useMemo(
    () => new Map(provinciasData.map((p) => [p.provincia.provincia_id, p])),
    [provinciasData]
  );
  const deptById = useMemo(
    () => new Map(departamentosData.map((d) => [d.departamento.departamento_id, d])),
    [departamentosData]
  );

  const selectedDeptInfo = selectedDeptId ? (deptById.get(selectedDeptId) ?? null) : null;
  const isMultiPlantDept = (selectedDeptInfo?.plantas.length ?? 0) >= 2;
  const showRealMap =
    selectedDeptId !== null &&
    selectedDeptInfo !== null &&
    (realMapOverride === 'force-real' ||
      (realMapOverride === 'auto' && isMultiPlantDept));
  const prodById = useMemo(
    () => new Map(productos.map((p) => [p.producto_id, p])),
    [productos]
  );

  const projection = useMemo(
    () =>
      geoTransverseMercator()
        .rotate([64, 0, 0])
        .fitExtent(
          [
            [38, 22],
            [PROJ_W - 38, PROJ_H - 22],
          ],
          continentalGeo
        ),
    [continentalGeo]
  );

  const projectCoord = useCallback(
    (lonLat: [number, number]): [number, number] | null => {
      const p = projection(lonLat);
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return null;
      return [p[0], p[1]];
    },
    [projection]
  );

  const projectWorld = useCallback(
    (lon: number, lat: number): [number, number] | null => {
      const p = projectCoord([lon, lat]);
      if (!p) return null;
      return [(p[0] - CENTER_PX) * WORLD_SCALE, (p[1] - CENTER_PY) * WORLD_SCALE];
    },
    [projectCoord]
  );

  // Descriptores declarativos de etiquetas: solo cambian cuando cambia la selección o el filtro (0 re-renders durante el zoom!)
  const overlayDescriptors = useMemo<OverlayDescriptor[]>(() => {
    const list: OverlayDescriptor[] = [];

    // 1) Vista nacional limpia (baja carga cognitiva): solo callout discreto de CABA; el resto se descubre al hover/click
    if (selectedId === null && !showAllDeptos) {
      const cabaItem = dataById.get('02');
      const cabaAll = cabaItem?.dominante ? [cabaItem.dominante, ...cabaItem.secundarios] : [];
      const cabaMatches =
        !activeProductId || cabaAll.some((p) => p.producto_id === activeProductId);
      if (cabaItem && cabaMatches) {
        const cabaW = projectWorld(-58.44, -34.61);
        if (cabaW) {
          list.push({
            key: 'prov-02',
            kind: 'caba',
            priority: 88,
            wx: cabaW[0],
            wz: cabaW[1],
            provId: '02',
            title: 'CABA',
            accent: '#0E6BA8',
            iconoId: cabaItem.dominante?.icono_id,
            isSelected: false,
            estW: 62,
            estH: 22,
          });
        }
      }
      return list;
    }

    // 2) Emblemas por departamento: 1 píldora unificada por partido (nunca fusiona partidos distintos)
    //    y al estar dentro de un departamento, los partidos vecinos conservan su logo clickeable.
    const rawPlants: Array<{
      pl: PlantaConEmpresa;
      prod: Producto;
      wx: number;
      wz: number;
    }> = [];

    for (const provItem of provinciasData) {
      if (selectedId !== null && provItem.provincia.provincia_id !== selectedId) continue;
      for (const pl of provItem.plantas) {
        if (activeProductId !== null && pl.producto_id !== activeProductId) continue;
        const w = projectWorld(pl.lon, pl.lat);
        const prod = prodById.get(pl.producto_id);
        if (!w || !prod) continue;
        rawPlants.push({ pl, prod, wx: w[0], wz: w[1] });
      }
    }

    const useCompactByDefault =
      isCompactStage || isCoarsePointer || (!showAllPlantLabels && rawPlants.length >= 6);

    // Agrupar ESTRICTAMENTE por departamento_id (cero fusión entre partidos vecinos como Zárate/Campana o Añelo/Confluencia)
    const plantsByDept = new Map<string, typeof rawPlants>();
    for (const entry of rawPlants) {
      const key = entry.pl.departamento_id ?? `no-dept-${entry.pl.planta_id}`;
      const arr = plantsByDept.get(key) ?? [];
      arr.push(entry);
      plantsByDept.set(key, arr);
    }

    const clusteredDepts = new Set<string>();
    const isDenseProvince = selectedId !== null && plantsByDept.size >= 7 && !showAllPlantLabels;

    for (const [deptKey, group] of plantsByDept.entries()) {
      const isFocusedDept = selectedDeptId !== null && deptKey === selectedDeptId;
      const isNeighborDept = selectedDeptId !== null && deptKey !== selectedDeptId;
      const hasDeptId = Boolean(group[0]?.pl.departamento_id);

      // En vista provincial (o para partidos vecinos cuando ya hay un partido seleccionado):
      // renderizar 1 sola píldora limpia por partido con logo(s) y nombre; en provincias densas
      // (>=7 partidos, ej. Buenos Aires) usar emblemas compactos sin telaraña de carteles gigantes
      const renderAsUnifiedDeptPill =
        hasDeptId &&
        (isNeighborDept ||
          (selectedDeptId === null &&
            !showAllPlantLabels &&
            !group.some((item) => item.pl.planta_id === selectedPlantaId)));

      if (renderAsUnifiedDeptPill) {
        clusteredDepts.add(deptKey);
        const lead = group[0]!;
        const distinctSecondary = group.find(
          (item) => item.pl.empresa_id !== lead.pl.empresa_id
        )?.pl;
        let sumX = 0;
        let sumZ = 0;
        for (const item of group) {
          sumX += item.wx;
          sumZ += item.wz;
        }
        const avgWx = sumX / group.length;
        const avgWz = sumZ / group.length;
        const deptSummary = deptById.get(deptKey);
        const clusterLabel = deptSummary?.departamento.nombre ?? lead.pl.localidad;
        // En pantallas angostas (< 640px) preferimos píldoras nombradas de los polos principales
        // (sin forzar solapamiento) para que el usuario pueda ubicarse en la provincia; en desktop
        // denso (>= 7 partidos) se mantienen emblemas compactos con hover.
        const useMobileNamedPill = isCompactStage && !isNeighborDept;
        const compactCluster = useMobileNamedPill
          ? false
          : isCompactStage || isCoarsePointer || isDenseProvince;
        const showSecondLogo = !isCompactStage && !compactCluster && !isNeighborDept && Boolean(distinctSecondary);
        const showCountBadge = group.length >= 2;

        list.push({
          key: `pl-cluster-${deptKey}`,
          kind: 'plant-cluster',
          priority: isNeighborDept ? 92 : 114 + group.length,
          wx: avgWx,
          wz: avgWz,
          provId: lead.pl.provincia_id,
          deptId: deptKey,
          planta: lead.pl,
          secondaryPlanta: showSecondLogo ? distinctSecondary : undefined,
          isNeighbor: isNeighborDept,
          title: clusterLabel,
          clusterCount: group.length,
          compactCluster,
          accent: getCategoryAccent(lead.prod.categoria),
          iconoId: lead.prod.icono_id,
          isSelected: false,
          estW: compactCluster
            ? 38
            : useMobileNamedPill
              ? Math.max(92, Math.min(144, clusterLabel.length * 6.3 + (showCountBadge ? 50 : 36)))
              : Math.max(
                114,
                clusterLabel.length * 6.8 +
                (showSecondLogo ? 74 : 48) +
                (showCountBadge ? 26 : 0)
              ),
          estH: compactCluster ? 38 : useMobileNamedPill ? 30 : 36,
        });
        continue;
      }

      if (hasDeptId) {
        clusteredDepts.add(deptKey);
      }

      group.forEach((entry, k) => {
        const { pl, prod, wx, wz } = entry;
        const opName = shortEmpresaOrPlanta(pl);
        const spec = shortPlantSpecialty(pl, prod);
        const isSel = selectedPlantaId === pl.planta_id || (isFocusedDept && group.length === 1);
        const compactPin = !isSel && !isFocusedDept && useCompactByDefault;

        list.push({
          key: `pl-${pl.planta_id}`,
          kind: 'plant',
          priority: isSel ? 135 : isFocusedDept ? 122 : 108,
          wx,
          wz,
          provId: pl.provincia_id,
          deptId: pl.departamento_id ?? undefined,
          planta: pl,
          title: opName,
          specialty: spec,
          compactPin,
          accent: getCategoryAccent(prod.categoria),
          iconoId: prod.icono_id,
          isSelected: isSel,
          estW: compactPin ? 40 : Math.max(118, (opName.length + spec.length) * 6.1 + 48),
          estH: compactPin ? 40 : 30,
          fanIndex: k,
          fanTotal: group.length,
        });
      });
    }

    // 3) Etiquetas de departamentos con datos y los 14 mayores partidos vecinos de contexto
    const deptFeatures =
      selectedId !== null && provinceShard && provinceShard.provincia_id === selectedId
        ? provinceShard.features.map((f) => ({
          id: f.properties.id,
          nombre: f.properties.nombre,
          provinciaId: f.properties.provincia_id,
          activo: f.properties.activo,
          geometry: f.geometry,
        }))
        : departamentosGeo.features
          .filter((f) => selectedId === null || showAllDeptos || f.properties.provincia_id === selectedId)
          .map((f) => ({
            id: f.properties.id,
            nombre: f.properties.nombre,
            provinciaId: f.properties.provincia_id,
            activo: true,
            geometry: f.geometry,
          }));

    const contextCandidates: OverlayDescriptor[] = [];

    for (const f of deptFeatures) {
      const built = computeGeoBounds2D(`dept-${f.id}`, f.geometry, projectCoord);
      if (!built) continue;
      const info = deptById.get(f.id);

      if (info) {
        if (activeProductId !== null && !info.productos.some((p) => p.producto_id === activeProductId)) {
          continue;
        }
        // Evita duplicar cartel sobre un departamento que ya tiene pin o píldora unificada con logo
        if (clusteredDepts.has(f.id)) {
          continue;
        }
        const isSelDept = selectedDeptId === f.id;
        list.push({
          key: `dept-act-${f.id}`,
          kind: 'dept-active',
          priority: isSelDept ? 96 : 86,
          wx: built.centroid[0],
          wz: built.centroid[1],
          provId: f.provinciaId,
          deptId: f.id,
          title: info.departamento.nombre,
          badgeCount: info.plantas.length > 1 ? info.plantas.length : undefined,
          accent: getZoneHex(info.departamento.tipo_zona),
          isSelected: isSelDept,
          estW: info.departamento.nombre.length * 6.6 + (info.plantas.length > 1 ? 58 : 26),
          estH: 22,
        });
      } else if (selectedId === f.provinciaId) {
        const bw = built.bounds[1][0] - built.bounds[0][0];
        const bz = built.bounds[1][1] - built.bounds[0][1];
        const area = bw * bz;
        contextCandidates.push({
          key: `dept-ctx-${f.id}`,
          kind: 'dept-context',
          priority: 20 + Math.min(28, area * 18),
          wx: built.centroid[0],
          wz: built.centroid[1],
          provId: f.provinciaId,
          deptId: f.id,
          title: f.nombre,
          accent: '#6B7280',
          isSelected: false,
          estW: f.nombre.length * 5.8 + 16,
          estH: 18,
          approxArea: area,
        });
      }
    }

    // Limitar etiquetas de partidos vecinos a las 16 de mayor superficie para mantener DOM ultraligero
    contextCandidates.sort((a, b) => (b.approxArea ?? 0) - (a.approxArea ?? 0));
    list.push(...contextCandidates.slice(0, 16));

    list.sort((a, b) => b.priority - a.priority);
    return list;
  }, [
    selectedId,
    selectedDeptId,
    selectedPlantaId,
    activeProductId,
    showAllDeptos,
    isCompactStage,
    isCoarsePointer,
    showAllPlantLabels,
    provinceShard,
    provinciasData,
    continentalGeo,
    departamentosGeo,
    deptById,
    prodById,
    projectCoord,
    projectWorld,
  ]);

  const descriptorsRef = useRef(overlayDescriptors);
  descriptorsRef.current = overlayDescriptors;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: coarse)');
    setIsCoarsePointer(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setIsCoarsePointer(ev.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const stateRef = useRef({
    selectedId,
    selectedDeptId,
    selectedPlantaId,
    activeProductId,
    showAllDeptos,
    hoveredProvId: null as string | null,
    hoveredDeptId: null as string | null,
    lastHoverKey: '' as string,
    onSelectProvincia,
    onSelectDepartamento,
    onSelectPlanta,
  });
  stateRef.current = {
    ...stateRef.current,
    selectedId,
    selectedDeptId,
    selectedPlantaId,
    activeProductId,
    showAllDeptos,
    onSelectProvincia,
    onSelectDepartamento,
    onSelectPlanta,
  };

  const engineShardRef = useRef(provinceShard);
  engineShardRef.current = provinceShard;
  const showRealMapRef = useRef(showRealMap);
  showRealMapRef.current = showRealMap;

  const engineRef = useRef<{
    requestRender: () => void;
    projectOverlaysNow: () => void;
    flyTo: (target: [number, number, number], distance: number, polarDeg?: number, azimuthDeg?: number) => void;
    zoomSmoothBy: (factor: number) => void;
    pinchZoomAndPan: (factor: number, panDxPx: number, panDyPx: number) => void;
    resetNorthTilt: () => void;
    provRecords: Map<string, PrismRecord>;
    deptRecords: Map<string, PrismRecord>;
    syncDeptLayer: () => void;
    syncStylesAndTargets: () => void;
  } | null>(null);

  // Inicialización única del motor WebGL optimizado
  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const isMobileInit = window.matchMedia('(pointer: coarse)').matches;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    // Tope de DPR en 1.5 desktop / 1.35 mobile: nitidez impecable con ~40% menos costo de fill-rate al acercar
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.35 : 1.5));
    renderer.setClearColor('#EEF5FC', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EEF5FC');
    scene.fog = new THREE.Fog('#EEF5FC', 62, 128);

    let stageW = Math.max(1, container.clientWidth);
    let stageH = Math.max(1, container.clientHeight);
    setIsCompactStage(stageW < 640);

    const camera = new THREE.PerspectiveCamera(34, stageW / stageH, 0.25, 180);
    const initPolar = THREE.MathUtils.degToRad(NATIONAL_POLAR_DEG);
    const initAzim = THREE.MathUtils.degToRad(NATIONAL_AZIM_DEG);
    const initDist = NATIONAL_DIST;
    camera.position.set(
      NATIONAL_TARGET[0] + initDist * Math.sin(initPolar) * Math.sin(initAzim),
      NATIONAL_TARGET[1] + initDist * Math.cos(initPolar),
      NATIONAL_TARGET[2] + initDist * Math.sin(initPolar) * Math.cos(initAzim)
    );
    renderer.setSize(stageW, stageH, false);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(NATIONAL_TARGET[0], NATIONAL_TARGET[1], NATIONAL_TARGET[2]);
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.screenSpacePanning = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 64;
    controls.minPolarAngle = THREE.MathUtils.degToRad(14);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(62);
    controls.rotateSpeed = 0.65;
    controls.panSpeed = 0.78;
    controls.zoomSpeed = 0.95;
    controls.enableZoom = isMobileInit;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    // Iluminación arquitectónica de 3 puntos: cielo porcelana + luz clave cálida + luz de contorno fría
    scene.add(new THREE.HemisphereLight(0xffffff, 0x89a6c4, 1.3));
    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.38);
    keyLight.position.set(-18, 34, 22);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xbce0ff, 0.52);
    rimLight.position.set(24, 18, -22);
    scene.add(rimLight);

    // Sombra suave radial bajo la maqueta nacional (sensación de relieve suspendido a costo GPU mínimo)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(128, 128, 14, 128, 128, 124);
      grad.addColorStop(0, 'rgba(20, 62, 114, 0.14)');
      grad.addColorStop(0.52, 'rgba(20, 62, 114, 0.055)');
      grad.addColorStop(1, 'rgba(238, 245, 252, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(24, 38);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0.35, -0.015, 0.8);
    scene.add(shadowPlane);

    const seaGrid = new THREE.GridHelper(130, 52, 0xc7dcef, 0xd8e7f5);
    seaGrid.position.y = -0.03;
    (seaGrid.material as THREE.Material).transparent = true;
    (seaGrid.material as THREE.Material).opacity = 0.36;
    scene.add(seaGrid);

    const maxPlantsProv = Math.max(1, ...provinciasData.map((p) => p.plantas.length));

    const provincesGroup = new THREE.Group();
    const deptosGroup = new THREE.Group();
    scene.add(provincesGroup, deptosGroup);

    const provRecords = new Map<string, PrismRecord>();
    const deptRecords = new Map<string, PrismRecord>();

    for (const feat of continentalGeo.features) {
      const id = feat.properties.id;
      const built = buildExtrudedPrismGeometry(`prov-${id}`, provBuiltGeoCache, feat.geometry, projectCoord);
      if (!built) continue;

      const plantCount = dataById.get(id)?.plantas.length ?? 0;
      const spec = getProvChoropleth3D(plantCount, maxPlantsProv);

      const topMat = new THREE.MeshLambertMaterial({
        color: spec.top,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      const sideMat = new THREE.MeshLambertMaterial({
        color: spec.side,
      });
      const mesh = new THREE.Mesh(built.geo, [topMat, sideMat]);
      mesh.scale.y = spec.height;
      mesh.userData = { kind: 'provincia', id, provinciaId: id };
      provincesGroup.add(mesh);

      const edgeMat = new THREE.LineBasicMaterial({
        color: spec.edge,
        transparent: true,
        opacity: spec.edgeOpacity,
      });
      const edgeLines = new THREE.LineSegments(built.topEdges, edgeMat);
      edgeLines.position.y = spec.height + 0.008;
      provincesGroup.add(edgeLines);

      provRecords.set(id, {
        id,
        kind: 'provincia',
        provinciaId: id,
        nombre: feat.properties.nombre,
        activo: true,
        mesh,
        topMat,
        sideMat,
        edgeLines,
        edgeMat,
        centroid: built.centroid,
        bounds: built.bounds,
        currentH: spec.height,
        targetH: spec.height,
      });
    }

    // Constelación 3D sutil de las 110 plantas (1 solo draw call con InstancedMesh)
    const beaconEntries: Array<{ wx: number; wz: number; provId: string; prodId: string }> = [];
    for (const provItem of provinciasData) {
      for (const pl of provItem.plantas) {
        const p = projectCoord([pl.lon, pl.lat]);
        if (!p) continue;
        beaconEntries.push({
          wx: (p[0] - CENTER_PX) * WORLD_SCALE,
          wz: (p[1] - CENTER_PY) * WORLD_SCALE,
          provId: pl.provincia_id,
          prodId: pl.producto_id,
        });
      }
    }
    const beaconGeo = new THREE.SphereGeometry(0.115, 10, 8);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const beaconsMesh = new THREE.InstancedMesh(
      beaconGeo,
      beaconMat,
      Math.max(1, beaconEntries.length)
    );
    beaconsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(beaconsMesh);
    const beaconDummy = new THREE.Object3D();

    const syncPlantBeacons = () => {
      const st = stateRef.current;
      const showNationalBeacons = st.selectedId === null;
      beaconsMesh.visible = showNationalBeacons && beaconEntries.length > 0;
      if (!beaconsMesh.visible) return;

      for (let i = 0; i < beaconEntries.length; i++) {
        const b = beaconEntries[i]!;
        const rec = provRecords.get(b.provId);
        const matchesFilter =
          st.activeProductId === null || st.activeProductId === b.prodId;
        const isProvHov = st.hoveredProvId === b.provId && st.hoveredDeptId === null;
        if (!rec || !matchesFilter) {
          beaconDummy.position.set(0, -20, 0);
          beaconDummy.scale.setScalar(0.001);
        } else {
          const s = isProvHov ? 1.45 : st.activeProductId ? 1.3 : 0.92;
          beaconDummy.position.set(b.wx, rec.currentH + 0.085, b.wz);
          beaconDummy.scale.setScalar(s);
        }
        beaconDummy.updateMatrix();
        beaconsMesh.setMatrixAt(i, beaconDummy.matrix);
      }
      beaconsMesh.instanceMatrix.needsUpdate = true;
    };

    const camAnim = {
      active: false,
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      t: 0,
      duration: 0.48,
    };

    // Objetivo escalar de zoom continuo: acumula rueda/botones sin reiniciar curvas ni trabar frames
    let zoomTargetDist: number | null = null;

    let rafId = 0;
    let lastTime = performance.now();
    const tmpProj = new THREE.Vector3();
    const zoomDir = new THREE.Vector3();

    // Caché de última proyección por etiqueta para evitar mutaciones DOM/SVG redundantes entre frames
    const lastOverlayState = new Map<
      string,
      { v: boolean; x: number; y: number; ax: number; ay: number; stem: boolean }
    >();
    let lastCompassDeg = Number.NaN;

    // Proyección imperativa directa a nodos DOM (0 llamadas a setState durante el zoom/órbita)
    const projectOverlaysImperative = (force = false) => {
      if (stageW < 100 || stageH < 100) return;
      if (force) lastOverlayState.clear();

      const camDist = camera.position.distanceTo(controls.target);
      const descriptors = descriptorsRef.current;
      const placedBoxes: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];

      const hideOverlay = (
        key: string,
        el: HTMLElement,
        lineEl: SVGLineElement | undefined,
        dotEl: SVGCircleElement | undefined
      ) => {
        const prev = lastOverlayState.get(key);
        if (prev && !prev.v) return;
        el.style.visibility = 'hidden';
        if (lineEl) lineEl.style.display = 'none';
        if (dotEl) dotEl.style.display = 'none';
        lastOverlayState.set(key, { v: false, x: 0, y: 0, ax: 0, ay: 0, stem: false });
      };

      for (const desc of descriptors) {
        const el = labelElsRef.current.get(desc.key);
        const lineEl = leaderLineElsRef.current.get(desc.key);
        const dotEl = leaderDotElsRef.current.get(desc.key);
        if (!el) continue;

        // Ocultar partidos vecinos de contexto cuando la cámara está lejos para mantener lectura limpia
        if (desc.kind === 'dept-context' && camDist > 10.5) {
          hideOverlay(desc.key, el, lineEl, dotEl);
          continue;
        }

        const deptRec = desc.deptId ? deptRecords.get(desc.deptId) : undefined;
        const provRec = provRecords.get(desc.provId);
        const surfaceY = deptRec ? deptRec.currentH : provRec ? provRec.currentH : H_COLOR_REST;

        tmpProj.set(desc.wx, surfaceY + 0.03, desc.wz).project(camera);
        if (tmpProj.z <= -1 || tmpProj.z >= 1) {
          hideOverlay(desc.key, el, lineEl, dotEl);
          continue;
        }

        const ax = (tmpProj.x * 0.5 + 0.5) * stageW;
        const ay = (-tmpProj.y * 0.5 + 0.5) * stageH;

        if (ax < 18 || ax > stageW - 18 || ay < 34 || ay > stageH - 18) {
          hideOverlay(desc.key, el, lineEl, dotEl);
          continue;
        }

        // Offset base en píxeles de pantalla
        let baseDx = 0;
        let baseDy = 0;

        if (desc.kind === 'caba') {
          baseDx = 54;
          baseDy = -10;
        } else if (desc.kind === 'plant') {
          const total = desc.fanTotal ?? 1;
          const idx = desc.fanIndex ?? 0;
          if (total === 1) {
            baseDx = 0;
            baseDy = desc.compactPin ? -14 : -22;
          } else {
            const fanRadius = desc.compactPin ? Math.min(44, 28 + total * 4) : Math.min(60, 40 + total * 5);
            const angle = -Math.PI / 2 + (idx * Math.PI * 2) / total;
            baseDx = Math.cos(angle) * (fanRadius * 1.15);
            baseDy = Math.sin(angle) * (fanRadius * 0.85) - 6;
          }
        } else if (desc.kind === 'plant-cluster') {
          baseDx = 0;
          baseDy = desc.compactCluster ? 0 : -16;
        } else if (desc.kind === 'dept-active') {
          baseDy = 14;
        }

        const isPlantNode = desc.kind === 'plant' || desc.kind === 'plant-cluster';
        const isCompactNode = Boolean(desc.compactCluster || desc.compactPin);
        const candidatesOffsets: ReadonlyArray<readonly [number, number]> = isPlantNode
          ? isCompactNode
            ? COMPACT_PIN_OFFSETS
            : stageW < 640
              ? MOBILE_NAMED_PIN_OFFSETS
              : FULL_PIN_OFFSETS
          : desc.kind === 'dept-active'
            ? DEPT_ACTIVE_OFFSETS
            : [[0, 0]];

        let chosenX = ax + baseDx;
        let chosenY = ay + baseDy;
        let accepted = false;
        let bestFallbackX = chosenX;
        let bestFallbackY = chosenY;
        let bestFallbackBox = {
          x0: chosenX - desc.estW * 0.5,
          y0: chosenY - desc.estH * 0.5,
          x1: chosenX + desc.estW * 0.5,
          y1: chosenY + desc.estH * 0.5,
        };
        let minOverlapArea = Infinity;

        for (let ci = 0; ci < candidatesOffsets.length; ci++) {
          const off = candidatesOffsets[ci]!;
          const ox = baseDx + off[0];
          const oy = baseDy + off[1];
          const cx = Math.max(desc.estW * 0.5 + 8, Math.min(stageW - desc.estW * 0.5 - 8, ax + ox));
          const cy = Math.max(desc.estH * 0.5 + 38, Math.min(stageH - desc.estH * 0.5 - 14, ay + oy));
          const box = {
            x0: cx - desc.estW * 0.5,
            y0: cy - desc.estH * 0.5,
            x1: cx + desc.estW * 0.5,
            y1: cy + desc.estH * 0.5,
          };
          const pad = stageW < 640 ? 8 : isCompactNode ? 3 : isPlantNode ? 4 : 6;
          let overlapArea = 0;
          for (let bi = 0; bi < placedBoxes.length; bi++) {
            const b = placedBoxes[bi]!;
            const oxLap = Math.max(0, Math.min(box.x1 + pad, b.x1) - Math.max(box.x0 - pad, b.x0));
            const oyLap = Math.max(0, Math.min(box.y1 + pad, b.y1) - Math.max(box.y0 - pad, b.y0));
            overlapArea += oxLap * oyLap;
          }
          if (overlapArea === 0) {
            placedBoxes.push(box);
            chosenX = cx;
            chosenY = cy;
            accepted = true;
            break;
          }
          if (overlapArea < minOverlapArea) {
            minOverlapArea = overlapArea;
            bestFallbackX = cx;
            bestFallbackY = cy;
            bestFallbackBox = box;
          }
        }

        // En móvil (< 640px) jamás forzar etiquetas encima de otras: prioriza los polos mayores
        // sin amontonamiento y deja que los partidos vecinos aparezcan al acercar con pellizco.
        const allowForcedOverlap =
          desc.isSelected ||
          (stageW >= 640
            ? desc.kind === 'plant-cluster' || desc.kind === 'plant'
            : desc.kind === 'plant' && stateRef.current.selectedDeptId !== null);

        if (!accepted && allowForcedOverlap) {
          chosenX = bestFallbackX;
          chosenY = bestFallbackY;
          placedBoxes.push(bestFallbackBox);
          accepted = true;
        }

        if (!accepted) {
          hideOverlay(desc.key, el, lineEl, dotEl);
          continue;
        }

        const displacement = Math.hypot(chosenX - ax, chosenY - ay);
        // En emblemas compactos solo dibujamos línea guía cuando fue desplazado > 18px del ancla real
        const showStem =
          desc.kind === 'caba' ||
          ((desc.kind === 'plant' || desc.kind === 'plant-cluster') &&
            (!isCompactNode || displacement > 18));

        const prev = lastOverlayState.get(desc.key);
        const moved =
          !prev ||
          !prev.v ||
          prev.stem !== showStem ||
          Math.abs(prev.x - chosenX) > 0.35 ||
          Math.abs(prev.y - chosenY) > 0.35 ||
          (showStem && (Math.abs(prev.ax - ax) > 0.35 || Math.abs(prev.ay - ay) > 0.35));

        if (moved) {
          if (!prev || !prev.v) el.style.visibility = 'visible';
          el.style.transform = `translate3d(${chosenX.toFixed(1)}px, ${chosenY.toFixed(1)}px, 0) translate(-50%, -50%)`;

          if (lineEl && dotEl) {
            if (showStem) {
              lineEl.style.display = '';
              lineEl.setAttribute('x1', ax.toFixed(1));
              lineEl.setAttribute('y1', ay.toFixed(1));
              lineEl.setAttribute('x2', chosenX.toFixed(1));
              lineEl.setAttribute('y2', chosenY.toFixed(1));
              dotEl.style.display = '';
              dotEl.setAttribute('cx', ax.toFixed(1));
              dotEl.setAttribute('cy', ay.toFixed(1));
            } else {
              lineEl.style.display = 'none';
              dotEl.style.display = 'none';
            }
          }
          lastOverlayState.set(desc.key, { v: true, x: chosenX, y: chosenY, ax, ay, stem: showStem });
        }
      }

      if (compassIconRef.current) {
        const az = Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()));
        if (az !== lastCompassDeg) {
          lastCompassDeg = az;
          compassIconRef.current.style.transform = `rotate(${-az}deg)`;
        }
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (showRealMapRef.current) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let needsMoreFrames = false;

      if (camAnim.active) {
        camAnim.t = Math.min(1, camAnim.t + dt / camAnim.duration);
        const ease = 1 - Math.pow(1 - camAnim.t, 3);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        if (camAnim.t >= 1) {
          camAnim.active = false;
        } else {
          needsMoreFrames = true;
        }
      } else if (zoomTargetDist !== null) {
        zoomDir.copy(camera.position).sub(controls.target);
        const curDist = zoomDir.length();
        const alpha = 1 - Math.exp(-dt * 20);
        const nextDist = curDist + (zoomTargetDist - curDist) * alpha;
        zoomDir.setLength(nextDist);
        camera.position.copy(controls.target).add(zoomDir);
        if (Math.abs(zoomTargetDist - nextDist) < 0.006) {
          zoomTargetDist = null;
        } else {
          needsMoreFrames = true;
        }
      }

      if (controls.update()) {
        needsMoreFrames = true;
      }

      // Interpolación ágil de alturas 3D
      const hAlpha = 1 - Math.exp(-dt * 16);
      let provHeightChanged = false;
      for (const rec of provRecords.values()) {
        if (Math.abs(rec.targetH - rec.currentH) > 0.0025) {
          rec.currentH += (rec.targetH - rec.currentH) * hAlpha;
          rec.mesh.scale.y = Math.max(0.04, rec.currentH);
          rec.edgeLines.position.y = rec.currentH + 0.008;
          provHeightChanged = true;
          needsMoreFrames = true;
        }
      }
      if (provHeightChanged) {
        syncPlantBeacons();
      }
      for (const rec of deptRecords.values()) {
        if (Math.abs(rec.targetH - rec.currentH) > 0.0025) {
          rec.currentH += (rec.targetH - rec.currentH) * hAlpha;
          rec.mesh.scale.y = Math.max(0.04, rec.currentH);
          rec.edgeLines.position.y = rec.currentH + 0.007;
          needsMoreFrames = true;
        }
      }

      renderer.render(scene, camera);
      projectOverlaysImperative();

      if (needsMoreFrames) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const requestRender = () => {
      if (showRealMapRef.current) return;
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      camAnim.active = false;
      zoomTargetDist = null;
    });

    const flyTo = (
      target: [number, number, number],
      distance: number,
      polarDeg = 42,
      azimuthDeg = -5
    ) => {
      zoomTargetDist = null;
      camAnim.startTarget.copy(controls.target);
      camAnim.endTarget.set(target[0], target[1], target[2]);
      camAnim.startPos.copy(camera.position);

      const polar = THREE.MathUtils.degToRad(polarDeg);
      const azim = THREE.MathUtils.degToRad(azimuthDeg);
      const sinP = Math.sin(polar);
      camAnim.endPos.set(
        target[0] + distance * sinP * Math.sin(azim),
        target[1] + distance * Math.cos(polar),
        target[2] + distance * sinP * Math.cos(azim)
      );
      camAnim.t = 0;
      camAnim.active = true;
      syncPlantBeacons();
      requestRender();
    };

    const zoomSmoothBy = (factor: number) => {
      camAnim.active = false;
      const baseDist = zoomTargetDist ?? camera.position.distanceTo(controls.target);
      zoomTargetDist = THREE.MathUtils.clamp(baseDist / factor, controls.minDistance, controls.maxDistance);
      syncPlantBeacons();
      requestRender();
    };

    const pinchZoomAndPan = (factor: number, panDxPx: number, panDyPx: number) => {
      camAnim.active = false;
      zoomTargetDist = null;
      zoomDir.copy(camera.position).sub(controls.target);
      const curDist = Math.max(0.1, zoomDir.length());
      const safeFactor = Number.isFinite(factor) && factor > 0.2 && factor < 5 ? factor : 1;
      const nextDist = THREE.MathUtils.clamp(
        curDist / Math.pow(safeFactor, 1.05),
        controls.minDistance,
        controls.maxDistance
      );
      zoomDir.setLength(nextDist);

      if (panDxPx !== 0 || panDyPx !== 0) {
        const fwdLen = Math.hypot(-zoomDir.x, -zoomDir.z);
        if (fwdLen > 1e-4) {
          const fx = -zoomDir.x / fwdLen;
          const fz = -zoomDir.z / fwdLen;
          const rx = -fz;
          const rz = fx;
          const panPerPx =
            (2 * nextDist * Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5)) /
            Math.max(1, stageH);
          const moveX = (-rx * panDxPx + fx * panDyPx) * panPerPx;
          const moveZ = (-rz * panDxPx + fz * panDyPx) * panPerPx;
          controls.target.x = THREE.MathUtils.clamp(controls.target.x + moveX, -18, 18);
          controls.target.z = THREE.MathUtils.clamp(controls.target.z + moveZ, -24, 24);
        }
      }

      camera.position.copy(controls.target).add(zoomDir);
      camera.lookAt(controls.target);
      controls.update();
      syncPlantBeacons();
      requestRender();
    };

    const resetNorthTilt = () => {
      const dist = camera.position.distanceTo(controls.target);
      flyTo([controls.target.x, controls.target.y, controls.target.z], dist, 42, 0);
    };

    const clearDeptGroup = () => {
      while (deptosGroup.children.length > 0) {
        const obj = deptosGroup.children[0]!;
        deptosGroup.remove(obj);
        // No disponemos geometrías cacheadas (deptBuiltGeoCache / mergedContextLinesCache); solo materiales por instancia
        const m = obj as THREE.Mesh;
        if (m.material) {
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material.dispose();
        }
      }
    };

    const syncStylesAndTargets = () => {
      const st = stateRef.current;

      for (const [pid, rec] of provRecords.entries()) {
        const info = dataById.get(pid);
        const plantCount = info?.plantas.length ?? 0;
        const spec = getProvChoropleth3D(plantCount, maxPlantsProv);
        const allProds = info?.dominante ? [info.dominante, ...info.secundarios] : [];
        const matchesFilter =
          st.activeProductId !== null && allProds.some((p) => p.producto_id === st.activeProductId);
        const filtProd = st.activeProductId ? prodById.get(st.activeProductId) : undefined;
        const accent =
          matchesFilter && filtProd
            ? getCategoryAccent(filtProd.categoria)
            : '#1C4B84';

        const isSel = st.selectedId === pid;
        const isHov = st.hoveredProvId === pid && st.hoveredDeptId === null;

        if (st.selectedId !== null) {
          if (isSel) {
            // La losa provincial base queda limpia en porcelana celeste para que sus partidos activos resalten en 3D
            rec.mesh.visible = true;
            rec.edgeLines.visible = true;
            rec.targetH = H_STONE_BASE;
            rec.topMat.color.set('#F2F7FC');
            rec.sideMat.color.set('#B4CBE0');
            rec.edgeMat.color.set('#1C4B84');
            rec.edgeMat.opacity = 0.92;
          } else {
            rec.mesh.visible = true;
            rec.edgeLines.visible = true;
            rec.targetH = isHov ? H_STONE_BASE : H_NEIGHBOR_DIM;
            rec.topMat.color.set(isHov ? '#E6F0FA' : '#EBF2F9');
            rec.sideMat.color.set('#C5D6E7');
            rec.edgeMat.color.set('#A8BED4');
            rec.edgeMat.opacity = 0.5;
          }
        } else {
          rec.mesh.visible = true;
          rec.edgeLines.visible = true;
          if (st.activeProductId !== null) {
            // Con filtro de cadena activo: destacan las provincias productoras con volumen limpio
            rec.targetH = matchesFilter ? (isHov ? 0.78 : 0.54) : 0.16;
            rec.topMat.color.set(matchesFilter ? accent : '#EDF3F9');
            rec.sideMat.color.set(matchesFilter ? darkerSideHex(accent) : '#C8D8E8');
            rec.edgeMat.color.set(matchesFilter ? '#FFFFFF' : '#B2C5D8');
            rec.edgeMat.opacity = matchesFilter ? 0.92 : 0.45;
          } else if (isHov) {
            // Al pasar el mouse sobre una provincia: azul zafiro profundo y elevación suave arquitectónica
            rec.targetH = Math.max(H_HOVER_SUBTLE, spec.height + 0.24);
            rec.topMat.color.set('#16427E');
            rec.sideMat.color.set('#0C2850');
            rec.edgeMat.color.set('#FFFFFF');
            rec.edgeMat.opacity = 0.96;
          } else {
            // En reposo nacional: maqueta escultórica coroplética Pantone Celeste -> Azul Marino
            rec.targetH = spec.height;
            rec.topMat.color.set(spec.top);
            rec.sideMat.color.set(spec.side);
            rec.edgeMat.color.set(spec.edge);
            rec.edgeMat.opacity = spec.edgeOpacity;
          }
        }
      }

      for (const [did, rec] of deptRecords.entries()) {
        const info = deptById.get(did);
        const isSel = st.selectedDeptId === did;
        const isHov = st.hoveredDeptId === did;

        if (info) {
          const matchesFilter =
            st.activeProductId === null ||
            info.productos.some((p) => p.producto_id === st.activeProductId);
          const zonaHex = getZoneHex(info.departamento.tipo_zona);

          if (!matchesFilter) {
            rec.targetH = H_STONE_BASE;
            rec.topMat.color.set('#ECEBE6');
            rec.sideMat.color.set('#C3C8D2');
            rec.edgeMat.color.set('#969CA8');
            rec.edgeMat.opacity = 0.65;
          } else if (isSel) {
            // En polos multi-planta mantenemos el relieve contenido (evita torres altas sobre los pines);
            // en el resto de departamentos recién al click emerge el bloque 3D protagonista
            rec.targetH = info.plantas.length >= 2 ? 0.34 : H_CLICK_SELECTED;
            rec.topMat.color.set(zonaHex);
            rec.sideMat.color.set(darkerSideHex(zonaHex));
            rec.edgeMat.color.set('#FFFFFF');
            rec.edgeMat.opacity = 1;
          } else if (isHov) {
            // Al pasar el mouse: color intenso y levanta apenas el relieve
            rec.targetH = H_HOVER_SUBTLE;
            rec.topMat.color.set(zonaHex);
            rec.sideMat.color.set(darkerSideHex(zonaHex));
            rec.edgeMat.color.set('#FFFFFF');
            rec.edgeMat.opacity = 0.96;
          } else {
            // En reposo: queda identificado en color, prácticamente al ras de sus partidos vecinos
            rec.targetH = H_COLOR_REST;
            rec.topMat.color.set(softRestSurfaceHex(zonaHex, 'dept'));
            rec.sideMat.color.set(darkerSideHex(zonaHex));
            rec.edgeMat.color.set('#FFFFFF');
            rec.edgeMat.opacity = 0.88;
          }
        } else {
          // Partido vecino sin plantas: piedra clara; al pasar el mouse levanta una pizca sutil
          rec.targetH = isHov ? 0.29 : H_STONE_BASE;
          rec.topMat.color.set(isHov ? '#E6E5DD' : '#F2F1EC');
          rec.sideMat.color.set(isHov ? '#B4BBC7' : '#C8CDD6');
          rec.edgeMat.color.set(isHov ? '#1C1E22' : '#A0A7B4');
          rec.edgeMat.opacity = isHov ? 0.88 : 0.64;
        }
      }

      syncPlantBeacons();
      requestRender();
    };

    // Picking ultrarrápido con pre-filtro espacial O(1) en plano XZ + throttling a 1 vez por frame
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.24);
    const planeHitPt = new THREE.Vector3();

    let downX = 0;
    let downY = 0;
    let movedDrag = false;
    let pendingMoveEvent: { clientX: number; clientY: number } | null = null;
    let hoverRafId = 0;

    const pickSceneFast = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hasPlaneHit = raycaster.ray.intersectPlane(groundPlane, planeHitPt) !== null;
      const hx = planeHitPt.x;
      const hz = planeHitPt.z;
      const pad = 0.75;

      // 1) Departamentos visibles filtrados por caja envolvente 2D (evita testear 135 mallas completas)
      if (deptRecords.size > 0) {
        const candidateDepts: THREE.Mesh[] = [];
        for (const r of deptRecords.values()) {
          if (!r.mesh.visible) continue;
          if (
            !hasPlaneHit ||
            (hx >= r.bounds[0][0] - pad &&
              hx <= r.bounds[1][0] + pad &&
              hz >= r.bounds[0][1] - pad &&
              hz <= r.bounds[1][1] + pad)
          ) {
            candidateDepts.push(r.mesh);
          }
        }
        if (candidateDepts.length > 0) {
          const deptHits = raycaster.intersectObjects(candidateDepts, false);
          if (deptHits[0]) {
            const ud = deptHits[0].object.userData as {
              id: string;
              provinciaId: string;
              nombre: string;
              activo: boolean;
            };
            return {
              kind: 'depto' as const,
              id: ud.id,
              provinciaId: ud.provinciaId,
              nombre: ud.nombre,
              activo: ud.activo,
              localX: clientX - rect.left,
              localY: clientY - rect.top,
            };
          }
        }
      }

      // 2) Provincias filtradas por caja envolvente 2D
      const candidateProvs: THREE.Mesh[] = [];
      for (const r of provRecords.values()) {
        if (!r.mesh.visible) continue;
        if (
          !hasPlaneHit ||
          (hx >= r.bounds[0][0] - pad &&
            hx <= r.bounds[1][0] + pad &&
            hz >= r.bounds[0][1] - pad &&
            hz <= r.bounds[1][1] + pad)
        ) {
          candidateProvs.push(r.mesh);
        }
      }
      if (candidateProvs.length > 0) {
        const provHits = raycaster.intersectObjects(candidateProvs, false);
        if (provHits[0]) {
          const ud = provHits[0].object.userData as { id: string };
          return {
            kind: 'provincia' as const,
            id: ud.id,
            localX: clientX - rect.left,
            localY: clientY - rect.top,
          };
        }
      }

      return null;
    };

    const positionTooltipImperative = (lx: number, ly: number) => {
      const tip = tooltipElRef.current;
      if (!tip) return;
      const tx = Math.min(lx + 16, Math.max(12, stageW - 252));
      const ty = Math.max(52, ly - 18);
      tip.style.transform = `translate3d(${tx.toFixed(0)}px, ${ty.toFixed(0)}px, 0)`;
    };

    const showTooltipImperative = (
      title: string,
      subtitle: string,
      accent: string,
      actionText?: string,
      lx?: number,
      ly?: number
    ) => {
      const tip = tooltipElRef.current;
      if (!tip) return;
      if (tooltipDotRef.current) tooltipDotRef.current.style.backgroundColor = accent;
      if (tooltipTitleRef.current) tooltipTitleRef.current.textContent = title;
      if (tooltipSubRef.current) tooltipSubRef.current.textContent = subtitle;
      if (tooltipActionRef.current) {
        if (actionText) {
          tooltipActionRef.current.textContent = actionText;
          tooltipActionRef.current.style.display = 'block';
        } else {
          tooltipActionRef.current.style.display = 'none';
        }
      }
      if (lx !== undefined && ly !== undefined) positionTooltipImperative(lx, ly);
      tip.style.display = 'block';
    };

    const hideTooltipImperative = () => {
      const tip = tooltipElRef.current;
      if (tip) tip.style.display = 'none';
    };

    const processPendingHover = () => {
      hoverRafId = 0;
      const ev = pendingMoveEvent;
      pendingMoveEvent = null;
      if (!ev || camAnim.active || zoomTargetDist !== null) return;

      const hit = pickSceneFast(ev.clientX, ev.clientY);
      const st = stateRef.current;

      if (!hit) {
        if (st.lastHoverKey !== '') {
          st.hoveredProvId = null;
          st.hoveredDeptId = null;
          st.lastHoverKey = '';
          hideTooltipImperative();
          canvas.style.cursor = 'grab';
          syncStylesAndTargets();
        }
        return;
      }

      canvas.style.cursor = 'pointer';
      positionTooltipImperative(hit.localX, hit.localY);

      if (hit.kind === 'depto') {
        const hoverKey = `d:${hit.id}`;
        if (st.lastHoverKey !== hoverKey) {
          st.hoveredProvId = hit.provinciaId;
          st.hoveredDeptId = hit.id;
          st.lastHoverKey = hoverKey;
          syncStylesAndTargets();

          const info = deptById.get(hit.id);
          showTooltipImperative(
            hit.nombre,
            info
              ? info.plantas.length === 0
                ? 'Zona productiva · Sin plantas georreferenciadas'
                : info.plantas.length === 1
                  ? '1 planta verificada'
                  : `${info.plantas.length} plantas verificadas`
              : 'Partido de referencia · Sin plantas relevadas',
            info ? getZoneHex(info.departamento.tipo_zona) : '#94A3B8',
            info
              ? info.plantas.length >= 2
                ? 'Abrir mapa real →'
                : info.plantas.length === 1
                  ? 'Ver detalle →'
                  : undefined
              : undefined
          );
        }
        return;
      }

      const hoverKey = `p:${hit.id}`;
      if (st.lastHoverKey !== hoverKey) {
        st.hoveredProvId = hit.id;
        st.hoveredDeptId = null;
        st.lastHoverKey = hoverKey;
        prefetchProvinceGeo(hit.id);
        syncStylesAndTargets();

        const pInfo = dataById.get(hit.id);
        if (pInfo) {
          const deptCount = pInfo.departamentosConfiables.length;
          showTooltipImperative(
            pInfo.provincia.nombre,
            `${pInfo.plantas.length} ${pInfo.plantas.length === 1 ? 'planta' : 'plantas'} · ${deptCount} ${deptCount === 1 ? 'depto' : 'deptos'}`,
            '#0E6BA8',
            'Ver detalle →'
          );
        }
      }
    };

    const activePointers = new Set<number>();

    const onPointerDown = (e: PointerEvent) => {
      activePointers.add(e.pointerId);
      downX = e.clientX;
      downY = e.clientY;
      if (activePointers.size >= 2) {
        movedDrag = true;
        suppressTapUntilRef.current = performance.now() + 360;
      } else {
        movedDrag = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.size >= 2) {
        movedDrag = true;
        return;
      }
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
        movedDrag = true;
      }
      // Nunca ejecutar raycasting mientras se arrastra/orbita la cámara ni en eventos táctiles
      if (e.pointerType === 'touch' || e.buttons !== 0) return;

      pendingMoveEvent = { clientX: e.clientX, clientY: e.clientY };
      if (hoverRafId === 0) {
        hoverRafId = window.requestAnimationFrame(processPendingHover);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (
        movedDrag ||
        activePointers.size > 0 ||
        performance.now() < suppressTapUntilRef.current ||
        e.button > 0
      ) {
        return;
      }
      const hit = pickSceneFast(e.clientX, e.clientY);
      const st = stateRef.current;
      if (!hit) {
        if (st.selectedDeptId !== null) {
          st.onSelectDepartamento(null);
        }
        return;
      }

      if (hit.kind === 'depto') {
        const isDeptActive = deptById.has(hit.id);
        if (isDeptActive) {
          st.onSelectDepartamento(st.selectedDeptId === hit.id ? null : hit.id);
        } else if (st.selectedDeptId !== null) {
          st.onSelectDepartamento(null);
        }
        return;
      }

      if (hit.kind === 'provincia') {
        st.onSelectProvincia(hit.id);
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        movedDrag = false;
      }
    };

    const onPointerLeave = () => {
      stateRef.current.hoveredProvId = null;
      stateRef.current.hoveredDeptId = null;
      stateRef.current.lastHoverKey = '';
      hideTooltipImperative();
      syncStylesAndTargets();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      syncPlantBeacons();
      requestRender();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      stageW = Math.max(1, container.clientWidth);
      stageH = Math.max(1, container.clientHeight);
      setIsCompactStage((prev) => {
        const next = stageW < 640;
        return prev === next ? prev : next;
      });
      camera.aspect = stageW / stageH;
      camera.updateProjectionMatrix();
      renderer.setSize(stageW, stageH, false);
      requestRender();
    });
    resizeObserver.observe(container);

    const syncDeptLayer = () => {
      clearDeptGroup();
      deptRecords.clear();

      const st = stateRef.current;
      const featuresToBuild: Array<{
        id: string;
        nombre: string;
        provinciaId: string;
        activo: boolean;
        geometry: { type: string; coordinates?: unknown } | null | undefined;
      }> = [];

      const shard = engineShardRef.current;
      if (st.selectedId !== null && shard && shard.provincia_id === st.selectedId) {
        for (const f of shard.features) {
          featuresToBuild.push({
            id: f.properties.id,
            nombre: f.properties.nombre,
            provinciaId: f.properties.provincia_id,
            activo: deptById.has(f.properties.id),
            geometry: f.geometry,
          });
        }
      } else if (st.selectedId !== null || st.showAllDeptos) {
        for (const f of departamentosGeo.features) {
          if (st.selectedId !== null && !st.showAllDeptos && f.properties.provincia_id !== st.selectedId) {
            continue;
          }
          featuresToBuild.push({
            id: f.properties.id,
            nombre: f.properties.nombre,
            provinciaId: f.properties.provincia_id,
            activo: true,
            geometry: f.geometry,
          });
        }
      }

      if (st.selectedId !== null && st.showAllDeptos) {
        const existing = new Set(featuresToBuild.map((x) => x.id));
        for (const f of departamentosGeo.features) {
          if (existing.has(f.properties.id)) continue;
          featuresToBuild.push({
            id: f.properties.id,
            nombre: f.properties.nombre,
            provinciaId: f.properties.provincia_id,
            activo: true,
            geometry: f.geometry,
          });
        }
      }

      // Partidos vecinos sin plantas -> 1 solo LineSegments grabado sobre la losa provincial (0 triángulos, 1 draw call)
      const activeItems: typeof featuresToBuild = [];
      const inactiveItems: typeof featuresToBuild = [];
      for (const item of featuresToBuild) {
        if (item.activo) activeItems.push(item);
        else inactiveItems.push(item);
      }

      if (inactiveItems.length > 0 && st.selectedId !== null) {
        const mergedLines = buildMergedContextLines(`ctx-${st.selectedId}`, inactiveItems, projectCoord);
        if (mergedLines) {
          const ctxEdgeMat = new THREE.LineBasicMaterial({
            color: '#9BA3B2',
            transparent: true,
            opacity: 0.65,
          });
          const ctxLines = new THREE.LineSegments(mergedLines, ctxEdgeMat);
          ctxLines.position.y = H_STONE_BASE + 0.005;
          deptosGroup.add(ctxLines);
        }
      }

      for (const item of activeItems) {
        const built = buildExtrudedPrismGeometry(`dept-${item.id}`, deptBuiltGeoCache, item.geometry, projectCoord);
        if (!built) continue;

        const initH = H_COLOR_REST;
        const topMat = new THREE.MeshLambertMaterial({
          color: '#3B6AE6',
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        });
        const sideMat = new THREE.MeshLambertMaterial({
          color: '#082E9E',
        });
        const mesh = new THREE.Mesh(built.geo, [topMat, sideMat]);
        mesh.scale.y = initH;
        mesh.userData = {
          kind: 'depto',
          id: item.id,
          provinciaId: item.provinciaId,
          nombre: item.nombre,
          activo: true,
        };
        deptosGroup.add(mesh);

        const edgeMat = new THREE.LineBasicMaterial({
          color: '#FFFFFF',
          transparent: true,
          opacity: 0.88,
        });
        const edgeLines = new THREE.LineSegments(built.topEdges, edgeMat);
        edgeLines.position.y = initH + 0.007;
        deptosGroup.add(edgeLines);

        deptRecords.set(item.id, {
          id: item.id,
          kind: 'depto',
          provinciaId: item.provinciaId,
          nombre: item.nombre,
          activo: true,
          mesh,
          topMat,
          sideMat,
          edgeLines,
          edgeMat,
          centroid: built.centroid,
          bounds: built.bounds,
          currentH: initH,
          targetH: initH,
        });
      }

      syncStylesAndTargets();
    };

    engineRef.current = {
      requestRender,
      projectOverlaysNow: () => projectOverlaysImperative(true),
      flyTo,
      zoomSmoothBy,
      pinchZoomAndPan,
      resetNorthTilt,
      provRecords,
      deptRecords,
      syncDeptLayer,
      syncStylesAndTargets,
    };
    (engineRef.current as unknown as { controls: OrbitControls }).controls = controls;

    syncStylesAndTargets();
    controls.update();
    renderer.render(scene, camera);
    projectOverlaysImperative();

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (hoverRafId !== 0) window.cancelAnimationFrame(hoverRafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      clearDeptGroup();
      for (const r of provRecords.values()) {
        r.topMat.dispose();
        r.sideMat.dispose();
        r.edgeMat.dispose();
      }
      seaGrid.geometry.dispose();
      if (Array.isArray(seaGrid.material)) {
        seaGrid.material.forEach((m) => m.dispose());
      } else {
        seaGrid.material.dispose();
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      controls.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, [continentalGeo, departamentosGeo, dataById, deptById, prodById, projectCoord]);

  // Re-proyectar inmediatamente cuando cambia el conjunto de descriptores React o al volver del Mapa real al 3D
  useEffect(() => {
    if (!showRealMap) {
      engineRef.current?.requestRender();
      engineRef.current?.projectOverlaysNow();
    }
  }, [overlayDescriptors, showRealMap]);

  useEffect(() => {
    const eng = engineRef.current as unknown as { controls?: OrbitControls } | null;
    if (!eng?.controls) return;
    if (!isCoarsePointer) {
      eng.controls.enableRotate = true;
      eng.controls.enablePan = true;
      return;
    }
    const interactiveTouch = selectedId !== null || touchFreeOrbit;
    eng.controls.enableRotate = interactiveTouch;
    eng.controls.enablePan = interactiveTouch;
  }, [isCoarsePointer, selectedId, touchFreeOrbit]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || showRealMap) return;
    let hintTimer: number | undefined;

    const onWheel = (e: WheelEvent) => {
      const eng = engineRef.current;
      if (!eng) return;

      if (e.ctrlKey || e.metaKey || wheelUnlocked || isFullscreen) {
        e.preventDefault();
        const factor = Math.exp(-e.deltaY * 0.0022);
        eng.zoomSmoothBy(factor);
        return;
      }

      setWheelHint(true);
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => setWheelHint(false), 2100);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(hintTimer);
      el.removeEventListener('wheel', onWheel);
    };
  }, [wheelUnlocked, isFullscreen, showRealMap]);

  // Gestor multitáctil en captura para mobile: 2 dedos hacen pinch-zoom + pan aunque pisen etiquetas, sin pointercancel
  useEffect(() => {
    const el = stageRef.current;
    if (!el || showRealMap) return;

    let pinchPrev: TouchPairMetrics | null = null;
    let isPinching = false;
    const scrollCtrl = createScrollPassthroughController();

    const setLabelsInteractive = (enabled: boolean) => {
      const layer = labelsOverlayRef.current;
      if (!layer) return;
      if (enabled) layer.classList.remove('pointer-events-none-children');
      else layer.classList.add('pointer-events-none-children');
    };

    const stopPinch = () => {
      if (!isPinching) return;
      isPinching = false;
      pinchPrev = null;
      suppressTapUntilRef.current = performance.now() + 340;
      setLabelsInteractive(true);
      const eng = engineRef.current as unknown as { controls?: OrbitControls } | null;
      if (eng?.controls) eng.controls.enabled = true;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        scrollCtrl.cancel();
        isPinching = true;
        suppressTapUntilRef.current = performance.now() + 380;
        pinchPrev = getTouchPairMetrics(e.touches);
        setLabelsInteractive(false);
        const eng = engineRef.current as unknown as { controls?: OrbitControls } | null;
        if (eng?.controls) eng.controls.enabled = false;
        return;
      }

      if (
        e.touches.length === 1 &&
        isCoarsePointer &&
        selectedId === null &&
        !touchFreeOrbit &&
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
          setLabelsInteractive(false);
          const eng = engineRef.current as unknown as { controls?: OrbitControls } | null;
          if (eng?.controls) eng.controls.enabled = false;
          return;
        }
        const factor = cur.dist / pinchPrev.dist;
        const dx = cur.midX - pinchPrev.midX;
        const dy = cur.midY - pinchPrev.midY;
        pinchPrev = cur;
        engineRef.current?.pinchZoomAndPan(factor, dx, dy);
        return;
      }

      if (e.touches.length === 1 && isCoarsePointer && selectedId === null && !touchFreeOrbit && !isPinching) {
        const scrolled = scrollCtrl.onTouchMove(e.touches[0]!);
        if (scrolled && e.cancelable) {
          e.preventDefault();
          suppressTapUntilRef.current = performance.now() + 260;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        stopPinch();
      }
      if (e.touches.length === 0) {
        scrollCtrl.onTouchEnd();
      }
    };

    const onTouchCancel = () => {
      stopPinch();
      scrollCtrl.cancel();
    };

    el.addEventListener('touchstart', onTouchStart, { capture: true, passive: false });
    el.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
    el.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
    el.addEventListener('touchcancel', onTouchCancel, { capture: true, passive: true });
    return () => {
      stopPinch();
      scrollCtrl.cancel();
      el.removeEventListener('touchstart', onTouchStart, true);
      el.removeEventListener('touchmove', onTouchMove, true);
      el.removeEventListener('touchend', onTouchEnd, true);
      el.removeEventListener('touchcancel', onTouchCancel, true);
    };
  }, [showRealMap, isCoarsePointer, selectedId, touchFreeOrbit]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.syncDeptLayer();
    eng.syncStylesAndTargets();
  }, [selectedId, showAllDeptos, provinceShard]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.syncStylesAndTargets();
  }, [selectedDeptId, selectedPlantaId, activeProductId]);

  // Evita reiniciar flyTo cuando llega provinceShard si ya estamos viendo la provincia completa
  const lastFlyKeyRef = useRef<string>('');
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const flyKey = selectedDeptId ? `d:${selectedDeptId}:${Boolean(eng.deptRecords.has(selectedDeptId))}` : `p:${selectedId ?? 'ar'}`;
    if (lastFlyKeyRef.current === flyKey) return;
    lastFlyKeyRef.current = flyKey;

    const drawerShiftX = (dist: number) =>
      typeof window !== 'undefined' && window.innerWidth >= 1024 ? dist * 0.145 : 0;

    if (selectedDeptId) {
      const deptInfo = deptById.get(selectedDeptId);
      const deptPolar = deptInfo && deptInfo.plantas.length >= 2 ? 24 : 45;
      const rec = eng.deptRecords.get(selectedDeptId);
      if (rec) {
        const bw = Math.max(0.22, rec.bounds[1][0] - rec.bounds[0][0]);
        const bz = Math.max(0.22, rec.bounds[1][1] - rec.bounds[0][1]);
        const span = Math.max(bw, bz);
        const dist = THREE.MathUtils.clamp(span * 2.35, 2.2, 5.4);
        eng.flyTo([rec.centroid[0] + drawerShiftX(dist), 0.45, rec.centroid[1]], dist, deptPolar, -7);
        return;
      }
      const feat = departamentosGeo.features.find((f) => f.properties.id === selectedDeptId);
      if (feat) {
        const built = computeGeoBounds2D(`dept-${selectedDeptId}`, feat.geometry, projectCoord);
        if (built) {
          const span = Math.max(built.bounds[1][0] - built.bounds[0][0], built.bounds[1][1] - built.bounds[0][1]);
          const dist = THREE.MathUtils.clamp(span * 2.35, 2.2, 5.4);
          eng.flyTo([built.centroid[0] + drawerShiftX(dist), 0.45, built.centroid[1]], dist, deptPolar, -7);
          return;
        }
      }
    }

    if (selectedId) {
      if (selectedId === '02') {
        const cabaW = projectWorld(-58.44, -34.61);
        if (cabaW) {
          eng.flyTo([cabaW[0] + drawerShiftX(2.9), 0.4, cabaW[1]], 2.9, 44, -5);
          return;
        }
      }
      const rec = eng.provRecords.get(selectedId);
      if (rec) {
        const bw = Math.max(0.6, rec.bounds[1][0] - rec.bounds[0][0]);
        const bz = Math.max(0.6, rec.bounds[1][1] - rec.bounds[0][1]);
        const cx = (rec.bounds[0][0] + rec.bounds[1][0]) * 0.5;
        const cz = (rec.bounds[0][1] + rec.bounds[1][1]) * 0.5;
        const span = Math.max(bw, bz);
        const isNarrow = typeof window !== 'undefined' && window.innerWidth < 640;
        const dist = isNarrow
          ? THREE.MathUtils.clamp(span * 2.15, 4.6, 15.5)
          : THREE.MathUtils.clamp(span * 2.45, 5.0, 17.5);
        eng.flyTo([cx + drawerShiftX(dist), 0.25, cz], dist, isNarrow ? 36 : 41, -6);
        return;
      }
    }

    eng.flyTo(NATIONAL_TARGET, NATIONAL_DIST, NATIONAL_POLAR_DEG, NATIONAL_AZIM_DEG);
  }, [selectedId, selectedDeptId, provinceShard, departamentosGeo, deptById, projectCoord, projectWorld]);

  // Re-centrado explícito cuando el usuario regresa hacia arriba al mapa desde secciones inferiores
  useEffect(() => {
    const onRecenter = () => {
      const eng = engineRef.current;
      if (!eng) return;
      lastFlyKeyRef.current = 'p:ar';
      eng.flyTo(NATIONAL_TARGET, NATIONAL_DIST, NATIONAL_POLAR_DEG, NATIONAL_AZIM_DEG);
    };
    window.addEventListener('atlas:recenter-map', onRecenter);
    return () => window.removeEventListener('atlas:recenter-map', onRecenter);
  }, []);

  const showPinTooltip = useCallback(
    (e: React.MouseEvent, title: string, subtitle: string, accent: string) => {
      if (isCoarsePointer) return;
      const tip = tooltipElRef.current;
      const stage = stageRef.current;
      if (!tip || !stage) return;
      const rect = stage.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const tx = Math.min(lx + 16, Math.max(12, rect.width - 252));
      const ty = Math.max(52, ly - 18);
      if (tooltipDotRef.current) tooltipDotRef.current.style.backgroundColor = accent;
      if (tooltipTitleRef.current) tooltipTitleRef.current.textContent = title;
      if (tooltipSubRef.current) tooltipSubRef.current.textContent = subtitle;
      if (tooltipActionRef.current) tooltipActionRef.current.style.display = 'none';
      tip.style.transform = `translate3d(${tx.toFixed(0)}px, ${ty.toFixed(0)}px, 0)`;
      tip.style.display = 'block';
    },
    [isCoarsePointer]
  );

  const hidePinTooltip = useCallback(() => {
    const tip = tooltipElRef.current;
    if (tip) tip.style.display = 'none';
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  }, []);

  const handleRealBackToProvincia = useCallback(() => onSelectDepartamento(null), [onSelectDepartamento]);
  const handleRealBackToNacional = useCallback(() => onSelectProvincia(null), [onSelectProvincia]);
  const handleSwitchTo3DRelief = useCallback(() => setRealMapOverride('force-3d'), []);

  // Liberar Rueda libre con Escape (AGENTS.md §5)
  useEffect(() => {
    if (!wheelUnlocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWheelUnlocked(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wheelUnlocked]);

  return (
    <div
      ref={stageRef}
      className={`relative flex w-full items-center justify-center overflow-hidden bg-[#EEF5FC] ${isFullscreen
        ? 'h-[100dvh]'
        : fullBleed
          ? showRealMap
            ? 'h-auto min-h-[460px] md:h-full'
            : selectedId !== null
              ? 'h-[330px] sm:h-[480px] md:h-full'
              : 'h-[385px] sm:h-[520px] md:h-full'
          : showRealMap
            ? 'h-auto sm:h-[600px] lg:h-[min(660px,calc(100dvh-235px))]'
            : 'h-[380px] sm:h-[600px] lg:h-[min(660px,calc(100dvh-235px))]'
        }`}
    >
      <div className={showRealMap ? 'pointer-events-none invisible absolute inset-0' : 'relative h-full w-full'}>
        <canvas
          ref={canvasRef}
          aria-label="Mapa 3D interactivo de provincias, localidades y plantas industriales de Argentina"
          className="block h-full w-full"
          style={{
            touchAction:
              isCoarsePointer && selectedId === null && !touchFreeOrbit ? 'pan-y' : 'none',
          }}
        />

        {/* Conectores vectoriales ultralivianos actualizados directo en DOM a 60 fps */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          {overlayDescriptors
            .filter((d) => d.kind === 'plant' || d.kind === 'plant-cluster' || d.kind === 'caba')
            .map((d) => (
              <g key={`ldr-${d.key}`}>
                <line
                  ref={(el) => {
                    if (el) leaderLineElsRef.current.set(d.key, el);
                    else leaderLineElsRef.current.delete(d.key);
                  }}
                  stroke={d.isSelected ? d.accent : '#0C1D33'}
                  strokeWidth={d.kind === 'plant' || d.kind === 'plant-cluster' ? 1.35 : 1}
                  strokeDasharray={d.kind === 'caba' ? '3 2.5' : undefined}
                  opacity={0.7}
                  style={{ display: 'none' }}
                />
                <circle
                  ref={(el) => {
                    if (el) leaderDotElsRef.current.set(d.key, el);
                    else leaderDotElsRef.current.delete(d.key);
                  }}
                  r={d.kind === 'plant' || d.kind === 'plant-cluster' ? 3.5 : 2.6}
                  fill={d.accent}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  style={{ display: 'none' }}
                />
              </g>
            ))}
        </svg>

        {/* Capa de emblemas y etiquetas proyectadas por GPU (translate3d) sin re-renders React */}
        <div
          ref={labelsOverlayRef}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {overlayDescriptors.map((lbl) => {
            const bindLabelRef = (el: HTMLElement | null) => {
              if (el) labelElsRef.current.set(lbl.key, el);
              else labelElsRef.current.delete(lbl.key);
            };

            if (lbl.kind === 'dept-context') {
              return (
                <div
                  key={lbl.key}
                  ref={bindLabelRef}
                  style={{ visibility: 'hidden', willChange: 'transform' }}
                  className="absolute left-0 top-0 inline-flex items-center gap-1 whitespace-nowrap rounded-sm bg-stone-surface/80 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted/90"
                >
                  <span className="h-1 w-1 rounded-full bg-ink-muted/60" />
                  <span>{lbl.title}</span>
                </div>
              );
            }

            if (lbl.kind === 'plant-cluster' && lbl.planta) {
              const count = lbl.clusterCount ?? 1;
              const isMulti = count >= 2;
              const tipSubtitle = isMulti
                ? `${count} fábricas registradas · Click para mapa real`
                : `1 fábrica · ${shortEmpresaOrPlanta(lbl.planta)}`;

              if (lbl.compactCluster) {
                return (
                  <button
                    key={lbl.key}
                    ref={bindLabelRef}
                    type="button"
                    aria-label={
                      isMulti
                        ? `${lbl.title}, ${count} fábricas`
                        : `${lbl.title}, ${shortEmpresaOrPlanta(lbl.planta)}`
                    }
                    onMouseEnter={(e) => showPinTooltip(e, lbl.title, tipSubtitle, lbl.accent)}
                    onMouseMove={(e) => showPinTooltip(e, lbl.title, tipSubtitle, lbl.accent)}
                    onMouseLeave={hidePinTooltip}
                    onClick={(e) => {
                      e.stopPropagation();
                      hidePinTooltip();
                      if (!isMulti && !lbl.isNeighbor) {
                        onSelectPlanta(lbl.planta!);
                      } else if (lbl.deptId) {
                        onSelectDepartamento(lbl.deptId);
                      } else {
                        onSelectProvincia(lbl.provId);
                      }
                    }}
                    style={{ visibility: 'hidden', willChange: 'transform' }}
                    className={`group pointer-events-auto absolute left-0 top-0 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border bg-white/96 p-0.5 transition-colors duration-150 ${lbl.isNeighbor
                      ? 'border-rule text-ink/85 shadow-xs hover:z-20 hover:border-cobalt'
                      : 'border-cobalt/45 text-ink shadow-sm hover:z-20 hover:border-cobalt'
                      }`}
                  >
                    <CompanyLogo
                      empresaId={lbl.planta.empresa_id}
                      empresaNombre={lbl.planta.empresaNombre}
                      size="sm"
                      accentColor={lbl.accent}
                      fallbackIconId={lbl.iconoId}
                      eager
                    />
                    {isMulti && (
                      <span className="absolute -right-1.5 -top-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-cobalt px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white tabular-nums">
                        {count}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <button
                  key={lbl.key}
                  ref={bindLabelRef}
                  type="button"
                  aria-label={
                    isMulti
                      ? `${lbl.title}, ${count} fábricas`
                      : `${lbl.title}, ${shortEmpresaOrPlanta(lbl.planta)}`
                  }
                  onMouseEnter={(e) => showPinTooltip(e, lbl.title, tipSubtitle, lbl.accent)}
                  onMouseLeave={hidePinTooltip}
                  onClick={(e) => {
                    e.stopPropagation();
                    hidePinTooltip();
                    if (!isMulti && !lbl.isNeighbor) {
                      onSelectPlanta(lbl.planta!);
                    } else if (lbl.deptId) {
                      onSelectDepartamento(lbl.deptId);
                    } else {
                      onSelectProvincia(lbl.provId);
                    }
                  }}
                  style={{ visibility: 'hidden', willChange: 'transform' }}
                  className={`group pointer-events-auto absolute left-0 top-0 inline-flex cursor-pointer items-center gap-1.5 rounded-sm border text-left transition-colors duration-150 ${
                    isCompactStage ? 'px-1.5 py-0.5 pr-2' : 'p-1 pr-2'
                  } ${lbl.isNeighbor
                    ? 'border-rule/90 bg-white/94 text-ink/85 shadow-xs hover:border-cobalt hover:bg-cobalt hover:text-white'
                    : 'border-cobalt/35 bg-white/98 text-ink shadow-sm hover:border-cobalt hover:bg-cobalt hover:text-white'
                    }`}
                >
                  <span className="flex items-center -space-x-1">
                    <CompanyLogo
                      empresaId={lbl.planta.empresa_id}
                      empresaNombre={lbl.planta.empresaNombre}
                      size={isCompactStage ? 'xs' : 'sm'}
                      accentColor={lbl.accent}
                      fallbackIconId={lbl.iconoId}
                      eager
                    />
                    {lbl.secondaryPlanta && (
                      <span className="rounded-sm ring-1 ring-white">
                        <CompanyLogo
                          empresaId={lbl.secondaryPlanta.empresa_id}
                          empresaNombre={lbl.secondaryPlanta.empresaNombre}
                          size="sm"
                          accentColor={lbl.accent}
                          fallbackIconId={lbl.iconoId}
                          eager
                        />
                      </span>
                    )}
                  </span>
                  <span className="max-w-[104px] truncate text-[11px] font-medium leading-none">
                    {lbl.title}
                  </span>
                  {isMulti && (
                    <span className="rounded-sm bg-cobalt px-1.5 py-0.5 text-[10.5px] font-semibold leading-none text-white tabular-nums group-hover:bg-white group-hover:text-cobalt">
                      {count}
                    </span>
                  )}
                </button>
              );
            }

            if (lbl.kind === 'plant' && lbl.planta) {
              if (lbl.compactPin) {
                return (
                  <button
                    key={lbl.key}
                    ref={bindLabelRef}
                    type="button"
                    title={`${lbl.title} · ${lbl.specialty ?? lbl.planta.localidad}`}
                    aria-label={`${lbl.title}, ${lbl.specialty ?? lbl.planta.localidad}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPlanta(lbl.planta!);
                    }}
                    style={{
                      visibility: 'hidden',
                      willChange: 'transform',
                      borderColor: lbl.accent,
                    }}
                    className="bencho-press pointer-events-auto absolute left-0 top-0 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border-2 bg-white/98 p-0.5 shadow-[0_6px_16px_rgba(12,29,51,0.18)] transition-transform duration-150 hover:scale-110"
                  >
                    <CompanyLogo
                      empresaId={lbl.planta.empresa_id}
                      empresaNombre={lbl.planta.empresaNombre}
                      size="sm"
                      accentColor={lbl.accent}
                      fallbackIconId={lbl.iconoId}
                      eager
                    />
                  </button>
                );
              }

              return (
                <button
                  key={lbl.key}
                  ref={bindLabelRef}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPlanta(lbl.planta!);
                  }}
                  style={{ visibility: 'hidden', willChange: 'transform' }}
                  className={`group pointer-events-auto absolute left-0 top-0 inline-flex cursor-pointer items-center gap-2 rounded-md border p-1 pr-2.5 text-left transition-colors duration-150 ${lbl.isSelected
                    ? 'border-cobalt bg-cobalt text-white shadow-lg ring-2 ring-white'
                    : 'border-rule bg-white/96 text-ink shadow-[0_6px_16px_rgba(12,29,51,0.14)] hover:border-cobalt hover:bg-cobalt hover:text-white'
                    }`}
                >
                  <CompanyLogo
                    empresaId={lbl.planta.empresa_id}
                    empresaNombre={lbl.planta.empresaNombre}
                    size="sm"
                    accentColor={lbl.accent}
                    fallbackIconId={lbl.iconoId}
                    eager
                  />
                  <span className="flex items-center gap-1.5 whitespace-nowrap leading-none">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: lbl.isSelected ? '#FFFFFF' : lbl.accent }}
                    />
                    <span className="text-[11.5px] font-semibold tracking-[-0.01em]">{lbl.title}</span>
                    {lbl.specialty && (
                      <span
                        className={`text-[10px] font-medium ${lbl.isSelected ? 'text-white/85' : 'text-ink-muted group-hover:text-white/85'
                          }`}
                      >
                        · {lbl.specialty}
                      </span>
                    )}
                  </span>
                </button>
              );
            }

            if (lbl.kind === 'dept-active') {
              return (
                <button
                  key={lbl.key}
                  ref={bindLabelRef}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (lbl.deptId) onSelectDepartamento(selectedDeptId === lbl.deptId ? null : lbl.deptId);
                  }}
                  style={{ visibility: 'hidden', willChange: 'transform' }}
                  className={`pointer-events-auto absolute left-0 top-0 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[10.5px] font-semibold shadow-xs transition-colors duration-150 ${lbl.isSelected
                    ? 'border-white bg-cobalt text-white shadow-md'
                    : 'border-rule bg-stone-surface/95 text-ink hover:border-cobalt hover:bg-cobalt hover:text-white'
                    }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white"
                    style={{ backgroundColor: lbl.accent }}
                  />
                  <span className="whitespace-nowrap">{lbl.title}</span>
                  {lbl.badgeCount !== undefined && lbl.badgeCount > 1 && (
                    <span
                      className="rounded-xs px-1 py-0.2 text-[9.5px] font-semibold text-white tabular-nums"
                      style={{ backgroundColor: lbl.accent }}
                    >
                      {lbl.badgeCount}
                    </span>
                  )}
                </button>
              );
            }

            return (
              <button
                key={lbl.key}
                ref={bindLabelRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProvincia(lbl.provId);
                }}
                style={{ visibility: 'hidden', willChange: 'transform' }}
                className="pointer-events-auto absolute left-0 top-0 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rule bg-stone-surface/95 px-2 py-0.5 text-[11px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: lbl.accent }}
                />
                <span className="whitespace-nowrap">{lbl.title}</span>
                {lbl.badgeCount !== undefined && lbl.badgeCount > 0 && (
                  <span className="rounded-xs bg-cobalt px-1 text-[9.5px] font-semibold text-white tabular-nums">
                    +{lbl.badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {wheelHint && (
          <div className="pointer-events-none absolute bottom-14 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-cobalt/40 bg-[#0C1D33]/94 px-3 py-1.5 text-[12px] font-medium text-white shadow-md">
            Usá Ctrl + rueda para acercar o activá Rueda libre (Z) a la derecha
          </div>
        )}

        {isCoarsePointer && selectedId === null && (
          <button
            type="button"
            onClick={() => setTouchFreeOrbit((v) => !v)}
            className={`bencho-press absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium shadow-xs ${touchFreeOrbit
              ? 'border-cobalt bg-cobalt text-white'
              : 'border-rule bg-white/95 text-ink'
              }`}
          >
            <MousePointerClick className="h-3.5 w-3.5" />
            <span>{touchFreeOrbit ? 'Giro 3D libre (1 dedo)' : '2 dedos: zoom · giro 3D'}</span>
          </button>
        )}

        {/* Escala coroplética limpia abajo a la izquierda en vista nacional */}
        {selectedId === null && !isCoarsePointer && (
          <div className="pointer-events-none absolute bottom-5 left-5 z-20 flex items-center gap-2.5 rounded-lg border border-rule/90 bg-white px-3.5 py-2 text-[12px] text-ink-muted shadow-xs">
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
                <span>{prodById.get(activeProductId)?.nombre ?? activeProductId}</span>
              </span>
            ) : (
              <>
                <span>Menor</span>
                <span
                  aria-hidden="true"
                  className="h-2 w-16 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #DCEBF8 0%, #86B4DF 52%, #1C4B84 100%)',
                  }}
                />
                <span>Mayor</span>
              </>
            )}
          </div>
        )}

        <div
          className={`absolute bottom-3 z-20 flex flex-col gap-1.5 transition-[right] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] sm:bottom-5 ${selectedId !== null
            ? 'right-3 sm:right-4 lg:right-[442px] xl:right-[470px]'
            : 'right-3 sm:right-6'
            }`}
        >
          <button
            type="button"
            onClick={() => engineRef.current?.zoomSmoothBy(1.42)}
            aria-label="Acercar cámara 3D"
            title="Acercar"
            className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.zoomSmoothBy(1 / 1.42)}
            aria-label="Alejar cámara 3D"
            title="Alejar"
            className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.resetNorthTilt()}
            aria-label="Enderezar norte e inclinación 3D"
            title="Enderezar norte e inclinación"
            className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
          >
            <Compass ref={compassIconRef} className="h-4 w-4 transition-transform duration-100" />
          </button>
          {!isCoarsePointer && (
            <button
              type="button"
              aria-label={wheelUnlocked ? 'Desactivar zoom directo con rueda' : 'Activar zoom directo con rueda'}
              aria-pressed={wheelUnlocked}
              onClick={() => setWheelUnlocked((v) => !v)}
              title={wheelUnlocked ? 'Rueda libre activa (Esc libera)' : 'Activar zoom directo con rueda'}
              className={`bencho-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border text-[10px] font-semibold shadow-xs transition-colors duration-150 ${wheelUnlocked
                ? 'border-cobalt bg-cobalt text-white'
                : 'border-rule bg-white text-ink hover:border-cobalt hover:bg-cobalt hover:text-white'
                }`}
            >
              Z
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver mapa 3D en pantalla completa'}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            className="bencho-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
          </button>
          {(selectedId !== null || selectedDeptId !== null) && (
            <button
              type="button"
              onClick={() => onSelectProvincia(null)}
              aria-label="Volver al mapa completo de Argentina"
              title="Volver al país completo"
              className="bencho-press hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-cobalt bg-cobalt text-white shadow-xs transition-colors duration-150 hover:bg-[#0B5688] sm:flex"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        {selectedId !== null && (
          <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5 sm:bottom-5 sm:left-5">
            <button
              type="button"
              onClick={() => onSelectProvincia(null)}
              className="bencho-press cursor-pointer rounded-md border border-cobalt bg-cobalt px-3 py-1.5 text-[12.5px] font-medium text-white shadow-xs transition-colors duration-150 hover:bg-[#0B5688]"
            >
              ← País completo
            </button>
            {selectedDeptId !== null && dataById.get(selectedId) && (
              <button
                type="button"
                onClick={() => onSelectDepartamento(null)}
                className="bencho-press cursor-pointer rounded-md border border-rule bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:bg-cobalt hover:text-white"
              >
                ← {dataById.get(selectedId)!.provincia.nombre}
              </button>
            )}
            {selectedDeptId === null && (dataById.get(selectedId)?.plantas.length ?? 0) >= 2 && (
              <button
                type="button"
                onClick={() => setShowAllPlantLabels((v) => !v)}
                aria-pressed={showAllPlantLabels}
                className={`bencho-press hidden cursor-pointer items-center rounded-md border px-2.5 py-1.5 text-[12px] font-medium shadow-xs transition-colors duration-150 sm:inline-flex ${showAllPlantLabels
                  ? 'border-ochre-metal bg-ochre-metal text-white'
                  : 'border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt'
                  }`}
              >
                {showAllPlantLabels ? 'Solo logos' : 'Ver nombres'}
              </button>
            )}
            {selectedDeptInfo && selectedDeptInfo.plantas.length > 0 && (
              <button
                type="button"
                onClick={() => setRealMapOverride('force-real')}
                className="bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink shadow-xs transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Mapa real</span>
              </button>
            )}
            {loadingShard && (
              <span className="pointer-events-none rounded-md border border-rule bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-ink-muted shadow-xs">
                Cargando partidos...
              </span>
            )}
          </div>
        )}

        {/* Tarjeta flotante contextual blanca (imperativa con translate3d, 0 re-renders React) */}
        <div
          ref={tooltipElRef}
          style={{
            left: 0,
            top: 0,
            willChange: 'transform',
            display: 'none',
          }}
          className="atlas-surface-panel pointer-events-none absolute z-30 w-56 rounded-xl bg-white px-4 py-3 text-ink"
        >
          <div className="flex items-center gap-2">
            <span
              ref={tooltipDotRef}
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: '#0E6BA8' }}
            />
            <p ref={tooltipTitleRef} className="truncate text-[14.5px] font-semibold text-ink" />
          </div>
          <p ref={tooltipSubRef} className="mt-1 text-[13px] leading-snug text-ink-muted tabular-nums" />
          <p ref={tooltipActionRef} className="mt-1.5 text-[13px] font-medium text-cobalt" />
        </div>

        {contextLost && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-stone-surface/95 p-6 text-center">
            <p className="font-display text-[17px] font-normal text-ink">
              El navegador pausó la aceleración 3D del mapa
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bencho-press cursor-pointer rounded-sm bg-cobalt px-4 py-2 text-[13px] font-medium text-white hover:bg-[#0B5688]"
            >
              Reactivar escena 3D
            </button>
          </div>
        )}
      </div>

      {showRealMap && selectedDeptInfo && (
        <div className="relative z-30 w-full sm:h-full">
          <Suspense
            fallback={
              <div className="flex h-[420px] w-full items-center justify-center bg-sea-basin text-[13px] font-medium text-ink-muted sm:h-full">
                Cargando mapa real del partido...
              </div>
            }
          >
            <LazyDepartmentRealMapStage
              fullBleed={fullBleed}
              departamento={selectedDeptInfo}
              departamentosGeo={departamentosGeo}
              provinceShard={provinceShard}
              plantas={selectedDeptInfo.plantas}
              productos={productos}
              selectedPlantaId={selectedPlantaId}
              activeProductId={activeProductId}
              onSelectPlanta={onSelectPlanta}
              onBackToProvincia={handleRealBackToProvincia}
              onBackToNacional={handleRealBackToNacional}
              onSwitchTo3DRelief={handleSwitchTo3DRelief}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
});

export default ArgentinaMap3DStage;
