/**
 * Mecanismo 3D completo de la cadena textil industrial (hilatura, tejeduría,
 * pretratamiento húmedo, mercerizado NaOH, tintorería reactiva/índigo y acabado + PTAR):
 * Hilatura y telar de tela cruda -> Desengomado enzimático y blanqueo H2O2 ->
 * Mercerizadora bajo tensión y evaporador de NaOH -> Tintorería reactiva/índigo ->
 * Rama ténter (160-190 °C), despacho y clarificador biológico MBR/UF.
 *
 * Construido según `atlas-bocetos-proceso` sobre `src/lib/inkworks-kit.ts`.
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

export const TEXTIL_TINTORERIA_CYCLE_DEG = 360;

export const TEXTIL_TINTORERIA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Hilatura y tejeduría en tela cruda',
    short: 'Hilatura y telar',
    pasoId: 'tex-p1-hilatura-tejeduria',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-5.55, 1.25, 0.15],
    cameraDir: [3.0, 3.2, 7.6],
    cameraRadius: 3.1,
    summary:
      'La fibra de algodón y mezclas sintéticas se carda, estira e hila en rotores open-end o anillos (Catamarca, La Rioja y Tucumán). La urdimbre recibe apresto de almidón o PVA para resistir la tensión del telar plano o circular, generando tela cruda lista para preparación húmeda.',
    inputLabel: '1,08 t de fibra de algodón / mezcla + apresto de urdimbre',
    machineAction: 'Banco de husos rotativos + fileta de conos y telar de tela cruda',
    outputLabel: '1,05 t de tela cruda encolada hacia tren húmedo',
    tempDisplay: '22-26 °C',
    tempC: 24,
  },
  {
    index: 1,
    code: '02',
    name: 'Desengomado enzimático y blanqueo H2O2',
    short: 'Blanqueo H2O2',
    pasoId: 'tex-p2-desengomado-blanqueo',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.85, 1.25, 0.1],
    cameraDir: [2.4, 3.3, 7.4],
    cameraRadius: 3.0,
    summary:
      'Según las Mejores Técnicas Disponibles (EU TXT BREF), el baño enzimático con alfa-amilasa a 60-70 °C hidroliza el encolante. Luego el descrudado alcalino (NaOH) saponifica ceras y pectinas y el J-Box de peróxido de hidrógeno (H2O2, 95 °C) blanquea la celulosa sin cloro elemental.',
    inputLabel: '1,05 t de tela cruda + enzimas + NaOH + H2O2',
    machineAction: 'Cuba enzimática y torre J-Box de blanqueo oxidativo libre de cloro',
    outputLabel: '1,00 t de tela blanca hidrofílica + licor alcalino a PTAR',
    tempDisplay: '60-100 °C',
    tempC: 95,
  },
  {
    index: 2,
    code: '03',
    name: 'Mercerizado con NaOH y recuperación',
    short: 'Mercerizado NaOH',
    pasoId: 'tex-p3-mercerizado-naoh',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [-0.05, 1.2, 0.05],
    cameraDir: [2.5, 3.1, 7.2],
    cameraRadius: 3.05,
    summary:
      'Bajo tensión biaxial controlada, la tela ingresa a soda cáustica concentrada (22-25% p/p NaOH a 15-25 °C), hinchando la celulosa I hacia celulosa II para elevar el brillo, la estabilidad y el rendimiento de colorante. Las aguas de lavado se concentran en evaporador de soda para reciclo cerrado.',
    inputLabel: '1,00 t de tela blanqueada + solución NaOH (22-25% p/p)',
    machineAction: 'Batea mercerizadora bajo tensión + evaporador recuperador de NaOH',
    outputLabel: 'Tela mercerizada (celulosa II) + NaOH concentrada reciclada',
    tempDisplay: '15-25 °C',
    tempC: 20,
  },
  {
    index: 3,
    code: '04',
    name: 'Teñido reactivo e índigo en tina',
    short: 'Teñido e índigo',
    pasoId: 'tex-p4-tenido-reactivo-indigo',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.75, 1.35, 0.1],
    cameraDir: [2.6, 3.2, 7.5],
    cameraRadius: 3.15,
    summary:
      'En reactores Jet presurizados o trenes continuos (La Rioja, La Banda y Famaillá), los colorantes reactivos forman enlace covalente con la celulosa en medio alcalino a 60-80 °C, mientras el denim atraviesa inmersiones sucesivas en índigo reducido y torres aéreas de oxidación azul.',
    inputLabel: 'Tela mercerizada + colorantes reactivos / índigo + Na2CO3',
    machineAction: 'Autoclave Jet de tintorería y torre aérea de oxidación índigo',
    outputLabel: 'Tela teñida húmeda + aguas de lavado hacia tratamiento PTAR',
    tempDisplay: '60-80 °C',
    tempC: 70,
  },
  {
    index: 4,
    code: '05',
    name: 'Rama ténter, acabado y PTAR biológica/UF',
    short: 'Rama y PTAR',
    pasoId: 'tex-p5-acabado-efluentes',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [5.75, 1.15, 0.1],
    cameraDir: [3.1, 3.2, 7.3],
    cameraRadius: 3.15,
    summary:
      'El foulard exprimidor dosifica suavizantes o acabados funcionales antes de la rama ténter (150-190 °C), donde pinzas laterales fijan el ancho y la estabilidad dimensional. En paralelo, el reactor biológico con membranas de ultrafiltración depura hasta 95% de la carga orgánica del efluente.',
    inputLabel: 'Tela teñida húmeda + auxiliares de acabado + efluentes de lavado',
    machineAction: 'Rama ténter de aire caliente + rollos acabados + clarificador MBR/UF',
    outputLabel: '1,00 t de tejido terminado (denim/punto) + efluente clarificado',
    tempDisplay: '150-190 °C',
    tempC: 170,
  },
];

export function getPhaseIndexAt(deg: number): number {
  const phi = mod(deg, TEXTIL_TINTORERIA_CYCLE_DEG);
  for (let i = 0; i < TEXTIL_TINTORERIA_PHASES.length; i++) {
    const p = TEXTIL_TINTORERIA_PHASES[i]!;
    if (phi >= p.startDeg && phi < p.endDeg) return i;
  }
  return TEXTIL_TINTORERIA_PHASES.length - 1;
}

export const TEXTIL_TINTORERIA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.25, 0.0],
  dir: [4.1, 4.1, 9.2],
  radius: 5.3,
  worldBox: [
    [-7.6, -0.4, -2.6],
    [7.6, 3.5, 2.6],
  ],
};

export const TEXTIL_TINTORERIA_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  {
    n: 1,
    name: 'Banco de hilatura (open-end / anillo)',
    description: 'Transforma fibra de algodón en conos de hilado uniforme para urdimbre y punto.',
    phaseIndex: 0,
  },
  {
    n: 2,
    name: 'Telar de tela cruda encolada',
    description: 'Entrelaza hilados protegidos con apresto de almidón o PVA antes del tren húmedo.',
    phaseIndex: 0,
  },
  {
    n: 3,
    name: 'Cuba de desengomado enzimático',
    description: 'Hidrólisis con alfa-amilasa (60-70 °C) y descrude alcalino de ceras y pectinas.',
    phaseIndex: 1,
  },
  {
    n: 4,
    name: 'Torre J-Box de blanqueo (H2O2)',
    description: 'Blanqueo oxidativo libre de cloro elemental a 95 °C (2 H2O2 -> 2 H2O + O2).',
    phaseIndex: 1,
  },
  {
    n: 5,
    name: 'Batea mercerizadora (NaOH 22-25%)',
    description: 'Hinchamiento bajo tensión hacia celulosa II para mayor brillo y fijación tintórea.',
    phaseIndex: 2,
  },
  {
    n: 6,
    name: 'Evaporador recuperador de soda',
    description: 'Concentra el licor diluido de lavado y lo recicla en circuito cerrado al baño NaOH.',
    phaseIndex: 2,
  },
  {
    n: 7,
    name: 'Reactor Jet de teñido reactivo',
    description: 'Fijación covalente sobre celulosa en baño alcalino (60-80 °C) con baja relación de baño.',
    phaseIndex: 3,
  },
  {
    n: 8,
    name: 'Tren continuo índigo y torre aérea',
    description: 'Inmersión en índigo reducido y oxidación al aire que revela el azul denim característico.',
    phaseIndex: 3,
  },
  {
    n: 9,
    name: 'Tanque dosificador de colorantes',
    description: 'Prepara soluciones de tintura, álcali fijador y electrolitos con dosificación cerrada.',
    phaseIndex: 3,
  },
  {
    n: 10,
    name: 'Rama ténter de termofijado (170 °C)',
    description: 'Estira y seca la tela en ancho controlado mediante cámaras de convección térmica.',
    phaseIndex: 4,
  },
  {
    n: 11,
    name: 'Rollos de tejido acabado',
    description: 'Tela teñida, sanforizada y controlada en laboratorio de solidez cromática.',
    phaseIndex: 4,
  },
  {
    n: 12,
    name: 'Clarificador biológico MBR y UF',
    description: 'Depura aguas de lavado coloreadas removiendo hasta 95% de la carga orgánica.',
    phaseIndex: 4,
  },
] as const;

export function buildTextilTintoreriaMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, part, ghost, ghostRings, stream, M } = kit;

  const root = new T.Group();
  scene.add(root);

  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup);
  root.add(flowsGroup);

  const greigeMat = kit.toon('#f2ede0');
  const whiteClothMat = kit.toon('#ffffff');
  const indigoClothMat = kit.toon('#2d5fa8');
  const terracottaClothMat = kit.toon('#d96e3c');
  const dyeBathMat = kit.toon('#2a66c2', {
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    polygonOffset: false,
  });
  const causticBathMat = kit.toon('#7ec4b0', {
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: false,
  });
  const peroxideBathMat = kit.toon('#93c7f2', {
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: false,
  });

  /* =========================================================================
     0. BASE INDUSTRIAL: LOSA DE HORMIGÓN DE PLANTA TINTORERÍA Y ACABADO
     ========================================================================= */
  const slab = part(new T.BoxGeometry(15.2, 0.28, 4.9), M.concrete);
  slab.position.set(0.0, -0.14, 0.0);
  root.add(slab);

  const plinth = part(new T.BoxGeometry(15.4, 0.14, 5.1), M.concreteDark);
  plinth.position.set(0.0, -0.35, 0.0);
  root.add(plinth);

  // Trinchera de drenaje de efluentes hacia PTAR
  const trench = part(new T.BoxGeometry(9.6, 0.06, 0.34), M.steel);
  trench.position.set(1.4, 0.01, -1.55);
  root.add(trench);

  /* =========================================================================
     1. PASO 01: HILATURA (HUSOS) + TELAR DE TELA CRUDA ENCOLADA
     ========================================================================= */
  const spinFrame = part(new T.BoxGeometry(1.5, 0.56, 1.35), M.steel);
  spinFrame.position.set(-6.25, 0.28, 0.15);
  root.add(spinFrame);

  const spindles: THREE.Object3D[] = [];
  for (let i = 0; i < 4; i++) {
    const sp = new T.Group();
    sp.position.set(-6.68 + i * 0.28, 0.82, -0.12);
    sp.add(part(new T.CylinderGeometry(0.07, 0.12, 0.44, 14), greigeMat));
    const cap = part(new T.CylinderGeometry(0.03, 0.03, 0.12, 10), M.ochreBath);
    cap.position.y = 0.25;
    sp.add(cap);
    root.add(sp);
    spindles.push(sp);
  }

  // Telar de tela cruda (x = -4.85)
  const loomBase = part(new T.BoxGeometry(1.25, 0.72, 1.45), M.ochreBath);
  loomBase.position.set(-4.85, 0.36, 0.15);
  root.add(loomBase);

  const warpBeam = part(new T.CylinderGeometry(0.2, 0.2, 1.18, 16), greigeMat);
  warpBeam.rotation.x = Math.PI / 2;
  warpBeam.position.set(-5.32, 0.94, 0.15);
  root.add(warpBeam);

  const loomReed = part(new T.BoxGeometry(0.12, 0.46, 1.24), M.alloy);
  loomReed.position.set(-4.82, 1.02, 0.15);
  root.add(loomReed);

  // Banda de tela cruda saliendo del telar
  const greigeSheet = part(new T.BoxGeometry(1.35, 0.04, 1.06), greigeMat);
  greigeSheet.position.set(-4.2, 1.14, 0.15);
  root.add(greigeSheet);

  /* =========================================================================
     2. PASO 02: CUBA ENZIMÁTICA + TORRE J-BOX DE BLANQUEO H2O2
     ========================================================================= */
  // Cuba 1: Desengomado enzimático y descrude alcalino
  const desizeBase = part(new T.BoxGeometry(1.1, 0.22, 1.32), M.steel);
  desizeBase.position.set(-3.35, 0.11, 0.15);
  root.add(desizeBase);
  const desizeShell = ghost(new T.BoxGeometry(1.04, 1.22, 1.24));
  desizeShell.position.set(-3.35, 0.84, 0.15);
  casingsGroup.add(desizeShell);
  const desizeBath = part(new T.BoxGeometry(0.96, 0.72, 1.14), M.ochreBath, {
    edges: false,
    outline: false,
  });
  desizeBath.position.set(-3.35, 0.58, 0.15);
  root.add(desizeBath);

  // Cuba 2: Torre J-Box de blanqueo H2O2 (95 °C) en corte
  const jboxBase = part(new T.BoxGeometry(1.15, 0.26, 1.35), M.cobalt);
  jboxBase.position.set(-2.05, 0.13, 0.15);
  root.add(jboxBase);
  const jboxShell = ghost(new T.BoxGeometry(1.08, 1.98, 1.26));
  jboxShell.position.set(-2.05, 1.26, 0.15);
  casingsGroup.add(jboxShell);
  const peroxideBath = part(new T.BoxGeometry(0.98, 1.35, 1.16), peroxideBathMat, {
    edges: false,
    outline: false,
  });
  peroxideBath.position.set(-2.05, 0.94, 0.15);
  root.add(peroxideBath);

  // Tanque dosificador H2O2 atrás
  const h2o2Tank = part(new T.CylinderGeometry(0.32, 0.32, 1.28, 18), M.cobalt);
  h2o2Tank.position.set(-2.05, 0.64, -1.45);
  root.add(h2o2Tank);

  // Rodillos exprimidores entre desengomado y blanqueo
  const preTreatRollers: THREE.Object3D[] = [];
  for (const rx of [-3.35, -2.7, -2.05]) {
    const r = part(new T.CylinderGeometry(0.13, 0.13, 1.12, 16), M.alloy);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, rx === -2.05 ? 2.28 : 1.5, 0.15);
    root.add(r);
    preTreatRollers.push(r);
  }

  /* =========================================================================
     3. PASO 03: MERCERIZADORA BAJO TENSIÓN (NaOH) + EVAPORADOR RECUPERADOR
     ========================================================================= */
  const mercBase = part(new T.BoxGeometry(1.75, 0.24, 1.38), M.emerald);
  mercBase.position.set(-0.2, 0.12, 0.15);
  root.add(mercBase);
  const mercShell = ghost(new T.BoxGeometry(1.66, 1.26, 1.28));
  mercShell.position.set(-0.2, 0.88, 0.15);
  casingsGroup.add(mercShell);
  const causticBath = part(new T.BoxGeometry(1.56, 0.78, 1.18), causticBathMat, {
    edges: false,
    outline: false,
  });
  causticBath.position.set(-0.2, 0.64, 0.15);
  root.add(causticBath);

  // Tela blanca tensada sobre rodillos de mercerizado
  const bleachedStrip = part(new T.BoxGeometry(1.55, 0.04, 1.02), whiteClothMat);
  bleachedStrip.position.set(-0.2, 1.32, 0.15);
  root.add(bleachedStrip);

  const mercRollers: THREE.Object3D[] = [];
  for (const rx of [-0.78, -0.2, 0.38]) {
    const r = part(new T.CylinderGeometry(0.14, 0.14, 1.14, 16), M.alloy);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, 1.44, 0.15);
    root.add(r);
    mercRollers.push(r);
  }

  // Columna evaporadora de recuperación de soda cáustica atrás (z = -1.45)
  const evapCol = part(new T.CylinderGeometry(0.36, 0.36, 1.85, 20), M.steel);
  evapCol.position.set(-0.2, 1.04, -1.45);
  root.add(evapCol);
  const evapCap = part(new T.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.emerald);
  evapCap.position.set(-0.2, 1.96, -1.45);
  root.add(evapCap);

  /* =========================================================================
     4. PASO 04: REACTOR JET + TREN CONTINUO ÍNDIGO Y TORRE DE OXIDACIÓN
     ========================================================================= */
  // Autoclave Jet cilíndrico horizontal en corte (x = 1.65)
  const jetStand = part(new T.BoxGeometry(1.35, 0.38, 1.15), M.steel);
  jetStand.position.set(1.65, 0.19, 0.25);
  root.add(jetStand);
  const jetShell = ghost(new T.CylinderGeometry(0.56, 0.56, 1.45, 20));
  jetShell.rotation.z = Math.PI / 2;
  jetShell.position.set(1.65, 0.96, 0.25);
  casingsGroup.add(jetShell);
  const jetBath = part(new T.CylinderGeometry(0.46, 0.46, 1.32, 18), dyeBathMat, {
    edges: false,
    outline: false,
  });
  jetBath.rotation.z = Math.PI / 2;
  jetBath.position.set(1.65, 0.9, 0.25);
  root.add(jetBath);

  // Torre de oxidación aérea de índigo (x = 3.25)
  const skyBase = part(new T.BoxGeometry(1.3, 0.56, 1.35), M.cobalt);
  skyBase.position.set(3.25, 0.28, 0.2);
  root.add(skyBase);
  const skyFrame = ghost(new T.BoxGeometry(1.22, 2.15, 1.24));
  skyFrame.position.set(3.25, 1.64, 0.2);
  casingsGroup.add(skyFrame);

  // Pasadas verticales de tela índigo oxidándose al aire
  for (const dx of [-0.3, 0.0, 0.3]) {
    const indigoPass = part(new T.BoxGeometry(0.05, 1.85, 0.98), indigoClothMat);
    indigoPass.position.set(3.25 + dx, 1.56, 0.2);
    root.add(indigoPass);
  }

  const skyTopRollers: THREE.Object3D[] = [];
  for (const dx of [-0.3, 0.3]) {
    const r = part(new T.CylinderGeometry(0.12, 0.12, 1.12, 14), M.alloy);
    r.rotation.x = Math.PI / 2;
    r.position.set(3.25 + dx, 2.52, 0.2);
    root.add(r);
    skyTopRollers.push(r);
  }

  // Tanque preparador de colorantes reactivos / índigo atrás (z = -1.45)
  const dyeMixTank = part(new T.CylinderGeometry(0.36, 0.36, 1.24, 18), terracottaClothMat);
  dyeMixTank.position.set(2.45, 0.62, -1.45);
  root.add(dyeMixTank);

  /* =========================================================================
     5. PASO 05: RAMA TÉNTÉR (170 °C) + ROLLOS ACABADOS + CLARIFICADOR MBR/UF
     ========================================================================= */
  const stenterBase = part(new T.BoxGeometry(2.1, 0.44, 1.48), M.refractory);
  stenterBase.position.set(5.2, 0.22, 0.2);
  root.add(stenterBase);
  const stenterHood = ghost(new T.BoxGeometry(1.96, 1.05, 1.38));
  stenterHood.position.set(5.2, 0.96, 0.2);
  casingsGroup.add(stenterHood);

  const stenterCloth = part(new T.BoxGeometry(1.9, 0.04, 1.06), indigoClothMat);
  stenterCloth.position.set(5.2, 0.72, 0.2);
  root.add(stenterCloth);

  const stenterFan = part(new T.CylinderGeometry(0.28, 0.28, 0.18, 12), M.copper);
  stenterFan.position.set(5.2, 1.58, 0.2);
  root.add(stenterFan);

  // Pallet de rollos terminados adelante-derecha (x = 6.65, z = 0.85)
  const pallet = part(new T.BoxGeometry(1.18, 0.12, 1.1), M.refractory);
  pallet.position.set(6.65, 0.06, 0.85);
  root.add(pallet);
  const rollColors = [indigoClothMat, M.cobalt, terracottaClothMat];
  for (let i = 0; i < 3; i++) {
    const roll = part(new T.CylinderGeometry(0.18, 0.18, 0.88, 16), rollColors[i]!);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(6.28 + i * 0.37, 0.32, 0.85);
    root.add(roll);
  }

  // Clarificador biológico MBR / UF (x = 5.65, z = -1.45)
  const ptarTank = part(new T.CylinderGeometry(0.84, 0.84, 0.88, 22), M.emerald);
  ptarTank.position.set(5.65, 0.44, -1.45);
  root.add(ptarTank);
  const ptarWater = part(new T.CylinderGeometry(0.76, 0.76, 0.12, 20), M.sea, {
    edges: false,
    outline: false,
  });
  ptarWater.position.set(5.65, 0.84, -1.45);
  root.add(ptarWater);
  const ptarBridge = new T.Group();
  ptarBridge.position.set(5.65, 0.96, -1.45);
  ptarBridge.add(part(new T.BoxGeometry(1.58, 0.08, 0.16), M.alloy));
  root.add(ptarBridge);

  /* =========================================================================
     6. FLUJOS DE PARTÍCULAS DETERMINISTAS ACOPLADOS A `theta`
     ========================================================================= */
  const yarnFlow = stream(
    [
      new T.Vector3(-6.25, 0.95, 0.15),
      new T.Vector3(-5.32, 1.05, 0.15),
      new T.Vector3(-4.2, 1.18, 0.15),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 18, size: 7, parent: flowsGroup }
  );

  const bleachFlow = stream(
    [
      new T.Vector3(-3.8, 1.15, 0.15),
      new T.Vector3(-3.35, 0.65, 0.15),
      new T.Vector3(-2.7, 1.5, 0.15),
      new T.Vector3(-2.05, 0.85, 0.15),
      new T.Vector3(-2.05, 2.28, 0.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 24, size: 7.5, parent: flowsGroup }
  );

  const mercRecycleFlow = stream(
    [
      new T.Vector3(-0.2, 0.65, -0.35),
      new T.Vector3(-0.2, 0.85, -1.45),
      new T.Vector3(-0.2, 1.95, -1.45),
      new T.Vector3(-0.55, 1.25, -0.7),
      new T.Vector3(-0.55, 0.72, 0.15),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 20, size: 7, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(mercRecycleFlow.curve, 0.14, 5));

  const dyeFlow = stream(
    [
      new T.Vector3(0.42, 1.38, 0.15),
      new T.Vector3(1.65, 0.95, 0.25),
      new T.Vector3(2.65, 0.65, 0.2),
      new T.Vector3(3.25, 2.52, 0.2),
      new T.Vector3(4.1, 0.75, 0.2),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 24, size: 7.5, parent: flowsGroup }
  );

  const finishAndPtarFlow = stream(
    [
      new T.Vector3(2.1, 0.35, -1.45),
      new T.Vector3(3.8, 0.35, -1.45),
      new T.Vector3(5.65, 0.82, -1.45),
      new T.Vector3(6.65, 0.82, -1.45),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 18, size: 7, parent: flowsGroup }
  );

  /* =========================================================================
     7. CINEMÁTICA DETERMINISTA `pose(theta)`
     ========================================================================= */
  let lastTheta = 0;

  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dThetaRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dThetaRaw) < 180 ? Math.max(0, dThetaRaw) : 0;
    const phi = mod(thetaDeg, TEXTIL_TINTORERIA_CYCLE_DEG);
    const rad = phi * D2R;

    // Paso 01: husos girando + peine del telar oscilando
    spindles.forEach((sp, i) => {
      sp.rotation.y = rad * 8 + i * 0.7;
    });
    warpBeam.rotation.z = -rad * 3;
    loomReed.position.x = -4.82 + Math.sin(rad * 6) * 0.08;

    // Paso 02: rodillos exprimidores y agitación suave en J-Box
    preTreatRollers.forEach((r, i) => {
      r.rotation.z = -rad * 4 + i * 0.4;
    });
    peroxideBath.scale.y = 0.96 + 0.04 * Math.sin(rad * 3);

    // Paso 03: rodillos mercerizadores + baño NaOH
    mercRollers.forEach((r, i) => {
      r.rotation.z = -rad * 4 + i * 0.5;
    });
    causticBath.scale.y = 0.96 + 0.04 * Math.cos(rad * 3);

    // Paso 04: rodillos superiores de oxidación índigo + baño Jet
    skyTopRollers.forEach((r) => {
      r.rotation.z = -rad * 5;
    });
    jetBath.scale.x = 0.97 + 0.03 * Math.sin(rad * 4);

    // Paso 05: ventilador de rama ténter + puente rastra del clarificador PTAR
    stenterFan.rotation.y = rad * 6;
    ptarBridge.rotation.y = rad * 1.5;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    yarnFlow.advance(rate * 1.15);
    bleachFlow.advance(rate * 1.05);
    mercRecycleFlow.advance(rate * 1.0);
    dyeFlow.advance(rate * 1.05);
    finishAndPtarFlow.advance(rate * 0.95);

    const activePhase = getPhaseIndexAt(phi);
    yarnFlow.mat.opacity = activePhase === 0 ? 1.0 : 0.52;
    bleachFlow.mat.opacity = activePhase === 1 ? 1.0 : 0.52;
    mercRecycleFlow.mat.opacity = activePhase === 2 ? 1.0 : 0.52;
    dyeFlow.mat.opacity = activePhase === 3 ? 1.0 : 0.52;
    finishAndPtarFlow.mat.opacity = activePhase === 4 ? 1.0 : 0.52;
  }

  /* =========================================================================
     8. PUNTOS DE ANCLAJE 3D PARA LAS 2-3 ETIQUETAS POR ETAPA
     ========================================================================= */
  const callouts: CalloutAnchorDef[] = [
    { ...TEXTIL_TINTORERIA_CALLOUT_META[0]!, at: (v) => v.set(-6.25, 1.02, 0.0) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[1]!, at: (v) => v.set(-4.85, 1.15, 0.15) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[2]!, at: (v) => v.set(-3.35, 1.1, 0.15) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[3]!, at: (v) => v.set(-2.05, 1.75, 0.15) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[4]!, at: (v) => v.set(-0.2, 1.25, 0.15) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[5]!, at: (v) => v.set(-0.2, 1.65, -1.45) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[6]!, at: (v) => v.set(1.65, 1.15, 0.25) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[7]!, at: (v) => v.set(3.25, 2.15, 0.2) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[8]!, at: (v) => v.set(2.45, 1.05, -1.45) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[9]!, at: (v) => v.set(5.2, 1.35, 0.2) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[10]!, at: (v) => v.set(6.65, 0.52, 0.85) },
    { ...TEXTIL_TINTORERIA_CALLOUT_META[11]!, at: (v) => v.set(5.65, 0.96, -1.45) },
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
