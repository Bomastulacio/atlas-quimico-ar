/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Maní Industrial, Aceite y Cogeneración con Cáscara (Córdoba y La Pampa):
 *   Paso 01 (mani-p1-recepcion-secado-limpieza): Silos de maní en caja, prelimpieza y torre de secado controlado (<10% H2O)
 *   Paso 02 (mani-p2-descascarado-separacion): Descascaradora de jaulas/rodillos, mesa densimétrica y ducto neumático de cáscara
 *   Paso 03 (mani-p3-blancheado-seleccion-optica): Horno blancheador (85-105 °C), peladora de piel roja y selectora óptica HPS
 *   Paso 04 (mani-p4-extraccion-refinacion-aceite): Prensa expeller, extractor por solvente hexano y columna de refinación de aceite
 *   Paso 05 (mani-p5-cogeneracion-cascara-biomasa): Caldera acuotubular de cáscara de maní, ciclón de cenizas y turbogenerador SADI
 */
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
} from '@/components/ProcessAnatomy3DPlayer';

export const MANI_CYCLE_DEG = 360;

export const MANI_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción de maní en caja, prelimpieza y secado controlado',
    short: 'Secado <10% H2O',
    pasoId: 'mani-p1-recepcion-secado-limpieza',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.6, 1.65, 0.0],
    cameraDir: [0.3, 0.45, 0.92],
    cameraRadius: 3.3,
    summary:
      'El maní en caja (vaina) proveniente del sur cordobés y La Pampa ingresa a tolvas y zarandas prelimpiadoras que separan tierra y rastrojo, pasando luego a secadoras de flujo controlado (40-50 °C) hasta estabilizar por debajo del 10% de humedad y prevenir aflatoxinas.',
    inputLabel: 'Maní en caja sucio de cosecha (12-20% H2O)',
    machineAction: 'Silos aireados + zaranda prelimpiadora + torre secadora (D-101)',
    outputLabel: 'Maní en caja limpio y estabilizado (< 10% H2O)',
    tempDisplay: '40-50 °C · <10% H2O',
    tempC: 45,
  },
  {
    index: 1,
    code: '02',
    name: 'Descascarado mecánico y separación neumática de cáscara',
    short: 'Descascarado',
    pasoId: 'mani-p2-descascarado-separacion',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.15, 1.4, 0.15],
    cameraDir: [0.18, 0.48, 0.94],
    cameraRadius: 3.15,
    summary:
      'Cestos descascaradores rompen la vaina por impacto y cizalla suave sin dañar el grano; aspiradores neumáticos separan la cáscara fibrosa hacia la central de biomasa y las mesas densimétricas clasifican el maní crudo con piel por calibre.',
    inputLabel: 'Maní en caja seco y calibrado',
    machineAction: 'Descascaradora de jaulas + mesa densimétrica y aspiración (M-102)',
    outputLabel: 'Grano de maní crudo (~72%) + cáscara biomasa hacia caldera (~28%)',
    tempDisplay: '25-35 °C · neumático',
    tempC: 30,
  },
  {
    index: 2,
    code: '03',
    name: 'Blancheado térmico, pelado y selección óptica HPS',
    short: 'Blancheado HPS',
    pasoId: 'mani-p3-blancheado-seleccion-optica',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.25, 1.5, 0.2],
    cameraDir: [0.1, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'Un horno secador suave (85-105 °C) desprende la piel roja del grano, que pasa por rodillos blanqueadores y cámaras ópticas bicromáticas para separar maní confitero y blancheado de exportación (HS 1202.42) de los descartes destinados a molienda.',
    inputLabel: 'Grano crudo calibrado con tegumento (piel roja)',
    machineAction: 'Horno blancheador + peladora rodillos + selectora óptica (S-201)',
    outputLabel: 'Maní blancheado/HPS de exportación + tegumento y descarte',
    tempDisplay: '85-105 °C · HPS',
    tempC: 95,
  },
  {
    index: 3,
    code: '04',
    name: 'Prensado expeller, extracción con hexano y refinación de aceite',
    short: 'Aceite y expeller',
    pasoId: 'mani-p4-extraccion-refinacion-aceite',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [2.65, 1.45, 0.25],
    cameraDir: [-0.14, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'La fracción oleaginosa ingresa a prensas expeller y extractor continuo por solvente (hexano en circuito cerrado); la miscela se destila y desolventiza para recuperar hexano, obteniendo aceite crudo y refinado de maní (HS 1508) junto a expeller proteico.',
    inputLabel: 'Grano oleaginoso / descarte + hexano en reciclo',
    machineAction: 'Prensa expeller + extractor solvente + destilador de miscela (E-202)',
    outputLabel: 'Aceite de maní (HS 1508) + harina/expeller proteico',
    tempDisplay: '60-110 °C · hexano',
    tempC: 85,
  },
  {
    index: 4,
    code: '05',
    name: 'Caldera de biomasa con cáscara de maní y cogeneración eléctrica',
    short: 'Caldera cáscara',
    pasoId: 'mani-p5-cogeneracion-cascara-biomasa',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [4.65, 1.65, -0.5],
    cameraDir: [-0.28, 0.46, 0.92],
    cameraRadius: 3.25,
    summary:
      'Centrales como Prodeman Bioenergía (General Cabrera) y Generación Ticino Biomasa queman la cáscara de maní en calderas acuotubulares para producir vapor de proceso y electricidad renovable inyectada al SADI, aprovechando luego las cenizas.',
    inputLabel: 'Cáscara de maní seca (biomasa renovable)',
    machineAction: 'Caldera acuotubular en corte (F-301) + ciclón + turbogenerador',
    outputLabel: 'Electricidad renovable (SADI) + vapor + cenizas valorizables',
    tempDisplay: '850-950 °C · biomasa',
    tempC: 900,
  },
];

