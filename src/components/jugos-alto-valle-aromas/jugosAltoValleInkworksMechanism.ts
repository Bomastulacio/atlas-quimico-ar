/**
 * Mecanismo 3D completo de la cadena de jugos concentrados y aromas del Alto Valle (Río Negro / Neuquén):
 * Recepción, lavado y prensado de pomáceas -> Maceración enzimática (pectinasas) y Ultrafiltración ->
 * Columna de stripping y recuperación de aromas volátiles (1:150) -> Evaporación multiefecto al vacío (70 °Brix) ->
 * Estandarización, tambores asépticos y cámara frigorífica de despacho.
 *
 * Construido según la skill `atlas-bocetos-proceso` sobre `src/lib/inkworks-kit.ts`.
 */
import * as THREE from 'three';
import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type {
  AnatomyCalloutMeta,
  MechanismModel3D,
  OverviewCameraDef3D,
  ProcessPhaseDef3D,
} from '../ProcessAnatomy3DPlayer';

export const JUGOS_CYCLE_DEG = 360;

export const JUGOS_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Lavado, molienda y prensado de fruta',
    short: 'Prensado',
    pasoId: 'jugos-p1-lavado-molienda-prensado',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-5.1, 1.25, 0.2],
    cameraDir: [3.1, 3.4, 7.6],
    cameraRadius: 3.3,
    summary:
      'Manzanas y peras del Alto Valle ingresan al lavador hidráulico, pasan por molino de martillos y son exprimidas en prensas de banda o hidráulicas (~6,9 kg de manzana por kg de concentrado 70 °Brix), separando jugo turbio crudo y orujo húmedo.',
    inputLabel: 'Manzanas y peras de industria (Alto Valle, Río Negro y Neuquén)',
    machineAction: 'Lavado por inmersión, molienda en martillos y prensa de banda',
    outputLabel: 'Jugo turbio crudo (10-14 °Brix) + orujo húmedo de pomáceas',
    tempDisplay: '15-25 °C',
    tempC: 20,
  },
  {
    index: 1,
    code: '02',
    name: 'Maceración con pectinasas y ultrafiltración',
    short: 'Enzimas y UF',
    pasoId: 'jugos-p2-maceracion-pectinasas-uf',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [-1.45, 1.25, 0.15],
    cameraDir: [2.6, 3.3, 7.4],
    cameraRadius: 3.15,
    summary:
      'En cubas térmicas a 45-50 °C, las enzimas pectinasas hidrolizan las pectinas naturales para reducir la viscosidad. Luego, módulos de ultrafiltración (UF) por membranas remueven coloides y almidón obteniendo jugo brillante libre de partículas.',
    inputLabel: 'Jugo turbio crudo + complejos enzimáticos de pectinasas',
    machineAction: 'Reactor enzimático agitado (45-50 °C) + membranas UF tangenciales',
    outputLabel: 'Jugo clarificado brillante + retenido coloidal',
    tempDisplay: '45-50 °C',
    tempC: 48,
  },
  {
    index: 2,
    code: '03',
    name: 'Stripping y recuperación de aromas volátiles',
    short: 'Aromas 1:150',
    pasoId: 'jugos-p3-stripping-aromas-volatiles',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [1.55, 1.35, 0.2],
    cameraDir: [2.3, 3.2, 7.3],
    cameraRadius: 3.05,
    summary:
      'Antes de concentrar, una columna de agotamiento rápido (stripping) y rectificación separa los ésteres, alcoholes y aldehídos volátiles del jugo y los condensa como esencia aromática natural 1:150 sin degradación térmica.',
    inputLabel: 'Jugo clarificado rico en ésteres y alcoholes volátiles',
    machineAction: 'Columna de stripping por vapor + condensador fraccionado de esencia',
    outputLabel: 'Jugo desaromatizado + aroma natural concentrado (1:150)',
    tempDisplay: '90-98 °C',
    tempC: 94,
  },
  {
    index: 3,
    code: '04',
    name: 'Evaporación multiefecto al vacío (70 °Brix)',
    short: 'Evaporación 70 °Bx',
    pasoId: 'jugos-p4-evaporacion-multiefecto-brix',
    startDeg: 216,
    endDeg: 294,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [4.1, 1.35, 0.15],
    cameraDir: [2.6, 3.3, 7.4],
    cameraRadius: 3.15,
    summary:
      'El jugo desaromatizado circula por evaporadores de película descendente en múltiples efectos bajo vacío profundo (0,10-0,35 bar, 45-68 °C), eliminando agua condensada hasta alcanzar 70-71 °Brix sin pardeamiento Maillard.',
    inputLabel: 'Jugo desaromatizado (~12 °Brix) + vapor de calefacción',
    machineAction: 'Tren evaporador multiefecto de película descendente al vacío',
    outputLabel: 'Jugo concentrado (70-71 °Brix) + condensado vegetal',
    tempDisplay: '45-68 °C',
    tempC: 58,
  },
  {
    index: 4,
    code: '05',
    name: 'Estandarización, tambores y cámara fría',
    short: 'Despacho 70 °Bx',
    pasoId: 'jugos-p5-estandarizacion-frio-despacho',
    startDeg: 294,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [6.3, 1.1, 0.25],
    cameraDir: [3.1, 3.1, 6.8],
    cameraRadius: 2.95,
    summary:
      'El concentrado enfriado se estandariza en °Brix y acidez (con eventual reincorporación de aroma), se envasa en tambores asépticos de 200 L o bins y se conserva en cámara frigorífica (0-4 °C) para exportación (HS 2009.79 / 2009.89).',
    inputLabel: 'Jugo concentrado 70 °Brix + fracción aromática natural',
    machineAction: 'Tanque mezclador refrigerado + llenado aséptico y estiba en frío',
    outputLabel: 'Tambores 200 L de jugo concentrado 70 °Brix y viales de aroma',
    tempDisplay: '0-4 °C',
    tempC: 2,
  },
];

