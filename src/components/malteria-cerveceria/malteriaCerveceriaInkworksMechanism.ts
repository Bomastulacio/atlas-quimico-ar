import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const MALTERIA_CERVECERIA_CYCLE_DEG = 360;

export const MALTERIA_CERVECERIA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Molienda, maceración enzimática y cuba filtro',
    short: 'Maceración y filtro',
    pasoId: 'cerv-p1-maceracion',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.45, 1.35, 0.15],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'La malta molida se mezcla con agua de proceso en el macerador (65-75 °C) donde las amilasas convierten el almidón en azúcares fermentables; luego la cuba filtro (lauter tun) separa el mosto dulce del bagazo húmedo.',
    inputLabel: 'Malta de cebada molida + agua tratada (~60 °C)',
    machineAction: 'Cuba maceradora encamisada (M-101) + cuba filtro lauter tun (S-101)',
    outputLabel: 'Mosto dulce filtrado + bagazo húmedo para nutrición animal',
    tempDisplay: '65-75 °C',
    tempC: 70,
  },
  {
    index: 1,
    code: '02',
    name: 'Cocción con lúpulo, whirlpool y enfriamiento',
    short: 'Cocción y whirlpool',
    pasoId: 'cerv-p2-coccion',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [-1.65, 1.55, 0.15],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.2,
    summary:
      'En la paila de cocción (100 °C, ~4% evaporación/h BAT) se isomerizan los alfa-ácidos del lúpulo; el whirlpool clarifica el trub caliente y el enfriador de placas lleva el mosto a 8-12 °C recuperando calor en agua.',
    inputLabel: 'Mosto dulce filtrado + lúpulo + vapor de calentamiento',
    machineAction: 'Paila de cocción / whirlpool (R-201) + enfriador de placas (E-201)',
    outputLabel: 'Mosto lupulado frío y oxigenado hacia fermentación',
    tempDisplay: '100 -> 10 °C',
    tempC: 100,
  },
  {
    index: 2,
    code: '03',
    name: 'Fermentación anaerobia CCT y maduración',
    short: 'Fermentadores CCT',
    pasoId: 'cerv-p3-fermentacion',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [1.15, 1.75, 0.1],
    cameraDir: [2.6, 3.1, 7.4],
    cameraRadius: 3.4,
    summary:
      'En la batería de tanques cilindro-cónicos encamisados con glicol (CCT), las levaduras transforman azúcares en etanol y CO2 biogénico; al finalizar se enfría a 0-2 °C para maduración y purga de levadura.',
    inputLabel: 'Mosto frío oxigenado + levadura Saccharomyces',
    machineAction: 'Batería de fermentadores cilindro-cónicos CCT (R-301)',
    outputLabel: 'Cerveza verde madurada (0-2 °C) + gas CO2 biogénico',
    tempDisplay: '8-15 -> 0-2 °C',
    tempC: 10,
  },
  {
    index: 3,
    code: '04',
    name: 'Recuperación y licuefacción de CO2 biogénico',
    short: 'Recuperación CO2',
    pasoId: 'cerv-p4-recuperacion-co2',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [2.35, 1.25, -1.25],
    cameraDir: [2.5, 3.2, 7.3],
    cameraRadius: 3.1,
    summary:
      'El CO2 desprendido en los CCT se colecta en circuito cerrado, se lava y depura en torres de carbón activado, se comprime y licúa a -20 °C y 16-18 bar para carbonatación e inertización grado alimenticio.',
    inputLabel: 'CO2 biogénico húmedo de cabecera de CCT',
    machineAction: 'Lavador, depurador de carbón, compresor y tanque CO2 (K-401)',
    outputLabel: 'CO2 líquido alimenticio (>99,9%) en reciclo cerrado',
    tempDisplay: '-20 °C · 17 bar',
    tempC: -20,
  },
  {
    index: 4,
    code: '05',
    name: 'Filtración, carbonatación y pasteurización',
    short: 'Filtración y envasado',
    pasoId: 'cerv-p5-filtracion-envasado',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [4.55, 1.35, 0.3],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'La cerveza madurada pasa por filtración a cerveza brillante, ajuste preciso de carbonatación con el CO2 recuperado, pasteurización controlada (60-72 °C) y llenado isobárico en botellas retornables, latas y barriles.',
    inputLabel: 'Cerveza madurada + CO2 biogénico recuperado',
    machineAction: 'Filtro de cerveza brillante (S-501) + pasteurizador (E-501)',
    outputLabel: 'Cerveza de malta envasada (HS 2203.00)',
    tempDisplay: '0 -> 60-72 °C',
    tempC: 65,
  },
];

