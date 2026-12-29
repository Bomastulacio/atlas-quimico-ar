/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Harina y Aceite de Pescado (Omega-3 · Patagonia):
 *   Paso 01 (pesca-p1-recepcion-coccion): Muelle patagónico, tolva receptora y cocedor horizontal a vapor indirecto (90-95 °C)
 *   Paso 02 (pesca-p2-prensado-licor): Prensa mecánica de doble tornillo separando torta húmeda y licor aceitoso
 *   Paso 03 (pesca-p3-centrifugacion-omega3): Decánter y centrífuga trifásica de discos extrayendo aceite EPA/DHA
 *   Paso 04 (pesca-p4-evaporacion-agua-cola): Tren evaporador multiefecto concentrando agua de cola (7% -> 38% sólidos)
 *   Paso 05 (pesca-p5-secado-molienda-harina): Secador rotativo indirecto, molino de martillos y ensaque de harina estabilizada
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

export const PESCA_CYCLE_DEG = 360;

export const PESCA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción portuaria y cocción térmica indirecta a vapor',
    short: 'Cocedor 92 °C',
    pasoId: 'pesca-p1-recepcion-coccion',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.55, 1.45, 0.0],
    cameraDir: [0.28, 0.48, 0.92],
    cameraRadius: 3.25,
    summary:
      'Los descartes y subproductos pesqueros (70% agua, 18% proteína y lípidos marinos) ingresan desde el muelle a la tolva y atraviesan el cocedor continuo encamisado a vapor indirecto (90-95 °C, 15-20 min), coagulando proteínas y rompiendo células grasas (FAO Paper 142).',
    inputLabel: 'Subproductos de fileteado y pescado entero (1.000 kg MP, 70% H2O)',
    machineAction: 'Tolva receptora (V-101) + cocedor horizontal de sinfín a vapor (E-102)',
    outputLabel: 'Masa marina coagulada con aceite y agua liberados',
    tempDisplay: '90-95 °C · 15-20 min',
    tempC: 92,
  },
  {
    index: 1,
    code: '02',
    name: 'Prensado mecánico de doble tornillo',
    short: 'Prensa doble tornillo',
    pasoId: 'pesca-p2-prensado-licor',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.15, 1.35, 0.0],
    cameraDir: [0.18, 0.48, 0.94],
    cameraRadius: 3.1,
    summary:
      'La prensa continua de doble tornillo dentro de una camisa perforada exprime la masa cocida dividiéndola en dos corrientes: torta sólida húmeda (~450 kg/t, 50-55% agua) y licor aceitoso de prensa (~550 kg/t).',
    inputLabel: 'Masa pesquera coagulada a 90 °C',
    machineAction: 'Prensa de doble husillo helicoidal y tamiz escurridor (P-103)',
    outputLabel: 'Torta húmeda a secado + licor aceitoso rico en EPA/DHA',
    tempDisplay: '85-90 °C · 50-55% H2O',
    tempC: 88,
  },
  {
    index: 2,
    code: '03',
    name: 'Decantación y centrifugación trifásica de aceite Omega-3',
    short: 'Centrífuga Omega-3',
    pasoId: 'pesca-p3-centrifugacion-omega3',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.25, 1.5, 0.0],
    cameraDir: [0.1, 0.48, 0.96],
    cameraRadius: 3.2,
    summary:
      'El licor calentado pasa por un decánter horizontal (retira finos insolubles) y luego por una centrífuga trifásica de discos de alta velocidad que separa el aceite crudo Omega-3 (EPA/DHA, 20-100 kg/t) del agua de cola proteica.',
    inputLabel: 'Licor de prensa caliente (agua + aceite EPA/DHA + sólidos)',
    machineAction: 'Decánter horizontal + centrífuga trifásica de discos (S-201) + tanque aceite',
    outputLabel: 'Aceite crudo Omega-3 (HS 1504.20) + agua de cola (7% sólidos)',
    tempDisplay: '90-95 °C · 3 fases',
    tempC: 92,
  },
  {
    index: 3,
    code: '04',
    name: 'Evaporación multiefecto de agua de cola',
    short: 'Evaporador multiefecto',
    pasoId: 'pesca-p4-evaporacion-agua-cola',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.5, 1.65, 0.0],
    cameraDir: [-0.1, 0.48, 0.95],
    cameraRadius: 3.25,
    summary:
      'Tres efectos evaporadores de película descendente encadenados al vacío concentran el agua de cola de 7% a 35-40% de sólidos solubles, recuperando cerca del 20% de la harina final y condensando vahos en lavador de olores.',
    inputLabel: 'Agua de cola desengrasada (460 kg/t MP, 7% proteína soluble)',
    machineAction: 'Tren evaporador de 3 efectos (T-202) + condensador/lavador de vahos',
    outputLabel: 'Concentrado proteico soluble (38% sólidos) hacia secador',
    tempDisplay: '60-95 °C · 0,2-1,0 bar',
    tempC: 78,
  },
  {
    index: 4,
    code: '05',
    name: 'Secado rotativo indirecto, molienda y estabilización',
    short: 'Secado y harina',
    pasoId: 'pesca-p5-secado-molienda-harina',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.65, 1.45, 0.0],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.25,
    summary:
      'La torta de prensa mezclada con los solubles concentrados se seca en tambor rotativo indirecto de discos de vapor hasta <= 10% humedad, se enfría, muele y estabiliza con antioxidantes (tocoferoles/etoxiquina) antes del ensaque.',
    inputLabel: 'Torta de prensa + concentrado soluble + antioxidante',
    machineAction: 'Secador rotativo de discos (D-301) + molino y ensaque (M-302)',
    outputLabel: 'Harina proteica estabilizada (200-250 kg/t MP, >=65% prot., HS 2301.20)',
    tempDisplay: '70-90 °C · <=10% H2O',
    tempC: 80,
  },
];

