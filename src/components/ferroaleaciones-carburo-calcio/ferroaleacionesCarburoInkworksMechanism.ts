/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Ferroaleaciones (FeSi 75%) y Carburo de Calcio (Cuyo):
 *   Paso 01 (ferro-p1-dosificacion-cuarzo-coque): Batería de tolvas de cuarzo SiO2, coque, viruta y hierro
 *   Paso 02 (ferro-p2-reduccion-horno-arco): Horno eléctrico de arco sumergido (SAF, 25 MVA) con 3 electrodos Søderberg a 1.900 °C
 *   Paso 03 (ferro-p3-colada-refinacion-cuchara): Sangrado por piquera, cuchara de refinación y camas de colada
 *   Paso 04 (ferro-p4-captacion-microsilice): Cámara de postcombustión y filtros de mangas de microsílice amorfa (SiO2)
 *   Paso 05 (ferro-p5-trituracion-clasificacion-fesi): Chancadora, cribado siderúrgico y conformado en alambre tubular cored wire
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

export const FERRO_CYCLE_DEG = 360;

export const FERRO_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Dosificación gravimétrica de cuarzo (SiO2), coque, viruta y hierro',
    short: 'Carga cuarzo/coque',
    pasoId: 'ferro-p1-dosificacion-cuarzo-coque',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.55, 1.65, 0.0],
    cameraDir: [0.3, 0.45, 0.92],
    cameraRadius: 3.25,
    summary:
      'Las tolvas pesadoras formulan el lecho poroso de cuarzo de alta pureza (SiO2 >= 98%, ~1.850 kg/t), reductores carbonosos, viruta de madera y chatarra de hierro, descendiendo por tubos de carga hacia el crisol (EU NFM BREF).',
    inputLabel: 'Cuarzo SiO2 (1.850 kg) + coque/carbón (950 kg) + hierro (260 kg/t)',
    machineAction: 'Batería de 3 tolvas pesadoras y cinta alimentadora superior (V-101)',
    outputLabel: 'Carga sólida formulada de alta permeabilidad al gas',
    tempDisplay: '20-30 °C · 3.060 kg/t',
    tempC: 25,
  },
  {
    index: 1,
    code: '02',
    name: 'Reducción carbotérmica en horno de arco sumergido (SAF)',
    short: 'Horno arco 1.900 °C',
    pasoId: 'ferro-p2-reduccion-horno-arco',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-1.45, 1.65, 0.0],
    cameraDir: [0.22, 0.48, 0.93],
    cameraRadius: 3.35,
    summary:
      'Tres electrodos autococidos Søderberg conectados a transformadores de 25 MVA inyectan corriente intensa sobre el lecho a 1.800-2.000 °C (~8,5 MWh/t FeSi 75%), reduciendo SiO2 + 2C -> Si + 2CO en baño metálico líquido.',
    inputLabel: 'Carga cuarzo/coque/Fe + energía eléctrica ultraelectrointensiva (8,5 MWh/t)',
    machineAction: 'Horno trifásico de arco sumergido en corte (F-102) + 3 electrodos Søderberg',
    outputLabel: 'Ferrosilicio fundido (75% Si) + humos CO y vapor de SiO',
    tempDisplay: '1.800-2.000 °C · 8,5 MWh/t',
    tempC: 1900,
  },
  {
    index: 2,
    code: '03',
    name: 'Sangrado, refinación en cuchara y colada en camas planas',
    short: 'Colada y cuchara',
    pasoId: 'ferro-p3-colada-refinacion-cuchara',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [1.15, 1.25, 0.45],
    cameraDir: [0.1, 0.48, 0.95],
    cameraRadius: 3.1,
    summary:
      'La aleación fundida se sangra por la piquera a 1.550-1.650 °C hacia una cuchara refractaria donde se refinan impurezas (Al/Ca) por insuflación controlada y luego se cuela en lingoteras planas de solidificación rápida.',
    inputLabel: 'Ferrosilicio líquido a 1.650 °C',
    machineAction: 'Cuchara refractaria de refinación (R-301) y camas de colada metálicas',
    outputLabel: 'Tortas solidificadas de FeSi 75% listas para chancado',
    tempDisplay: '1.500-1.650 °C',
    tempC: 1580,
  },
  {
    index: 3,
    code: '04',
    name: 'Postcombustión de humos y filtros de mangas de microsílice',
    short: 'Microsílice SiO2',
    pasoId: 'ferro-p4-captacion-microsilice',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.25, 1.85, -0.95],
    cameraDir: [-0.08, 0.46, 0.95],
    cameraRadius: 3.2,
    summary:
      'Los gases del horno (CO + vapor SiO) se postcombustionan y enfrían por debajo de 200 °C para capturar nanopartículas amorfas de microsílice (silica fume, ~250 kg/t) en filtros de mangas, mientras se emiten 3,6-4,8 t CO2/t (IPCC Cap. 4.3).',
    inputLabel: 'Humos de horno SAF (CO + vapor SiO + aire)',
    machineAction: 'Enfriador de gases (E-201) + filtro de mangas de microsílice (S-202)',
    outputLabel: 'Microsílice amorfa para hormigones de alta resistencia + gas depurado',
    tempDisplay: '180-210 °C · >99% MP',
    tempC: 195,
  },
  {
    index: 4,
    code: '05',
    name: 'Trituración, clasificación y conformado de alambre tubular',
    short: 'Chancado y cored wire',
    pasoId: 'ferro-p5-trituracion-clasificacion-fesi',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.65, 1.35, 0.15],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.15,
    summary:
      'Las tortas de FeSi / CaSi se trituran y criban a granulometrías siderúrgicas (10-50 mm) o se encapsulan en fleje metálico continuo (cored wire) para inyección precisa en metalurgia secundaria.',
    inputLabel: 'Tortas solidificadas de FeSi 75% / CaSi',
    machineAction: 'Chancadora de mandíbulas (M-302) + zaranda y bobinadora cored wire (P-303)',
    outputLabel: 'FeSi 75% clasificado (HS 7202.21) y bobinas de alambre tubular',
    tempDisplay: '25-40 °C · 10-50 mm',
    tempC: 30,
  },
];

