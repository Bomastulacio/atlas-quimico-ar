/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Lavado Industrial de Lana y Recuperación de Lanolina (Trelew, Chubut):
 *   Paso 01 (lana-p1-clasificacion-apertura): Clasificación de vellones Merino PROLANA, abridora y desempolvado seco
 *   Paso 02 (lana-p2-lavado-contracorriente): Tren de 5 bateas en contracorriente (50-65 °C) con rastrillos y exprimidores
 *   Paso 03 (lana-p3-recuperacion-lanolina): Hidrociclón desarenador y centrífuga trifásica de lanolina (90 °C)
 *   Paso 04 (lana-p4-secado-cardado): Secador de tambor perforado y carda de cilindros de púas
 *   Paso 05 (lana-p5-peinado-tops-prensado): Peinadora rectilínea, bobinas de tops Merino y prensa de fardos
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

export const LANA_CYCLE_DEG = 360;

export const LANA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Clasificación de vellones Merino, apertura y desempolvado',
    short: 'Apertura de vellón',
    pasoId: 'lana-p1-clasificacion-apertura',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.65, 1.4, 0.0],
    cameraDir: [0.3, 0.46, 0.92],
    cameraRadius: 3.1,
    summary:
      'Los fardos de lana sucia Merino patagónica (18-22 micras, 8-15% cera lanar y 15-25% tierra/suint) ingresan en el Parque Industrial de Trelew a la abridora de cilindros con púas que sacude el polvo seco antes del lavado húmedo.',
    inputLabel: 'Vellones de lana sucia Merino (PROLANA, 1.000 kg)',
    machineAction: 'Mesa clasificadora + tambor abridor y sacudidor seco (M-101)',
    outputLabel: 'Lana abierta pre-desempolvada hacia primera batea',
    tempDisplay: '15-25 °C · seco',
    tempC: 20,
  },
  {
    index: 1,
    code: '02',
    name: 'Lavado acuoso en tren de 5 bateas en contracorriente',
    short: 'Bateas 50-65 °C',
    pasoId: 'lana-p2-lavado-contracorriente',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-1.85, 1.35, 0.0],
    cameraDir: [0.16, 0.48, 0.95],
    cameraRadius: 3.35,
    summary:
      'Rastrillos suaves desplazan la fibra a través de 5 bateas con rodillos exprimidores a 50-65 °C (por encima del punto de fusión de la lanolina ~40 °C sin dañar la queratina). El agua avanza en contracorriente con detergente no iónico y Na2CO3 (EU TXT BREF).',
    inputLabel: 'Lana abierta + agua tibia + detergente no iónico y Na2CO3',
    machineAction: 'Tren de 5 bateas con rastrillos y pares de rodillos exprimidores (T-102/T-103)',
    outputLabel: 'Fibra lavada limpia + licor graso concentrado hacia centrífugas',
    tempDisplay: '50-65 °C · contracorriente',
    tempC: 60,
  },
  {
    index: 2,
    code: '03',
    name: 'Desarenado y centrifugación trifásica de lanolina',
    short: 'Centrífuga lanolina',
    pasoId: 'lana-p3-recuperacion-lanolina',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [0.45, 1.45, -0.85],
    cameraDir: [0.18, 0.48, 0.94],
    cameraRadius: 3.1,
    summary:
      'El licor graso de las primeras bateas pasa por hidrociclón desarenador, se calienta a 85-95 °C y se separa en centrífugas de discos para recuperar grasa lanar / lanolina (ésteres C27-C30, HS 1505.00), reciclando licor tibio clarificado.',
    inputLabel: 'Licor emulsionado de lavado (grasa lanar + suint + arena)',
    machineAction: 'Hidrociclón desarenador (S-201) + centrífuga trifásica de lanolina (C-202)',
    outputLabel: 'Lanolina cosmética/farmacéutica (~45 kg/t) + licor reciclado',
    tempDisplay: '85-95 °C · C27-C30',
    tempC: 90,
  },
  {
    index: 3,
    code: '04',
    name: 'Secado en tambor perforado y cardado de fibra',
    short: 'Secado y cardado',
    pasoId: 'lana-p4-secado-cardado',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.35, 1.45, 0.15],
    cameraDir: [-0.12, 0.48, 0.95],
    cameraRadius: 3.15,
    summary:
      'La lana lavada atraviesa tambores perforados de aire caliente (75-95 °C) hasta alcanzar 12-16% de humedad comercial y luego ingresa a cilindros de carda que paralelizan las fibras y eliminan restos vegetales.',
    inputLabel: 'Fibra lavada húmeda (~600 kg/t lana sucia)',
    machineAction: 'Secador de tambor perforado + carda multicilindro (D-301)',
    outputLabel: 'Velo y cinta cardada de lana Merino limpia',
    tempDisplay: '75-95 °C · 14% H2O',
    tempC: 85,
  },
  {
    index: 4,
    code: '05',
    name: 'Peinado fino a tops de exportación y prensado en fardos',
    short: 'Peinado y tops',
    pasoId: 'lana-p5-peinado-tops-prensado',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.65, 1.4, 0.1],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.15,
    summary:
      'Las peinadoras rectilíneas retiran fibras cortas (blousse ~60 kg/t) y forman cintas uniformes de tops de lana peinada (~530 kg/t), prensadas en fardos de exportación hacia Europa y Asia (HS 5105.29).',
    inputLabel: 'Cinta cardada acondicionada (65% HR)',
    machineAction: 'Peinadora rectilínea + bobinadora de tops y prensa hidráulica (M-302)',
    outputLabel: 'Fardos de tops de lana peinada Merino (HS 5105.29)',
    tempDisplay: '20-25 °C · 65% HR',
    tempC: 22,
  },
];