export const MANI_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.05, 1.55, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-6.0, 0.0, -2.2],
    [6.0, 3.7, 2.2],
  ],
};

export const MANI_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  {
    n: 1,
    name: 'Silos aireados de maní en caja',
    description: 'Acopio seco con ventilación forzada para preservar calidad y controlar humedad.',
    phaseIndex: 0,
  },
  {
    n: 2,
    name: 'Prelimpiador y torre secadora (D-101)',
    description: 'Remueve tierra y baja la humedad por debajo del 10% con aire tibio (40-50 °C).',
    phaseIndex: 0,
  },
  {
    n: 3,
    name: 'Descascaradora y mesa densimétrica (M-102)',
    description: 'Rompe la vaina sin dañar el grano y separa calibres por gravedad y flujo de aire.',
    phaseIndex: 1,
  },
  {
    n: 4,
    name: 'Ducto neumático de cáscara biomasa',
    description: 'Conduce la cáscara liviana (~28% en peso) desde aspiración hacia la caldera.',
    phaseIndex: 1,
  },
  {
    n: 5,
    name: 'Horno blancheador y peladora (85-105 °C)',
    description: 'Afloja y retira la piel roja mediante rodillos suaves para obtener grano blanco.',
    phaseIndex: 2,
  },
  {
    n: 6,
    name: 'Selectora óptica bicromática HPS (S-201)',
    description: 'Clasifica maní confitero/blancheado (HS 1202.42) y deriva descartes a aceite.',
    phaseIndex: 2,
  },
  {
    n: 7,
    name: 'Prensa expeller y extractor con hexano',
    description: 'Extracción mecánico-química continua de aceite con reciclo cerrado de solvente.',
    phaseIndex: 3,
  },
  {
    n: 8,
    name: 'Destilador de miscela y tanque de aceite',
    description: 'Recupera hexano y almacena aceite de maní crudo o refinado (HS 1508).',
    phaseIndex: 3,
  },
  {
    n: 9,
    name: 'Caldera acuotubular de cáscara (F-301)',
    description: 'Combustión controlada de cáscara de maní para vapor sobrecalentado renovable.',
    phaseIndex: 4,
  },
  {
    n: 10,
    name: 'Ciclón de cenizas y turbogenerador SADI',
    description: 'Abate material particulado e inyecta energía eléctrica limpia a la red nacional.',
    phaseIndex: 4,
  },
] as const;

export function buildManiAceiteCogeneracionMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, ghostRings, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);

  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  const hullMat = kit.toon('#d8b98a');
  const kernelMat = kit.toon('#f2e1c2');
  const oilMat = kit.toon('#ebb03c', {
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: false,
  });

  // Base de hormigón de planta industrial
  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.05, -0.12, 0);
  root.add(slab);

  const addPipe = (pts: [number, number, number][], radius = 0.055, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(
      new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false),
      mat,
      { edges: 35 }
    );
    root.add(pipe);
    return curve;
  };

  /* =========================================================================
     FASE 01 (x ~ -4.6): Silos aireados de maní en caja + Secadora D-101
     ========================================================================= */
  const g1 = new THREE.Group();
  root.add(g1);
  for (const sz of [-0.62, 0.58]) {
    const silo = part(new THREE.CylinderGeometry(0.45, 0.45, 1.95, 16), M.alloy);
    silo.position.set(-5.25, 0.975, sz);
    g1.add(silo);
    const roof = part(new THREE.ConeGeometry(0.47, 0.36, 16), M.steel);
    roof.position.set(-5.25, 2.13, sz);
    g1.add(roof);
  }
  const dryerBase = part(new THREE.BoxGeometry(0.95, 0.4, 0.95), M.concreteDark);
  dryerBase.position.set(-3.95, 0.2, 0.1);
  g1.add(dryerBase);
  const dryerShell = ghost(new THREE.BoxGeometry(0.88, 2.15, 0.88), 26);
  dryerShell.position.set(-3.95, 1.48, 0.1);
  casingsGroup.add(dryerShell);
  for (let i = 0; i < 4; i++) {
    const tray = part(new THREE.BoxGeometry(0.74, 0.08, 0.74), hullMat, { outline: false });
    tray.position.set(-3.95, 0.72 + i * 0.44, 0.1);
    g1.add(tray);
  }
  const dryerTop = part(new THREE.BoxGeometry(0.96, 0.22, 0.96), M.cobalt);
  dryerTop.position.set(-3.95, 2.65, 0.1);
  g1.add(dryerTop);

  /* =========================================================================
     FASE 02 (x ~ -2.1): Descascaradora de jaulas M-102 + Mesa densimétrica
     ========================================================================= */
  const g2 = new THREE.Group();
  root.add(g2);
  const shellerBase = part(new THREE.BoxGeometry(1.12, 0.52, 0.92), M.concreteDark);
  shellerBase.position.set(-2.48, 0.26, 0.2);
  g2.add(shellerBase);
  const shellerHousing = ghost(new THREE.BoxGeometry(1.04, 0.96, 0.86), 28);
  shellerHousing.position.set(-2.48, 1.0, 0.2);
  casingsGroup.add(shellerHousing);

  const cageDrumA = part(new THREE.CylinderGeometry(0.21, 0.21, 0.68, 14), M.dark);
  cageDrumA.rotation.x = Math.PI / 2;
  cageDrumA.position.set(-2.7, 1.0, 0.2);
  g2.add(cageDrumA);
  const cageDrumB = part(new THREE.CylinderGeometry(0.21, 0.21, 0.68, 14), M.copper);
  cageDrumB.rotation.x = Math.PI / 2;
  cageDrumB.position.set(-2.24, 1.0, 0.2);
  g2.add(cageDrumB);

  // Ciclón aspirador de cáscara encima de la descascaradora
  const hullAsp = part(new THREE.CylinderGeometry(0.26, 0.26, 0.55, 14), M.steel);
  hullAsp.position.set(-2.48, 1.85, 0.2);
  g2.add(hullAsp);

  // Mesa densimétrica oscilante
  const gravBase = part(new THREE.BoxGeometry(1.04, 0.54, 0.84), M.steel);
  gravBase.position.set(-1.18, 0.27, 0.28);
  g2.add(gravBase);
  const gravTray = new THREE.Group();
  gravTray.position.set(-1.18, 0.72, 0.28);
  const gravDeck = part(new THREE.BoxGeometry(1.16, 0.16, 0.92), M.ochreBath);
  gravDeck.rotation.z = -0.07;
  gravTray.add(gravDeck);
  g2.add(gravTray);

  /* =========================================================================
     FASE 03 (x ~ 0.25): Horno blancheador + Peladora + Selectora óptica S-201
     ========================================================================= */
  const g3 = new THREE.Group();
  root.add(g3);
  const blanchBase = part(new THREE.BoxGeometry(1.15, 0.44, 0.86), M.concreteDark);
  blanchBase.position.set(-0.02, 0.22, 0.24);
  g3.add(blanchBase);
  const blanchOven = ghost(new THREE.BoxGeometry(1.08, 0.85, 0.8), 28);
  blanchOven.position.set(-0.02, 0.88, 0.24);
  casingsGroup.add(blanchOven);
  const blanchBelt = part(new THREE.BoxGeometry(0.96, 0.12, 0.64), M.refractory, { outline: false });
  blanchBelt.position.set(-0.02, 0.74, 0.24);
  g3.add(blanchBelt);

  const peelerDrum = part(new THREE.CylinderGeometry(0.18, 0.18, 0.66, 14), kernelMat);
  peelerDrum.rotation.z = Math.PI / 2;
  peelerDrum.position.set(-0.02, 1.05, 0.24);
  g3.add(peelerDrum);

  const optBody = part(new THREE.BoxGeometry(0.76, 1.52, 0.86), M.cobalt);
  optBody.position.set(1.04, 0.76, 0.28);
  g3.add(optBody);
  const optHopper = part(new THREE.BoxGeometry(0.56, 0.44, 0.62), M.emerald);
  optHopper.position.set(1.04, 1.7, 0.28);
  g3.add(optHopper);

  /* =========================================================================
     FASE 04 (x ~ 2.65): Prensa expeller + Extractor hexano + Tanque aceite
     ========================================================================= */
  const g4 = new THREE.Group();
  root.add(g4);
  const expBase = part(new THREE.BoxGeometry(1.18, 0.46, 0.9), M.concreteDark);
  expBase.position.set(2.18, 0.23, 0.32);
  g4.add(expBase);
  const expBarrel = ghost(new THREE.CylinderGeometry(0.3, 0.3, 1.06, 16), 28);
  expBarrel.rotation.z = Math.PI / 2;
  expBarrel.position.set(2.18, 0.88, 0.32);
  casingsGroup.add(expBarrel);
  const expScrew = new THREE.Group();
  expScrew.position.set(2.18, 0.88, 0.32);
  const screwCore = part(new THREE.CylinderGeometry(0.2, 0.2, 0.96, 14), M.copper);
  screwCore.rotation.z = Math.PI / 2;
  expScrew.add(screwCore);
  g4.add(expScrew);

  // Columna de destilación / extractor solvente hexano y tanque de aceite
  const extTower = part(new THREE.CylinderGeometry(0.34, 0.34, 1.85, 16), M.emerald);
  extTower.position.set(3.32, 0.925, 0.32);
  g4.add(extTower);
  const extDome = part(new THREE.SphereGeometry(0.34, 16, 10), M.steel);
  extDome.position.set(3.32, 1.85, 0.32);
  g4.add(extDome);

  // Tanque visor de aceite de maní refinado al frente
  const oilTankShell = ghost(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 16), 28);
  oilTankShell.position.set(2.85, 0.56, 1.38);
  casingsGroup.add(oilTankShell);
  const oilColumn = part(new THREE.CylinderGeometry(0.32, 0.32, 0.78, 16), oilMat, {
    edges: false,
    outline: false,
  });
  oilColumn.position.set(2.85, 0.42, 1.38);
  g4.add(oilColumn);

  /* =========================================================================
     FASE 05 (x ~ 4.65, z ~ -0.75): Caldera de cáscara F-301 + Ciclón + Turbina
     ========================================================================= */
  const g5 = new THREE.Group();
  root.add(g5);
  const boilerBase = part(new THREE.BoxGeometry(1.38, 0.48, 1.15), M.concreteDark);
  boilerBase.position.set(4.55, 0.24, -0.78);
  g5.add(boilerBase);
  const fireBed = part(new THREE.BoxGeometry(1.12, 0.46, 0.88), M.moltenAl, { outline: false });
  fireBed.position.set(4.55, 0.74, -0.78);
  g5.add(fireBed);
  const boilerShell = ghost(new THREE.BoxGeometry(1.32, 1.85, 1.08), 26);
  boilerShell.position.set(4.55, 1.42, -0.78);
  casingsGroup.add(boilerShell);
  const steamDrum = part(new THREE.CylinderGeometry(0.32, 0.32, 1.25, 16), M.cobalt);
  steamDrum.rotation.z = Math.PI / 2;
  steamDrum.position.set(4.55, 2.52, -0.78);
  g5.add(steamDrum);

  const ashCyc = part(new THREE.ConeGeometry(0.28, 0.95, 14), M.alloy);
  ashCyc.rotation.x = Math.PI;
  ashCyc.position.set(5.65, 1.15, -0.78);
  g5.add(ashCyc);
  const ashStack = part(new THREE.CylinderGeometry(0.11, 0.13, 1.25, 12), M.steel);
  ashStack.position.set(5.65, 2.25, -0.78);
  g5.add(ashStack);

  const turbStand = part(new THREE.BoxGeometry(1.05, 0.42, 0.68), M.concreteDark);
  turbStand.position.set(4.85, 0.21, 0.65);
  g5.add(turbStand);
  const turbRotor = part(new THREE.CylinderGeometry(0.28, 0.2, 0.62, 16), M.emerald);
  turbRotor.rotation.z = Math.PI / 2;
  turbRotor.position.set(4.58, 0.68, 0.65);
  g5.add(turbRotor);
  const genBox = part(new THREE.BoxGeometry(0.45, 0.48, 0.48), M.copper);
  genBox.position.set(5.18, 0.68, 0.65);
  g5.add(genBox);

  // Ductos de cáscara (M-102 -> F-301), vapor y aceite
  const hullDuctCurve = addPipe(
    [
      [-2.48, 2.05, 0.2],
      [-2.48, 2.38, -0.78],
      [4.0, 2.38, -0.78],
      [4.12, 1.4, -0.78],
    ],
    0.065,
    M.ochreBath
  );
  casingsGroup.add(ghostRings(hullDuctCurve, 0.14, 6));
  addPipe(
    [
      [4.55, 2.82, -0.78],
      [-0.02, 2.82, -0.78],
      [-0.02, 1.35, 0.24],
    ],
    0.048,
    M.cobalt
  );
  addPipe(
    [
      [3.32, 0.85, 0.32],
      [2.85, 0.85, 1.38],
    ],
    0.048,
    M.ochreBath
  );

  // Corrientes animadas deterministas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sPeanut = stream(
    v3([
      [-4.78, 1.8, 0.1],
      [-3.95, 1.45, 0.1],
      [-2.48, 1.0, 0.2],
      [-1.18, 0.82, 0.28],
      [-0.02, 0.9, 0.24],
      [1.04, 1.25, 0.28],
    ]),
    0xf8efe0,
    { count: 30, size: 7.0, parent: flowsGroup }
  );
  const sOil = stream(
    v3([
      [1.04, 0.95, 0.28],
      [2.18, 0.88, 0.32],
      [3.32, 1.15, 0.32],
      [2.85, 0.72, 1.38],
    ]),
    0xe59a1a,
    { count: 20, size: 7.2, parent: flowsGroup }
  );
  const sHull = stream(
    v3([
      [-2.48, 1.95, 0.2],
      [-2.48, 2.38, -0.78],
      [4.0, 2.38, -0.78],
      [4.55, 1.15, -0.78],
    ]),
    0xd97706,
    { count: 24, size: 6.8, parent: flowsGroup }
  );
  const sPower = stream(
    v3([
      [4.55, 2.45, -0.78],
      [4.58, 0.95, 0.65],
      [5.18, 0.68, 0.65],
    ]),
    0x0d8a6a,
    { count: 14, size: 6.5, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...MANI_CALLOUT_META[0]!, at: (v) => v.set(-5.25, 2.32, 0.0) },
    { ...MANI_CALLOUT_META[1]!, at: (v) => v.set(-3.95, 2.75, 0.1) },
    { ...MANI_CALLOUT_META[2]!, at: (v) => v.set(-2.48, 1.48, 0.2) },
    { ...MANI_CALLOUT_META[3]!, at: (v) => v.set(-0.2, 2.38, -0.78) },
    { ...MANI_CALLOUT_META[4]!, at: (v) => v.set(-0.02, 1.3, 0.24) },
    { ...MANI_CALLOUT_META[5]!, at: (v) => v.set(1.04, 1.92, 0.28) },
    { ...MANI_CALLOUT_META[6]!, at: (v) => v.set(2.18, 1.25, 0.32) },
    { ...MANI_CALLOUT_META[7]!, at: (v) => v.set(2.85, 1.12, 1.38) },
    { ...MANI_CALLOUT_META[8]!, at: (v) => v.set(4.55, 2.68, -0.78) },
    { ...MANI_CALLOUT_META[9]!, at: (v) => v.set(5.18, 1.12, 0.65) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [2, 3, 6, 7, 9],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, MANI_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, MANI_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / MANI_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      cageDrumA.rotation.z = -rad * 8;
      cageDrumB.rotation.z = rad * 10;
      gravTray.position.x = -1.18 + Math.sin(rad * 12) * 0.07;
      peelerDrum.rotation.x = rad * 8;
      expScrew.rotation.x = rad * 10;
      turbRotor.rotation.x = rad * 16;

      sPeanut.advance(stepFrac * 1.7);
      sOil.advance(stepFrac * 1.85);
      sHull.advance(stepFrac * 2.1);
      sPower.advance(stepFrac * 2.3);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
