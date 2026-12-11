import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const ACIDO_SULFURICO_CYCLE_DEG = 360;

export const ACIDO_SULFURICO_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Combustión de azufre y caldera recuperadora',
    short: 'Horno de azufre',
    pasoId: 'sulf-p1-combustion',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.4, 1.15, 0.0],
    cameraDir: [2.6, 3.2, 7.3],
    cameraRadius: 3.1,
    summary:
      'El azufre elemental fundido se pulveriza y quema con aire deshumidificado a ~1.000 °C formando gas SO2 al 10-12%. La caldera acuotubular recupera el calor exotérmico como vapor de alta presión.',
    inputLabel: 'Azufre líquido (S) + aire seco',
    machineAction: 'Horno refractario de combustión + caldera recuperadora de vapor',
    outputLabel: 'Gas SO2 enfriado a 420 °C + vapor HP exportable',
    tempDisplay: '950-1.050 °C',
    tempC: 1000,
  },
  {
    index: 1,
    code: '02',
    name: 'Oxidación catalítica en convertidor V2O5',
    short: 'Convertidor V2O5',
    pasoId: 'sulf-p2-convertidor',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [-1.7, 1.7, -0.1],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.1,
    summary:
      'El gas SO2 atraviesa un reactor vertical con 4 lechos de catalizador de pentóxido de vanadio (V2O5) y enfriamiento interetapa para oxidar exotérmicamente SO2 a SO3.',
    inputLabel: 'Gas SO2 + O2 a 420 °C',
    machineAction: 'Reactor multilecho V2O5 con intercambiadores interetapa',
    outputLabel: 'Gas SO3 hacia torre de absorción intermedia',
    tempDisplay: '420-620 °C',
    tempC: 520,
  },
  {
    index: 2,
    code: '03',
    name: 'Doble absorción intermedia y final (DCDA)',
    short: 'Torres DCDA',
    pasoId: 'sulf-p3-dcda',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.55, 1.65, -0.1],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.1,
    summary:
      'El SO3 se absorbe en H2SO4 al 98,5% en la torre intermedia; el gas pobre retorna al 4° lecho y pasa a la torre final, superando 99,5% de conversión global hacia H2SO4 comercial.',
    inputLabel: 'Gas SO3 + agua desmineralizada en reciclo ácido',
    machineAction: 'Torres de absorción intermedia y final con eliminador de nieblas',
    outputLabel: 'Ácido sulfúrico comercial H2SO4 (98%)',
    tempDisplay: '70-180 °C',
    tempC: 110,
  },
  {
    index: 3,
    code: '04',
    name: 'Acidulación de roca fosfórica y curado',
    short: 'Acidulador SSP',
    pasoId: 'sulf-p4-acidulacion',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [2.7, 1.25, 0.1],
    cameraDir: [2.5, 3.2, 7.2],
    cameraRadius: 3.0,
    summary:
      'En el complejo fosfatado (Ramallo), la roca fosfórica molida reacciona en mezclador continuo y cámara den con H2SO4 diluido (65-75%) generando fosfato monocálcico y yeso (CaSO4).',
    inputLabel: 'Roca fosfórica Ca5(PO4)3F + H2SO4 (65-75%)',
    machineAction: 'Mezclador cónico + cámara continua de curado (den)',
    outputLabel: 'Superfosfato simple curado + gases HF/SiF4 a lavado',
    tempDisplay: '90-115 °C',
    tempC: 105,
  },
  {
    index: 4,
    code: '05',
    name: 'Granulación SSP y lavador de fluoruros',
    short: 'Granulador y lavado',
    pasoId: 'sulf-p5-granulacion',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.7, 1.25, 0.0],
    cameraDir: [2.6, 3.2, 7.3],
    cameraRadius: 3.1,
    summary:
      'El superfosfato curado se granula y seca en tambor rotativo hasta grado 0-19-0-12S-20Ca, mientras un lavador húmedo abate los fluoruros (HF/SiF4) antes del venteo.',
    inputLabel: 'SSP curado + gases fluorados de acidulación',
    machineAction: 'Tambor granulador rotativo + torre lavadora húmeda',
    outputLabel: 'Superfosfato Simple granulado (SPS) y gases abatidos',
    tempDisplay: '80-95 °C',
    tempC: 85,
  },
];

export const ACIDO_SULFURICO_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.2, 1.45, 0.0],
  dir: [3.1, 4.0, 9.5],
  radius: 6.8,
  worldBox: [
    [-5.8, 0.0, -2.1],
    [6.1, 3.8, 2.1],
  ],
};