export const LANA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.05, 1.45, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.8,
  worldBox: [
    [-5.9, 0.0, -2.2],
    [5.9, 3.4, 2.2],
  ],
};

export const LANA_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Fardos de lana sucia Merino', description: 'Vellones patagónicos PROLANA clasificados por finura (18-22 µm).', phaseIndex: 0 },
  { n: 2, name: 'Abridora y desempolvadora (M-101)', description: 'Tambor de púas que abre la mecha y remueve tierra seca.', phaseIndex: 0 },
  { n: 3, name: 'Bateas de lavado 1-3 (55-65 °C)', description: 'Emulsificación de grasa lanar con detergente no iónico y Na2CO3.', phaseIndex: 1 },
  { n: 4, name: 'Rodillos exprimidores y enjuague 4-5', description: 'Flujo de agua en contracorriente para mínimo consumo hídrico.', phaseIndex: 1 },
  { n: 5, name: 'Hidrociclón desarenador (S-201)', description: 'Separa lodo mineral abrasivo antes de la centrifugación.', phaseIndex: 2 },
  { n: 6, name: 'Centrífuga trifásica de lanolina (C-202)', description: 'Extrae cera lanar C27-C30 a 90 °C y recicla licor clarificado.', phaseIndex: 2 },
  { n: 7, name: 'Tambor de lanolina recuperada', description: 'Grasa lanar cruda para refinación cosmética y farmacéutica (HS 1505).', phaseIndex: 2 },
  { n: 8, name: 'Secador de tambores perforados (D-301)', description: 'Aire caliente controlado hasta 12-16% de humedad comercial.', phaseIndex: 3 },
  { n: 9, name: 'Carda multicilindro de púas', description: 'Paraleliza las fibras lavadas y remueve restos vegetales.', phaseIndex: 3 },
  { n: 10, name: 'Peinadora rectilínea de tops (M-302)', description: 'Elimina fibras cortas (blousse) formando cintas de lana peinada.', phaseIndex: 4 },
  { n: 11, name: 'Prensa de fardos de tops (HS 5105.29)', description: 'Fardos certificados RWS/GOTS despachados desde Trelew.', phaseIndex: 4 },
];

