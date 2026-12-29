/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Arroz Industrial y Cogeneración con Cáscara (Litoral / NEA):
 *   Paso 01 (arroz-p1-recepcion-secado): Silos de arroz paddy y secadora de columnas de aire caliente (21% -> 13% H2O)
 *   Paso 02 (arroz-p2-descascarado-separacion): Descascaradora de rodillos de goma y mesa densimétrica paddy (20% cáscara)
 *   Paso 03 (arroz-p3-parboilizado-hidrotermico): Tanque de maceración y autoclave hidrotermal a vapor (100-120 °C)
 *   Paso 04 (arroz-p4-pulido-clasificacion-optica): Blanqueadores abrasivos, pulidora al agua y selectora óptica (58,5% entero)
 *   Paso 05 (arroz-p5-caldera-cascara-cogeneracion): Caldera de biomasa de cáscara de arroz (PCI 12 MJ/kg), ciclón SiO2 y turbina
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

export const ARROZ_CYCLE_DEG = 360;

export const ARROZ_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción de arroz paddy, prelimpieza y secado en columnas',
    short: 'Secadora 13% H2O',
    pasoId: 'arroz-p1-recepcion-secado',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.6, 1.75, 0.0],
    cameraDir: [0.3, 0.45, 0.92],
    cameraRadius: 3.3,
    summary:
      'El arroz cáscara cosechado en Corrientes, Entre Ríos y Formosa (20-22% humedad) se prelimpia y desciende por torres secadoras de flujo mixto con aire caliente (45-65 °C) hasta 13% de humedad estable para acopio.',
    inputLabel: 'Arroz paddy húmedo de cosecha (1.090 kg/t seco, 21% H2O)',
    machineAction: 'Silos de acopio + torre secadora de columnas a flujo mixto (D-101)',
    outputLabel: 'Arroz cáscara seco estabilizado al 13% de humedad',
    tempDisplay: '45-65 °C · 13% H2O',
    tempC: 55,
  },
  {
    index: 1,
    code: '02',
    name: 'Descascarado en rodillos de goma y mesa densimétrica paddy',
    short: 'Descascarado 20%',
    pasoId: 'arroz-p2-descascarado-separacion',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.1, 1.4, 0.15],
    cameraDir: [0.18, 0.48, 0.94],
    cameraRadius: 3.15,
    summary:
      'Dos rodillos de goma a velocidades diferenciales desprenden exactamente 20,0% de cáscara silícea (balance Adecoagro Form 20-F) sin quebrar el grano; la mesa densimétrica separa el arroz integral (80%) y recicla granos sin pelar.',
    inputLabel: 'Arroz cáscara seco (1.000 kg/t)',
    machineAction: 'Descascaradora de rodillos diferenciales + mesa densimétrica paddy (M-102)',
    outputLabel: 'Arroz integral / cargo (800 kg) + cáscara biomasa hacia caldera (200 kg)',
    tempDisplay: '25-35 °C · 20% cáscara',
    tempC: 30,
  },
  {
    index: 2,
    code: '03',
    name: 'Parboilizado hidrotermal opcional (maceración y autoclave vapor)',
    short: 'Parboilizado vapor',
    pasoId: 'arroz-p3-parboilizado-hidrotermico',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.25, 1.6, 0.2],
    cameraDir: [0.1, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'En las líneas parboil, el grano se macera en agua tibia y se trata con vapor saturado a 100-120 °C (1,2-2,0 bar) para gelatinizar el almidón y migrar vitaminas del pericarpio hacia el endosperma, elevando el rendimiento de grano entero.',
    inputLabel: 'Grano acondicionado + vapor de caldera de cáscara',
    machineAction: 'Tanque de maceración + autoclave hidrotermal presurizado (R-201)',
    outputLabel: 'Arroz parboilizado re-secado de alta resistencia mecánica',
    tempDisplay: '100-120 °C · 1,5 bar',
    tempC: 110,
  },
  {
    index: 3,
    code: '04',
    name: 'Blanqueado abrasivo, pulido al agua y selección óptica',
    short: 'Pulido y óptica',
    pasoId: 'arroz-p4-pulido-clasificacion-optica',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [2.65, 1.45, 0.25],
    cameraDir: [-0.14, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'Blanqueadores abrasivos remueven 8,5% de salvado (para nutrición animal), pulidores con niebla de agua dan brillo y cámaras ópticas bicromáticas seleccionan 58,5% arroz blanco entero (HS 1006.30) y 13,0% partido (HS 1006.40).',
    inputLabel: 'Arroz integral / parboilizado (800 kg/t)',
    machineAction: 'Blanqueador abrasivo (M-301) + selectora óptica bicromática (S-302)',
    outputLabel: '585 kg blanco entero + 130 kg partido + 85 kg salvado',
    tempDisplay: '30-45 °C · 58,5% ent.',
    tempC: 36,
  },
  {
    index: 4,
    code: '05',
    name: 'Caldera de biomasa con cáscara de arroz y cogeneración',
    short: 'Caldera cáscara',
    pasoId: 'arroz-p5-caldera-cascara-cogeneracion',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [4.6, 1.65, -0.55],
    cameraDir: [-0.28, 0.46, 0.92],
    cameraRadius: 3.25,
    summary:
      'Los 200 kg/t de cáscara de arroz (PCI 10,5-12,5 MJ/kg) arden en caldera de biomasa a parrilla vibrante produciendo vapor para secado/parboilizado, generación eléctrica en turbina y ceniza rica en sílice amorfa (>85% SiO2).',
    inputLabel: 'Cáscara de arroz seca (200 kg/t paddy, 10,5-12,5 MJ/kg)',
    machineAction: 'Caldera de biomasa en corte (F-202) + ciclón SiO2 + turbina vapor',
    outputLabel: 'Vapor de proceso + electricidad renovable + 36 kg ceniza SiO2',
    tempDisplay: '850-950 °C · biomasa',
    tempC: 900,
  },
];