export const JUGOS_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.3, 1.25, 0.1],
  dir: [4.2, 4.0, 9.2],
  radius: 5.3,
  worldBox: [
    [-7.8, -0.4, -2.8],
    [7.8, 3.8, 2.8],
  ],
};

export const JUGOS_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  {
    n: 1,
    name: 'Tolva de recepción y lavado',
    description: 'Manzanas y peras del Alto Valle ingresan a baño hidráulico de limpieza.',
    phaseIndex: 0,
  },
  {
    n: 2,
    name: 'Prensa de banda en corte',
    description: 'Extrae el jugo turbio crudo a alta presión separando fibra sólida.',
    phaseIndex: 0,
  },
  {
    n: 3,
    name: 'Silo de orujo húmedo',
    description: 'Recibe el orujo prensado destinado a subproductos o aprovechamiento energético.',
    phaseIndex: 0,
  },
  {
    n: 4,
    name: 'Reactor enzimático (pectinasas)',
    description: 'Hidrólisis de pectinas a 45-50 °C que reduce viscosidad y facilita la clarificación.',
    phaseIndex: 1,
  },
  {
    n: 5,
    name: 'Módulo de ultrafiltración (UF)',
    description: 'Membranas tangenciales que retienen coloides y dejan un permeado cristalino.',
    phaseIndex: 1,
  },
  {
    n: 6,
    name: 'Columna de stripping de aromas',
    description: 'Separa en segundos los ésteres y alcoholes volátiles antes de la evaporación.',
    phaseIndex: 2,
  },
  {
    n: 7,
    name: 'Condensador y tanque de esencia',
    description: 'Recupera aroma natural concentrado en relación aproximada 1:150.',
    phaseIndex: 2,
  },
  {
    n: 8,
    name: 'Cuerpos de evaporación multiefecto',
    description: 'Película descendente bajo vacío que concentra de ~12 a 70 °Brix a baja temperatura.',
    phaseIndex: 3,
  },
  {
    n: 9,
    name: 'Condensador barométrico y vacío',
    description: 'Mantiene 0,10-0,35 bar para evitar caramelización y recuperar condensado.',
    phaseIndex: 3,
  },
  {
    n: 10,
    name: 'Línea de jugo concentrado 70 °Brix',
    description: 'Corriente viscosa ámbar estable microbiológicamente por alta presión osmótica.',
    phaseIndex: 3,
  },
  {
    n: 11,
    name: 'Tanque de estandarización en frío',
    description: 'Ajusta °Brix, acidez málica y dosificación aséptica de aroma recuperado.',
    phaseIndex: 4,
  },
  {
    n: 12,
    name: 'Tambores asépticos de exportación',
    description: 'Envase en tambores de 200 L listos para despacho a cámara frigorífica (0-4 °C).',
    phaseIndex: 4,
  },
] as const;

