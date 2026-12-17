import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const RENDERING_SEBO_CYCLE_DEG = 360;

export const RENDERING_SEBO_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción cerrada y trituración primaria',
    short: 'Trituración (<50 mm)',
    pasoId: 'rend-p1-trituracion',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-4.6, 1.35, 0.15],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'Los subproductos cárnicos y avícolas de frigoríficos ingresan a tolvas cerradas bajo depresión para contener olores y se reducen por debajo de 50 mm en trituradores de ejes antes del digestor.',
    inputLabel: 'Subproductos cárnicos y avícolas crudos (huesos, grasa, vísceras)',
    machineAction: 'Tolva cerrada bajo depresión + triturador industrial de ejes (C-101)',
    outputLabel: 'Masa triturada homogénea (<50 mm) hacia cocción',
    tempDisplay: '15-25 °C',
    tempC: 20,
  },
  {
    index: 1,
    code: '02',
    name: 'Cocción, evaporación indirecta y esterilización',
    short: 'Digestor continuo',
    pasoId: 'rend-p2-digestion',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [-1.75, 1.3, 0.1],
    cameraDir: [2.5, 3.1, 7.3],
    cameraRadius: 3.2,
    summary:
      'En el digestor continuo encamisado con eje de discos calefaccionados por vapor saturado indirecto (115-133 °C) se evapora la humedad sin inyectar agua, se libera el sebo fundido y se esteriliza la matriz proteica.',
    inputLabel: 'Subproductos triturados + vapor saturado indirecto',
    machineAction: 'Digestor continuo de discos (D-201) con domo de vahos',
    outputLabel: 'Mezcla cocida (sebo libre + chicharrones secos) + vahos',
    tempDisplay: '115-133 °C',
    tempC: 128,
  },
  {
    index: 2,
    code: '03',
    name: 'Percolación y prensado continuo a tornillo',
    short: 'Percolación y prensa',
    pasoId: 'rend-p3-prensado',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [0.95, 1.15, 0.25],
    cameraDir: [2.5, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'La mezcla cocida drena el sebo libre en una bandeja percoladora con tamiz (~25% de grasa residual en sólidos) y pasa a prensas continuas a tornillo que reducen la grasa en la torta proteica hasta ~10%.',
    inputLabel: 'Mezcla cocida de sebo fundido y sólidos proteicos',
    machineAction: 'Bandeja percoladora drenante + prensa continua a tornillo (P-301)',
    outputLabel: 'Sebo crudo drenado/prensado + torta proteica (cracklings)',
    tempDisplay: '95-115 °C',
    tempC: 105,
  },
  {
    index: 3,
    code: '04',
    name: 'Clarificación de sebo y molienda de harina',
    short: 'Sebo y harina',
    pasoId: 'rend-p4-clarificacion',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [3.65, 1.35, 0.45],
    cameraDir: [2.6, 3.2, 7.3],
    cameraRadius: 3.3,
    summary:
      'El decanter centrífugo separa finos y humedad del sebo (almacenado calefaccionado a 65-75 °C para oleoquímica y biodiésel 2G), mientras la torta se muele y tamiza en harina proteica de carne y hueso.',
    inputLabel: 'Sebo crudo con finos + torta prensada (~10% grasa)',
    machineAction: 'Decanter centrífugo (S-301), tanque calefaccionado (T-401) y molino (M-401)',
    outputLabel: 'Sebo industrial (HS 1502.10) + harina proteica (HS 2301.10)',
    tempDisplay: '65-95 °C',
    tempC: 75,
  },
  {
    index: 4,
    code: '05',
    name: 'Condensación de vahos y abatimiento MTD',
    short: 'Condensador y biofiltro',
    pasoId: 'rend-p5-abatimiento',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.15, 1.35, -1.15],
    cameraDir: [2.4, 3.2, 7.3],
    cameraRadius: 3.3,
    summary:
      'Los vahos evaporados del digestor se condensan con agua de enfriamiento (recuperando calor latente) y los gases incondensables olorosos se abaten en un lecho biofiltrante o cámara de oxidación térmica.',
    inputLabel: 'Vahos de cocción + aire de extracción bajo depresión',
    machineAction: 'Condensador de vahos (E-501) + biofiltro de lecho orgánico (S-501)',
    outputLabel: 'Condensado a planta de efluentes + gases abatidos (BAT-AEL)',
    tempDisplay: '35-65 °C',
    tempC: 48,
  },
];

export const RENDERING_SEBO_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.35, 0.0],
  dir: [3.2, 4.1, 9.8],
  radius: 6.9,
  worldBox: [
    [-5.9, 0.0, -2.3],
    [6.1, 3.4, 2.3],
  ],
};