export const ARROZ_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.05, 1.55, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-6.0, 0.0, -2.2],
    [6.0, 3.7, 2.2],
  ],
};

export const ARROZ_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Silos de arroz cáscara (paddy)', description: 'Acopio aireado de cosecha regional (Corrientes, Entre Ríos y Formosa).', phaseIndex: 0 },
  { n: 2, name: 'Secadora de columnas (D-101)', description: 'Baja la humedad del grano de 21% a 13% con aire caliente de cáscara.', phaseIndex: 0 },
  { n: 3, name: 'Descascaradora rodillos goma (M-102)', description: 'Desprende 20,0% de cáscara biomasa sin quebrar el endosperma.', phaseIndex: 1 },
  { n: 4, name: 'Mesa densimétrica paddy', description: 'Separa arroz integral (80%) y recircula granos con cáscara residual.', phaseIndex: 1 },
  { n: 5, name: 'Autoclave parboilizado (R-201)', description: 'Gelatinización hidrotermal a 100-120 °C con vapor saturado 1,5 bar.', phaseIndex: 2 },
  { n: 6, name: 'Blanqueador y pulidora al agua (M-301)', description: 'Extrae 8,5% salvado y pule el grano con micro-niebla acuosa.', phaseIndex: 3 },
  { n: 7, name: 'Selectora óptica bicromática (S-302)', description: 'Separa 58,5% arroz entero (HS 1006.30) y 13,0% partido (HS 1006.40).', phaseIndex: 3 },
  { n: 8, name: 'Caldera biomasa de cáscara (F-202)', description: 'Combustión controlada (PCI 10,5-12,5 MJ/kg) para vapor y energía.', phaseIndex: 4 },
  { n: 9, name: 'Ciclón ceniza SiO2 y turbina vapor', description: 'Recupera ceniza silícea (>85% SiO2) y acciona turbogenerador.', phaseIndex: 4 },
];