export function buildLanaLanolinaMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Nave industrial Trelew
  const slab = part(new THREE.BoxGeometry(12.0, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.05, -0.12, 0);
  root.add(slab);
  const aisle = part(new THREE.BoxGeometry(11.4, 0.02, 2.5), M.ceramic, { edges: 45, outline: false });
  aisle.position.set(0.05, 0.01, 0.15);
  root.add(aisle);

  const addPipe = (pts: [number, number, number][], radius = 0.048, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // FASE 01 (x ~ -4.65): Fardos lana sucia + Abridora M-101
  const g1 = new THREE.Group();
  root.add(g1);
  for (let i = 0; i < 2; i++) {
    const bale = part(new THREE.BoxGeometry(0.64, 0.56, 0.72), M.ochreBath);
    bale.position.set(-5.32, 0.28 + i * 0.58, 0.15);
    g1.add(bale);
  }
  const openerBase = part(new THREE.BoxGeometry(1.05, 0.55, 1.02), M.concreteDark);
  openerBase.position.set(-4.22, 0.275, 0.15);
  g1.add(openerBase);
  const openerShell = ghost(new THREE.BoxGeometry(1.05, 0.85, 0.96), 28);
  openerShell.position.set(-4.22, 0.98, 0.15);
  casingsGroup.add(openerShell);
  const openerDrum = new THREE.Group();
  openerDrum.position.set(-4.22, 0.95, 0.15);
  const oCyl = part(new THREE.CylinderGeometry(0.32, 0.32, 0.76, 16), M.steel);
  oCyl.rotation.x = Math.PI / 2;
  openerDrum.add(oCyl);
  g1.add(openerDrum);

  // FASE 02 (x ~ -1.85): Tren de 5 bateas de lavado en contracorriente
  const g2 = new THREE.Group();
  root.add(g2);
  const rakes: Array<InstanceType<typeof THREE.Group>> = [];
  const wringers: Array<InstanceType<typeof THREE.Group>> = [];
  for (let i = 0; i < 5; i++) {
    const bx = -3.15 + i * 0.66;
    const bowl = part(new THREE.BoxGeometry(0.58, 0.68, 0.98), M.steel);
    bowl.position.set(bx, 0.34, 0.18);
    g2.add(bowl);
    // Baño acuoso interior (más ocre en batea 1-2 por grasa, más celeste limpio en 4-5)
    const bath = part(new THREE.BoxGeometry(0.52, 0.16, 0.88), i < 2 ? M.ochreBath : M.cobalt, { outline: false });
    bath.position.set(bx, 0.66, 0.18);
    g2.add(bath);

    // Rastrillo oscilante
    const rake = new THREE.Group();
    rake.position.set(bx, 1.02, 0.18);
    const bar = part(new THREE.BoxGeometry(0.38, 0.05, 0.74), M.alloy);
    rake.add(bar);
    for (const tz of [-0.26, 0, 0.26]) {
      const tine = part(new THREE.BoxGeometry(0.03, 0.34, 0.04), M.dark, { outline: false });
      tine.position.set(0, -0.17, tz);
      rake.add(tine);
    }
    g2.add(rake);
    rakes.push(rake);

    // Rodillo exprimidor entre bateas
    const roll = part(new THREE.CylinderGeometry(0.11, 0.11, 0.94, 12), M.cobalt);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(bx + 0.33, 0.78, 0.18);
    g2.add(roll);
    wringers.push(roll);
  }

  // FASE 03 (x ~ 0.45, z ~ -0.95): Circuito lateral de recuperación de lanolina
  const g3 = new THREE.Group();
  root.add(g3);
  const cyclone = part(new THREE.ConeGeometry(0.24, 0.86, 14), M.alloy);
  cyclone.rotation.x = Math.PI;
  cyclone.position.set(-0.35, 1.25, -1.02);
  g3.add(cyclone);
  const cycTop = part(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 14), M.steel);
  cycTop.position.set(-0.35, 1.85, -1.02);
  g3.add(cycTop);

  // Centrífuga de lanolina C-202 en corte
  const lanBase = part(new THREE.CylinderGeometry(0.34, 0.4, 0.65, 16), M.steel);
  lanBase.position.set(0.52, 0.325, -1.02);
  g3.add(lanBase);
  const lanShell = ghost(new THREE.CylinderGeometry(0.4, 0.4, 0.85, 18), 30);
  lanShell.position.set(0.52, 1.08, -1.02);
  casingsGroup.add(lanShell);
  const lanRotor = new THREE.Group();
  lanRotor.position.set(0.52, 1.06, -1.02);
  for (let i = 0; i < 4; i++) {
    const d = part(new THREE.ConeGeometry(0.3, 0.11, 14), M.ochreBath, { outline: false });
    d.position.y = -0.2 + i * 0.13;
    lanRotor.add(d);
  }
  g3.add(lanRotor);

  // Tambores de lanolina dorada
  for (const dx of [1.28, 1.66]) {
    const drum = part(new THREE.CylinderGeometry(0.16, 0.16, 0.52, 14), M.ochreBath);
    drum.position.set(dx, 0.26, -1.02);
    g3.add(drum);
  }

  // FASE 04 (x ~ 2.35): Secador de tambor perforado + Carda multicilindro D-301
  const g4 = new THREE.Group();
  root.add(g4);
  const dryBox = ghost(new THREE.BoxGeometry(1.48, 1.32, 1.12), 28);
  dryBox.position.set(1.65, 0.92, 0.18);
  casingsGroup.add(dryBox);
  const dryBase = part(new THREE.BoxGeometry(1.52, 0.26, 1.16), M.concreteDark);
  dryBase.position.set(1.65, 0.13, 0.18);
  g4.add(dryBase);
  const dryDrums: Array<InstanceType<typeof THREE.Group>> = [];
  for (const dx of [1.25, 2.02]) {
    const drum = part(new THREE.CylinderGeometry(0.34, 0.34, 0.92, 16), M.ceramic);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(dx, 0.94, 0.18);
    g4.add(drum);
    dryDrums.push(drum);
  }
  // Carda gran tambor
  const cardStand = part(new THREE.BoxGeometry(1.15, 0.42, 1.05), M.concreteDark);
  cardStand.position.set(3.15, 0.21, 0.18);
  g4.add(cardStand);
  const cardMain = part(new THREE.CylinderGeometry(0.46, 0.46, 0.92, 18), M.cobalt);
  cardMain.rotation.x = Math.PI / 2;
  cardMain.position.set(3.15, 0.92, 0.18);
  g4.add(cardMain);

  // FASE 05 (x ~ 4.65): Peinadora rectilínea + Bobinas de tops + Prensa fardos M-302
  const g5 = new THREE.Group();
  root.add(g5);
  const combBase = part(new THREE.BoxGeometry(1.12, 0.68, 1.02), M.steel);
  combBase.position.set(4.42, 0.34, 0.18);
  g5.add(combBase);
  const combHead = part(new THREE.BoxGeometry(0.88, 0.46, 0.84), M.alloy);
  combHead.position.set(4.42, 0.92, 0.18);
  g5.add(combHead);
  const combCyl = part(new THREE.CylinderGeometry(0.18, 0.18, 0.88, 14), M.emerald);
  combCyl.rotation.x = Math.PI / 2;
  combCyl.position.set(4.42, 1.15, 0.18);
  g5.add(combCyl);

  // Bobinas de tops (blancas impecables) y prensa de fardos
  for (const bz of [-0.25, 0.25]) {
    const bob = part(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 16), M.ceramic);
    bob.position.set(5.38, 0.3, bz);
    g5.add(bob);
  }
  const pressFrame = part(new THREE.BoxGeometry(0.76, 1.75, 0.76), M.cobalt);
  pressFrame.position.set(5.35, 0.875, -1.02);
  g5.add(pressFrame);
  const topsBale = part(new THREE.BoxGeometry(0.56, 0.58, 0.58), M.ceramic);
  topsBale.position.set(5.35, 0.42, -1.02);
  g5.add(topsBale);

  // Tuberías circuito lanolina y contracorriente
  addPipe([[-2.85, 0.42, -0.32], [-1.5, 0.42, -0.82], [-0.35, 1.85, -1.02]], 0.05, M.ochreBath);
  addPipe([[-0.35, 1.4, -1.02], [0.52, 1.48, -1.02]], 0.048, M.ochreBath);
  addPipe([[0.85, 1.05, -1.02], [1.28, 0.55, -1.02]], 0.04, M.ochreBath);
  addPipe([[0.52, 0.65, -1.02], [-2.5, 0.65, -0.65], [-2.5, 0.65, -0.28]], 0.045, M.cobalt);

  // Corrientes animadas
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const sWool = stream(v3([[-4.9, 0.95, 0.15], [-3.15, 0.82, 0.18], [-0.5, 0.82, 0.18], [1.65, 0.95, 0.18], [3.15, 0.95, 0.18], [4.42, 0.98, 0.18], [5.38, 0.58, 0.0]]), 0xf1f5f9, { count: 32, size: 7.5, parent: flowsGroup });
  const sCounterWater = stream(v3([[-0.45, 0.66, 0.56], [-1.85, 0.66, 0.56], [-3.15, 0.66, 0.56]]), 0x0e6ba8, { count: 16, size: 6.2, parent: flowsGroup });
  const sLanolin = stream(v3([[-2.85, 0.42, -0.32], [-0.35, 1.85, -1.02], [0.52, 1.38, -1.02], [1.28, 0.55, -1.02]]), 0xd97706, { count: 22, size: 6.8, parent: flowsGroup });
  const sRecycle = stream(v3([[0.52, 0.65, -1.02], [-2.5, 0.65, -0.65], [-2.5, 0.65, -0.28]]), 0x0d8a6a, { count: 14, size: 5.8, parent: flowsGroup });

  const callouts: CalloutAnchorDef[] = [
    { ...LANA_CALLOUT_META[0]!, at: (v) => v.set(-5.32, 1.15, 0.15) },
    { ...LANA_CALLOUT_META[1]!, at: (v) => v.set(-4.22, 1.45, 0.15) },
    { ...LANA_CALLOUT_META[2]!, at: (v) => v.set(-2.5, 1.25, 0.18) },
    { ...LANA_CALLOUT_META[3]!, at: (v) => v.set(-0.85, 1.18, 0.18) },
    { ...LANA_CALLOUT_META[4]!, at: (v) => v.set(-0.35, 2.02, -1.02) },
    { ...LANA_CALLOUT_META[5]!, at: (v) => v.set(0.52, 1.56, -1.02) },
    { ...LANA_CALLOUT_META[6]!, at: (v) => v.set(1.47, 0.62, -1.02) },
    { ...LANA_CALLOUT_META[7]!, at: (v) => v.set(1.65, 1.62, 0.18) },
    { ...LANA_CALLOUT_META[8]!, at: (v) => v.set(3.15, 1.45, 0.18) },
    { ...LANA_CALLOUT_META[9]!, at: (v) => v.set(4.42, 1.38, 0.18) },
    { ...LANA_CALLOUT_META[10]!, at: (v) => v.set(5.35, 1.78, -1.02) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [2, 3, 6, 8, 10],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, LANA_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, LANA_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / LANA_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      openerDrum.rotation.z = -rad * 6;
      rakes.forEach((r, idx) => {
        const phase = rad * 4 + idx * 0.7;
        r.position.x = -3.15 + idx * 0.66 + Math.sin(phase) * 0.09;
        r.position.y = 1.02 + Math.cos(phase) * 0.08;
      });
      wringers.forEach((w) => {
        w.rotation.z = -rad * 5;
      });
      lanRotor.rotation.y = rad * 22;
      dryDrums.forEach((d) => {
        d.rotation.z = -rad * 3;
      });
      cardMain.rotation.z = -rad * 5;
      combCyl.rotation.z = -rad * 7;

      sWool.advance(stepFrac * 1.6);
      sCounterWater.advance(stepFrac * 2.1);
      sLanolin.advance(stepFrac * 2.2);
      sRecycle.advance(stepFrac * 1.9);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