export const RENDERING_SEBO_CALLOUT_META = [
  { n: 1, name: 'Tolva cerrada bajo depresión', description: 'Recibe despojos y huesos de faena confinando olores en nave cerrada.', phaseIndex: 0 },
  { n: 2, name: 'Triturador de ejes (C-101)', description: 'Reduce el tamaño de partícula por debajo de 50 mm antes de la cocción.', phaseIndex: 0 },
  { n: 3, name: 'Digestor continuo encamisado (D-201)', description: 'Evapora el agua y libera el sebo por calentamiento indirecto a 115-133 °C.', phaseIndex: 1 },
  { n: 4, name: 'Eje rotativo de discos con vapor', description: 'Transfiere calor saturado sin diluir el producto con agua de inyección.', phaseIndex: 1 },
  { n: 5, name: 'Bandeja percoladora (V-301)', description: 'Drena por gravedad el sebo libre hasta ~25% de grasa en sólidos.', phaseIndex: 2 },
  { n: 6, name: 'Prensa continua a tornillo (P-301)', description: 'Exprime la fase sólida hasta ~10% de grasa residual en cracklings.', phaseIndex: 2 },
  { n: 7, name: 'Decanter y tanque de sebo (S-301 / T-401)', description: 'Clarifica sebo industrial (HS 1502.10) y lo mantiene fluido a 65-75 °C.', phaseIndex: 3 },
  { n: 8, name: 'Molino y silo de harina (M-401)', description: 'Muele, enfría y tamiza harina de carne y hueso (HS 2301.10).', phaseIndex: 3 },
  { n: 9, name: 'Condensador de vahos (E-501)', description: 'Condensa el vapor de cocción y separa el condensado hacia efluentes.', phaseIndex: 4 },
  { n: 10, name: 'Biofiltro MTD de olores (S-501)', description: 'Oxida sulfuros, aminas y ácidos grasos volátiles de gases incondensables.', phaseIndex: 4 },
] as const;