export const ACIDO_SULFURICO_CALLOUT_META = [
  { n: 1, name: 'Horno de azufre (F-101)', description: 'Quema azufre líquido con aire seco a ~1.000 °C generando SO2.', phaseIndex: 0 },
  { n: 2, name: 'Caldera recuperadora (E-101)', description: 'Recupera calor exotérmico como vapor HP y enfría el gas a 420 °C.', phaseIndex: 0 },
  { n: 3, name: 'Convertidor V2O5 (R-201)', description: 'Reactor de 4 lechos catalíticos que oxida SO2 a SO3.', phaseIndex: 1 },
  { n: 4, name: 'Reciclo interetapa DCDA', description: 'Retorna gas pobre al 4° lecho superando 99,5% de conversión.', phaseIndex: 1 },
  { n: 5, name: 'Torre absorción intermedia (T-201)', description: 'Absorbe SO3 tras el 3° lecho en H2SO4 concentrado al 98,5%.', phaseIndex: 2 },
  { n: 6, name: 'Torre absorción final (T-202)', description: 'Completa la absorción de SO3 y despacha H2SO4 comercial.', phaseIndex: 2 },
  { n: 7, name: 'Acidulador y cámara den (R-301)', description: 'Ataca roca fosfórica con H2SO4 formando Ca(H2PO4)2 + CaSO4.', phaseIndex: 3 },
  { n: 8, name: 'Tolva de roca fosfórica', description: 'Alimenta fluorapatita molida al mezclador continuo.', phaseIndex: 3 },
  { n: 9, name: 'Tambor granulador SSP (G-401)', description: 'Granula y seca el superfosfato simple (0-19-0-12S-20Ca).', phaseIndex: 4 },
  { n: 10, name: 'Lavador de fluoruros (S-401)', description: 'Abate gases HF/SiF4 del acidulador mediante lavado húmedo.', phaseIndex: 4 },
] as const;

export function buildAcidoSulfuricoMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  const deck = part(new T.BoxGeometry(12.4, 0.16, 4.2), M.concrete);
  deck.position.set(0.15, -0.08, 0);
  root.add(deck);

  // Fase 1: Horno de azufre horizontal + caldera recuperadora
  const burner = part(new T.CylinderGeometry(0.54, 0.54, 1.85, 20), M.refractory);
  burner.rotation.z = Math.PI / 2;
  burner.position.set(-4.65, 0.72, 0.1);
  root.add(burner);
  const boiler = part(new T.CylinderGeometry(0.46, 0.46, 1.3, 18), M.steel);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(-3.05, 0.78, 0.1);
  root.add(boiler);
  const steamDrum = part(new T.CylinderGeometry(0.22, 0.22, 1.15, 14), M.ceramic);
  steamDrum.rotation.z = Math.PI / 2;
  steamDrum.position.set(-3.05, 1.55, 0.1);
  root.add(steamDrum);

  // Fase 2: Convertidor multilecho V2O5 en corte (ghost)
  const converterShell = ghost(new T.CylinderGeometry(0.72, 0.72, 2.9, 20));
  converterShell.position.set(-1.35, 1.55, -0.15);
  casingsGroup.add(converterShell);
  for (let i = 0; i < 4; i++) {
    const bed = part(new T.CylinderGeometry(0.62, 0.62, 0.24, 18), i % 2 === 0 ? M.ochreBath : M.copper);
    bed.position.set(-1.35, 0.58 + i * 0.62, -0.15);
    root.add(bed);
  }

  // Fase 3: Torres de doble absorción DCDA (T-201 y T-202)
  const tower1 = part(new T.CylinderGeometry(0.44, 0.46, 2.65, 18), M.cobalt);
  tower1.position.set(0.25, 1.38, -0.55);
  root.add(tower1);
  const tower2 = part(new T.CylinderGeometry(0.44, 0.46, 2.5, 18), M.steel);
  tower2.position.set(1.05, 1.3, 0.55);
  root.add(tower2);
  const acidTank = part(new T.CylinderGeometry(0.42, 0.42, 0.9, 16), M.ceramic);
  acidTank.position.set(1.65, 0.45, -0.75);
  root.add(acidTank);

  // Fase 4: Tolva roca fosfórica + acidulador + cámara den
  const rockHopper = part(new T.ConeGeometry(0.5, 0.85, 16), M.ceramic);
  rockHopper.rotation.x = Math.PI;
  rockHopper.position.set(2.55, 2.05, 0.2);
  root.add(rockHopper);
  const denBox = part(new T.BoxGeometry(1.55, 0.95, 1.1), M.ochreBath);
  denBox.position.set(2.9, 0.52, 0.2);
  root.add(denBox);
  const denCasing = ghost(new T.BoxGeometry(1.75, 1.15, 1.28));
  denCasing.position.set(2.9, 0.58, 0.2);
  casingsGroup.add(denCasing);

  // Fase 5: Tambor granulador rotativo + lavador de fluoruros
  const granulator = part(new T.CylinderGeometry(0.46, 0.46, 1.75, 18), M.emerald);
  granulator.rotation.z = Math.PI / 2;
  granulator.position.set(4.85, 0.72, 0.55);
  root.add(granulator);
  const scrubber = part(new T.CylinderGeometry(0.38, 0.42, 2.15, 18), M.cobalt);
  scrubber.position.set(4.95, 1.12, -0.82);
  root.add(scrubber);

  // Flujos animados deterministas
  const sSO2 = stream(
    [
      new T.Vector3(-5.45, 0.72, 0.1),
      new T.Vector3(-3.05, 0.78, 0.1),
      new T.Vector3(-1.35, 2.55, -0.15),
      new T.Vector3(-1.35, 0.85, -0.15),
    ],
    ATLAS_PHASE_HUES.red,
    { count: 20, size: 7.4, parent: flowsGroup }
  );
  const sDCDA = stream(
    [
      new T.Vector3(-1.35, 1.4, -0.15),
      new T.Vector3(0.25, 0.65, -0.55),
      new T.Vector3(0.25, 2.55, -0.55),
      new T.Vector3(-1.35, 2.2, -0.15),
      new T.Vector3(1.05, 0.65, 0.55),
      new T.Vector3(1.05, 2.2, 0.55),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 22, size: 7.2, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sDCDA.curve, 0.09, 6));

  const sSSP = stream(
    [
      new T.Vector3(1.05, 0.55, 0.55),
      new T.Vector3(2.55, 1.55, 0.2),
      new T.Vector3(2.9, 0.65, 0.2),
      new T.Vector3(4.85, 0.72, 0.55),
      new T.Vector3(5.85, 0.72, 0.55),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 22, size: 7.5, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...ACIDO_SULFURICO_CALLOUT_META[0], at: (v) => v.set(-4.65, 1.38, 0.1) },
    { ...ACIDO_SULFURICO_CALLOUT_META[1], at: (v) => v.set(-3.05, 1.88, 0.1) },
    { ...ACIDO_SULFURICO_CALLOUT_META[2], at: (v) => v.set(-1.35, 2.95, -0.15) },
    { ...ACIDO_SULFURICO_CALLOUT_META[3], at: (v) => v.set(-0.55, 2.2, -0.35) },
    { ...ACIDO_SULFURICO_CALLOUT_META[4], at: (v) => v.set(0.25, 2.8, -0.55) },
    { ...ACIDO_SULFURICO_CALLOUT_META[5], at: (v) => v.set(1.05, 2.65, 0.55) },
    { ...ACIDO_SULFURICO_CALLOUT_META[6], at: (v) => v.set(2.9, 1.2, 0.2) },
    { ...ACIDO_SULFURICO_CALLOUT_META[7], at: (v) => v.set(2.55, 2.55, 0.2) },
    { ...ACIDO_SULFURICO_CALLOUT_META[8], at: (v) => v.set(4.85, 1.3, 0.55) },
    { ...ACIDO_SULFURICO_CALLOUT_META[9], at: (v) => v.set(4.95, 2.35, -0.82) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, ACIDO_SULFURICO_CYCLE_DEG);
    const rad = phi * D2R;

    granulator.rotation.x = rad * 5;
    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sSO2.advance(rate * 1.1);
    sDCDA.advance(rate * 1.05);
    sSSP.advance(rate * 0.95);

    const p = Math.min(4, Math.floor(phi / 72));
    sSO2.mat.opacity = p <= 1 ? 1.0 : 0.45;
    sDCDA.mat.opacity = p >= 1 && p <= 2 ? 1.0 : 0.45;
    sSSP.mat.opacity = p >= 3 ? 1.0 : 0.45;
  }

  return {
    root,
    callouts,
    compactCalloutIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    pose,
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
