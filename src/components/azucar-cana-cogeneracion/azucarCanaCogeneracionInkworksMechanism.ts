import {
  ATLAS_PHASE_HUES,
  D2R,
  mod,
  type CalloutAnchorDef,
  type InkworksKit,
} from '@/lib/inkworks-kit';
import type { MechanismModel3D, OverviewCameraDef3D, ProcessPhaseDef3D } from '../ProcessAnatomy3DPlayer';

export const AZUCAR_CANA_CYCLE_DEG = 360;

export const AZUCAR_CANA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Preparación y extracción en tándem de molinos',
    short: 'Tándem de molinos',
    pasoId: 'azu-p1',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [-4.65, 1.15, 0.25],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'La caña fresca desfibrada atraviesa el tándem de molinos con agua de imbibición a 75 °C: extrae más del 95% de la sacarosa como jugo mezclado (14 °Brix) y envía 280 kg/t de bagazo húmedo directo a la caldera de cogeneración.',
    inputLabel: 'Caña de azúcar fresca (1.000 kg) + agua imbibición (280 kg)',
    machineAction: 'Tándem de molinos con mazas rotativas (M-101) + cinta de bagazo',
    outputLabel: 'Jugo mezclado (1.000 kg, 14 °Brix) + bagazo húmedo (280 kg a CHP)',
    tempDisplay: '30-35 °C (agua 75 °C)',
    tempC: 35,
  },
  {
    index: 1,
    code: '02',
    name: 'Sulfitación, encalado y clarificación continua',
    short: 'Clarificación cal/SO2',
    pasoId: 'azu-p2',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.05, 1.35, 0.25],
    cameraDir: [2.5, 3.1, 7.2],
    cameraRadius: 3.0,
    summary:
      'El jugo se neutraliza a pH 7,0-7,2 con lechada de cal y SO2 y se calienta a 105 °C para precipitar impurezas sin invertir la sacarosa; el clarificador continuo separa jugo claro y el filtro rotativo descarga cachaza.',
    inputLabel: 'Jugo mezclado (1.000 kg) + cal Ca(OH)2 / SO2 (1,5 kg)',
    machineAction: 'Torre de encalado (R-201), clarificador en corte (S-201) y filtro vacío',
    outputLabel: 'Jugo clarificado claro (970 kg) + cachaza agrícola (31,5 kg)',
    tempDisplay: '105 -> 96 °C',
    tempC: 105,
  },
  {
    index: 2,
    code: '03',
    name: 'Evaporación de múltiple efecto y caldera CHP',
    short: 'Evaporación y CHP',
    pasoId: 'azu-p3',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [0.35, 1.75, -0.15],
    cameraDir: [2.6, 3.2, 7.6],
    cameraRadius: 3.6,
    summary:
      'La caldera de alta presión (67 bar, 490 °C) quema bagazo y alimenta el turbogenerador CEST; el vapor de escape (2,0 bar) concentra el jugo en 5 efectos al vacío desde 14 hasta 65 °Brix recuperando condensados.',
    inputLabel: 'Jugo claro (970 kg) + vapor de escape CHP (340 kg a 2,0 bar)',
    machineAction: 'Evaporador múltiple efecto en corte (E-301) + caldera HP y turbina CEST',
    outputLabel: 'Meladura concentrada (209 kg, 65 °Brix) + 90-120 kWh renovables',
    tempDisplay: '120 -> 56 °C (vacío)',
    tempC: 120,
  },
  {
    index: 3,
    code: '04',
    name: 'Cristalización al vacío en tachos (3 masas A/B/C)',
    short: 'Tachos al vacío',
    pasoId: 'azu-p4',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [2.85, 1.75, 0.2],
    cameraDir: [2.6, 3.1, 7.3],
    cameraRadius: 3.2,
    summary:
      'La meladura se concentra al vacío (0,18 bar, 65 °C) en tachos con siembra controlada en zona metaestable para hacer crecer cristales uniformes de sacarosa sin caramelización térmica.',
    inputLabel: 'Meladura (209 kg, 65 °Brix) + vapor vegetal de extracción',
    machineAction: 'Tachos de cristalización al vacío en corte (R-401) + condensador barométrico',
    outputLabel: 'Masa cocida cristalina (147 kg, 94 °Brix) + vapor condensado',
    tempDisplay: '62-68 °C · 0,18 bar',
    tempC: 65,
  },
  {
    index: 4,
    code: '05',
    name: 'Centrifugación, secado y melaza hacia bioetanol',
    short: 'Centrífugas y secado',
    pasoId: 'azu-p5',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [5.05, 1.25, 0.2],
    cameraDir: [2.6, 3.2, 7.1],
    cameraRadius: 3.0,
    summary:
      'Las centrífugas de alta velocidad (1.100 rpm) separan cristales de azúcar comercial (108 kg/t) de la melaza agotada (38 kg/t hacia bioetanol); el secador rotativo estabiliza la humedad por debajo de 0,08%.',
    inputLabel: 'Masa cocida cristalina (147 kg, 94 °Brix)',
    machineAction: 'Centrífugas automáticas (S-501) + secador-enfriador rotativo (D-501)',
    outputLabel: 'Azúcar comercial (108 kg, HS 1701) + melaza final (38 kg)',
    tempDisplay: '60 -> 38 °C',
    tempC: 38,
  },
];

