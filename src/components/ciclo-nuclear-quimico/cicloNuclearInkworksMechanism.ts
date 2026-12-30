/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para el Ciclo Nuclear Químico (Córdoba y Ezeiza):
 *   Paso 01 (nuc-uo2-p1-disolucion-tbp): Disolución nítrica de U3O8 y purificación líquido-líquido TBP/kerosene
 *   Paso 02 (nuc-uo2-p2-precipitacion-auc): Precipitación continua de AUC ((NH4)4UO2(CO3)3) y filtración al vacío
 *   Paso 03 (nuc-uo2-p3-reduccion-uo2): Calcinación y reducción térmica en lecho fluidizado con H2 a polvo UO2
 *   Paso 04 (nuc-uo2-p4-sinterizado-zircaloy): Compactación y sinterizado de pastillas UO2 (1.750 °C) y tubos Zircaloy-4
 *   Paso 05 (nuc-uo2-p5-ensamble-combustibles): Carga, soldadura TIG bajo helio y ensamble de haces PHWR/CANDU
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

export const CICLO_NUCLEAR_CYCLE_DEG = 360;

export const CICLO_NUCLEAR_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Disolución nítrica de U3O8 y extracción con solvente (TBP/kerosene)',
    short: 'Purificación TBP',
    pasoId: 'nuc-uo2-p1-disolucion-tbp',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.65, 1.45, 0.0],
    cameraDir: [0.3, 0.46, 0.92],
    cameraRadius: 3.15,
    summary:
      'En la Planta PPUO2 de Dioxitek (Alta Córdoba), el concentrado de uranio (U3O8) y reciclos se disuelven en HNO3 y se purifican en mezcladores-decantadores con fosfato de tributilo (TBP 25% v/v) obteniendo nitrato de uranilo grado nuclear.',
    inputLabel: 'Concentrado U3O8 (yellowcake) + HNO3 + TBP/kerosene',
    machineAction: 'Disolvedor nítrico agitado (R-101) y batería de extracción TBP (X-102)',
    outputLabel: 'Solución purificada de nitrato de uranilo UO2(NO3)2',
    tempDisplay: '80-95 °C · 1,0 bar',
    tempC: 88,
  },
  {
    index: 1,
    code: '02',
    name: 'Precipitación continua de AUC ((NH4)4UO2(CO3)3) y filtración al vacío',
    short: 'Línea AUC',
    pasoId: 'nuc-uo2-p2-precipitacion-auc',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.05, 1.5, 0.0],
    cameraDir: [0.2, 0.48, 0.94],
    cameraRadius: 3.15,
    summary:
      'El nitrato de uranilo purificado reacciona con amoníaco (NH3) y dióxido de carbono (CO2) en el reactor precipitador continuo (especificación CNEA E.0.16.126), formando cristales amarillos fluidizables de AUC separados en filtro tambor al vacío.',
    inputLabel: 'UO2(NO3)2 purificado + NH3 gaseoso + CO2',
    machineAction: 'Precipitador continuo AUC (R-201) + filtro tambor rotatorio (S-202)',
    outputLabel: 'Cristales de tricarbonato de amonio y uranilo (AUC)',
    tempDisplay: '55-65 °C · 1,2 bar',
    tempC: 60,
  },
  {
    index: 2,
    code: '03',
    name: 'Calcinación y reducción térmica en lecho fluidizado con H2 a UO2',
    short: 'Horno UO2',
    pasoId: 'nuc-uo2-p3-reduccion-uo2',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [0.35, 1.75, 0.0],
    cameraDir: [0.1, 0.46, 0.96],
    cameraRadius: 3.2,
    summary:
      'En el horno de lecho fluidizado, el AUC se descompone térmicamente y se reduce con hidrógeno (H2) y vapor a 520-650 °C obteniendo polvo cerámico sinterizable de UO2 grado nuclear (190 t récord en 2025), despachado hacia CONUAR Ezeiza.',
    inputLabel: 'Cristales de AUC + H2 reductor + vapor de agua',
    machineAction: 'Horno de lecho fluidizado y ciclón separador (F-203)',
    outputLabel: 'Polvo cerámico de dióxido de uranio UO2 (ASTM C 753)',
    tempDisplay: '520-650 °C · H2',
    tempC: 585,
  },
  {
    index: 3,
    code: '04',
    name: 'Prensado, sinterización de pastillas UO2 (1.750 °C) y tubos Zircaloy-4',
    short: 'Pastillas y Zircaloy',
    pasoId: 'nuc-uo2-p4-sinterizado-zircaloy',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.75, 1.5, 0.05],
    cameraDir: [-0.14, 0.48, 0.95],
    cameraRadius: 3.2,
    summary:
      'En CONUAR (Centro Atómico Ezeiza), el polvo UO2 se compacta y sinteriza a 1.750 °C en atmósfera de H2 hasta densidad nuclear (~10,6 g/cm3), mientras la división TAA (ex-FAE) lamina y recoce tubos sin costura de aleación Zircaloy-4.',
    inputLabel: 'Polvo UO2 nuclear + atmósfera H2 + tocho Zircaloy-4',
    machineAction: 'Prensa + horno sinterizado (F-301) y laminador de tubos (E-302)',
    outputLabel: 'Pastillas cerámicas rectificadas UO2 + vainas Zircaloy-4',
    tempDisplay: '1.750 °C · H2/vacío',
    tempC: 1750,
  },
  {
    index: 4,
    code: '05',
    name: 'Carga, soldadura TIG bajo helio y ensamble de elementos combustibles',
    short: 'Haces PHWR/CANDU',
    pasoId: 'nuc-uo2-p5-ensamble-combustibles',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.85, 1.55, 0.0],
    cameraDir: [-0.28, 0.46, 0.92],
    cameraRadius: 3.2,
    summary:
      'Las columnas de pastillas UO2 se insertan en las vainas de Zircaloy-4 presurizadas con helio, se sellan por soldadura TIG y se ensamblan en haces combustibles (210 t U en 2024; 185 t U en 2025) certificados ASME III para Atucha y Embalse.',
    inputLabel: 'Pastillas UO2 + vainas Zircaloy-4 + gas He',
    machineAction: 'Cámara de soldadura TIG y banco de ensamble/test He (M-401 / C-402)',
    outputLabel: 'Elementos combustibles PHWR/CANDU (Atucha I/II y Embalse)',
    tempDisplay: '25 °C · Cámara He',
    tempC: 25,
  },
];

