import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const VIDRIO_INDUSTRIAL_CYCLE_DEG = 360;

export const VIDRIO_INDUSTRIAL_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Dosificación de arena, Soda Solvay y cullet',
    short: 'Mezcla y cullet',
    pasoId: 'vidrio-p1-mezcla',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.6, 1.35, 0.0],
    cameraDir: [2.6, 3.2, 7.3],
    cameraRadius: 3.1,
    summary:
      'Los silos dosifican arena silícea (~71% SiO2), Soda Solvay (Na2CO3), caliza/dolomita y casco de vidrio reciclado (cullet: 10-25% en Float, 30-80% en envases) hacia la mezcladora.',
    inputLabel: '1,19 t mezcla (SiO2 + Na2CO3 + CaCO3) + cullet',
    machineAction: 'Silos de pesaje electrónico + mezclador vitrificable',
    outputLabel: 'Mezcla homogeneizada hacia cargador de horno',
    tempDisplay: 'Ambiente',
    tempC: 25,
  },
  {
    index: 1,
    code: '02',
    name: 'Fusión en horno regenerativo (1.550 °C)',
    short: 'Horno regenerativo',
    pasoId: 'vidrio-p2-horno',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [-1.5, 1.35, 0.0],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.1,
    summary:
      'El horno balsa continuo a gas natural funde y afina el silicato sódico-cálcico (5,0-8,5 GJ/t en Float según EU BREF 2013), con regeneradores refractarios que precalientan el aire a 1.200 °C.',
    inputLabel: 'Mezcla vitrificable + gas natural y aire precalentado',
    machineAction: 'Horno regenerativo continuo con cámaras alternadas',
    outputLabel: '1,00 t vidrio fundido + 0,20 t CO2 de proceso (IPCC)',
    tempDisplay: '1.500-1.580 °C',
    tempC: 1550,
  },
  {
    index: 2,
    code: '03',
    name: 'Baño de estaño Float o moldeo IS',
    short: 'Conformado Float / IS',
    pasoId: 'vidrio-p3-conformado',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [1.1, 1.05, 0.0],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.1,
    summary:
      'En vidrio plano (VASA Los Cardales / Llavallol), la cinta flota sobre estaño fundido bajo atmósfera N2/H2 logrando caras paralelas ópticas. En envases (Verallia / Rigolleau), las máquinas IS soplan botellas.',
    inputLabel: 'Vidrio fundido afinado (~1.100 °C) + gas N2/H2',
    machineAction: 'Baño de estaño líquido Float / máquinas de moldeo IS',
    outputLabel: 'Lámina continua Float o envases moldeados a 600 °C',
    tempDisplay: '1.050 -> 600 °C',
    tempC: 850,
  },
  {
    index: 3,
    code: '04',
    name: 'Recocido controlado en túnel Lehr',
    short: 'Túnel Lehr',
    pasoId: 'vidrio-p4-recocido',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [3.2, 0.95, 0.0],
    cameraDir: [2.5, 3.2, 7.2],
    cameraRadius: 3.0,
    summary:
      'La cinta continua o los envases recorren sobre rodillos un túnel de enfriamiento térmico controlado (550 -> 100 °C) para liberar tensiones residuales y evitar fracturas.',
    inputLabel: 'Vidrio conformado a 600 °C',
    machineAction: 'Túnel continuo de recocido por zonas térmicas',
    outputLabel: 'Vidrio estable sin tensiones residuales (~100 °C)',
    tempDisplay: '550 -> 100 °C',
    tempC: 300,
  },
  {
    index: 4,
    code: '05',
    name: 'Inspección láser, corte y retorno de cullet',
    short: 'Corte y reciclo',
    pasoId: 'vidrio-p5-inspeccion',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.95, 1.0, 0.0],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.0,
    summary:
      'Un puente óptico láser detecta microdefectos antes del corte automático en hojas Float o paletizado de botellas. Los recortes regresan en circuito cerrado como cullet al mezclador.',
    inputLabel: 'Vidrio recocido continuo',
    machineAction: 'Escáner óptico láser + mesa de corte y cinta de cullet',
    outputLabel: 'Hojas Float / envases terminados + reciclo cullet',
    tempDisplay: '35-50 °C',
    tempC: 40,
  },
];