export function buildArrozCogeneracionMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.05, -0.12, 0);
  root.add(slab);

  const addPipe = (pts: [number, number, number][], radius = 0.055, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.6): 2 Silos metálicos + Secadora de columnas D-101
  const g1 = new THREE.Group();
  root.add(g1);
  for (const sz of [-0.62, 0.58]) {
    const silo = part(new THREE.CylinderGeometry(0.46, 0.46, 2.05, 16), M.alloy);
    silo.position.set(-5.25, 1.025, sz);
    g1.add(silo);
    const roof = part(new THREE.ConeGeometry(0.48, 0.38, 16), M.steel);
    roof.position.set(-5.25, 2.24, sz);
    g1.add(roof);
  }
  const dryerBase = part(new THREE.BoxGeometry(0.95, 0.42, 0.95), M.concreteDark);
  dryerBase.position.set(-3.95, 0.21, 0.1);
  g1.add(dryerBase);
  const dryerCol = ghost(new THREE.BoxGeometry(0.88, 2.25, 0.88), 26);
  dryerCol.position.set(-3.95, 1.54, 0.1);
  casingsGroup.add(dryerCol);
  for (let i = 0; i < 4; i++) {
    const baffle = part(new THREE.BoxGeometry(0.76, 0.08, 0.76), M.ochreBath, { outline: false });
    baffle.position.set(-3.95, 0.75 + i * 0.46, 0.1);
    g1.add(baffle);
  }
  const dryerTop = part(new THREE.BoxGeometry(0.96, 0.22, 0.96), M.cobalt);
  dryerTop.position.set(-3.95, 2.75, 0.1);
  g1.add(dryerTop);

  // FASE 02 (x ~ -2.1): Descascaradora rodillos goma M-102 + Mesa paddy oscilante
  const g2 = new THREE.Group();
  root.add(g2);
  const huskerBase = part(new THREE.BoxGeometry(1.1, 0.55, 0.92), M.concreteDark);
  huskerBase.position.set(-2.45, 0.275, 0.2);
  g2.add(huskerBase);
  const huskerShell = ghost(new THREE.BoxGeometry(1.02, 0.95, 0.86), 28);
  huskerShell.position.set(-2.45, 1.02, 0.2);
  casingsGroup.add(huskerShell);
  const rollA = part(new THREE.CylinderGeometry(0.2, 0.2, 0.68, 14), M.dark);
  rollA.rotation.x = Math.PI / 2;
  rollA.position.set(-2.68, 1.02, 0.2);
  g2.add(rollA);
  const rollB = part(new THREE.CylinderGeometry(0.2, 0.2, 0.68, 14), M.dark);
  rollB.rotation.x = Math.PI / 2;
  rollB.position.set(-2.22, 1.02, 0.2);
  g2.add(rollB);

  // Mesa densimétrica paddy oscilante
  const tableLegs = part(new THREE.BoxGeometry(1.05, 0.58, 0.85), M.steel);
  tableLegs.position.set(-1.18, 0.29, 0.28);
  g2.add(tableLegs);
  const paddyTray = new THREE.Group();
  paddyTray.position.set(-1.18, 0.76, 0.28);
  const deck = part(new THREE.BoxGeometry(1.16, 0.16, 0.94), M.ochreBath);
  deck.rotation.z = -0.08;
  paddyTray.add(deck);
  g2.add(paddyTray);

  // FASE 03 (x ~ 0.25): Autoclave hidrotermal de parboilizado R-201
  const g3 = new THREE.Group();
  root.add(g3);
  const soakTank = part(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 16), M.steel);
  soakTank.position.set(-0.08, 0.95, 0.25);
  g3.add(soakTank);
  const autoBase = part(new THREE.CylinderGeometry(0.46, 0.52, 0.45, 16), M.concreteDark);
  autoBase.position.set(0.82, 0.225, 0.25);
  g3.add(autoBase);
  const autoShell = ghost(new THREE.CylinderGeometry(0.48, 0.48, 1.45, 18), 30);
  autoShell.position.set(0.82, 1.18, 0.25);
  casingsGroup.add(autoShell);
  const autoGrain = part(new THREE.CylinderGeometry(0.39, 0.39, 1.02, 16), M.ochreBath, { outline: false });
  autoGrain.position.set(0.82, 1.08, 0.25);
  g3.add(autoGrain);
  const autoCap = part(new THREE.SphereGeometry(0.48, 16, 10), M.cobalt);
  autoCap.position.set(0.82, 1.9, 0.25);
  g3.add(autoCap);

  // FASE 04 (x ~ 2.65): Blanqueadores/pulidores M-301 + Selectora óptica S-302 + Empaque
  const g4 = new THREE.Group();
  root.add(g4);
  const polBase = part(new THREE.BoxGeometry(1.18, 0.48, 0.92), M.concreteDark);
  polBase.position.set(2.12, 0.24, 0.32);
  g4.add(polBase);
  const polCyl = ghost(new THREE.CylinderGeometry(0.32, 0.32, 1.05, 16), 28);
  polCyl.rotation.z = Math.PI / 2;
  polCyl.position.set(2.12, 0.9, 0.32);
  casingsGroup.add(polCyl);
  const polRotor = new THREE.Group();
  polRotor.position.set(2.12, 0.9, 0.32);
  const pRoll = part(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 14), M.ceramic);
  pRoll.rotation.z = Math.PI / 2;
  polRotor.add(pRoll);
  g4.add(polRotor);

  // Selectora óptica bicromática S-302
  const optBody = part(new THREE.BoxGeometry(0.76, 1.55, 0.86), M.cobalt);
  optBody.position.set(3.25, 0.775, 0.32);
  g4.add(optBody);
  const optChute = part(new THREE.BoxGeometry(0.56, 0.48, 0.62), M.emerald);
  optChute.position.set(3.25, 1.72, 0.32);
  g4.add(optChute);

  // FASE 05 (x ~ 4.6, z ~ -0.68): Caldera de cáscara F-202 + Ciclón SiO2 + Turbina vapor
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

  // Ciclón ceniza silícea SiO2 + chimenea
  const ashCyc = part(new THREE.ConeGeometry(0.28, 0.95, 14), M.alloy);
  ashCyc.rotation.x = Math.PI;
  ashCyc.position.set(5.65, 1.15, -0.78);
  g5.add(ashCyc);
  const ashStack = part(new THREE.CylinderGeometry(0.11, 0.13, 1.25, 12), M.steel);
  ashStack.position.set(5.65, 2.25, -0.78);
  g5.add(ashStack);

  // Turbogenerador de vapor contiguo a la caldera
  const turbStand = part(new THREE.BoxGeometry(1.05, 0.42, 0.68), M.concreteDark);
  turbStand.position.set(4.85, 0.21, 0.65);
  g5.add(turbStand);
  const turbRotor = part(new THREE.CylinderGeometry(0.28, 0.2, 0.62, 16), M.emerald);
  turbRotor.rotation.z = Math.PI / 2;
  turbRotor.position.set(4.58, 0.68, 0.65);
  g5.add(turbRotor);
  const gen = part(new THREE.BoxGeometry(0.45, 0.48, 0.48), M.copper);
  gen.position.set(5.18, 0.68, 0.65);
  g5.add(gen);

  // Ducto neumático de cáscara (M-102 -> Caldera F-202) y retorno vapor a Parboil + Secadora
  addPipe([[-2.45, 1.55, 0.2], [-2.45, 2.28, -0.78], [4.0, 2.28, -0.78], [4.1, 1.4, -0.78]], 0.065, M.ochreBath);
  addPipe([[4.55, 2.82, -0.78], [0.82, 2.82, -0.78], [0.82, 2.28, 0.25]], 0.05, M.cobalt);
  addPipe([[0.82, 2.82, -0.78], [-3.95, 2.82, -0.78], [-3.95, 2.75, 0.1]], 0.05, M.cobalt);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sGrain = stream(v3([[-4.75, 1.85, 0.1], [-3.95, 1.5, 0.1], [-2.45, 1.02, 0.2], [-1.18, 0.85, 0.28], [0.82, 1.25, 0.25], [2.12, 0.9, 0.32], [3.25, 1.25, 0.32]]), 0xf8fafc, { count: 32, size: 7.0, parent: flowsGroup });
  const sHusk = stream(v3([[-2.45, 1.55, 0.2], [-2.45, 2.28, -0.78], [4.0, 2.28, -0.78], [4.55, 1.15, -0.78]]), 0xd97706, { count: 24, size: 6.8, parent: flowsGroup });
  const sSteam = stream(v3([[4.55, 2.82, -0.78], [0.82, 2.82, -0.78], [-3.95, 2.82, -0.78], [-3.95, 2.45, 0.1]]), 0x0e6ba8, { count: 22, size: 6.2, parent: flowsGroup });
  const sPower = stream(v3([[4.55, 2.45, -0.78], [4.58, 0.95, 0.65], [5.18, 0.68, 0.65]]), 0x0d8a6a, { count: 14, size: 6.5, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...ARROZ_CALLOUT_META[0]!, at: (v) => v.set(-5.25, 2.45, 0.0) },
    { ...ARROZ_CALLOUT_META[1]!, at: (v) => v.set(-3.95, 2.82, 0.1) },
    { ...ARROZ_CALLOUT_META[2]!, at: (v) => v.set(-2.45, 1.52, 0.2) },
    { ...ARROZ_CALLOUT_META[3]!, at: (v) => v.set(-1.18, 1.05, 0.28) },
    { ...ARROZ_CALLOUT_META[4]!, at: (v) => v.set(0.82, 2.25, 0.25) },
    { ...ARROZ_CALLOUT_META[5]!, at: (v) => v.set(2.12, 1.35, 0.32) },
    { ...ARROZ_CALLOUT_META[6]!, at: (v) => v.set(3.25, 1.98, 0.32) },
    { ...ARROZ_CALLOUT_META[7]!, at: (v) => v.set(4.55, 2.68, -0.78) },
    { ...ARROZ_CALLOUT_META[8]!, at: (v) => v.set(5.18, 1.12, 0.65) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [2, 3, 5, 7, 8],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, ARROZ_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, ARROZ_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / ARROZ_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      rollA.rotation.z = -rad * 8;
      rollB.rotation.z = rad * 10;
      paddyTray.position.x = -1.18 + Math.sin(rad * 12) * 0.07;
      polRotor.rotation.x = rad * 10;
      turbRotor.rotation.x = rad * 16;

      sGrain.advance(stepFrac * 1.7);
      sHusk.advance(stepFrac * 2.1);
      sSteam.advance(stepFrac * 2.0);
      sPower.advance(stepFrac * 2.3);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
