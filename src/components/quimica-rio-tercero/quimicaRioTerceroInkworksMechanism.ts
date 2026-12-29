/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Polo Químico Río Tercero (Cloro-Soda, HCl y PAC · Córdoba):
 *   Paso 01 (rt-p1-purificacion-salmuera): Saturador de NaCl, clarificador y columnas de resinas quelantes (Ca+Mg < 20 ppb)
 *   Paso 02 (rt-p2-electrolisis-cloro-soda): Banco de celdas electrolíticas de membrana con barras bus de cobre (2,5 MWh/t Cl2)
 *   Paso 03 (rt-p3-sintesis-hcl-hipoclorito): Quemador-absorbedor de grafito H2 + Cl2 -> 2HCl (33%) y torre NaClO
 *   Paso 04 (rt-p4-digestion-autoclave-pac): Autoclave antiácido presurizado (140 °C, 4-5 bar) digiriendo Al(OH)3 + HCl
 *   Paso 05 (rt-p5-ajuste-basicidad-despacho-pac): Filtración, ajuste PAC líquido 18% y torre spray de PAC sólido 30%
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

export const QUIMICA_RT_CYCLE_DEG = 360;

export const QUIMICA_RT_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Disolución y purificación química de salmuera saturada (NaCl)',
    short: 'Salmuera ultrapura',
    pasoId: 'rt-p1-purificacion-salmuera',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.65, 1.5, 0.0],
    cameraDir: [0.3, 0.46, 0.92],
    cameraRadius: 3.15,
    summary:
      'La sal industrial (NaCl, 1.680 kg/t Cl2) se disuelve, ablanda químicamente con Na2CO3/NaOH y se pule en columnas de resina quelante hasta dureza Ca+Mg < 20 ppb para proteger las membranas de intercambio iónico (EU CAK BREF).',
    inputLabel: 'Sal industrial NaCl (1.680 kg/t Cl2) + agua + Na2CO3/NaOH',
    machineAction: 'Saturador/clarificador (T-101) + columnas de resinas quelantes',
    outputLabel: 'Salmuera ultrapura (300 g/L NaCl, <20 ppb Ca/Mg)',
    tempDisplay: '60-70 °C · <20 ppb',
    tempC: 65,
  },
  {
    index: 1,
    code: '02',
    name: 'Electrólisis cloro-soda en celdas de membrana (BAT)',
    short: 'Celdas membrana',
    pasoId: 'rt-p2-electrolisis-cloro-soda',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.05, 1.45, 0.0],
    cameraDir: [0.2, 0.48, 0.94],
    cameraRadius: 3.25,
    summary:
      'Rectificadores de corriente continua alimentan el electrolizador de membrana (2,5 MWh/t Cl2 a 85-90 °C): 2NaCl + 2H2O -> Cl2 + 2NaOH + H2. El hidrógeno excedente integra sinergias químicas dentro del Polo de Río Tercero (H2O2).',
    inputLabel: 'Salmuera ultrapura + energía eléctrica CC (2,5 MWh/t Cl2)',
    machineAction: 'Banco bipolar de celdas de membrana y barras de cobre (C-102)',
    outputLabel: 'Cl2 (1.000 kg) + NaOH base 100% (1.128 kg) + H2 (28,4 kg)',
    tempDisplay: '85-90 °C · 2,5 MWh/t',
    tempC: 88,
  },
  {
    index: 2,
    code: '03',
    name: 'Síntesis de ácido clorhídrico (HCl 33%) e hipoclorito (NaClO)',
    short: 'Quemador HCl',
    pasoId: 'rt-p3-sintesis-hcl-hipoclorito',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [0.3, 1.75, 0.0],
    cameraDir: [0.1, 0.46, 0.96],
    cameraRadius: 3.25,
    summary:
      'El cloro y el hidrógeno reaccionan en un quemador-absorbedor integrado de grafito refrigerado con agua (H2 + Cl2 -> 2HCl) generando ácido clorhídrico al 33% p/p, mientras la torre contigua absorbe cloro en NaOH para hipoclorito.',
    inputLabel: 'Cl2 + H2 (leve exceso H2) + agua de absorción + NaOH',
    machineAction: 'Horno-absorbedor de grafito HCl (R-201) + torre de hipoclorito (T-202)',
    outputLabel: 'Ácido clorhídrico 33% (HS 2806.10) + soda cáustica e hipoclorito',
    tempDisplay: '1.800 °C llama / 45 °C',
    tempC: 45,
  },
  {
    index: 3,
    code: '04',
    name: 'Digestión en autoclave de Al(OH)3 + HCl a policloruro (PAC)',
    short: 'Autoclave PAC',
    pasoId: 'rt-p4-digestion-autoclave-pac',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.65, 1.55, 0.1],
    cameraDir: [-0.14, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'En autoclaves antiácidos presurizados (110-160 °C, 3-6 bar), el hidróxido de aluminio (Al(OH)3) reacciona con HCl propio para polimerizar especies hidroxi-alumínicas que dan origen al policloruro de aluminio (PAC) de alta basicidad.',
    inputLabel: 'Al(OH)3 hidratado (275 kg/t PAC) + HCl 33% (610 kg/t PAC)',
    machineAction: 'Reactor autoclave agitado revestido antiácido (R-301)',
    outputLabel: 'Licor crudo de policloruro de aluminio Aln(OH)mCl(3n-m)',
    tempDisplay: '110-160 °C · 3-6 bar',
    tempC: 140,
  },
  {
    index: 4,
    code: '05',
    name: 'Filtración, ajuste de basicidad y secado spray de PAC sólido',
    short: 'PAC 18% / 30%',
    pasoId: 'rt-p5-ajuste-basicidad-despacho-pac',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.75, 1.65, 0.0],
    cameraDir: [-0.28, 0.46, 0.92],
    cameraRadius: 3.25,
    summary:
      'Tras filtrar insolubles y estandarizar la basicidad para plantas potabilizadoras municipales (PAC líquido 18% Al2O3), una fracción se atomiza en torre spray (180 °C) obteniendo PAC sólido soluble al 30% Al2O3 (HS 2827.32).',
    inputLabel: 'Licor crudo de PAC filtrado',
    machineAction: 'Filtro prensa (S-302) + torre spray PAC sólido (D-303) y tanques despacho',
    outputLabel: 'PAC líquido 18% Al2O3 y PAC sólido 30% Al2O3 (potabilización)',
    tempDisplay: '35 °C líq. / 180 °C spray',
    tempC: 40,
  },
];