export const MALTERIA_CERVECERIA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.45, 0.0],
  dir: [3.2, 4.1, 9.8],
  radius: 7.0,
  worldBox: [
    [-5.9, 0.0, -2.3],
    [6.1, 3.8, 2.3],
  ],
};

export const MALTERIA_CERVECERIA_CALLOUT_META = [
  { n: 1, name: 'Cuba maceradora (M-101)', description: 'Hidroliza enzimáticamente el almidón de malta a 65-75 °C.', phaseIndex: 0 },
  { n: 2, name: 'Cuba filtro lauter tun (S-101)', description: 'Separa el mosto dulce claro del bagazo húmedo de malta.', phaseIndex: 0 },
  { n: 3, name: 'Paila de cocción y whirlpool (R-201)', description: 'Hierve el mosto con lúpulo a 100 °C y decanta el trub caliente.', phaseIndex: 1 },
  { n: 4, name: 'Enfriador de mosto a placas (E-201)', description: 'Enfría el mosto a 8-12 °C recuperando calor en agua de proceso.', phaseIndex: 1 },
  { n: 5, name: 'Fermentadores CCT en corte (R-301)', description: 'Convierte azúcares en etanol y CO2 biogénico con camisas de glicol.', phaseIndex: 2 },
  { n: 6, name: 'Colector de CO2 biogénico', description: 'Captura en cabecera el gas de fermentación sin venteo atmosférico.', phaseIndex: 2 },
  { n: 7, name: 'Depuración y compresión CO2 (K-401)', description: 'Lava, desodoriza en carbón activado y licúa CO2 a -20 °C y 17 bar.', phaseIndex: 3 },
  { n: 8, name: 'Tanque criogénico de CO2 alimenticio', description: 'Almacena CO2 >99,9% para carbonatación e inertización cerrada.', phaseIndex: 3 },
  { n: 9, name: 'Filtro y carbonatador (S-501)', description: 'Clarifica a cerveza brillante e inyecta el CO2 recuperado.', phaseIndex: 4 },
  { n: 10, name: 'Pasteurizador y línea envasado (E-501)', description: 'Estabiliza a 60-72 °C y envasa en vidrio, lata y barril.', phaseIndex: 4 },
] as const;

export function buildMalteriaCerveceriaMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  const deck = part(new T.BoxGeometry(12.6, 0.16, 4.7), M.concrete);
  deck.position.set(0.1, -0.08, 0);
  root.add(deck);

  // Fase 1: Cuba maceradora M-101 + agitador rotativo + Cuba filtro lauter tun S-101
  const mashTun = part(new T.CylinderGeometry(0.68, 0.68, 1.35, 20), M.copper);
  mashTun.position.set(-4.85, 0.78, 0.25);
  root.add(mashTun);
  const mashDome = part(new T.SphereGeometry(0.68, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.copper);
  mashDome.position.set(-4.85, 1.45, 0.25);
  root.add(mashDome);
  const mashAgitator = part(new T.CylinderGeometry(0.08, 0.08, 1.55, 10), M.steel);
  mashAgitator.position.set(-4.85, 1.65, 0.25);
  root.add(mashAgitator);

  const lauterTun = part(new T.CylinderGeometry(0.74, 0.74, 0.96, 20), M.ochreBath);
  lauterTun.position.set(-3.45, 0.62, 0.35);
  root.add(lauterTun);
  const lauterHood = ghost(new T.CylinderGeometry(0.78, 0.78, 0.62, 20));
  lauterHood.position.set(-3.45, 1.4, 0.35);
  casingsGroup.add(lauterHood);
  const lauterRake = part(new T.BoxGeometry(1.15, 0.09, 0.14), M.steel);
  lauterRake.position.set(-3.45, 1.18, 0.35);
  root.add(lauterRake);

  // Fase 2: Paila de cocción R-201 + chimenea vapor + Whirlpool + Enfriador de placas E-201
  const brewKettle = part(new T.CylinderGeometry(0.7, 0.7, 1.52, 20), M.refractory);
  brewKettle.position.set(-1.75, 0.88, 0.2);
  root.add(brewKettle);
  const kettleDome = part(new T.ConeGeometry(0.7, 0.58, 20), M.copper);
  kettleDome.position.set(-1.75, 1.92, 0.2);
  root.add(kettleDome);
  const vaporStack = part(new T.CylinderGeometry(0.18, 0.2, 0.95, 14), M.ceramic);
  vaporStack.position.set(-1.75, 2.65, 0.2);
  root.add(vaporStack);

  const plateCooler = part(new T.BoxGeometry(0.88, 0.96, 0.52), M.cobalt);
  plateCooler.position.set(-0.55, 0.6, 0.72);
  root.add(plateCooler);

  // Fase 3: Batería de 3 fermentadores cilindro-cónicos CCT (uno en corte ghost)
  const cctPositions: Array<[number, number, boolean]> = [
    [0.75, 0.52, true],
    [1.68, 0.52, false],
    [1.22, -0.35, false],
  ];
  for (const [cx, cz, isCutaway] of cctPositions) {
    const cone = part(new T.ConeGeometry(0.46, 0.78, 18), M.steel);
    cone.rotation.x = Math.PI;
    cone.position.set(cx, 0.56, cz);
    root.add(cone);

    if (isCutaway) {
      const bodyGhost = ghost(new T.CylinderGeometry(0.48, 0.48, 2.05, 18));
      bodyGhost.position.set(cx, 1.96, cz);
      casingsGroup.add(bodyGhost);
      const innerBeer = part(new T.CylinderGeometry(0.39, 0.39, 1.55, 16), M.ochreBath);
      innerBeer.position.set(cx, 1.72, cz);
      root.add(innerBeer);
    } else {
      const body = part(new T.CylinderGeometry(0.46, 0.46, 2.05, 18), M.ceramic);
      body.position.set(cx, 1.96, cz);
      root.add(body);
    }
    const topCap = part(new T.SphereGeometry(0.46, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
    topCap.position.set(cx, 2.98, cz);
    root.add(topCap);
  }

  // Fase 4: Planta recuperadora y licuefacción CO2 K-401 (banda trasera)
  const co2Scrubber = part(new T.CylinderGeometry(0.26, 0.28, 1.75, 16), M.emerald);
  co2Scrubber.position.set(1.55, 0.92, -1.42);
  root.add(co2Scrubber);
  const co2Compressor = part(new T.BoxGeometry(0.88, 0.64, 0.72), M.cobalt);
  co2Compressor.position.set(2.45, 0.42, -1.42);
  root.add(co2Compressor);
  const co2Flywheel = part(new T.CylinderGeometry(0.24, 0.24, 0.12, 16), M.carbon);
  co2Flywheel.rotation.x = Math.PI / 2;
  co2Flywheel.position.set(2.45, 0.52, -1.0);
  root.add(co2Flywheel);
  const co2Tank = part(new T.CylinderGeometry(0.42, 0.42, 1.65, 18), M.ceramic);
  co2Tank.rotation.z = Math.PI / 2;
  co2Tank.position.set(3.85, 0.74, -1.42);
  root.add(co2Tank);

  // Fase 5: Filtro cerveza brillante S-501 + Pasteurizador y envasado E-501
  const brightFilter = part(new T.CylinderGeometry(0.42, 0.42, 1.55, 18), M.cobalt);
  brightFilter.position.set(3.65, 0.85, 0.55);
  root.add(brightFilter);
  const brightTank = part(new T.CylinderGeometry(0.48, 0.48, 1.65, 18), M.steel);
  brightTank.position.set(4.62, 0.9, 0.55);
  root.add(brightTank);
  const pasteurizer = part(new T.BoxGeometry(1.42, 0.78, 0.95), M.emerald);
  pasteurizer.position.set(5.15, 0.48, -0.35);
  root.add(pasteurizer);
  const pastGhost = ghost(new T.BoxGeometry(1.52, 0.92, 1.05));
  pastGhost.position.set(5.15, 0.52, -0.35);
  casingsGroup.add(pastGhost);

  // Corrientes animadas deterministas
  const sMosto = stream(
    [
      new T.Vector3(-4.85, 1.5, 0.25),
      new T.Vector3(-3.45, 1.15, 0.35),
      new T.Vector3(-1.75, 1.55, 0.2),
      new T.Vector3(-0.55, 0.75, 0.72),
      new T.Vector3(0.75, 1.25, 0.52),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 22, size: 7.4, parent: flowsGroup }
  );

  const sCO2 = stream(
    [
      new T.Vector3(0.75, 3.25, 0.52),
      new T.Vector3(1.22, 3.25, -0.35),
      new T.Vector3(1.55, 1.85, -1.42),
      new T.Vector3(2.45, 0.72, -1.42),
      new T.Vector3(3.85, 0.78, -1.42),
      new T.Vector3(3.65, 1.45, 0.55),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 24, size: 7.2, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sCO2.curve, 0.08, 6));

  const sCerveza = stream(
    [
      new T.Vector3(1.68, 1.15, 0.52),
      new T.Vector3(3.65, 1.05, 0.55),
      new T.Vector3(4.62, 1.05, 0.55),
      new T.Vector3(5.15, 0.65, -0.35),
      new T.Vector3(5.95, 0.65, -0.35),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 20, size: 7.4, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...MALTERIA_CERVECERIA_CALLOUT_META[0], at: (v) => v.set(-4.85, 2.25, 0.25) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[1], at: (v) => v.set(-3.45, 1.78, 0.35) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[2], at: (v) => v.set(-1.75, 2.95, 0.2) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[3], at: (v) => v.set(-0.55, 1.25, 0.72) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[4], at: (v) => v.set(0.75, 2.55, 0.52) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[5], at: (v) => v.set(1.22, 3.42, -0.35) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[6], at: (v) => v.set(2.45, 1.18, -1.42) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[7], at: (v) => v.set(3.85, 1.38, -1.42) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[8], at: (v) => v.set(3.65, 1.85, 0.55) },
    { ...MALTERIA_CERVECERIA_CALLOUT_META[9], at: (v) => v.set(5.15, 1.15, -0.35) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, MALTERIA_CERVECERIA_CYCLE_DEG);
    const rad = phi * D2R;

    lauterRake.rotation.y = rad * 3;
    co2Flywheel.rotation.z = -rad * 8;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sMosto.advance(rate * 1.05);
    sCO2.advance(rate * 1.15);
    sCerveza.advance(rate * 1.0);

    const p = Math.min(4, Math.floor(phi / 72));
    sMosto.mat.opacity = p <= 1 ? 1.0 : 0.45;
    sCO2.mat.opacity = p === 2 || p === 3 ? 1.0 : 0.45;
    sCerveza.mat.opacity = p >= 3 ? 1.0 : 0.45;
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