export const VIDRIO_INDUSTRIAL_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.2, 1.2, 0.0],
  dir: [3.1, 4.0, 9.5],
  radius: 6.8,
  worldBox: [
    [-5.8, 0.0, -2.1],
    [6.1, 3.4, 2.1],
  ],
};

export const VIDRIO_INDUSTRIAL_CALLOUT_META = [
  { n: 1, name: 'Silos SiO2, Soda Solvay y Caliza', description: 'Almacenan materias primas minerales y cullet reciclado.', phaseIndex: 0 },
  { n: 2, name: 'Mezclador vitrificable (V-101)', description: 'Dosifica ~71% SiO2, Na2CO3 y CaCO3 hacia el horno.', phaseIndex: 0 },
  { n: 3, name: 'Horno regenerativo (F-201)', description: 'Fusión continua a 1.550 °C (5,0-8,5 GJ/t Float).', phaseIndex: 1 },
  { n: 4, name: 'Cámaras regeneradoras (E-201)', description: 'Recuperan calor de humos precalentando aire a 1.200 °C.', phaseIndex: 1 },
  { n: 5, name: 'Baño de estaño Float (R-301)', description: 'Lámina flotando sobre estaño fundido en atmósfera N2/H2.', phaseIndex: 2 },
  { n: 6, name: 'Línea paralela IS (envases)', description: 'Moldeo soplado-soplado de botellas para vino y oliva.', phaseIndex: 2 },
  { n: 7, name: 'Túnel de recocido Lehr (D-401)', description: 'Enfriamiento gradual (550 -> 100 °C) sin tensiones internas.', phaseIndex: 3 },
  { n: 8, name: 'Rodillos de tracción continua', description: 'Mantienen espesor y avance uniforme de la lámina.', phaseIndex: 3 },
  { n: 9, name: 'Puente láser y corte (S-401)', description: 'Inspección óptica y corte en hojas Float / paletizado.', phaseIndex: 4 },
  { n: 10, name: 'Retorno cerrado de cullet', description: 'Reintroduce vidrio reciclado reduciendo energía y CO2.', phaseIndex: 4 },
] as const;