export const CICLO_NUCLEAR_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.5, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-6.0, 0.0, -2.2],
    [6.1, 3.6, 2.2],
  ],
};

export const CICLO_NUCLEAR_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Disolvedor nítrico de U3O8 (R-101)', description: 'Digestión de concentrado de uranio en HNO3 a 85 °C con agitación.', phaseIndex: 0 },
  { n: 2, name: 'Batería mezclador-decantador TBP (X-102)', description: 'Purificación líquido-líquido con TBP/kerosene a nitrato de uranilo nuclear.', phaseIndex: 0 },
  { n: 3, name: 'Reactor precipitador de AUC (R-201)', description: 'Precipitación continua con NH3 y CO2 hacia cristales (NH4)4UO2(CO3)3.', phaseIndex: 1 },
  { n: 4, name: 'Filtro tambor rotatorio al vacío (S-202)', description: 'Separación y lavado de cristales de AUC desplazando nitratos.', phaseIndex: 1 },
  { n: 5, name: 'Horno lecho fluidizado H2 (F-203)', description: 'Calcinación y reducción térmica a 580 °C hacia polvo sinterizable UO2.', phaseIndex: 2 },
  { n: 6, name: 'Ciclón y tolva de polvo UO2', description: 'Estabilización controlada y despacho de UO2 de Córdoba a Ezeiza.', phaseIndex: 2 },
  { n: 7, name: 'Horno de sinterizado UO2 (F-301)', description: 'Sinterización en H2 a 1.750 °C hasta pastillas cerámicas de 10,6 g/cm3.', phaseIndex: 3 },
  { n: 8, name: 'Laminador de vainas Zircaloy-4 (E-302)', description: 'Tubos sin costura de aleación de circonio en unidad TAA (ex-FAE).', phaseIndex: 3 },
  { n: 9, name: 'Cámara de carga y soldadura He (M-401)', description: 'Inserción de pastillas en vainas y sellado TIG en atmósfera de helio.', phaseIndex: 4 },
  { n: 10, name: 'Haz combustible PHWR / CANDU (C-402)', description: 'Ensamble final certificado ASME III para Atucha I/II y Embalse.', phaseIndex: 4 },
];

