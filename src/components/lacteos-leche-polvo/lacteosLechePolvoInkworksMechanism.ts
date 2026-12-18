import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const LACTEOS_LECHE_POLVO_CYCLE_DEG = 360;

export const LACTEOS_LECHE_POLVO_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción refrigerada y estandarización centrífuga',
    short: 'Recepción y descremado',
    pasoId: 'lac-p1',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-4.65, 1.5, 0.15],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'La leche cruda (~87,5% agua y 12,5% sólidos totales) ingresa filtrada y desaireada a <= 4 °C en silos isotérmicos; luego se precalienta a ~50 °C y pasa por una descremadora centrífuga de discos para ajustar el tenor graso.',
    inputLabel: 'Leche cruda refrigerada (8,755 L/kg LPE, 4 °C)',
    machineAction: 'Silos isotérmicos (T-101) + descremadora centrífuga de discos (S-101)',
    outputLabel: 'Leche estandarizada + crema excedente (~40% grasa)',
    tempDisplay: '4 -> 50 °C',
    tempC: 50,
  },
  {
    index: 1,
    code: '02',
    name: 'Pasteurización HTST y regeneración térmica',
    short: 'Pasteurización HTST',
    pasoId: 'lac-p2',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-2.0, 1.25, 0.25],
    cameraDir: [2.5, 3.1, 7.2],
    cameraRadius: 2.9,
    summary:
      'El intercambiador de placas HTST calienta la leche a 72-75 °C durante 15 segundos con más de 85% de regeneración térmica, inactivando patógenos y lipasas antes de ingresar al evaporador.',
    inputLabel: 'Leche estandarizada (~12,5% sólidos totales)',
    machineAction: 'Intercambiador de placas HTST (E-201) + tubo de retención 15 s',
    outputLabel: 'Leche pasteurizada precalentada hacia evaporación',
    tempDisplay: '72-75 °C (15 s)',
    tempC: 74,
  },
  {
    index: 2,
    code: '03',
    name: 'Evaporación de película descendente al vacío (MVR)',
    short: 'Evaporador MVR',
    pasoId: 'lac-p3',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [0.35, 1.75, 0.05],
    cameraDir: [2.6, 3.1, 7.4],
    cameraRadius: 3.4,
    summary:
      'La leche desciende en película fina dentro de tubos al vacío (0,08-0,30 bar, 40-70 °C) concentrándose hasta 48-50% de sólidos; el recompresor mecánico de vapor (MVR) remueve ~85% del agua consumiendo ~10 kWh/t de agua evaporada.',
    inputLabel: 'Leche pasteurizada (12,5% ST) + electricidad MVR',
    machineAction: 'Calandria de película descendente en corte (V-301) + soplador MVR (K-301)',
    outputLabel: 'Concentrado lácteo (48-50% ST) + agua condensada para CIP',
    tempDisplay: '65 -> 40 °C (vacío)',
    tempC: 55,
  },
  {
    index: 3,
    code: '04',
    name: 'Atomización rotativa y torre de secado spray',
    short: 'Torre Spray',
    pasoId: 'lac-p4',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [2.85, 1.95, 0.0],
    cameraDir: [2.6, 3.2, 7.5],
    cameraRadius: 3.5,
    summary:
      'Un disco atomizador rotativo de alta velocidad pulveriza el concentrado en gotas micrométricas dentro de aire filtrado a 180-200 °C; el enfriamiento evaporativo instantáneo seca las partículas sin desnaturalizar proteínas.',
    inputLabel: 'Concentrado lácteo (48-50% ST) + aire filtrado a 190 °C',
    machineAction: 'Cámara de secado spray en corte (D-401) + atomizador rotativo y calefactor (E-401)',
    outputLabel: 'Polvo lácteo semi-seco (~6% H2O) + aire húmedo a 85 °C',
    tempDisplay: '190 -> 85 °C',
    tempC: 190,
  },
  {
    index: 4,
    code: '05',
    name: 'Lecho fluidizado (FBD), ciclones y envasado',
    short: 'Lecho FBD y ciclones',
    pasoId: 'lac-p5',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [5.05, 1.35, 0.05],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'El lecho fluidizado vibrante completa el secado y enfría el polvo a < 3,5% de humedad y 25 °C; los ciclones y filtros de mangas recuperan finos hacia aglomeración instantánea antes del embolsado en 25 kg.',
    inputLabel: 'Polvo semi-seco (~6% H2O) + aire seco climatizado',
    machineAction: 'Lecho fluidizado FBD (D-501) + batería de ciclones/mangas (S-501)',
    outputLabel: 'Leche en polvo entera/descremada (< 3,5% H2O, HS 0402)',
    tempDisplay: '60 -> 25 °C',
    tempC: 25,
  },
];