export function buildRenderingSeboMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  const deck = part(new T.BoxGeometry(12.6, 0.16, 4.7), M.concrete);
  deck.position.set(0.1, -0.08, 0);
  root.add(deck);

  // Fase 1: Tolva cerrada + triturador industrial C-101 + sinfín dosificador
  const hopperBody = part(new T.BoxGeometry(1.15, 0.85, 1.05), M.steel);
  hopperBody.position.set(-4.95, 1.48, 0.2);
  root.add(hopperBody);
  const hopperHood = ghost(new T.BoxGeometry(1.3, 0.52, 1.18));
  hopperHood.position.set(-4.95, 2.15, 0.2);
  casingsGroup.add(hopperHood);
  const hopperFunnel = part(new T.ConeGeometry(0.62, 0.65, 4), M.alloy);
  hopperFunnel.rotation.x = Math.PI;
  hopperFunnel.rotation.y = Math.PI / 4;
  hopperFunnel.position.set(-4.95, 0.74, 0.2);
  root.add(hopperFunnel);

  const crusherBox = part(new T.BoxGeometry(1.0, 0.64, 0.92), M.cobalt);
  crusherBox.position.set(-4.05, 0.42, 0.2);
  root.add(crusherBox);
  const crusherRotor = part(new T.CylinderGeometry(0.18, 0.18, 0.96, 14), M.carbon);
  crusherRotor.rotation.x = Math.PI / 2;
  crusherRotor.position.set(-4.05, 0.46, 0.2);
  root.add(crusherRotor);

  const feedScrew = part(new T.CylinderGeometry(0.16, 0.16, 1.05, 14), M.alloy);
  feedScrew.rotation.z = Math.PI / 2 - 0.34;
  feedScrew.position.set(-3.2, 0.9, 0.2);
  root.add(feedScrew);

  // Fase 2: Digestor continuo de discos D-201 en corte (ghost casing + discos rotativos)
  const cookerCasing = ghost(new T.CylinderGeometry(0.66, 0.66, 2.65, 20));
  cookerCasing.rotation.z = Math.PI / 2;
  cookerCasing.position.set(-1.65, 1.02, 0.2);
  casingsGroup.add(cookerCasing);

  const cookerCradle1 = part(new T.BoxGeometry(0.24, 0.62, 1.0), M.concreteDark);
  cookerCradle1.position.set(-2.55, 0.31, 0.2);
  root.add(cookerCradle1);
  const cookerCradle2 = part(new T.BoxGeometry(0.24, 0.62, 1.0), M.concreteDark);
  cookerCradle2.position.set(-0.75, 0.31, 0.2);
  root.add(cookerCradle2);

  const discShaftGroup = new T.Group();
  discShaftGroup.position.set(-1.65, 1.02, 0.2);
  root.add(discShaftGroup);
  const centralShaft = part(new T.CylinderGeometry(0.14, 0.14, 2.72, 16), M.steel);
  centralShaft.rotation.z = Math.PI / 2;
  discShaftGroup.add(centralShaft);
  for (let i = 0; i < 8; i++) {
    const disc = part(new T.CylinderGeometry(0.52, 0.52, 0.09, 18), i % 2 === 0 ? M.copper : M.refractory);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = -1.05 + i * 0.3;
    discShaftGroup.add(disc);
  }
  const vaporDome = part(new T.CylinderGeometry(0.26, 0.3, 0.62, 16), M.ceramic);
  vaporDome.position.set(-1.65, 1.88, 0.2);
  root.add(vaporDome);

  // Fase 3: Bandeja percoladora V-301 + prensa continua a tornillo P-301
  const percolatorPan = part(new T.BoxGeometry(1.18, 0.62, 0.96), M.ochreBath);
  percolatorPan.position.set(0.35, 0.72, 0.32);
  root.add(percolatorPan);
  const percolatorScreen = ghost(new T.BoxGeometry(1.26, 0.36, 1.04));
  percolatorScreen.position.set(0.35, 1.18, 0.32);
  casingsGroup.add(percolatorScreen);

  const pressBarrel = part(new T.CylinderGeometry(0.34, 0.42, 1.48, 18), M.steel);
  pressBarrel.rotation.z = Math.PI / 2;
  pressBarrel.position.set(1.75, 0.62, 0.48);
  root.add(pressBarrel);
  const pressGearbox = part(new T.BoxGeometry(0.45, 0.56, 0.56), M.cobalt);
  pressGearbox.position.set(1.0, 0.56, 0.48);
  root.add(pressGearbox);
  const pressShaft = part(new T.CylinderGeometry(0.11, 0.11, 1.72, 12), M.copper);
  pressShaft.rotation.z = Math.PI / 2;
  pressShaft.position.set(1.85, 0.62, 0.48);
  root.add(pressShaft);

  // Fase 4: Decanter centrífugo S-301 + tanque calefaccionado de sebo T-401 + molino M-401 + silo harina
  const decanterBody = part(new T.CylinderGeometry(0.28, 0.34, 1.22, 16), M.ceramic);
  decanterBody.rotation.z = Math.PI / 2;
  decanterBody.position.set(3.25, 0.78, 1.25);
  root.add(decanterBody);
  const decanterDrum = part(new T.CylinderGeometry(0.18, 0.18, 1.32, 12), M.ochreBath);
  decanterDrum.rotation.z = Math.PI / 2;
  decanterDrum.position.set(3.25, 0.78, 1.25);
  root.add(decanterDrum);

  const tallowTank = part(new T.CylinderGeometry(0.64, 0.64, 1.75, 20), M.ochreBath);
  tallowTank.position.set(4.85, 0.88, 1.15);
  root.add(tallowTank);
  const tallowCoil = ghost(new T.CylinderGeometry(0.72, 0.72, 1.85, 20));
  tallowCoil.position.set(4.85, 0.92, 1.15);
  casingsGroup.add(tallowCoil);

  const hammerMill = part(new T.CylinderGeometry(0.44, 0.44, 0.56, 18), M.emerald);
  hammerMill.rotation.x = Math.PI / 2;
  hammerMill.position.set(3.35, 0.68, -0.02);
  root.add(hammerMill);
  const mealSilo = part(new T.CylinderGeometry(0.56, 0.56, 1.85, 18), M.ceramic);
  mealSilo.position.set(4.85, 1.18, -0.15);
  root.add(mealSilo);
  const mealCone = part(new T.ConeGeometry(0.56, 0.6, 18), M.alloy);
  mealCone.rotation.x = Math.PI;
  mealCone.position.set(4.85, 0.06, -0.15);
  root.add(mealCone);

  // Fase 5: Condensador de vahos E-501 + biofiltro de lecho orgánico S-501 (en banda trasera)
  const condenser = part(new T.CylinderGeometry(0.36, 0.36, 1.65, 18), M.cobalt);
  condenser.rotation.z = Math.PI / 2;
  condenser.position.set(0.75, 1.28, -1.25);
  root.add(condenser);
  const condensatePot = part(new T.CylinderGeometry(0.28, 0.28, 0.75, 16), M.steel);
  condensatePot.position.set(1.65, 0.42, -1.25);
  root.add(condensatePot);

  const biofilterBed = part(new T.BoxGeometry(2.15, 0.96, 1.18), M.emerald);
  biofilterBed.position.set(3.45, 0.52, -1.35);
  root.add(biofilterBed);
  const biofilterPlenum = ghost(new T.BoxGeometry(2.26, 1.14, 1.28));
  biofilterPlenum.position.set(3.45, 0.58, -1.35);
  casingsGroup.add(biofilterPlenum);
  const ventStack = part(new T.CylinderGeometry(0.16, 0.2, 1.35, 14), M.ceramic);
  ventStack.position.set(4.15, 1.62, -1.35);
  root.add(ventStack);

  // Corrientes animadas deterministas
  const sCarga = stream(
    [
      new T.Vector3(-4.95, 2.25, 0.2),
      new T.Vector3(-4.95, 0.85, 0.2),
      new T.Vector3(-4.05, 0.48, 0.2),
      new T.Vector3(-2.75, 1.02, 0.2),
      new T.Vector3(-0.45, 1.02, 0.2),
      new T.Vector3(0.35, 0.85, 0.32),
    ],
    ATLAS_PHASE_HUES.red,
    { count: 22, size: 7.4, parent: flowsGroup }
  );

  const sSebo = stream(
    [
      new T.Vector3(0.35, 0.65, 0.48),
      new T.Vector3(1.75, 0.62, 0.72),
      new T.Vector3(3.25, 0.78, 1.25),
      new T.Vector3(4.85, 1.55, 1.15),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 18, size: 7.4, parent: flowsGroup }
  );

  const sHarina = stream(
    [
      new T.Vector3(1.75, 0.62, 0.32),
      new T.Vector3(3.35, 0.68, -0.02),
      new T.Vector3(4.85, 1.98, -0.15),
      new T.Vector3(4.85, 0.48, -0.15),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 18, size: 7.2, parent: flowsGroup }
  );

  const sVahos = stream(
    [
      new T.Vector3(-1.65, 2.15, 0.2),
      new T.Vector3(-1.65, 2.25, -1.25),
      new T.Vector3(0.75, 1.38, -1.25),
      new T.Vector3(2.38, 0.62, -1.35),
      new T.Vector3(4.15, 2.32, -1.35),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 22, size: 7.1, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sVahos.curve, 0.09, 6));

  const callouts: CalloutAnchorDef[] = [
    { ...RENDERING_SEBO_CALLOUT_META[0], at: (v) => v.set(-4.95, 2.38, 0.2) },
    { ...RENDERING_SEBO_CALLOUT_META[1], at: (v) => v.set(-4.05, 0.95, 0.2) },
    { ...RENDERING_SEBO_CALLOUT_META[2], at: (v) => v.set(-1.65, 2.2, 0.2) },
    { ...RENDERING_SEBO_CALLOUT_META[3], at: (v) => v.set(-0.9, 1.48, 0.2) },
    { ...RENDERING_SEBO_CALLOUT_META[4], at: (v) => v.set(0.35, 1.48, 0.32) },
    { ...RENDERING_SEBO_CALLOUT_META[5], at: (v) => v.set(1.75, 1.15, 0.48) },
    { ...RENDERING_SEBO_CALLOUT_META[6], at: (v) => v.set(4.85, 1.95, 1.15) },
    { ...RENDERING_SEBO_CALLOUT_META[7], at: (v) => v.set(3.35, 1.25, -0.02) },
    { ...RENDERING_SEBO_CALLOUT_META[8], at: (v) => v.set(0.75, 1.8, -1.25) },
    { ...RENDERING_SEBO_CALLOUT_META[9], at: (v) => v.set(3.45, 1.38, -1.35) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, RENDERING_SEBO_CYCLE_DEG);
    const rad = phi * D2R;

    crusherRotor.rotation.z = -rad * 6;
    discShaftGroup.rotation.x = rad * 4;
    pressShaft.rotation.x = rad * 5;
    decanterDrum.rotation.x = rad * 9;
    hammerMill.rotation.z = rad * 8;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sCarga.advance(rate * 1.05);
    sSebo.advance(rate * 1.0);
    sHarina.advance(rate * 0.95);
    sVahos.advance(rate * 1.15);

    const p = Math.min(4, Math.floor(phi / 72));
    sCarga.mat.opacity = p <= 1 ? 1.0 : 0.45;
    sSebo.mat.opacity = p >= 2 && p <= 3 ? 1.0 : 0.45;
    sHarina.mat.opacity = p >= 2 && p <= 3 ? 1.0 : 0.45;
    sVahos.mat.opacity = p === 1 || p === 4 ? 1.0 : 0.45;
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