export function buildCicloNuclearMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  const slab = part(new THREE.BoxGeometry(12.4, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.1, -0.12, 0);
  root.add(slab);

  const addPipe = (pts: [number, number, number][], radius = 0.048, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(
      new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false),
      mat,
      { edges: 35 }
    );
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.65): Disolvedor nítrico R-101 + batería TBP X-102
  const g1 = new THREE.Group();
  root.add(g1);
  const dissBase = part(new THREE.CylinderGeometry(0.56, 0.6, 0.24, 18), M.concreteDark);
  dissBase.position.set(-5.25, 0.12, 0.15);
  g1.add(dissBase);
  const dissLiq = part(new THREE.CylinderGeometry(0.48, 0.48, 0.95, 18), M.ochreBath, { outline: false });
  dissLiq.position.set(-5.25, 0.72, 0.15);
  g1.add(dissLiq);
  const dissShell = ghost(new THREE.CylinderGeometry(0.56, 0.56, 1.48, 18), 30);
  dissShell.position.set(-5.25, 0.98, 0.15);
  casingsGroup.add(dissShell);

  const dissAgitator = new THREE.Group();
  dissAgitator.position.set(-5.25, 0.95, 0.15);
  dissAgitator.add(part(new THREE.CylinderGeometry(0.04, 0.04, 1.32, 10), M.dark));
  const dBlade = part(new THREE.BoxGeometry(0.52, 0.08, 0.1), M.cobalt);
  dBlade.position.y = -0.35;
  dissAgitator.add(dBlade);
  g1.add(dissAgitator);

  // Batería de 3 mezcladores-decantadores TBP
  for (let i = 0; i < 3; i++) {
    const mz = -0.75 + i * 0.72;
    const box = part(new THREE.BoxGeometry(0.88, 0.62, 0.52), i === 1 ? M.cobalt : M.alloy);
    box.position.set(-4.0, 0.56, mz);
    g1.add(box);
    const leg = part(new THREE.BoxGeometry(0.74, 0.25, 0.42), M.concreteDark);
    leg.position.set(-4.0, 0.125, mz);
    g1.add(leg);
  }

  // FASE 02 (x ~ -2.05): Precipitador AUC R-201 + filtro tambor S-202
  const g2 = new THREE.Group();
  root.add(g2);
  const aucBase = part(new THREE.CylinderGeometry(0.48, 0.54, 0.34, 16), M.concreteDark);
  aucBase.position.set(-2.48, 0.17, 0.2);
  g2.add(aucBase);
  const aucSlurry = part(new THREE.CylinderGeometry(0.44, 0.32, 1.15, 16), M.ochreBath, { outline: false });
  aucSlurry.position.set(-2.48, 0.92, 0.2);
  g2.add(aucSlurry);
  const aucShell = ghost(new THREE.CylinderGeometry(0.52, 0.52, 1.65, 18), 28);
  aucShell.position.set(-2.48, 1.16, 0.2);
  casingsGroup.add(aucShell);
  const aucCap = part(new THREE.CylinderGeometry(0.28, 0.52, 0.26, 16), M.cobalt);
  aucCap.position.set(-2.48, 2.1, 0.2);
  g2.add(aucCap);

  // Filtro tambor rotatorio al vacío S-202
  const filterBed = part(new THREE.BoxGeometry(0.95, 0.48, 0.88), M.steel);
  filterBed.position.set(-1.38, 0.24, -0.15);
  g2.add(filterBed);
  const filterDrum = new THREE.Group();
  filterDrum.position.set(-1.38, 0.72, -0.15);
  const drumCyl = part(new THREE.CylinderGeometry(0.36, 0.36, 0.74, 18), M.ceramic);
  drumCyl.rotation.z = Math.PI / 2;
  filterDrum.add(drumCyl);
  const drumBand = part(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 18), M.ochreBath);
  drumBand.rotation.z = Math.PI / 2;
  filterDrum.add(drumBand);
  g2.add(filterDrum);

  // FASE 03 (x ~ 0.35): Horno lecho fluidizado F-203 + ciclón UO2
  const g3 = new THREE.Group();
  root.add(g3);
  const fBase = part(new THREE.CylinderGeometry(0.46, 0.52, 0.42, 16), M.concreteDark);
  fBase.position.set(0.08, 0.21, 0.18);
  g3.add(fBase);
  const fCore = part(new THREE.CylinderGeometry(0.26, 0.26, 1.48, 14), M.carbon);
  fCore.position.set(0.08, 1.18, 0.18);
  g3.add(fCore);
  const fGlow = part(new THREE.CylinderGeometry(0.2, 0.24, 0.62, 14), M.moltenAl, { outline: false });
  fGlow.position.set(0.08, 0.88, 0.18);
  g3.add(fGlow);
  const fShell = ghost(new THREE.CylinderGeometry(0.44, 0.44, 1.98, 18), 30);
  fShell.position.set(0.08, 1.4, 0.18);
  casingsGroup.add(fShell);

  // Ciclón separador y tolva de polvo UO2
  const cycTop = part(new THREE.CylinderGeometry(0.26, 0.26, 0.55, 14), M.alloy);
  cycTop.position.set(0.92, 2.08, -0.52);
  g3.add(cycTop);
  const cycCone = part(new THREE.ConeGeometry(0.26, 0.65, 14), M.alloy);
  cycCone.rotation.x = Math.PI;
  cycCone.position.set(0.92, 1.48, -0.52);
  g3.add(cycCone);
  const uo2Drum = part(new THREE.CylinderGeometry(0.28, 0.28, 0.82, 14), M.dark);
  uo2Drum.position.set(0.92, 0.52, -0.52);
  g3.add(uo2Drum);

  // FASE 04 (x ~ 2.75): Horno sinterizado F-301 (1.750 °C) + laminador tubos Zircaloy E-302
  const g4 = new THREE.Group();
  root.add(g4);
  const sintStand = part(new THREE.BoxGeometry(1.78, 0.44, 0.92), M.concreteDark);
  sintStand.position.set(2.65, 0.22, 0.42);
  g4.add(sintStand);
  const sintTunnel = part(new THREE.BoxGeometry(1.62, 0.64, 0.72), M.refractory);
  sintTunnel.position.set(2.65, 0.76, 0.42);
  g4.add(sintTunnel);
  const sintShell = ghost(new THREE.BoxGeometry(1.74, 0.84, 0.86), 28);
  sintShell.position.set(2.65, 0.84, 0.42);
  casingsGroup.add(sintShell);

  // Pastillas UO2 saliendo sobre cinta hacia ensamble
  const pelletsGroup: Array<InstanceType<typeof THREE.Group>> = [];
  for (let i = 0; i < 4; i++) {
    const pel = part(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12), M.carbon);
    pel.rotation.z = Math.PI / 2;
    pel.position.set(2.0 + i * 0.42, 1.24, 0.42);
    g4.add(pel);
    pelletsGroup.push(pel);
  }

  // Laminador de tubos de Zircaloy-4 E-302 (atrás, z ~ -0.78)
  const pilgerBase = part(new THREE.BoxGeometry(1.65, 0.46, 0.74), M.steel);
  pilgerBase.position.set(2.65, 0.23, -0.82);
  g4.add(pilgerBase);
  const pilgerHead = new THREE.Group();
  pilgerHead.position.set(2.65, 0.72, -0.82);
  pilgerHead.add(part(new THREE.BoxGeometry(0.42, 0.44, 0.66), M.cobalt));
  g4.add(pilgerHead);
  for (let t = 0; t < 2; t++) {
    const zTube = part(new THREE.CylinderGeometry(0.045, 0.045, 1.85, 10), M.alloy);
    zTube.rotation.z = Math.PI / 2;
    zTube.position.set(2.65, 0.66 + t * 0.12, -0.82);
    g4.add(zTube);
  }

  // FASE 05 (x ~ 4.85): Cámara soldadura TIG He M-401 + haz combustible PHWR/CANDU C-402
  const g5 = new THREE.Group();
  root.add(g5);
  const weldBase = part(new THREE.BoxGeometry(1.12, 0.46, 1.15), M.concreteDark);
  weldBase.position.set(4.55, 0.23, 0.12);
  g5.add(weldBase);
  const weldGlass = ghost(new THREE.BoxGeometry(0.98, 0.88, 0.96), 28);
  weldGlass.position.set(4.55, 0.9, 0.12);
  casingsGroup.add(weldGlass);
  const weldTorch = part(new THREE.ConeGeometry(0.11, 0.34, 10), M.copper);
  weldTorch.rotation.x = Math.PI;
  weldTorch.position.set(4.55, 1.28, 0.12);
  g5.add(weldTorch);

  // Haz combustible PHWR/CANDU rotatorio sobre cuna de inspección
  const cradle = part(new THREE.BoxGeometry(1.22, 0.38, 1.05), M.steel);
  cradle.position.set(5.48, 0.19, -0.15);
  g5.add(cradle);
  const fuelBundle = new THREE.Group();
  fuelBundle.position.set(5.48, 0.78, -0.15);
  const endPlateL = part(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18), M.alloy);
  endPlateL.rotation.z = Math.PI / 2;
  endPlateL.position.x = -0.52;
  fuelBundle.add(endPlateL);
  const endPlateR = part(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18), M.alloy);
  endPlateR.rotation.z = Math.PI / 2;
  endPlateR.position.x = 0.52;
  fuelBundle.add(endPlateR);
  // 12 vainas periféricas + 6 internas + 1 central
  const centerRod = part(new THREE.CylinderGeometry(0.036, 0.036, 1.04, 10), M.copper);
  centerRod.rotation.z = Math.PI / 2;
  fuelBundle.add(centerRod);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rod = part(new THREE.CylinderGeometry(0.034, 0.034, 1.04, 8), M.alloy);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, Math.cos(a) * 0.28, Math.sin(a) * 0.28);
    fuelBundle.add(rod);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const rod = part(new THREE.CylinderGeometry(0.034, 0.034, 1.04, 8), M.cobalt);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, Math.cos(a) * 0.14, Math.sin(a) * 0.14);
    fuelBundle.add(rod);
  }
  g5.add(fuelBundle);

  // Tuberías
  addPipe([[-4.75, 0.85, 0.15], [-4.35, 0.85, 0.0]], 0.046, M.steel);
  addPipe([[-3.56, 0.72, 0.0], [-2.95, 1.25, 0.2]], 0.046, M.ochreBath);
  addPipe([[-2.05, 1.25, 0.2], [-1.38, 0.95, -0.15]], 0.045, M.cobalt);
  addPipe([[-1.0, 0.72, -0.15], [-0.36, 1.42, 0.18]], 0.045, M.steel);
  addPipe([[0.45, 2.08, 0.18], [0.92, 2.08, -0.52]], 0.044, M.alloy);
  addPipe([[1.2, 0.65, -0.52], [1.85, 0.76, 0.42]], 0.044, M.cobalt);
  addPipe([[3.48, 0.76, 0.42], [4.08, 0.76, 0.12]], 0.044, M.carbon);
  addPipe([[3.55, 0.72, -0.82], [4.08, 0.76, -0.12]], 0.044, M.alloy);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sUnH = stream(v3([[-5.25, 1.15, 0.15], [-4.0, 0.85, 0.0], [-2.48, 1.35, 0.2]]), 0xd97706, { count: 18, size: 6.5, parent: flowsGroup });
  const sAuc = stream(v3([[-2.48, 1.15, 0.2], [-1.38, 0.88, -0.15], [0.08, 1.38, 0.18]]), 0x0e6ba8, { count: 18, size: 6.5, parent: flowsGroup });
  const sUo2 = stream(v3([[0.08, 1.98, 0.18], [0.92, 2.02, -0.52], [0.92, 0.68, -0.52], [2.65, 0.88, 0.42]]), 0x334155, { count: 22, size: 6.8, parent: flowsGroup });
  const sZirc = stream(v3([[1.9, 0.72, -0.82], [2.65, 0.72, -0.82], [4.55, 0.78, 0.12]]), 0x0e6ba8, { count: 18, size: 6.2, parent: flowsGroup });
  const sFuel = stream(v3([[3.48, 0.82, 0.42], [4.55, 0.82, 0.12], [5.48, 0.78, -0.15]]), 0x0d8a6a, { count: 18, size: 6.8, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...CICLO_NUCLEAR_CALLOUT_META[0]!, at: (v) => v.set(-5.25, 1.72, 0.15) },
    { ...CICLO_NUCLEAR_CALLOUT_META[1]!, at: (v) => v.set(-4.0, 0.96, 0.0) },
    { ...CICLO_NUCLEAR_CALLOUT_META[2]!, at: (v) => v.set(-2.48, 2.28, 0.2) },
    { ...CICLO_NUCLEAR_CALLOUT_META[3]!, at: (v) => v.set(-1.38, 1.15, -0.15) },
    { ...CICLO_NUCLEAR_CALLOUT_META[4]!, at: (v) => v.set(0.08, 2.42, 0.18) },
    { ...CICLO_NUCLEAR_CALLOUT_META[5]!, at: (v) => v.set(0.92, 2.38, -0.52) },
    { ...CICLO_NUCLEAR_CALLOUT_META[6]!, at: (v) => v.set(2.65, 1.38, 0.42) },
    { ...CICLO_NUCLEAR_CALLOUT_META[7]!, at: (v) => v.set(2.65, 1.05, -0.82) },
    { ...CICLO_NUCLEAR_CALLOUT_META[8]!, at: (v) => v.set(4.55, 1.48, 0.12) },
    { ...CICLO_NUCLEAR_CALLOUT_META[9]!, at: (v) => v.set(5.48, 1.24, -0.15) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 3, 5, 7, 9],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, CICLO_NUCLEAR_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, CICLO_NUCLEAR_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / CICLO_NUCLEAR_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      dissAgitator.rotation.y = rad * 4;
      filterDrum.rotation.x = rad * 2;
      const glowScale = 0.88 + Math.sin(rad * 6) * 0.12;
      fGlow.scale.set(1, glowScale, 1);
      pilgerHead.position.x = 2.65 + Math.sin(rad * 5) * 0.28;
      pelletsGroup.forEach((p, idx) => {
        p.position.x = 2.0 + ((idx * 0.42 + (th / 360) * 1.6) % 1.6);
      });
      fuelBundle.rotation.x = rad * 1.5;

      sUnH.advance(stepFrac * 1.9);
      sAuc.advance(stepFrac * 2.0);
      sUo2.advance(stepFrac * 2.1);
      sZirc.advance(stepFrac * 1.8);
      sFuel.advance(stepFrac * 2.0);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