export function buildVidrioIndustrialMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  const deck = part(new T.BoxGeometry(12.4, 0.16, 4.2), M.concrete);
  deck.position.set(0.15, -0.08, 0);
  root.add(deck);

  // Fase 1: 3 silos de materias primas (SiO2, Na2CO3, CaCO3) + mezclador
  const siloSpecs = [
    { x: -5.2, z: -0.75, mat: M.ceramic },
    { x: -5.2, z: 0.0, mat: M.cobalt },
    { x: -5.2, z: 0.75, mat: M.ochreBath },
  ];
  for (const s of siloSpecs) {
    const cyl = part(new T.CylinderGeometry(0.32, 0.32, 1.85, 16), s.mat);
    cyl.position.set(s.x, 0.96, s.z);
    root.add(cyl);
    const cap = part(new T.ConeGeometry(0.34, 0.28, 16), M.steel);
    cap.position.set(s.x, 2.02, s.z);
    root.add(cap);
  }
  const mixer = part(new T.BoxGeometry(0.85, 0.78, 1.05), M.steel);
  mixer.position.set(-3.9, 0.45, 0.0);
  root.add(mixer);

  // Fase 2: Horno balsa regenerativo en corte (ghost) + cámaras regeneradoras laterales
  const furnaceBath = part(new T.BoxGeometry(2.35, 0.48, 1.25), M.refractory);
  furnaceBath.position.set(-1.55, 0.32, 0.0);
  root.add(furnaceBath);
  const moltenGlass = part(new T.BoxGeometry(2.15, 0.16, 1.02), M.ochreBath);
  moltenGlass.position.set(-1.55, 0.62, 0.0);
  root.add(moltenGlass);
  const furnaceCrown = ghost(new T.BoxGeometry(2.45, 1.15, 1.35));
  furnaceCrown.position.set(-1.55, 1.12, 0.0);
  casingsGroup.add(furnaceCrown);
  const regenBack = part(new T.BoxGeometry(1.5, 1.45, 0.58), M.copper);
  regenBack.position.set(-1.55, 0.78, -1.12);
  root.add(regenBack);

  // Fase 3: Baño de estaño Float con cinta vítrea translúcida + módulo IS paralelo
  const floatBath = part(new T.BoxGeometry(2.1, 0.44, 1.05), M.cobalt);
  floatBath.position.set(0.95, 0.3, -0.35);
  root.add(floatBath);
  const floatRibbon = part(new T.BoxGeometry(5.3, 0.06, 0.72), M.glassEmerald);
  floatRibbon.position.set(2.45, 0.58, -0.35);
  root.add(floatRibbon);
  const floatHood = ghost(new T.BoxGeometry(2.2, 0.65, 1.15));
  floatHood.position.set(0.95, 0.82, -0.35);
  casingsGroup.add(floatHood);

  const isMachine = part(new T.BoxGeometry(1.35, 0.95, 0.78), M.steel);
  isMachine.position.set(0.95, 0.52, 0.95);
  root.add(isMachine);

  // Fase 4: Túnel de recocido Lehr + rodillos animados
  const lehrBody = part(new T.BoxGeometry(1.9, 0.58, 1.05), M.ceramic);
  lehrBody.position.set(3.2, 0.72, -0.35);
  root.add(lehrBody);
  const rollers: ReturnType<typeof part>[] = [];
  for (let i = 0; i < 4; i++) {
    const roll = part(new T.CylinderGeometry(0.08, 0.08, 0.9, 12), M.steel);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(2.45 + i * 0.5, 0.45, -0.35);
    root.add(roll);
    rollers.push(roll);
  }

  // Fase 5: Puente de inspección láser y corte + pila de hojas Float
  const scannerBridge = part(new T.BoxGeometry(0.32, 1.15, 1.25), M.emerald);
  scannerBridge.position.set(4.65, 0.7, -0.35);
  root.add(scannerBridge);
  const glassStack = part(new T.BoxGeometry(0.82, 0.85, 0.85), M.glass);
  glassStack.position.set(5.45, 0.48, -0.35);
  root.add(glassStack);

  // Flujos animados: mezcla -> horno -> cinta Float + reciclo de cullet
  const sBatch = stream(
    [
      new T.Vector3(-5.2, 1.1, 0.0),
      new T.Vector3(-3.9, 0.65, 0.0),
      new T.Vector3(-2.5, 0.7, 0.0),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 16, size: 7.4, parent: flowsGroup }
  );
  const sGlass = stream(
    [
      new T.Vector3(-2.4, 0.7, 0.0),
      new T.Vector3(-0.3, 0.65, -0.35),
      new T.Vector3(1.9, 0.62, -0.35),
      new T.Vector3(4.2, 0.62, -0.35),
      new T.Vector3(5.45, 0.62, -0.35),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 24, size: 7.2, parent: flowsGroup }
  );
  const sCullet = stream(
    [
      new T.Vector3(4.65, 0.4, 0.45),
      new T.Vector3(4.65, 0.3, 1.65),
      new T.Vector3(-3.9, 0.3, 1.65),
      new T.Vector3(-3.9, 0.55, 0.45),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 20, size: 6.8, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sCullet.curve, 0.08, 6));

  const callouts: CalloutAnchorDef[] = [
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[0], at: (v) => v.set(-5.2, 2.25, 0.0) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[1], at: (v) => v.set(-3.9, 1.05, 0.0) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[2], at: (v) => v.set(-1.55, 1.85, 0.0) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[3], at: (v) => v.set(-1.55, 1.65, -1.12) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[4], at: (v) => v.set(0.95, 1.25, -0.35) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[5], at: (v) => v.set(0.95, 1.15, 0.95) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[6], at: (v) => v.set(3.2, 1.18, -0.35) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[7], at: (v) => v.set(3.2, 0.45, 0.25) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[8], at: (v) => v.set(4.65, 1.45, -0.35) },
    { ...VIDRIO_INDUSTRIAL_CALLOUT_META[9], at: (v) => v.set(0.4, 0.45, 1.65) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, VIDRIO_INDUSTRIAL_CYCLE_DEG);
    const rad = phi * D2R;

    for (const r of rollers) {
      r.rotation.y = -rad * 6;
    }
    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sBatch.advance(rate * 1.0);
    sGlass.advance(rate * 1.1);
    sCullet.advance(rate * 0.9);

    const p = Math.min(4, Math.floor(phi / 72));
    sBatch.mat.opacity = p <= 1 ? 1.0 : 0.45;
    sGlass.mat.opacity = p >= 1 && p <= 3 ? 1.0 : 0.45;
    sCullet.mat.opacity = p === 0 || p === 4 ? 1.0 : 0.42;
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