export function buildJugosAltoValleMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, part, ghost, ghostRings, stream, M } = kit;

  const root = new T.Group();
  scene.add(root);

  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup);
  root.add(flowsGroup);

  const appleMat = kit.toon('#d6655a');
  const pearMat = kit.toon('#96c278');
  const pomaceMat = kit.toon('#c79f6b');
  const juiceAmberMat = kit.toon('#df963b', {
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    polygonOffset: false,
  });
  const clarifiedMat = kit.toon('#e8bc5c', {
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    polygonOffset: false,
  });
  const aromaMat = kit.toon('#f0cd67', {
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: false,
  });
  const drumBlueMat = kit.toon('#3a6fe2');

  /* =========================================================================
     0. PLATAFORMA DE PLANTA AGROINDUSTRIAL EN EL ALTO VALLE
     ========================================================================= */
  const receptionYard = part(new T.BoxGeometry(3.8, 0.24, 5.2), M.concreteDark);
  receptionYard.position.set(-5.9, -0.14, 0);
  root.add(receptionYard);

  const processSlab = part(new T.BoxGeometry(11.8, 0.28, 5.2), M.concrete);
  processSlab.position.set(1.9, -0.12, 0);
  root.add(processSlab);

  const plinth = part(new T.BoxGeometry(15.6, 0.14, 5.36), M.concreteDark);
  plinth.position.set(0, -0.32, 0);
  root.add(plinth);

  /* =========================================================================
     1. PASO 01: TOLVA DE FRUTA + LAVADOR + PRENSA EN CORTE + SILO DE ORUJO
     ========================================================================= */
  // Tolva de recepción con manzanas y peras
  const hopperGroup = new T.Group();
  hopperGroup.position.set(-6.35, 0.0, 0.35);
  root.add(hopperGroup);

  const hopperBase = part(new T.BoxGeometry(1.7, 0.36, 1.35), M.steel);
  hopperBase.position.set(0, 0.18, 0);
  hopperGroup.add(hopperBase);
  const hopperBody = part(new T.CylinderGeometry(0.95, 0.52, 0.95, 4), M.cobalt);
  hopperBody.rotation.y = Math.PI / 4;
  hopperBody.position.set(0, 0.84, 0);
  hopperGroup.add(hopperBody);

  // Frutas visibles en la boca de la tolva
  for (let i = 0; i < 6; i++) {
    const f = part(
      new T.SphereGeometry(0.14, 12, 10),
      i % 2 === 0 ? appleMat : pearMat,
      { edges: false }
    );
    f.position.set(-0.32 + (i % 3) * 0.32, 1.28 + (i > 2 ? 0.12 : 0), i > 2 ? -0.18 : 0.18);
    hopperGroup.add(f);
  }

  // Prensa de banda / hidráulica en corte
  const pressPos = new T.Vector3(-4.35, 0.02, 0.25);
  const pressBase = part(new T.BoxGeometry(1.95, 0.45, 1.3), M.steel);
  pressBase.position.set(pressPos.x, 0.24, pressPos.z);
  root.add(pressBase);

  const pressShell = ghost(new T.BoxGeometry(1.85, 1.25, 1.18));
  pressShell.position.set(pressPos.x, 1.1, pressPos.z);
  casingsGroup.add(pressShell);

  // Rodillos de prensado animados
  const pressRollers: THREE.Object3D[] = [];
  for (let i = 0; i < 3; i++) {
    const r = part(new T.CylinderGeometry(0.24, 0.24, 0.96, 16), M.alloy);
    r.rotation.x = Math.PI / 2;
    r.position.set(pressPos.x - 0.55 + i * 0.55, 1.05 + (i === 1 ? 0.14 : 0), pressPos.z);
    root.add(r);
    pressRollers.push(r);
  }

  // Silo lateral de orujo húmedo
  const pomaceSiloPos = new T.Vector3(-4.5, 0.02, -1.62);
  const pomaceBody = part(new T.CylinderGeometry(0.58, 0.58, 1.25, 18), pomaceMat);
  pomaceBody.position.set(pomaceSiloPos.x, 1.45, pomaceSiloPos.z);
  root.add(pomaceBody);
  const pomaceCone = part(new T.ConeGeometry(0.58, 0.55, 18), pomaceMat);
  pomaceCone.rotation.x = Math.PI;
  pomaceCone.position.set(pomaceSiloPos.x, 0.56, pomaceSiloPos.z);
  root.add(pomaceCone);
  const pomaceCap = part(new T.ConeGeometry(0.62, 0.38, 18), M.alloy);
  pomaceCap.position.set(pomaceSiloPos.x, 2.26, pomaceSiloPos.z);
  root.add(pomaceCap);

  /* =========================================================================
     2. PASO 02: REACTOR ENZIMÁTICO (PECTINASAS) + MÓDULOS ULTRAFILTRACIÓN (UF)
     ========================================================================= */
  const reactorPos = new T.Vector3(-2.05, 0.02, 0.2);
  const reactorSkirt = part(new T.CylinderGeometry(0.64, 0.68, 0.34, 20), M.dark);
  reactorSkirt.position.set(reactorPos.x, 0.19, reactorPos.z);
  root.add(reactorSkirt);

  const reactorShell = ghost(new T.CylinderGeometry(0.64, 0.64, 1.68, 20));
  reactorShell.position.set(reactorPos.x, 1.2, reactorPos.z);
  casingsGroup.add(reactorShell);

  const reactorLiquid = part(new T.CylinderGeometry(0.58, 0.58, 1.15, 18), juiceAmberMat, {
    edges: false,
    outline: false,
  });
  reactorLiquid.position.set(reactorPos.x, 0.94, reactorPos.z);
  root.add(reactorLiquid);

  const reactorTopCap = part(new T.CylinderGeometry(0.66, 0.66, 0.16, 20), M.emerald);
  reactorTopCap.position.set(reactorPos.x, 2.1, reactorPos.z);
  root.add(reactorTopCap);

  // Agitador vertical de pectinasas
  const agitatorShaft = new T.Group();
  agitatorShaft.position.set(reactorPos.x, 1.18, reactorPos.z);
  root.add(agitatorShaft);
  const shaftRod = part(new T.CylinderGeometry(0.05, 0.05, 1.75, 10), M.alloy);
  agitatorShaft.add(shaftRod);
  for (const py of [-0.35, 0.2]) {
    const paddle = part(new T.BoxGeometry(0.84, 0.08, 0.12), M.alloy);
    paddle.position.y = py;
    agitatorShaft.add(paddle);
  }

  // Skid de membranas de Ultrafiltración (UF)
  const ufPos = new T.Vector3(-0.65, 0.02, 0.2);
  const ufFrame = part(new T.BoxGeometry(1.18, 0.26, 1.12), M.steel);
  ufFrame.position.set(ufPos.x, 0.15, ufPos.z);
  root.add(ufFrame);

  for (let row = 0; row < 3; row++) {
    const tube = ghost(new T.CylinderGeometry(0.16, 0.16, 1.12, 14));
    tube.rotation.z = Math.PI / 2;
    tube.position.set(ufPos.x, 0.56 + row * 0.42, ufPos.z);
    casingsGroup.add(tube);

    const core = part(new T.CylinderGeometry(0.11, 0.11, 1.06, 12), clarifiedMat, {
      edges: false,
      outline: false,
    });
    core.rotation.z = Math.PI / 2;
    core.position.set(ufPos.x, 0.56 + row * 0.42, ufPos.z);
    root.add(core);
  }

  /* =========================================================================
     3. PASO 03: COLUMNA DE STRIPPING Y RECUPERADOR DE AROMAS VOLÁTILES
     ========================================================================= */
  const stripPos = new T.Vector3(1.25, 0.02, 0.2);
  const stripBase = part(new T.CylinderGeometry(0.46, 0.52, 0.36, 18), M.cobalt);
  stripBase.position.set(stripPos.x, 0.2, stripPos.z);
  root.add(stripBase);

  const stripColumn = ghost(new T.CylinderGeometry(0.42, 0.42, 2.35, 20));
  stripColumn.position.set(stripPos.x, 1.55, stripPos.z);
  casingsGroup.add(stripColumn);

  for (let t = 0; t < 5; t++) {
    const tray = part(new T.CylinderGeometry(0.36, 0.36, 0.05, 16), M.copper);
    tray.position.set(stripPos.x, 0.65 + t * 0.4, stripPos.z);
    root.add(tray);
  }

  // Condensador superior + depósito de esencia aromática (1:150)
  const condPos = new T.Vector3(2.25, 0.02, -0.85);
  const aromaCondenser = part(new T.CylinderGeometry(0.28, 0.28, 1.25, 16), M.steel);
  aromaCondenser.position.set(condPos.x, 1.85, condPos.z);
  root.add(aromaCondenser);

  const aromaVessel = ghost(new T.CylinderGeometry(0.34, 0.34, 0.92, 16));
  aromaVessel.position.set(condPos.x, 0.62, condPos.z);
  casingsGroup.add(aromaVessel);

  const aromaPool = part(new T.CylinderGeometry(0.29, 0.29, 0.54, 14), aromaMat, {
    edges: false,
    outline: false,
  });
  aromaPool.position.set(condPos.x, 0.45, condPos.z);
  root.add(aromaPool);

  /* =========================================================================
     4. PASO 04: EVAPORADOR TRIPLE EFECTO AL VACÍO + CONDENSADOR BAROMÉTRICO
     ========================================================================= */
  const evapXs = [3.15, 4.05, 4.95];
  const evapBodies: THREE.Object3D[] = [];
  evapXs.forEach((ex, idx) => {
    const h = 2.05 - idx * 0.16;
    const base = part(new T.CylinderGeometry(0.34, 0.38, 0.32, 16), M.steel);
    base.position.set(ex, 0.18, 0.2);
    root.add(base);

    const body = ghost(new T.CylinderGeometry(0.34, 0.34, h, 18));
    body.position.set(ex, 0.34 + h * 0.5, 0.2);
    casingsGroup.add(body);

    const calandria = part(
      new T.CylinderGeometry(0.26, 0.26, h * 0.62, 16),
      idx === 2 ? juiceAmberMat : clarifiedMat,
      { edges: false, outline: false }
    );
    calandria.position.set(ex, 0.38 + h * 0.35, 0.2);
    root.add(calandria);
    evapBodies.push(calandria);

    const dome = part(new T.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.cobalt);
    dome.position.set(ex, 0.34 + h, 0.2);
    root.add(dome);
  });

  // Condensador barométrico y bomba de vacío detrás del 3er efecto
  const baroCondenser = part(new T.CylinderGeometry(0.32, 0.22, 1.75, 16), M.dark);
  baroCondenser.position.set(4.95, 1.25, -1.38);
  root.add(baroCondenser);
  const vacPump = part(new T.BoxGeometry(0.75, 0.55, 0.62), M.cobalt);
  vacPump.position.set(3.95, 0.3, -1.38);
  root.add(vacPump);

  /* =========================================================================
     5. PASO 05: TANQUE ESTANDARIZACIÓN Y TAMBORES ASÉPTICOS EN CÁMARA FRÍA
     ========================================================================= */
  const blendPos = new T.Vector3(6.05, 0.02, -0.35);
  const blendTank = ghost(new T.CylinderGeometry(0.55, 0.55, 1.48, 18));
  blendTank.position.set(blendPos.x, 0.96, blendPos.z);
  casingsGroup.add(blendTank);

  const blendLiquid = part(new T.CylinderGeometry(0.49, 0.49, 0.96, 16), juiceAmberMat, {
    edges: false,
    outline: false,
  });
  blendLiquid.position.set(blendPos.x, 0.72, blendPos.z);
  root.add(blendLiquid);

  const blendLid = part(new T.CylinderGeometry(0.57, 0.57, 0.14, 18), M.emerald);
  blendLid.position.set(blendPos.x, 1.74, blendPos.z);
  root.add(blendLid);

  // Pallet con tambores azules asépticos de 200 L
  const coldPallet = part(new T.BoxGeometry(1.45, 0.14, 1.15), M.refractory);
  coldPallet.position.set(6.35, 0.08, 1.38);
  root.add(coldPallet);

  const drums: THREE.Object3D[] = [];
  for (let i = 0; i < 4; i++) {
    const dx = 5.95 + (i % 2) * 0.68;
    const dz = 1.1 + Math.floor(i / 2) * 0.58;
    const drum = part(new T.CylinderGeometry(0.24, 0.24, 0.72, 16), drumBlueMat);
    drum.position.set(dx, 0.52, dz);
    root.add(drum);
    drums.push(drum);
  }

  /* =========================================================================
     6. FLUJOS DE PARTÍCULAS DETERMINISTAS (ACOPLADOS A `theta`)
     ========================================================================= */
  const rawJuicePts = [
    new T.Vector3(-6.35, 0.75, 0.35),
    new T.Vector3(-5.35, 0.92, 0.28),
    new T.Vector3(-4.35, 1.02, 0.25),
    new T.Vector3(-3.35, 0.85, 0.22),
    new T.Vector3(-2.05, 1.45, 0.2),
  ];
  const rawJuiceStream = stream(rawJuicePts, ATLAS_PHASE_HUES.ochre, {
    count: 26,
    size: 7.5,
    parent: flowsGroup,
  });
  casingsGroup.add(ghostRings(rawJuiceStream.curve, 0.16, 6));

  const pomaceStream = stream(
    [
      new T.Vector3(-4.35, 0.55, -0.25),
      new T.Vector3(-4.42, 1.15, -0.95),
      new T.Vector3(-4.5, 2.02, -1.62),
    ],
    '#c86a11',
    { count: 16, size: 7, parent: flowsGroup }
  );

  const ufStream = stream(
    [
      new T.Vector3(-1.45, 0.95, 0.2),
      new T.Vector3(-0.65, 0.98, 0.2),
      new T.Vector3(0.3, 1.0, 0.2),
      new T.Vector3(1.25, 1.55, 0.2),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 22, size: 7.5, parent: flowsGroup }
  );

  const aromaStream = stream(
    [
      new T.Vector3(1.25, 2.68, 0.2),
      new T.Vector3(1.75, 2.75, -0.35),
      new T.Vector3(2.25, 2.45, -0.85),
      new T.Vector3(2.25, 0.85, -0.85),
      new T.Vector3(4.5, 1.55, -0.65),
      new T.Vector3(6.05, 1.45, -0.35),
    ],
    '#e3b84c',
    { count: 22, size: 7, parent: flowsGroup }
  );

  const evapStream = stream(
    [
      new T.Vector3(1.7, 0.55, 0.2),
      new T.Vector3(3.15, 1.2, 0.2),
      new T.Vector3(4.05, 1.15, 0.2),
      new T.Vector3(4.95, 1.05, 0.2),
      new T.Vector3(5.55, 0.85, -0.1),
      new T.Vector3(6.05, 0.85, -0.35),
      new T.Vector3(6.25, 0.72, 1.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 28, size: 7.5, parent: flowsGroup }
  );

  /* =========================================================================
     7. CINEMÁTICA DETERMINISTA `pose(theta)`
     ========================================================================= */
  let lastTheta = 0;

  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dThetaRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dThetaRaw) < 180 ? Math.max(0, dThetaRaw) : 0;
    const phi = mod(thetaDeg, JUGOS_CYCLE_DEG);
    const rad = phi * D2R;

    // Paso 01: giro de rodillos de prensa hidráulica de banda
    pressRollers.forEach((r, idx) => {
      r.rotation.z = -rad * 4 * (idx % 2 === 0 ? 1 : -1);
    });

    // Paso 02: agitación del reactor enzimático de pectinasas
    agitatorShaft.rotation.y = rad * 5;
    reactorLiquid.scale.y = 0.97 + 0.03 * Math.sin(rad * 4);

    // Paso 03: nivel pulsante en condensado de esencia aromática
    aromaPool.scale.y = 0.95 + 0.05 * Math.sin(rad * 3);

    // Paso 04: oscilación suave en columnas de evaporación multiefecto
    evapBodies.forEach((b, idx) => {
      b.scale.y = 0.97 + 0.03 * Math.sin(rad * 3 + idx * 1.1);
    });

    // Paso 05: nivel del tanque de estandarización
    blendLiquid.scale.y = 0.96 + 0.04 * Math.cos(rad * 2);

    // Flujos acoplados a stepDeg
    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    rawJuiceStream.advance(rate * 1.1);
    pomaceStream.advance(rate * 1.0);
    ufStream.advance(rate * 1.1);
    aromaStream.advance(rate * 0.95);
    evapStream.advance(rate * 1.05);

    const activePhase = Math.min(
      JUGOS_PHASES.length - 1,
      Math.floor(phi / (JUGOS_CYCLE_DEG / JUGOS_PHASES.length))
    );
    rawJuiceStream.mat.opacity = activePhase === 0 ? 1.0 : 0.52;
    pomaceStream.mat.opacity = activePhase === 0 ? 1.0 : 0.48;
    ufStream.mat.opacity = activePhase === 1 ? 1.0 : 0.52;
    aromaStream.mat.opacity = activePhase === 2 || activePhase === 4 ? 1.0 : 0.54;
    evapStream.mat.opacity = activePhase >= 3 ? 1.0 : 0.52;
  }

  /* =========================================================================
     8. PUNTOS DE ANCLAJE 3D PARA LAS 2-3 ETIQUETAS POR ETAPA
     ========================================================================= */
  const callouts: CalloutAnchorDef[] = [
    { ...JUGOS_CALLOUT_META[0]!, at: (v) => v.set(-6.35, 1.25, 0.35) },
    { ...JUGOS_CALLOUT_META[1]!, at: (v) => v.set(-4.35, 1.2, 0.25) },
    { ...JUGOS_CALLOUT_META[2]!, at: (v) => v.set(-4.5, 1.8, -1.62) },
    { ...JUGOS_CALLOUT_META[3]!, at: (v) => v.set(-2.05, 1.45, 0.2) },
    { ...JUGOS_CALLOUT_META[4]!, at: (v) => v.set(-0.65, 1.35, 0.2) },
    { ...JUGOS_CALLOUT_META[5]!, at: (v) => v.set(1.25, 1.85, 0.2) },
    { ...JUGOS_CALLOUT_META[6]!, at: (v) => v.set(2.25, 1.45, -0.85) },
    { ...JUGOS_CALLOUT_META[7]!, at: (v) => v.set(3.85, 1.65, 0.2) },
    { ...JUGOS_CALLOUT_META[8]!, at: (v) => v.set(4.95, 1.55, -1.38) },
    { ...JUGOS_CALLOUT_META[9]!, at: (v) => v.set(5.35, 0.95, 0.05) },
    { ...JUGOS_CALLOUT_META[10]!, at: (v) => v.set(6.05, 1.25, -0.35) },
    { ...JUGOS_CALLOUT_META[11]!, at: (v) => v.set(6.3, 0.72, 1.38) },
  ];

  return {
    root,
    callouts,
    compactCalloutIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    pose,
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