export const AZUCAR_CANA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.3, 1.55, -0.05],
  dir: [3.2, 4.1, 10.2],
  radius: 7.4,
  worldBox: [
    [-6.1, 0.0, -2.4],
    [6.4, 3.9, 2.3],
  ],
};

export const AZUCAR_CANA_CALLOUT_META = [
  { n: 1, name: 'Tándem de molinos (M-101)', description: 'Extrae >95% de sacarosa con imbibición en contracorriente a 75 °C.', phaseIndex: 0 },
  { n: 2, name: 'Cinta de bagazo a cogeneración', description: 'Transfiere 280 kg/t de bagazo (50% H2O, 7,7 MJ/kg) a la caldera HP.', phaseIndex: 0 },
  { n: 3, name: 'Encalado y calentador 105 °C (R-201)', description: 'Ajusta pH 7,0-7,2 con Ca(OH)2/SO2 evitando inversión de sacarosa.', phaseIndex: 1 },
  { n: 4, name: 'Clarificador y filtro vacío (S-201)', description: 'Decanta jugo claro y separa 31,5 kg/t de cachaza orgánica.', phaseIndex: 1 },
  { n: 5, name: 'Evaporadores múltiple efecto (E-301)', description: 'Concentra de 14 a 65 °Brix removiendo 761 kg/t de agua en cascada.', phaseIndex: 2 },
  { n: 6, name: 'Caldera 67 bar y turbina CEST (F-201)', description: 'Quema bagazo generando vapor proceso (2,0 bar) y 90-120 kWh/t caña.', phaseIndex: 2 },
  { n: 7, name: 'Tachos de cristalización (R-401)', description: 'Cristaliza sacarosa al vacío (65 °C, 0,18 bar) en 3 masas A/B/C.', phaseIndex: 3 },
  { n: 8, name: 'Condensador barométrico (C-401)', description: 'Mantiene vacío estable condensando vapores de evaporación y tachos.', phaseIndex: 3 },
  { n: 9, name: 'Centrífugas automáticas (S-501)', description: 'Separa cristales de azúcar (108 kg/t) y melaza final a bioetanol (38 kg/t).', phaseIndex: 4 },
  { n: 10, name: 'Secador-enfriador rotativo (D-501)', description: 'Seca a <0,08% humedad y enfría a 38 °C para despacho industrial.', phaseIndex: 4 },
] as const;

export function buildAzucarCanaCogeneracionMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, M, part, ghost, ghostRings, stream } = kit;
  const root = new T.Group();
  scene.add(root);
  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  // Plataforma industrial base
  const deck = part(new T.BoxGeometry(13.2, 0.16, 4.9), M.concrete);
  deck.position.set(0.2, -0.08, 0);
  root.add(deck);

  // Fase 1: Mesa receptora y tándem de 4 molinos M-101 con mazas rotativas
  const caneRamp = part(new T.BoxGeometry(1.15, 0.35, 0.92), M.emerald);
  caneRamp.position.set(-5.45, 0.36, 0.35);
  caneRamp.rotation.z = 0.22;
  root.add(caneRamp);

  const millRollers: Array<InstanceType<typeof T.Object3D>> = [];
  for (let i = 0; i < 4; i++) {
    const mx = -4.55 + i * 0.56;
    const housing = part(new T.BoxGeometry(0.44, 0.92, 0.96), M.steel);
    housing.position.set(mx, 0.54, 0.35);
    root.add(housing);
    const roller = part(new T.CylinderGeometry(0.18, 0.18, 1.06, 14), M.cobalt);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(mx, 0.98, 0.35);
    root.add(roller);
    millRollers.push(roller);
  }

  // Fase 2: Torre de sulfitación/encalado R-201 + Calentador E-201 + Clarificador S-201 en corte + Filtro rotativo
  const limeTower = part(new T.CylinderGeometry(0.28, 0.28, 1.75, 16), M.cobalt);
  limeTower.position.set(-2.55, 0.95, 0.65);
  root.add(limeTower);
  const heater = part(new T.CylinderGeometry(0.22, 0.22, 1.15, 14), M.refractory);
  heater.rotation.z = Math.PI / 2;
  heater.position.set(-2.25, 1.45, -0.15);
  root.add(heater);

  const clarifierGhost = ghost(new T.CylinderGeometry(0.76, 0.76, 1.15, 22));
  clarifierGhost.position.set(-1.35, 0.88, 0.42);
  casingsGroup.add(clarifierGhost);
  const clarifierLiquid = part(new T.CylinderGeometry(0.68, 0.68, 0.85, 20), M.ochreBath);
  clarifierLiquid.position.set(-1.35, 0.72, 0.42);
  root.add(clarifierLiquid);
  const clarifierRake = part(new T.BoxGeometry(1.15, 0.08, 0.12), M.steel);
  clarifierRake.position.set(-1.35, 1.02, 0.42);
  root.add(clarifierRake);

  const mudFilter = part(new T.CylinderGeometry(0.26, 0.26, 0.75, 16), M.carbon);
  mudFilter.rotation.z = Math.PI / 2;
  mudFilter.position.set(-1.35, 0.42, 1.48);
  root.add(mudFilter);

  // Fase 3A: Tren de 4 cuerpos de evaporación múltiple efecto E-301 (1° cuerpo en corte)
  for (let i = 0; i < 4; i++) {
    const ex = -0.05 + i * 0.62;
    const h = 2.05 - i * 0.12;
    if (i === 0) {
      const evapGhost = ghost(new T.CylinderGeometry(0.29, 0.29, h, 18));
      evapGhost.position.set(ex, 0.2 + h / 2, 0.42);
      casingsGroup.add(evapGhost);
      const calandria = part(new T.CylinderGeometry(0.22, 0.22, 0.95, 14), M.copper);
      calandria.position.set(ex, 0.78, 0.42);
      root.add(calandria);
    } else {
      const evapBody = part(new T.CylinderGeometry(0.27, 0.27, h, 18), M.ceramic);
      evapBody.position.set(ex, 0.2 + h / 2, 0.42);
      root.add(evapBody);
    }
    const dome = part(new T.SphereGeometry(0.27, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
    dome.position.set(ex, 0.2 + h, 0.42);
    root.add(dome);
  }

  // Fase 3B (Banda trasera): Caldera acuotubular HP 67 bar F-201 + Chimenea BAT 26 + Turbogenerador CEST K-401
  const boilerBox = part(new T.BoxGeometry(1.55, 2.25, 1.15), M.refractory);
  boilerBox.position.set(-0.35, 1.2, -1.42);
  root.add(boilerBox);
  const boilerDrum = part(new T.CylinderGeometry(0.28, 0.28, 1.65, 16), M.steel);
  boilerDrum.rotation.z = Math.PI / 2;
  boilerDrum.position.set(-0.35, 2.52, -1.42);
  root.add(boilerDrum);
  const stack = part(new T.CylinderGeometry(0.22, 0.26, 1.45, 14), M.ceramic);
  stack.position.set(-1.45, 2.25, -1.55);
  root.add(stack);

  // Turbogenerador CEST K-401 + Generador síncrono
  const turbineBody = part(new T.CylinderGeometry(0.28, 0.42, 0.95, 16), M.cobalt);
  turbineBody.rotation.z = Math.PI / 2;
  turbineBody.position.set(1.15, 0.78, -1.35);
  root.add(turbineBody);
  const turbineRotor = part(new T.CylinderGeometry(0.32, 0.32, 0.14, 14), M.emerald);
  turbineRotor.rotation.z = Math.PI / 2;
  turbineRotor.position.set(1.72, 0.78, -1.35);
  root.add(turbineRotor);
  const genBlock = part(new T.BoxGeometry(0.82, 0.72, 0.74), M.emerald);
  genBlock.position.set(2.22, 0.56, -1.35);
  root.add(genBlock);

  // Fase 4: Tachos de cristalización al vacío R-401 (en corte) + Condensador barométrico C-401
  const panPositions: Array<[number, number, boolean]> = [
    [2.65, 0.48, true],
    [3.52, 0.48, false],
  ];
  for (const [px, pz, isCut] of panPositions) {
    const panCone = part(new T.ConeGeometry(0.42, 0.58, 18), M.steel);
    panCone.rotation.x = Math.PI;
    panCone.position.set(px, 0.42, pz);
    root.add(panCone);
    if (isCut) {
      const panGhost = ghost(new T.CylinderGeometry(0.44, 0.44, 1.45, 20));
      panGhost.position.set(px, 1.44, pz);
      casingsGroup.add(panGhost);
      const massecuite = part(new T.CylinderGeometry(0.35, 0.35, 0.95, 16), M.ochreBath);
      massecuite.position.set(px, 1.25, pz);
      root.add(massecuite);
    } else {
      const panBody = part(new T.CylinderGeometry(0.42, 0.42, 1.45, 18), M.ceramic);
      panBody.position.set(px, 1.44, pz);
      root.add(panBody);
    }
    const panCap = part(new T.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
    panCap.position.set(px, 2.16, pz);
    root.add(panCap);
  }
  // Condensador barométrico alto C-401
  const baroCond = part(new T.CylinderGeometry(0.22, 0.22, 2.55, 16), M.cobalt);
  baroCond.position.set(3.25, 1.45, -0.58);
  root.add(baroCond);

  // Fase 5: Centrífugas automáticas S-501 + Secador-enfriador rotativo D-501 + Tanque melaza
  const centGhost = ghost(new T.CylinderGeometry(0.42, 0.42, 1.05, 18));
  centGhost.position.set(4.55, 0.72, 0.55);
  casingsGroup.add(centGhost);
  const centBasket = part(new T.CylinderGeometry(0.3, 0.3, 0.75, 16), M.cobalt);
  centBasket.position.set(4.55, 0.72, 0.55);
  root.add(centBasket);

  const dryerDrum = part(new T.CylinderGeometry(0.34, 0.34, 1.65, 18), M.ceramic);
  dryerDrum.rotation.z = Math.PI / 2;
  dryerDrum.position.set(5.48, 0.65, -0.25);
  root.add(dryerDrum);

  const molassesTank = part(new T.CylinderGeometry(0.36, 0.36, 1.15, 16), M.carbon);
  molassesTank.position.set(4.55, 0.65, -1.15);
  root.add(molassesTank);

  // Corrientes animadas deterministas
  const sJugo = stream(
    [
      new T.Vector3(-4.55, 0.85, 0.35),
      new T.Vector3(-2.55, 1.25, 0.65),
      new T.Vector3(-2.25, 1.45, -0.15),
      new T.Vector3(-1.35, 1.15, 0.42),
      new T.Vector3(-0.05, 1.25, 0.42),
      new T.Vector3(1.81, 1.15, 0.42),
      new T.Vector3(2.65, 1.45, 0.48),
      new T.Vector3(4.55, 0.95, 0.55),
      new T.Vector3(5.95, 0.65, -0.25),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 30, size: 7.4, parent: flowsGroup }
  );

  const sBagazo = stream(
    [
      new T.Vector3(-2.85, 0.85, 0.35),
      new T.Vector3(-2.6, 1.35, -1.42),
      new T.Vector3(-0.95, 1.45, -1.42),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 16, size: 7.4, parent: flowsGroup }
  );

  const sVaporCHP = stream(
    [
      new T.Vector3(-0.35, 2.75, -1.42),
      new T.Vector3(1.15, 1.15, -1.35),
      new T.Vector3(0.55, 1.45, -0.45),
      new T.Vector3(-0.05, 1.85, 0.42),
      new T.Vector3(2.65, 2.45, 0.48),
      new T.Vector3(3.25, 2.55, -0.58),
    ],
    ATLAS_PHASE_HUES.red,
    { count: 22, size: 7.0, parent: flowsGroup }
  );
  casingsGroup.add(ghostRings(sVaporCHP.curve, 0.08, 6));

  const sMelaza = stream(
    [
      new T.Vector3(4.55, 0.55, 0.55),
      new T.Vector3(4.55, 0.65, -1.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 10, size: 6.8, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...AZUCAR_CANA_CALLOUT_META[0], at: (v) => v.set(-3.75, 1.42, 0.35) },
    { ...AZUCAR_CANA_CALLOUT_META[1], at: (v) => v.set(-2.35, 1.55, -1.25) },
    { ...AZUCAR_CANA_CALLOUT_META[2], at: (v) => v.set(-2.55, 2.02, 0.65) },
    { ...AZUCAR_CANA_CALLOUT_META[3], at: (v) => v.set(-1.35, 1.62, 0.42) },
    { ...AZUCAR_CANA_CALLOUT_META[4], at: (v) => v.set(0.88, 2.55, 0.42) },
    { ...AZUCAR_CANA_CALLOUT_META[5], at: (v) => v.set(0.45, 2.82, -1.42) },
    { ...AZUCAR_CANA_CALLOUT_META[6], at: (v) => v.set(2.65, 2.68, 0.48) },
    { ...AZUCAR_CANA_CALLOUT_META[7], at: (v) => v.set(3.25, 2.88, -0.58) },
    { ...AZUCAR_CANA_CALLOUT_META[8], at: (v) => v.set(4.55, 1.52, 0.55) },
    { ...AZUCAR_CANA_CALLOUT_META[9], at: (v) => v.set(5.48, 1.25, -0.25) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, AZUCAR_CANA_CYCLE_DEG);
    const rad = phi * D2R;

    for (const r of millRollers) r.rotation.z = -rad * 6;
    clarifierRake.rotation.y = rad * 2;
    turbineRotor.rotation.x = rad * 18;
    centBasket.rotation.y = rad * 14;
    dryerDrum.rotation.x = rad * 4;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sJugo.advance(rate * 1.0);
    sBagazo.advance(rate * 1.1);
    sVaporCHP.advance(rate * 1.2);
    sMelaza.advance(rate * 0.95);

    const p = Math.min(4, Math.floor(phi / 72));
    sJugo.mat.opacity = p !== 2 ? 1.0 : 0.55;
    sBagazo.mat.opacity = p === 0 || p === 2 ? 1.0 : 0.42;
    sVaporCHP.mat.opacity = p === 2 || p === 3 ? 1.0 : 0.42;
    sMelaza.mat.opacity = p === 4 ? 1.0 : 0.42;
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