export const PESCA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.5, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.85,
  worldBox: [
    [-6.1, 0.0, -2.3],
    [6.1, 3.6, 2.3],
  ],
};

export const PESCA_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Muelle y tolva pesquera (V-101)', description: 'Recepción en frío de descartes de fileteado y pescado entero.', phaseIndex: 0 },
  { n: 2, name: 'Cocedor indirecto a vapor (E-102)', description: 'Sinfín calefaccionado a 90-95 °C que coagula proteína y libera aceite.', phaseIndex: 0 },
  { n: 3, name: 'Prensa de doble tornillo (P-103)', description: 'Separa torta sólida (52% H2O) del licor aceitoso de prensa.', phaseIndex: 1 },
  { n: 4, name: 'Tamiz de licor aceitoso', description: 'Escurrido presurizado de la fase líquida hacia decantación.', phaseIndex: 1 },
  { n: 5, name: 'Decánter de sólidos finos', description: 'Centrífuga horizontal que recupera borras proteicas hacia el secador.', phaseIndex: 2 },
  { n: 6, name: 'Centrífuga trifásica Omega-3 (S-201)', description: 'Separación de aceite crudo EPA/DHA respecto del agua de cola.', phaseIndex: 2 },
  { n: 7, name: 'Tanque de aceite EPA/DHA', description: 'Acopio inerte de aceite marino crudo (HS 1504.20).', phaseIndex: 2 },
  { n: 8, name: 'Evaporador de 3 efectos (T-202)', description: 'Concentra agua de cola de 7% a 38% sólidos con ahorro de vapor.', phaseIndex: 3 },
  { n: 9, name: 'Condensador y lavador de olores', description: 'Abatimiento de vahos y aminas volátiles según EU FDM BREF.', phaseIndex: 3 },
  { n: 10, name: 'Secador rotativo de discos (D-301)', description: 'Secado indirecto de torta + solubles hasta humedad <= 10%.', phaseIndex: 4 },
  { n: 11, name: 'Molino, antioxidante y ensaque (M-302)', description: 'Estabilización con tocoferoles y big-bags de harina >=65% proteína.', phaseIndex: 4 },
];

export function buildPescaHarinaAceiteMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Plataforma portuaria + lámina de mar atlántico patagónico a la izquierda
  const slab = part(new THREE.BoxGeometry(11.6, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.4, -0.12, 0);
  root.add(slab);

  const sea = part(new THREE.BoxGeometry(2.1, 0.12, 4.4), M.sea, { edges: 40, outline: false });
  sea.position.set(-6.05, -0.16, 0);
  root.add(sea);

  const addPipe = (pts: [number, number, number][], radius = 0.052, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.55): Tolva V-101 + Cocedor horizontal E-102 en corte
  const g1 = new THREE.Group();
  root.add(g1);

  const hopperBase = part(new THREE.BoxGeometry(0.95, 0.65, 0.95), M.concreteDark);
  hopperBase.position.set(-5.15, 0.325, 0);
  g1.add(hopperBase);
  const hopperBody = part(new THREE.ConeGeometry(0.62, 0.95, 4), M.alloy);
  hopperBody.rotation.x = Math.PI;
  hopperBody.rotation.y = Math.PI / 4;
  hopperBody.position.set(-5.15, 1.12, 0);
  g1.add(hopperBody);
  const hopperRim = part(new THREE.BoxGeometry(0.92, 0.24, 0.92), M.steel);
  hopperRim.position.set(-5.15, 1.72, 0);
  g1.add(hopperRim);

  // Cocedor horizontal E-102 con sinfín giratorio
  for (const sx of [-4.45, -3.55]) {
    const leg = part(new THREE.BoxGeometry(0.22, 0.82, 0.62), M.concreteDark);
    leg.position.set(sx, 0.41, 0);
    g1.add(leg);
  }
  const cookerShell = ghost(new THREE.CylinderGeometry(0.46, 0.46, 1.55, 18), 30);
  cookerShell.rotation.z = Math.PI / 2;
  cookerShell.position.set(-4.0, 1.28, 0);
  casingsGroup.add(cookerShell);
  for (const rx of [-4.52, -4.0, -3.48]) {
    const ring = part(new THREE.TorusGeometry(0.48, 0.032, 8, 22), M.copper, { outline: false });
    ring.rotation.y = Math.PI / 2;
    ring.position.set(rx, 1.28, 0);
    g1.add(ring);
  }
  const cookerScrew = new THREE.Group();
  cookerScrew.position.set(-4.0, 1.28, 0);
  const cAxle = part(new THREE.CylinderGeometry(0.08, 0.08, 1.55, 12), M.steel);
  cAxle.rotation.z = Math.PI / 2;
  cookerScrew.add(cAxle);
  for (let i = 0; i < 6; i++) {
    const fin = part(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 14), M.ochreBath, { outline: false });
    fin.rotation.z = Math.PI / 2 + 0.18;
    fin.position.x = -0.58 + i * 0.23;
    cookerScrew.add(fin);
  }
  g1.add(cookerScrew);

  // FASE 02 (x ~ -2.15): Prensa doble tornillo P-103
  const g2 = new THREE.Group();
  root.add(g2);

  const pressBase = part(new THREE.BoxGeometry(1.72, 0.56, 1.08), M.concreteDark);
  pressBase.position.set(-2.15, 0.28, 0);
  g2.add(pressBase);
  const pressMotor = part(new THREE.BoxGeometry(0.48, 0.52, 0.58), M.cobalt);
  pressMotor.position.set(-2.78, 0.88, 0);
  g2.add(pressMotor);
  const pressCasing = ghost(new THREE.BoxGeometry(1.18, 0.68, 0.88), 28);
  pressCasing.position.set(-1.92, 0.96, 0);
  casingsGroup.add(pressCasing);

  const pressScrews: Array<InstanceType<typeof THREE.Group>> = [];
  for (const sz of [-0.2, 0.2]) {
    const screwGrp = new THREE.Group();
    screwGrp.position.set(-1.92, 0.96, sz);
    const rod = part(new THREE.CylinderGeometry(0.07, 0.11, 1.12, 12), M.steel);
    rod.rotation.z = Math.PI / 2;
    screwGrp.add(rod);
    for (let i = 0; i < 5; i++) {
      const blade = part(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12), M.alloy, { outline: false });
      blade.rotation.z = Math.PI / 2 - 0.16;
      blade.position.x = -0.42 + i * 0.21;
      screwGrp.add(blade);
    }
    g2.add(screwGrp);
    pressScrews.push(screwGrp);
  }
  // Bandeja recolectora de licor debajo de la prensa
  const liquorPan = part(new THREE.BoxGeometry(1.05, 0.16, 0.92), M.ochreBath);
  liquorPan.position.set(-1.92, 0.58, 0.08);
  g2.add(liquorPan);

  // FASE 03 (x ~ 0.25): Decánter + Centrífuga trifásica S-201 + Tanque aceite Omega-3
  const g3 = new THREE.Group();
  root.add(g3);

  const decBase = part(new THREE.BoxGeometry(1.05, 0.52, 0.58), M.concreteDark);
  decBase.position.set(-0.28, 0.26, -0.58);
  g3.add(decBase);
  const decBowl = ghost(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 16), 30);
  decBowl.rotation.z = Math.PI / 2;
  decBowl.position.set(-0.28, 0.78, -0.58);
  casingsGroup.add(decBowl);
  const decRotor = new THREE.Group();
  decRotor.position.set(-0.28, 0.78, -0.58);
  const dShaft = part(new THREE.CylinderGeometry(0.14, 0.07, 0.88, 12), M.cobalt);
  dShaft.rotation.z = Math.PI / 2;
  decRotor.add(dShaft);
  g3.add(decRotor);

  // Centrífuga trifásica vertical de discos S-201
  const centBase = part(new THREE.CylinderGeometry(0.34, 0.42, 0.72, 16), M.steel);
  centBase.position.set(0.32, 0.36, 0.35);
  g3.add(centBase);
  const centBowlShell = ghost(new THREE.CylinderGeometry(0.42, 0.42, 0.86, 18), 30);
  centBowlShell.position.set(0.32, 1.15, 0.35);
  casingsGroup.add(centBowlShell);
  const centRotor = new THREE.Group();
  centRotor.position.set(0.32, 1.12, 0.35);
  const centShaft = part(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 10), M.dark);
  centRotor.add(centShaft);
  for (let i = 0; i < 4; i++) {
    const cone = part(new THREE.ConeGeometry(0.32, 0.12, 16), M.ochreBath, { outline: false });
    cone.position.y = -0.22 + i * 0.14;
    centRotor.add(cone);
  }
  g3.add(centRotor);
  const centCap = part(new THREE.CylinderGeometry(0.18, 0.38, 0.26, 16), M.cobalt);
  centCap.position.set(0.32, 1.7, 0.35);
  g3.add(centCap);

  // Tanque de aceite Omega-3 EPA/DHA
  const oilTank = part(new THREE.CylinderGeometry(0.38, 0.38, 1.25, 16), M.ochreBath);
  oilTank.position.set(1.08, 0.68, 0.92);
  g3.add(oilTank);
  const oilDome = part(new THREE.CylinderGeometry(0.28, 0.38, 0.18, 16), M.steel);
  oilDome.position.set(1.08, 1.38, 0.92);
  g3.add(oilDome);

  // FASE 04 (x ~ 2.5): Evaporador de 3 efectos T-202 + Lavador de gases
  const g4 = new THREE.Group();
  root.add(g4);

  for (let i = 0; i < 3; i++) {
    const ex = 1.9 + i * 0.52;
    const h = 2.05 - i * 0.12;
    const legs = part(new THREE.CylinderGeometry(0.18, 0.22, 0.38, 12), M.concreteDark);
    legs.position.set(ex, 0.19, -0.15);
    g4.add(legs);
    const body = part(new THREE.CylinderGeometry(0.21, 0.21, h, 16), i === 0 ? M.alloy : M.steel);
    body.position.set(ex, 0.38 + h / 2, -0.15);
    g4.add(body);
    const head = part(new THREE.SphereGeometry(0.21, 14, 10), M.cobalt);
    head.position.set(ex, 0.38 + h, -0.15);
    g4.add(head);
  }
  // Lavador / condensador de vahos
  const scrubber = part(new THREE.CylinderGeometry(0.26, 0.26, 1.48, 14), M.emerald);
  scrubber.position.set(2.42, 0.74, -1.08);
  g4.add(scrubber);
  const stack = part(new THREE.CylinderGeometry(0.09, 0.11, 0.95, 12), M.alloy);
  stack.position.set(2.42, 1.95, -1.08);
  g4.add(stack);

  // FASE 05 (x ~ 4.65): Secador rotativo indirecto D-301 + Molino/ensaque M-302
  const g5 = new THREE.Group();
  root.add(g5);

  for (const dx of [3.82, 4.92]) {
    const pier = part(new THREE.BoxGeometry(0.24, 0.78, 0.78), M.concreteDark);
    pier.position.set(dx, 0.39, 0.0);
    g5.add(pier);
  }
  const dryerShell = ghost(new THREE.CylinderGeometry(0.56, 0.56, 1.72, 20), 30);
  dryerShell.rotation.z = Math.PI / 2;
  dryerShell.position.set(4.36, 1.32, 0.0);
  casingsGroup.add(dryerShell);

  const dryerRotor = new THREE.Group();
  dryerRotor.position.set(4.36, 1.32, 0.0);
  const dCore = part(new THREE.CylinderGeometry(0.11, 0.11, 1.75, 12), M.steel);
  dCore.rotation.z = Math.PI / 2;
  dryerRotor.add(dCore);
  for (let i = 0; i < 7; i++) {
    const disc = part(new THREE.CylinderGeometry(0.46, 0.46, 0.055, 16), M.copper, { outline: false });
    disc.rotation.z = Math.PI / 2;
    disc.position.x = -0.66 + i * 0.22;
    dryerRotor.add(disc);
  }
  g5.add(dryerRotor);

  // Molino de martillos + big-bags de harina estabilizada
  const mill = part(new THREE.CylinderGeometry(0.32, 0.34, 0.85, 14), M.cobalt);
  mill.position.set(5.48, 0.85, 0.45);
  g5.add(mill);
  const pallet = part(new THREE.BoxGeometry(0.86, 0.1, 0.86), M.concreteDark);
  pallet.position.set(5.45, 0.05, -0.78);
  g5.add(pallet);
  for (const bx of [-0.21, 0.21]) {
    const bag = part(new THREE.BoxGeometry(0.36, 0.52, 0.38), M.ceramic);
    bag.position.set(5.45 + bx, 0.36, -0.78);
    g5.add(bag);
  }

  // Tuberías principales
  addPipe([[-4.72, 0.92, 0], [-4.55, 1.28, 0]], 0.065, M.steel);
  addPipe([[-3.25, 1.28, 0], [-2.55, 1.28, 0], [-2.45, 1.05, 0]], 0.065, M.steel);
  addPipe([[-1.45, 0.65, 0.1], [-0.85, 0.65, -0.45], [-0.72, 0.78, -0.58]], 0.05, M.ochreBath);
  addPipe([[0.18, 0.78, -0.58], [0.32, 1.25, 0.0], [0.32, 1.55, 0.35]], 0.05, M.ochreBath);
  addPipe([[0.62, 1.15, 0.55], [0.95, 1.15, 0.85], [1.08, 1.38, 0.92]], 0.045, M.ochreBath);
  addPipe([[0.58, 1.28, 0.15], [1.4, 1.28, -0.15], [1.72, 2.0, -0.15]], 0.05, M.cobalt);
  addPipe([[2.94, 0.72, -0.15], [3.35, 0.72, 0.0], [3.55, 1.48, 0.0]], 0.05, M.cobalt);
  // Torta húmeda desde prensa hasta secador (puente superior)
  addPipe([[-1.35, 1.05, -0.15], [-1.0, 2.38, -0.15], [3.52, 2.38, 0.0], [3.62, 1.65, 0.0]], 0.06, M.steel);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sCook = stream(v3([[-5.15, 1.72, 0], [-4.72, 1.28, 0], [-3.3, 1.28, 0]]), 0xd95d24, { count: 16, size: 6.5, parent: flowsGroup });
  const sPress = stream(v3([[-3.2, 1.2, 0], [-2.2, 0.96, 0], [-1.35, 0.96, 0]]), 0x0e6ba8, { count: 16, size: 6.5, parent: flowsGroup });
  const sOil = stream(v3([[-1.45, 0.65, 0.1], [-0.28, 0.78, -0.58], [0.32, 1.35, 0.35], [1.08, 1.38, 0.92]]), 0xd97706, { count: 22, size: 7.0, parent: flowsGroup });
  const sStick = stream(v3([[0.58, 1.28, 0.15], [1.9, 1.85, -0.15], [2.42, 1.4, -0.15], [2.94, 1.1, -0.15], [3.55, 1.48, 0]]), 0x0e6ba8, { count: 22, size: 6.5, parent: flowsGroup });
  const sCake = stream(v3([[-1.35, 1.05, -0.15], [-1.0, 2.38, -0.15], [3.52, 2.38, 0.0], [4.36, 1.32, 0.0], [5.48, 0.85, 0.45]]), 0x0d8a6a, { count: 24, size: 6.8, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...PESCA_CALLOUT_META[0]!, at: (v) => v.set(-5.15, 1.82, 0.0) },
    { ...PESCA_CALLOUT_META[1]!, at: (v) => v.set(-4.0, 1.78, 0.0) },
    { ...PESCA_CALLOUT_META[2]!, at: (v) => v.set(-1.92, 1.35, 0.0) },
    { ...PESCA_CALLOUT_META[3]!, at: (v) => v.set(-1.92, 0.62, 0.56) },
    { ...PESCA_CALLOUT_META[4]!, at: (v) => v.set(-0.28, 1.05, -0.58) },
    { ...PESCA_CALLOUT_META[5]!, at: (v) => v.set(0.32, 1.75, 0.35) },
    { ...PESCA_CALLOUT_META[6]!, at: (v) => v.set(1.08, 1.45, 0.92) },
    { ...PESCA_CALLOUT_META[7]!, at: (v) => v.set(2.42, 2.45, -0.15) },
    { ...PESCA_CALLOUT_META[8]!, at: (v) => v.set(2.42, 2.15, -1.08) },
    { ...PESCA_CALLOUT_META[9]!, at: (v) => v.set(4.36, 1.88, 0.0) },
    { ...PESCA_CALLOUT_META[10]!, at: (v) => v.set(5.48, 1.28, 0.45) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [2, 3, 6, 8, 10],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, PESCA_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, PESCA_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / PESCA_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      cookerScrew.rotation.x = rad * 4;
      pressScrews[0]!.rotation.x = rad * 6;
      pressScrews[1]!.rotation.x = -rad * 6;
      decRotor.rotation.x = rad * 14;
      centRotor.rotation.y = rad * 20;
      dryerRotor.rotation.x = rad * 3;

      sCook.advance(stepFrac * 1.9);
      sPress.advance(stepFrac * 2.0);
      sOil.advance(stepFrac * 2.2);
      sStick.advance(stepFrac * 1.9);
      sCake.advance(stepFrac * 1.8);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