export const QUIMICA_RT_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.55, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-6.0, 0.0, -2.2],
    [6.0, 3.7, 2.2],
  ],
};

export const QUIMICA_RT_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Saturador de salmuera (T-101)', description: 'Disolución de NaCl y precipitación química de calcio y magnesio.', phaseIndex: 0 },
  { n: 2, name: 'Columnas de resinas quelantes', description: 'Pulido final hasta <20 ppb Ca+Mg para proteger las membranas.', phaseIndex: 0 },
  { n: 3, name: 'Celdas de membrana Cloro-Soda (C-102)', description: 'Electrólisis BAT (2,5 MWh/t Cl2): 2NaCl + 2H2O -> Cl2 + 2NaOH + H2.', phaseIndex: 1 },
  { n: 4, name: 'Barras bus de cobre (CC)', description: 'Alimentación eléctrica de alta corriente continua al electrolizador.', phaseIndex: 1 },
  { n: 5, name: 'Quemador-absorbedor grafito HCl (R-201)', description: 'Síntesis H2 + Cl2 -> 2HCl y absorción adiabática al 33% p/p.', phaseIndex: 2 },
  { n: 6, name: 'Torre de hipoclorito y soda (T-202)', description: 'Concentración de NaOH 50% (HS 2815.12) y absorción a NaClO.', phaseIndex: 2 },
  { n: 7, name: 'Tolva de alúmina hidratada Al(OH)3', description: 'Dosificación controlada de hidróxido de aluminio hacia el reactor.', phaseIndex: 3 },
  { n: 8, name: 'Autoclave de digestión PAC (R-301)', description: 'Ataque ácido a 140 °C y 4-5 bar formando polímeros de aluminio.', phaseIndex: 3 },
  { n: 9, name: 'Filtración y tanques PAC 18% (S-302)', description: 'Coagulante líquido estándar para plantas potabilizadoras de agua.', phaseIndex: 4 },
  { n: 10, name: 'Torre spray PAC sólido 30% (D-303)', description: 'Atomización a polvo soluble concentrado (HS 2827.32).', phaseIndex: 4 },
];

export function buildQuimicaRioTerceroMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.05, -0.12, 0);
  root.add(slab);

  const addPipe = (pts: [number, number, number][], radius = 0.052, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.65): Saturador T-101 + 2 columnas de resinas quelantes
  const g1 = new THREE.Group();
  root.add(g1);
  const satBase = part(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 18), M.concreteDark);
  satBase.position.set(-5.15, 0.1, 0.12);
  g1.add(satBase);
  const satLiquid = part(new THREE.CylinderGeometry(0.54, 0.54, 1.05, 18), M.ceramic, { outline: false });
  satLiquid.position.set(-5.15, 0.72, 0.12);
  g1.add(satLiquid);
  const satShell = ghost(new THREE.CylinderGeometry(0.62, 0.62, 1.48, 18), 30);
  satShell.position.set(-5.15, 0.94, 0.12);
  casingsGroup.add(satShell);
  const satAgitator = new THREE.Group();
  satAgitator.position.set(-5.15, 0.88, 0.12);
  const sRod = part(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 10), M.dark);
  satAgitator.add(sRod);
  const sBlade = part(new THREE.BoxGeometry(0.56, 0.08, 0.1), M.cobalt);
  sBlade.position.y = -0.35;
  satAgitator.add(sBlade);
  g1.add(satAgitator);

  for (const rz of [-0.36, 0.36]) {
    const resCol = part(new THREE.CylinderGeometry(0.22, 0.22, 1.68, 14), M.alloy);
    resCol.position.set(-4.0, 0.94, rz);
    g1.add(resCol);
    const resCap = part(new THREE.SphereGeometry(0.22, 12, 8), M.cobalt);
    resCap.position.set(-4.0, 1.78, rz);
    g1.add(resCap);
  }

  // FASE 02 (x ~ -2.05): Electrolizador de membrana C-102 + Barras bus de cobre
  const g2 = new THREE.Group();
  root.add(g2);
  const cellBed = part(new THREE.BoxGeometry(2.15, 0.42, 1.42), M.concreteDark);
  cellBed.position.set(-2.05, 0.21, 0.05);
  g2.add(cellBed);
  const cellCasing = ghost(new THREE.BoxGeometry(2.05, 1.32, 1.25), 26);
  cellCasing.position.set(-2.05, 1.08, 0.05);
  casingsGroup.add(cellCasing);

  // Placas bipolares y membranas alternadas
  const membranePlates: Array<InstanceType<typeof THREE.Group>> = [];
  for (let i = 0; i < 8; i++) {
    const px = -2.88 + i * 0.235;
    const plate = part(new THREE.BoxGeometry(0.08, 1.06, 1.02), i % 2 === 0 ? M.cobalt : M.alloy);
    plate.position.set(px, 1.06, 0.05);
    g2.add(plate);
    membranePlates.push(plate);
  }
  // Barras bus de cobre CC en frente y atrás
  for (const bz of [-0.74, 0.84]) {
    const bus = part(new THREE.BoxGeometry(2.18, 0.14, 0.12), M.copper);
    bus.position.set(-2.05, 1.78, bz);
    g2.add(bus);
  }

  // FASE 03 (x ~ 0.3): Quemador-absorbedor grafito HCl R-201 + Torre NaOH/NaClO T-202
  const g3 = new THREE.Group();
  root.add(g3);
  const hclBase = part(new THREE.CylinderGeometry(0.42, 0.48, 0.45, 16), M.concreteDark);
  hclBase.position.set(0.15, 0.225, 0.25);
  g3.add(hclBase);
  const hclCore = part(new THREE.CylinderGeometry(0.28, 0.28, 1.75, 14), M.carbon);
  hclCore.position.set(0.15, 1.32, 0.25);
  g3.add(hclCore);
  const hclFlame = part(new THREE.ConeGeometry(0.18, 0.45, 12), M.moltenAl, { outline: false });
  hclFlame.position.set(0.15, 0.82, 0.25);
  g3.add(hclFlame);
  const hclShell = ghost(new THREE.CylinderGeometry(0.42, 0.42, 2.05, 18), 30);
  hclShell.position.set(0.15, 1.48, 0.25);
  casingsGroup.add(hclShell);

  // Torre de hipoclorito / soda T-202
  const hypoCol = part(new THREE.CylinderGeometry(0.32, 0.34, 2.15, 16), M.emerald);
  hypoCol.position.set(0.72, 1.15, -0.95);
  g3.add(hypoCol);

  // FASE 04 (x ~ 2.65): Tolva Al(OH)3 + Autoclave digestión PAC R-301
  const g4 = new THREE.Group();
  root.add(g4);
  const alHopper = part(new THREE.ConeGeometry(0.36, 0.65, 14), M.ceramic);
  alHopper.rotation.x = Math.PI;
  alHopper.position.set(2.05, 2.38, -0.35);
  g4.add(alHopper);
  const alLegs = part(new THREE.BoxGeometry(0.62, 1.95, 0.62), M.steel);
  alLegs.position.set(2.05, 0.975, -0.35);
  g4.add(alLegs);

  // Autoclave presurizado PAC R-301 en corte
  const pacLegs = part(new THREE.CylinderGeometry(0.54, 0.6, 0.42, 16), M.concreteDark);
  pacLegs.position.set(2.82, 0.21, 0.25);
  g4.add(pacLegs);
  const pacFluid = part(new THREE.CylinderGeometry(0.52, 0.52, 1.18, 18), M.ochreBath, { outline: false });
  pacFluid.position.set(2.82, 1.02, 0.25);
  g4.add(pacFluid);
  const pacShell = ghost(new THREE.CylinderGeometry(0.62, 0.62, 1.65, 20), 28);
  pacShell.position.set(2.82, 1.24, 0.25);
  casingsGroup.add(pacShell);
  const pacCap = part(new THREE.SphereGeometry(0.62, 18, 12), M.cobalt);
  pacCap.position.set(2.82, 2.06, 0.25);
  g4.add(pacCap);
  const pacRotor = new THREE.Group();
  pacRotor.position.set(2.82, 1.18, 0.25);
  const pShaft = part(new THREE.CylinderGeometry(0.05, 0.05, 1.48, 10), M.dark);
  pacRotor.add(pShaft);
  for (const py of [-0.4, 0.1]) {
    const imp = part(new THREE.BoxGeometry(0.68, 0.08, 0.12), M.steel);
    imp.position.y = py;
    pacRotor.add(imp);
  }
  g4.add(pacRotor);

  // FASE 05 (x ~ 4.75): Filtro prensa S-302 + Tanque PAC 18% + Torre Spray PAC 30% D-303
  const g5 = new THREE.Group();
  root.add(g5);
  const filterPress = part(new THREE.BoxGeometry(0.95, 0.78, 0.68), M.steel);
  filterPress.position.set(4.15, 0.52, 0.72);
  g5.add(filterPress);
  const pacTank = part(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 16), M.emerald);
  pacTank.position.set(5.22, 0.68, 0.75);
  g5.add(pacTank);

  // Torre secadora spray PAC sólido 30% Al2O3
  const sprayCone = part(new THREE.ConeGeometry(0.58, 0.92, 18), M.alloy);
  sprayCone.rotation.x = Math.PI;
  sprayCone.position.set(4.92, 0.85, -0.68);
  g5.add(sprayCone);
  const sprayCyl = ghost(new THREE.CylinderGeometry(0.58, 0.58, 1.45, 18), 30);
  sprayCyl.position.set(4.92, 2.02, -0.68);
  casingsGroup.add(sprayCyl);
  const sprayRoof = part(new THREE.CylinderGeometry(0.32, 0.6, 0.28, 18), M.cobalt);
  sprayRoof.position.set(4.92, 2.88, -0.68);
  g5.add(sprayRoof);

  // Tuberías
  addPipe([[-4.52, 0.85, 0.12], [-4.0, 0.85, 0.0]], 0.05, M.steel);
  addPipe([[-3.78, 1.65, 0.0], [-3.1, 1.65, 0.05]], 0.052, M.cobalt);
  addPipe([[-1.02, 1.52, 0.25], [0.15, 1.52, 0.25]], 0.052, M.ochreBath);
  addPipe([[-1.02, 0.95, -0.35], [0.72, 0.95, -0.95]], 0.05, M.emerald);
  addPipe([[0.55, 1.98, 0.25], [1.65, 1.98, 0.25], [2.25, 1.98, 0.25]], 0.05, M.cobalt);
  addPipe([[3.42, 0.65, 0.25], [4.15, 0.65, 0.72], [5.22, 1.1, 0.75]], 0.05, M.emerald);
  addPipe([[4.15, 0.92, 0.55], [4.45, 2.85, -0.68], [4.92, 2.85, -0.68]], 0.045, M.cobalt);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sBrine = stream(v3([[-5.15, 1.25, 0.12], [-4.0, 1.45, 0.0], [-2.95, 1.35, 0.05]]), 0x0e6ba8, { count: 18, size: 6.5, parent: flowsGroup });
  const sCl2H2 = stream(v3([[-2.05, 1.45, 0.05], [-0.95, 1.52, 0.25], [0.15, 1.42, 0.25]]), 0xd97706, { count: 18, size: 6.8, parent: flowsGroup });
  const sNaOH = stream(v3([[-1.4, 0.95, -0.35], [0.72, 0.95, -0.95], [0.72, 2.05, -0.95]]), 0x0d8a6a, { count: 16, size: 6.2, parent: flowsGroup });
  const sHCl = stream(v3([[0.15, 2.05, 0.25], [1.65, 1.98, 0.25], [2.82, 1.55, 0.25]]), 0x0e6ba8, { count: 18, size: 6.8, parent: flowsGroup });
  const sPac = stream(v3([[3.42, 0.65, 0.25], [4.15, 0.65, 0.72], [4.92, 2.55, -0.68], [4.92, 0.65, -0.68]]), 0x0d8a6a, { count: 24, size: 6.8, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...QUIMICA_RT_CALLOUT_META[0]!, at: (v) => v.set(-5.15, 1.72, 0.12) },
    { ...QUIMICA_RT_CALLOUT_META[1]!, at: (v) => v.set(-4.0, 1.95, 0.0) },
    { ...QUIMICA_RT_CALLOUT_META[2]!, at: (v) => v.set(-2.05, 1.75, 0.05) },
    { ...QUIMICA_RT_CALLOUT_META[3]!, at: (v) => v.set(-2.05, 1.92, 0.84) },
    { ...QUIMICA_RT_CALLOUT_META[4]!, at: (v) => v.set(0.15, 2.52, 0.25) },
    { ...QUIMICA_RT_CALLOUT_META[5]!, at: (v) => v.set(0.72, 2.28, -0.95) },
    { ...QUIMICA_RT_CALLOUT_META[6]!, at: (v) => v.set(2.05, 2.75, -0.35) },
    { ...QUIMICA_RT_CALLOUT_META[7]!, at: (v) => v.set(2.82, 2.38, 0.25) },
    { ...QUIMICA_RT_CALLOUT_META[8]!, at: (v) => v.set(5.22, 1.38, 0.75) },
    { ...QUIMICA_RT_CALLOUT_META[9]!, at: (v) => v.set(4.92, 3.02, -0.68) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 3, 5, 8, 10],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, QUIMICA_RT_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, QUIMICA_RT_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / QUIMICA_RT_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      satAgitator.rotation.y = rad * 4;
      pacRotor.rotation.y = rad * 6;
      const flameScale = 0.88 + Math.sin(rad * 8) * 0.14;
      hclFlame.scale.set(1, flameScale, 1);
      // Pulsación sutil de placas electrolíticas
      membranePlates.forEach((p, idx) => {
        p.position.y = 1.06 + Math.sin(rad * 4 + idx * 0.5) * 0.015;
      });

      sBrine.advance(stepFrac * 1.9);
      sCl2H2.advance(stepFrac * 2.2);
      sNaOH.advance(stepFrac * 1.8);
      sHCl.advance(stepFrac * 2.1);
      sPac.advance(stepFrac * 2.0);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