export const FERRO_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.55, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-5.9, 0.0, -2.3],
    [5.9, 3.8, 2.3],
  ],
};

export const FERRO_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Tolvas de cuarzo, coque y hierro (V-101)', description: 'Pesaje gravimétrico de SiO2 >= 98%, coque, viruta y chatarra Fe.', phaseIndex: 0 },
  { n: 2, name: 'Tubos de carga continua', description: 'Descarga por gravedad manteniendo un lecho poroso sobre el crisol.', phaseIndex: 0 },
  { n: 3, name: '3 electrodos Søderberg (25 MVA)', description: 'Electrodos autococidos trifásicos sumergidos en la carga (8,5 MWh/t).', phaseIndex: 1 },
  { n: 4, name: 'Crisol horno arco sumergido (F-102)', description: 'Reducción carbotérmica a 1.800-2.000 °C: SiO2 + 2C -> Si + 2CO.', phaseIndex: 1 },
  { n: 5, name: 'Cuchara de refinación (R-301)', description: 'Sangrado a 1.650 °C y ajuste oxidante de Al y Ca para acerías.', phaseIndex: 2 },
  { n: 6, name: 'Camas planas de colada', description: 'Solidificación rápida de tortas de ferrosilicio 75% Si.', phaseIndex: 2 },
  { n: 7, name: 'Enfriador de gases SAF (E-201)', description: 'Postcombustión de CO y oxidación de vapor SiO a sílice amorfa.', phaseIndex: 3 },
  { n: 8, name: 'Filtro de mangas microsílice (S-202)', description: 'Captura >99% de humo de sílice puzolánico (~250 kg/t FeSi).', phaseIndex: 3 },
  { n: 9, name: 'Chancadora y zaranda FeSi (M-302)', description: 'Trituración y clasificación comercial 10-50 mm (HS 7202.21).', phaseIndex: 4 },
  { n: 10, name: 'Bobinadora alambre cored wire (P-303)', description: 'Encapsulado metálico para inyección controlada en cuchara de acería.', phaseIndex: 4 },
];

export function buildFerroaleacionesCarburoMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.5), M.concrete, { edges: 30 });
  slab.position.set(0.05, -0.12, 0);
  root.add(slab);

  const addPipe = (pts: [number, number, number][], radius = 0.06, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.55): 3 Tolvas elevadas de cuarzo, coque y hierro + cinta
  const g1 = new THREE.Group();
  root.add(g1);
  for (let i = 0; i < 3; i++) {
    const tx = -5.25 + i * 0.68;
    const silo = part(new THREE.CylinderGeometry(0.26, 0.26, 1.05, 14), i === 0 ? M.ceramic : i === 1 ? M.carbon : M.alloy);
    silo.position.set(tx, 2.25, -0.35);
    g1.add(silo);
    const cone = part(new THREE.ConeGeometry(0.26, 0.42, 14), M.steel);
    cone.rotation.x = Math.PI;
    cone.position.set(tx, 1.52, -0.35);
    g1.add(cone);
    const leg = part(new THREE.BoxGeometry(0.08, 1.55, 0.08), M.concreteDark);
    leg.position.set(tx, 0.775, -0.65);
    g1.add(leg);
  }
  const belt = part(new THREE.BoxGeometry(2.65, 0.12, 0.48), M.steel);
  belt.rotation.z = 0.22;
  belt.position.set(-3.45, 1.55, -0.2);
  g1.add(belt);

  // FASE 02 (x ~ -1.45): Horno de arco sumergido SAF F-102 + 3 electrodos Søderberg + transformador
  const g2 = new THREE.Group();
  root.add(g2);

  const furnacePedestal = part(new THREE.CylinderGeometry(1.18, 1.26, 0.35, 22), M.concreteDark);
  furnacePedestal.position.set(-1.45, 0.175, 0.05);
  g2.add(furnacePedestal);
  // Baño metálico incandescente + revestimiento refractario en corte
  const moltenBath = part(new THREE.CylinderGeometry(0.95, 0.92, 0.72, 20), M.moltenAl, { edges: 45 });
  moltenBath.position.set(-1.45, 0.72, 0.05);
  g2.add(moltenBath);
  const refractRing = part(new THREE.CylinderGeometry(1.12, 1.12, 0.36, 22), M.refractory);
  refractRing.position.set(-1.45, 0.52, 0.05);
  g2.add(refractRing);
  const furnaceShell = ghost(new THREE.CylinderGeometry(1.14, 1.14, 1.35, 22), 28);
  furnaceShell.position.set(-1.45, 1.05, 0.05);
  casingsGroup.add(furnaceShell);
  // Campana de captación de humos
  const hood = part(new THREE.ConeGeometry(1.22, 0.62, 18), M.steel);
  hood.position.set(-1.45, 2.08, 0.05);
  g2.add(hood);

  // 3 Electrodos Søderberg animados verticalmente (regulación de arco)
  const electrodes: Array<InstanceType<typeof THREE.Group>> = [];
  for (let i = 0; i < 3; i++) {
    const ang = (i * 2 * Math.PI) / 3 + 0.3;
    const eGrp = new THREE.Group();
    eGrp.position.set(-1.45 + Math.cos(ang) * 0.42, 1.98, 0.05 + Math.sin(ang) * 0.42);
    const col = part(new THREE.CylinderGeometry(0.14, 0.14, 2.05, 14), M.carbon);
    eGrp.add(col);
    const clamp = part(new THREE.CylinderGeometry(0.2, 0.2, 0.24, 14), M.copper);
    clamp.position.y = 0.55;
    eGrp.add(clamp);
    g2.add(eGrp);
    electrodes.push(eGrp);
  }
  // Transformador 25 MVA al costado trasero
  const trafo = part(new THREE.BoxGeometry(0.95, 1.12, 0.72), M.cobalt);
  trafo.position.set(-2.65, 0.56, -1.25);
  g2.add(trafo);

  // FASE 03 (x ~ 1.15, z ~ 0.45): Canal de sangrado + Cuchara R-301 + Camas de colada
  const g3 = new THREE.Group();
  root.add(g3);
  const runner = part(new THREE.BoxGeometry(0.98, 0.14, 0.28), M.refractory);
  runner.rotation.z = -0.14;
  runner.position.set(-0.02, 0.78, 0.45);
  g3.add(runner);
  const ladle = part(new THREE.CylinderGeometry(0.46, 0.38, 0.88, 16), M.steel);
  ladle.position.set(0.75, 0.48, 0.45);
  g3.add(ladle);
  const ladleLiquid = part(new THREE.CylinderGeometry(0.41, 0.41, 0.08, 16), M.moltenAl, { outline: false });
  ladleLiquid.position.set(0.75, 0.9, 0.45);
  g3.add(ladleLiquid);
  // Camas de colada con tortas de FeSi
  for (let i = 0; i < 2; i++) {
    const mold = part(new THREE.BoxGeometry(0.88, 0.16, 0.72), M.concreteDark);
    mold.position.set(1.88, 0.08, 0.15 + i * 0.86);
    g3.add(mold);
    const cake = part(new THREE.BoxGeometry(0.76, 0.1, 0.58), M.alloy);
    cake.position.set(1.88, 0.21, 0.15 + i * 0.86);
    g3.add(cake);
  }

  // FASE 04 (x ~ 2.25, z ~ -1.05): Enfriador de gases E-201 + Filtro mangas microsílice S-202
  const g4 = new THREE.Group();
  root.add(g4);
  for (let i = 0; i < 4; i++) {
    const tube = part(new THREE.CylinderGeometry(0.085, 0.085, 1.85, 10), M.steel);
    tube.position.set(0.88 + i * 0.24, 1.25, -1.05);
    g4.add(tube);
  }
  const bagLegs = part(new THREE.BoxGeometry(1.18, 0.55, 0.92), M.concreteDark);
  bagLegs.position.set(2.58, 0.275, -1.05);
  g4.add(bagLegs);
  const bagCasing = ghost(new THREE.BoxGeometry(1.26, 1.62, 0.98), 26);
  bagCasing.position.set(2.58, 1.48, -1.05);
  casingsGroup.add(bagCasing);
  const bagRoof = part(new THREE.BoxGeometry(1.32, 0.16, 1.04), M.cobalt);
  bagRoof.position.set(2.58, 2.36, -1.05);
  g4.add(bagRoof);
  const stack = part(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 12), M.alloy);
  stack.position.set(2.58, 2.92, -1.05);
  g4.add(stack);
  for (const bx of [-0.36, -0.12, 0.12, 0.36]) {
    const sock = part(new THREE.CylinderGeometry(0.06, 0.06, 1.32, 10), M.ceramic, { outline: false });
    sock.position.set(2.58 + bx, 1.46, -1.05);
    g4.add(sock);
  }

  // FASE 05 (x ~ 4.65): Chancadora M-302 + Zaranda + Bobinadora cored wire P-303
  const g5 = new THREE.Group();
  root.add(g5);
  const crusherBase = part(new THREE.BoxGeometry(1.05, 0.62, 0.95), M.concreteDark);
  crusherBase.position.set(3.88, 0.31, 0.28);
  g5.add(crusherBase);
  const crusherBody = part(new THREE.BoxGeometry(0.82, 0.85, 0.78), M.cobalt);
  crusherBody.position.set(3.88, 1.04, 0.28);
  g5.add(crusherBody);
  const flywheel = part(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), M.copper);
  flywheel.rotation.x = Math.PI / 2;
  flywheel.position.set(3.88, 1.04, 0.74);
  g5.add(flywheel);

  // Bobinadora de alambre tubular cored wire
  const spoolStand = part(new THREE.BoxGeometry(0.95, 0.45, 0.95), M.steel);
  spoolStand.position.set(5.28, 0.225, 0.28);
  g5.add(spoolStand);
  const spool = new THREE.Group();
  spool.position.set(5.28, 0.98, 0.28);
  const spoolCore = part(new THREE.CylinderGeometry(0.38, 0.38, 0.56, 18), M.emerald);
  spoolCore.rotation.x = Math.PI / 2;
  spool.add(spoolCore);
  for (const fz of [-0.3, 0.3]) {
    const flange = part(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 18), M.alloy);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = fz;
    spool.add(flange);
  }
  g5.add(spool);

  // Ducto de gases SAF -> Enfriador -> Filtro mangas
  addPipe([[-1.45, 2.38, 0.05], [-1.05, 2.55, -1.05], [0.85, 2.25, -1.05]], 0.11, M.steel);
  addPipe([[1.62, 2.15, -1.05], [2.05, 2.15, -1.05]], 0.1, M.steel);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sCharge = stream(v3([[-4.55, 1.25, -0.35], [-2.4, 1.82, -0.1], [-1.45, 1.65, 0.05]]), 0x475569, { count: 18, size: 6.5, parent: flowsGroup });
  const sTap = stream(v3([[-0.45, 0.85, 0.45], [0.38, 0.72, 0.45], [0.75, 0.9, 0.45], [1.88, 0.28, 0.52]]), 0xd95d24, { count: 18, size: 7.2, parent: flowsGroup });
  const sFume = stream(v3([[-1.45, 2.38, 0.05], [-1.05, 2.55, -1.05], [1.25, 2.15, -1.05], [2.58, 1.65, -1.05], [2.58, 3.15, -1.05]]), 0x0e6ba8, { count: 24, size: 6.4, parent: flowsGroup });
  const sCrush = stream(v3([[2.35, 0.35, 0.28], [3.88, 1.15, 0.28], [5.28, 0.98, 0.28]]), 0x0d8a6a, { count: 16, size: 6.5, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...FERRO_CALLOUT_META[0]!, at: (v) => v.set(-4.55, 2.85, -0.35) },
    { ...FERRO_CALLOUT_META[1]!, at: (v) => v.set(-3.1, 1.88, -0.15) },
    { ...FERRO_CALLOUT_META[2]!, at: (v) => v.set(-1.45, 3.05, 0.05) },
    { ...FERRO_CALLOUT_META[3]!, at: (v) => v.set(-1.45, 1.05, 1.18) },
    { ...FERRO_CALLOUT_META[4]!, at: (v) => v.set(0.75, 1.02, 0.45) },
    { ...FERRO_CALLOUT_META[5]!, at: (v) => v.set(1.88, 0.42, 0.95) },
    { ...FERRO_CALLOUT_META[6]!, at: (v) => v.set(1.25, 2.25, -1.05) },
    { ...FERRO_CALLOUT_META[7]!, at: (v) => v.set(2.58, 2.48, -1.05) },
    { ...FERRO_CALLOUT_META[8]!, at: (v) => v.set(3.88, 1.56, 0.28) },
    { ...FERRO_CALLOUT_META[9]!, at: (v) => v.set(5.28, 1.52, 0.28) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 4, 5, 8, 10],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, FERRO_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, FERRO_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / FERRO_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      // Micro-regulación hidráulica de los 3 electrodos Søderberg
      electrodes.forEach((el, idx) => {
        el.position.y = 1.98 + Math.sin(rad * 2 + idx * 2.1) * 0.09;
      });
      flywheel.rotation.z = -rad * 8;
      spool.rotation.z = -rad * 3;

      sCharge.advance(stepFrac * 1.8);
      sTap.advance(stepFrac * 2.0);
      sFume.advance(stepFrac * 2.3);
      sCrush.advance(stepFrac * 1.9);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