export const LACTEOS_LECHE_POLVO_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.35, 1.6, 0.0],
  dir: [3.2, 4.1, 10.2],
  radius: 7.4,
  worldBox: [
    [-6.1, 0.0, -2.3],
    [6.5, 4.2, 2.3],
  ],
};

export const LACTEOS_LECHE_POLVO_CALLOUT_META = [
  { n: 1, name: 'Silos isotérmicos de recepción (T-101)', description: 'Almacenan leche cruda filtrada a <= 4 °C para preservar calidad microbiológica.', phaseIndex: 0 },
  { n: 2, name: 'Descremadora centrífuga (S-101)', description: 'Ajusta el tenor graso separando crema (~40%) en discos de alta velocidad.', phaseIndex: 0 },
  { n: 3, name: 'Pasteurizador de placas HTST (E-201)', description: 'Tratamiento térmico a 72-75 °C por 15 s con >85% de regeneración.', phaseIndex: 1 },
  { n: 4, name: 'Tubo de retención y balance térmico', description: 'Garantiza tiempo de residencia exacto e inactivación enzimática.', phaseIndex: 1 },
  { n: 5, name: 'Evaporador de película descendente (V-301)', description: 'Concentra al vacío de 12,5% a 50% de sólidos removiendo ~85% del agua.', phaseIndex: 2 },
  { n: 6, name: 'Recompresor mecánico MVR (K-301)', description: 'Reutiliza el calor latente del vapor (~10 kWh/t H2O) y recupera agua CIP.', phaseIndex: 2 },
  { n: 7, name: 'Atomizador rotativo y calefactor (E-401)', description: 'Dispersa el concentrado en gotas finas dentro de aire filtrado a 180-200 °C.', phaseIndex: 3 },
  { n: 8, name: 'Torre de secado spray en corte (D-401)', description: 'Secado instantáneo en segundos que preserva proteínas y solubilidad.', phaseIndex: 3 },
  { n: 9, name: 'Lecho fluidizado vibrante FBD (D-501)', description: 'Completa secado y enfriamiento a <3,5% humedad y aglomeración instantánea.', phaseIndex: 4 },
  { n: 10, name: 'Ciclones y filtro de mangas (S-501)', description: 'Recuperan finos de leche en polvo en reciclo cerrado antes del embolsado.', phaseIndex: 4 },
] as const;

export function buildLacteosLechePolvoMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  // Plataforma industrial base
  const deck = part(new T.BoxGeometry(13.2, 0.16, 4.8), M.concrete);
  deck.position.set(0.25, -0.08, 0);
  root.add(deck);

  // Fase 1: Silos isotérmicos T-101 + Descremadora centrífuga S-101
  const siloCoords: Array<[number, number]> = [
    [-5.35, -0.45],
    [-4.45, -0.45],
  ];
  for (const [sx, sz] of siloCoords) {
    const siloBody = part(new T.CylinderGeometry(0.4, 0.4, 2.55, 20), M.ceramic);
    siloBody.position.set(sx, 1.35, sz);
    root.add(siloBody);
    const siloCap = part(new T.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
    siloCap.position.set(sx, 2.62, sz);
    root.add(siloCap);
    const chillBand = part(new T.CylinderGeometry(0.42, 0.42, 0.24, 20), M.cobalt);
    chillBand.position.set(sx, 0.85, sz);
    root.add(chillBand);
  }

  // Descremadora centrífuga de discos S-101
  const sepBase = part(new T.CylinderGeometry(0.36, 0.42, 0.62, 18), M.cobalt);
  sepBase.position.set(-3.75, 0.39, 0.72);
  root.add(sepBase);
  const sepHoodGhost = ghost(new T.ConeGeometry(0.42, 0.68, 18));
  sepHoodGhost.position.set(-3.75, 1.04, 0.72);
  casingsGroup.add(sepHoodGhost);
  const separatorBowl = part(new T.CylinderGeometry(0.24, 0.3, 0.46, 16), M.steel);
  separatorBowl.position.set(-3.75, 0.96, 0.72);
  root.add(separatorBowl);
  const sepTopPipe = part(new T.CylinderGeometry(0.08, 0.08, 0.36, 10), M.steel);
  sepTopPipe.position.set(-3.75, 1.48, 0.72);
  root.add(sepTopPipe);

  // Fase 2: Pasteurizador de placas HTST E-201 + Tubo de retención 15 s
  const htstFrameL = part(new T.BoxGeometry(0.14, 1.18, 0.72), M.cobalt);
  htstFrameL.position.set(-2.42, 0.68, 0.32);
  root.add(htstFrameL);
  const htstFrameR = part(new T.BoxGeometry(0.14, 1.18, 0.72), M.cobalt);
  htstFrameR.position.set(-1.58, 0.68, 0.32);
  root.add(htstFrameR);
  for (let i = 0; i < 6; i++) {
    const plate = part(new T.BoxGeometry(0.06, 0.96, 0.56), i % 2 === 0 ? M.steel : M.ceramic);
    plate.position.set(-2.28 + i * 0.11, 0.68, 0.32);
    root.add(plate);
  }
  // Tubo de retención térmico HTST (72-75 °C)
  const holdTube1 = part(new T.CylinderGeometry(0.08, 0.08, 1.15, 12), M.ochreBath);
  holdTube1.rotation.z = Math.PI / 2;
  holdTube1.position.set(-2.0, 1.56, -0.42);
  root.add(holdTube1);
  const holdTube2 = part(new T.CylinderGeometry(0.08, 0.08, 1.15, 12), M.ochreBath);
  holdTube2.rotation.z = Math.PI / 2;
  holdTube2.position.set(-2.0, 1.24, -0.42);
  root.add(holdTube2);
  const balanceTank = part(new T.CylinderGeometry(0.28, 0.28, 0.68, 16), M.ceramic);
  balanceTank.position.set(-2.72, 0.42, 0.62);
  root.add(balanceTank);

  // Fase 3: Evaporador de película descendente al vacío V-301 (en corte) + Separador + Soplador MVR K-301
  const evapShellGhost = ghost(new T.CylinderGeometry(0.48, 0.48, 2.75, 20));
  evapShellGhost.position.set(-0.22, 1.78, 0.15);
  casingsGroup.add(evapShellGhost);
  const evapBaseCone = part(new T.ConeGeometry(0.46, 0.55, 18), M.steel);
  evapBaseCone.rotation.x = Math.PI;
  evapBaseCone.position.set(-0.22, 0.32, 0.15);
  root.add(evapBaseCone);
  const evapTopCap = part(new T.SphereGeometry(0.46, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
  evapTopCap.position.set(-0.22, 3.16, 0.15);
  root.add(evapTopCap);

  // Haz tubular interno de película descendente
  const tubeOffsets: Array<[number, number]> = [
    [-0.16, -0.14],
    [0.16, -0.14],
    [-0.16, 0.14],
    [0.16, 0.14],
    [0, 0],
  ];
  for (const [tx, tz] of tubeOffsets) {
    const tube = part(new T.CylinderGeometry(0.055, 0.055, 2.35, 10), M.ochreBath);
    tube.position.set(-0.22 + tx, 1.78, 0.15 + tz);
    root.add(tube);
  }

  // Separador de vahos lateral
  const vaporDrum = part(new T.CylinderGeometry(0.36, 0.36, 1.95, 18), M.ceramic);
  vaporDrum.position.set(0.82, 1.48, 0.22);
  root.add(vaporDrum);
  const vaporCone = part(new T.ConeGeometry(0.36, 0.52, 18), M.steel);
  vaporCone.rotation.x = Math.PI;
  vaporCone.position.set(0.82, 0.38, 0.22);
  root.add(vaporCone);

  // Recompresor mecánico de vapor MVR K-301 (banda trasera) + Tanque agua CIP
  const mvrVolute = part(new T.CylinderGeometry(0.38, 0.38, 0.34, 18), M.cobalt);
  mvrVolute.rotation.x = Math.PI / 2;
  mvrVolute.position.set(0.38, 1.28, -1.25);
  root.add(mvrVolute);
  const mvrRotor = part(new T.BoxGeometry(0.56, 0.1, 0.08), M.emerald);
  mvrRotor.position.set(0.38, 1.28, -1.03);
  root.add(mvrRotor);
  const cipTank = part(new T.CylinderGeometry(0.34, 0.34, 1.05, 16), M.emerald);
  cipTank.position.set(1.22, 0.6, -1.32);
  root.add(cipTank);

  // Fase 4: Torre de secado spray D-401 en corte + Atomizador rotativo + Calefactor de aire E-401
  const towerCone = part(new T.ConeGeometry(0.95, 1.25, 22), M.steel);
  towerCone.rotation.x = Math.PI;
  towerCone.position.set(2.85, 0.72, 0.1);
  root.add(towerCone);
  const towerShellGhost = ghost(new T.CylinderGeometry(0.98, 0.98, 2.25, 24));
  towerShellGhost.position.set(2.85, 2.46, 0.1);
  casingsGroup.add(towerShellGhost);
  const towerTopRing = part(new T.CylinderGeometry(0.98, 0.98, 0.16, 24), M.steel);
  towerTopRing.position.set(2.85, 3.62, 0.1);
  root.add(towerTopRing);

  // Atomizador rotativo superior + cono de niebla atomizada interno
  const atomizerDrive = part(new T.CylinderGeometry(0.28, 0.34, 0.56, 16), M.refractory);
  atomizerDrive.position.set(2.85, 3.92, 0.1);
  root.add(atomizerDrive);
  const atomizerWheel = part(new T.CylinderGeometry(0.32, 0.32, 0.1, 12), M.cobalt);
  atomizerWheel.position.set(2.85, 3.35, 0.1);
  root.add(atomizerWheel);
  const sprayPlume = part(new T.ConeGeometry(0.76, 1.75, 20), M.ceramic);
  sprayPlume.position.set(2.85, 2.22, 0.1);
  root.add(sprayPlume);

  // Calefactor indirecto de aire E-401 (180-200 °C)
  const airHeater = part(new T.BoxGeometry(1.1, 0.92, 0.85), M.refractory);
  airHeater.position.set(2.85, 0.54, -1.45);
  root.add(airHeater);
  const hotDuct = part(new T.CylinderGeometry(0.18, 0.18, 2.95, 14), M.refractory);
  hotDuct.position.set(2.85, 2.38, -1.45);
  root.add(hotDuct);

  // Fase 5: Lecho fluidizado vibrante FBD D-501 + Ciclones y filtro de mangas S-501 + Envasado 25 kg
  const fbdGhost = ghost(new T.BoxGeometry(1.65, 0.88, 0.96));
  fbdGhost.position.set(4.85, 0.64, 0.45);
  casingsGroup.add(fbdGhost);
  const fbdBase = part(new T.BoxGeometry(1.56, 0.24, 0.88), M.cobalt);
  fbdBase.position.set(4.85, 0.24, 0.45);
  root.add(fbdBase);
  const fbdBed = part(new T.BoxGeometry(1.44, 0.28, 0.76), M.ochreBath);
  fbdBed.position.set(4.85, 0.56, 0.45);
  root.add(fbdBed);

  // Batería de ciclones y filtro de mangas S-501 (banda trasera)
  const cyc1 = part(new T.CylinderGeometry(0.3, 0.3, 1.05, 16), M.emerald);
  cyc1.position.set(4.65, 1.88, -1.05);
  root.add(cyc1);
  const cyc1Cone = part(new T.ConeGeometry(0.3, 0.85, 16), M.emerald);
  cyc1Cone.rotation.x = Math.PI;
  cyc1Cone.position.set(4.65, 0.95, -1.05);
  root.add(cyc1Cone);
  const baghouse = part(new T.BoxGeometry(0.92, 1.85, 0.88), M.steel);
  baghouse.position.set(5.68, 1.15, -1.05);
  root.add(baghouse);

  // Estación de embolsado 25 kg (bolsas apiladas)
  for (let b = 0; b < 3; b++) {
    const bag = part(new T.BoxGeometry(0.56, 0.2, 0.42), M.ochreBath);
    bag.position.set(6.05, 0.18 + b * 0.22, 0.5);
    root.add(bag);
  }

  // Corrientes animadas deterministas
  const sLeche = stream(
    [
      new T.Vector3(-5.35, 1.2, -0.45),
      new T.Vector3(-4.45, 1.1, -0.45),
      new T.Vector3(-3.75, 1.15, 0.72),
      new T.Vector3(-2.42, 0.85, 0.32),
      new T.Vector3(-2.0, 1.56, -0.42),
      new T.Vector3(-0.22, 3.05, 0.15),
      new T.Vector3(-0.22, 0.55, 0.15),
      new T.Vector3(0.82, 0.52, 0.22),
      new T.Vector3(2.85, 3.55, 0.1),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 28, size: 7.4, parent: flowsGroup }
  );

  const sVaporMVR = stream(
    [
      new T.Vector3(0.82, 2.38, 0.22),
      new T.Vector3(0.38, 1.48, -1.25),
      new T.Vector3(-0.22, 2.45, 0.15),
      new T.Vector3(1.22, 0.98, -1.32),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 16, size: 7.0, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sVaporMVR.curve, 0.08, 5));

  const sAireCaliente = stream(
    [
      new T.Vector3(2.85, 0.95, -1.45),
      new T.Vector3(2.85, 3.72, -1.45),
      new T.Vector3(2.85, 3.45, 0.1),
      new T.Vector3(2.85, 1.25, 0.1),
      new T.Vector3(4.65, 2.2, -1.05),
      new T.Vector3(5.68, 1.85, -1.05),
    ],
    ATLAS_PHASE_HUES.red,
    { count: 22, size: 7.2, parent: flowsGroup }
  );

  const sPolvo = stream(
    [
      new T.Vector3(2.85, 0.25, 0.1),
      new T.Vector3(4.1, 0.62, 0.45),
      new T.Vector3(4.85, 0.62, 0.45),
      new T.Vector3(5.85, 0.56, 0.5),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 16, size: 7.4, parent: flowsGroup }
  );

  const sFinosReciclo = stream(
    [
      new T.Vector3(4.65, 0.62, -1.05),
      new T.Vector3(4.65, 0.72, -0.25),
      new T.Vector3(4.85, 0.72, 0.45),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 10, size: 6.5, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[0], at: (v) => v.set(-4.9, 2.95, -0.45) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[1], at: (v) => v.set(-3.75, 1.65, 0.72) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[2], at: (v) => v.set(-2.0, 1.28, 0.32) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[3], at: (v) => v.set(-2.0, 1.88, -0.42) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[4], at: (v) => v.set(-0.22, 3.35, 0.15) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[5], at: (v) => v.set(0.38, 1.82, -1.25) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[6], at: (v) => v.set(2.85, 4.18, 0.1) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[7], at: (v) => v.set(2.85, 2.25, 0.95) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[8], at: (v) => v.set(4.85, 1.25, 0.45) },
    { ...LACTEOS_LECHE_POLVO_CALLOUT_META[9], at: (v) => v.set(5.15, 2.38, -1.05) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, LACTEOS_LECHE_POLVO_CYCLE_DEG);
    const rad = phi * D2R;

    separatorBowl.rotation.y = rad * 10;
    mvrRotor.rotation.z = -rad * 12;
    atomizerWheel.rotation.y = rad * 16;
    fbdBed.position.y = 0.56 + Math.sin(rad * 12) * 0.03;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sLeche.advance(rate * 1.0);
    sVaporMVR.advance(rate * 1.15);
    sAireCaliente.advance(rate * 1.25);
    sPolvo.advance(rate * 0.95);
    sFinosReciclo.advance(rate * 1.1);

    const p = Math.min(4, Math.floor(phi / 72));
    sLeche.mat.opacity = p <= 2 ? 1.0 : 0.42;
    sVaporMVR.mat.opacity = p === 2 ? 1.0 : 0.42;
    sAireCaliente.mat.opacity = p === 3 ? 1.0 : 0.42;
    sPolvo.mat.opacity = p >= 3 ? 1.0 : 0.42;
    sFinosReciclo.mat.opacity = p === 4 ? 1.0 : 0.42;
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
