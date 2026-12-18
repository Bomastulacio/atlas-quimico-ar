/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Yerba Mate y Té Industrial del NEA:
 *   Paso 01 (ym-p1): Recepción de hoja verde, quemador a chips de biomasa y tambor sapecador (450 °C)
 *   Paso 02 (ym-p2): Secadero de cinta continua multipiso en corte (90–110 °C, 3–6 h)
 *   Paso 03 (ym-p3): Canchado grueso y cámara de estacionamiento acelerado (50–60 °C)
 *   Paso 04 (ym-p4): Molino, zarandas vibratorias y tipificación CAA Art. 1194
 *   Paso 05 (ym-p5): Envasado hermético y despacho nacional / exportación (HS 0903.00)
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

export const YERBA_MATE_TE_CYCLE_DEG = 360;

export const YERBA_MATE_TE_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción de hoja verde y sapecado térmico',
    short: 'Sapecado 450 °C',
    pasoId: 'ym-p1',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-3.9, 1.35, 0.0],
    cameraDir: [0.35, 0.52, 0.92],
    cameraRadius: 3.1,
    summary:
      'La hoja verde de Ilex paraguariensis (~65% humedad) ingresa al tambor rotativo sapecador en contacto directo con gases limpios de chips forestales a 400–550 °C durante 20–30 segundos, inactivando instantáneamente la polifenoloxidasa (PPO) para fijar el color verde.',
    inputLabel: 'Hoja verde fresca (3.000 kg/t canchada) + gases limpios de biomasa',
    machineAction: 'Tambor sapecador rotativo (R-101) + quemador de chips implantados (F-101)',
    outputLabel: 'Hoja sapecada (PPO inactivada, ~45% H2O) + vapor flash (750 kg/t)',
    tempDisplay: '400–550 °C (20–30 s)',
    tempC: 450,
  },
  {
    index: 1,
    code: '02',
    name: 'Secanza continua en cinta con biomasa forestal',
    short: 'Secanza 100 °C',
    pasoId: 'ym-p2',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-1.35, 1.55, 0.0],
    cameraDir: [0.22, 0.48, 0.96],
    cameraRadius: 3.25,
    summary:
      'En el secadero continuo de cintas perforadas (3–6 horas a 90–110 °C), el aire caliente proveniente de chips de pino y eucalipto (~1,9 kg biomasa/kg canchada) deshidrata la hoja hasta 3–5% de humedad residual.',
    inputLabel: 'Hoja sapecada (2.250 kg/t) + aire caliente (100 °C)',
    machineAction: 'Secadero de cinta multipiso en corte (D-101) con extracción superior de vapor',
    outputLabel: 'Hoja seca quebradiza (1.000 kg/t, 3–5% H2O) + vapor de secanza',
    tempDisplay: '90–110 °C (3–6 h)',
    tempC: 100,
  },
  {
    index: 2,
    code: '03',
    name: 'Canchado grueso y cámara de estacionamiento',
    short: 'Estacionamiento',
    pasoId: 'ym-p3',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [1.35, 1.55, 0.0],
    cameraDir: [0.2, 0.46, 0.96],
    cameraRadius: 3.1,
    summary:
      'Tras el triturado grueso (canchado), las bolsas ingresan a cámara climatizada (50–60 °C durante 30–60 días) o depósito natural (9–18 meses). Sin enzimas activas, degradan clorofilas y equilibran aroma y amargor.',
    inputLabel: 'Yerba mate canchada fresca (1.000 kg/t, 3–5% H2O)',
    machineAction: 'Triturador canchador + cámara de estacionamiento controlado (S-201)',
    outputLabel: 'Yerba canchada estacionada color verde olivo (6–8% H2O)',
    tempDisplay: '50–60 °C (30–60 d)',
    tempC: 55,
  },
  {
    index: 3,
    code: '04',
    name: 'Molienda, zarandeo y tipificación CAA Art. 1194',
    short: 'Zarandeo CAA',
    pasoId: 'ym-p4',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [3.65, 1.45, 0.0],
    cameraDir: [-0.12, 0.5, 0.95],
    cameraRadius: 3.0,
    summary:
      'Zarandas vibratorias y molinos separan hoja gruesa, hoja fina, polvo y palo calibrado para recomponer cada blend cumpliendo el Código Alimentario Argentino (Art. 1194: >=65% hoja y <=35% palo).',
    inputLabel: 'Yerba mate canchada estacionada (1.000 kg/t)',
    machineAction: 'Molino clasificador y batería de zarandas vibratorias (M-301)',
    outputLabel: 'Blend tipificado (980 kg/t) + palo grueso a compost/biomasa (20 kg/t)',
    tempDisplay: '25 °C (ambiente seco)',
    tempC: 25,
  },
  {
    index: 4,
    code: '05',
    name: 'Envasado hermético y despacho nacional / exportación',
    short: 'Envasado HS 0903',
    pasoId: 'ym-p5',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [5.35, 1.15, 0.0],
    cameraDir: [-0.32, 0.48, 0.92],
    cameraRadius: 2.9,
    summary:
      'Tras verificar humedad <=9,5% y extracto acuoso >=25% (CAA Art. 1195), las envasadoras automáticas dosifican paquetes de 500 g/1 kg para mercado interno y bolsas de exportación HS 0903.00 (53.188 t en 2025).',
    inputLabel: 'Blend tipificado CAA (980 kg/t, <=9,5% H2O)',
    machineAction: 'Silo mezclador, envasadora vertical automática (X-301) y palletizado',
    outputLabel: 'Yerba mate elaborada (324.769 t/año salida de molino AR, INYM 2025)',
    tempDisplay: '22 °C (humedad controlada)',
    tempC: 22,
  },
];

export const YERBA_MATE_TE_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.85, 1.35, 0.0],
  dir: [0.18, 0.46, 0.96],
  radius: 6.9,
  worldBox: [
    [-5.6, 0.0, -2.4],
    [6.6, 3.6, 2.4],
  ],
};

export const YERBA_MATE_TE_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  {
    n: 1,
    name: 'Tambor sapecador rotativo (R-101)',
    description: 'Choque térmico directo a 400–550 °C durante 20–30 s que inactiva PPO/POD y fija el color verde.',
    phaseIndex: 0,
  },
  {
    n: 2,
    name: 'Quemador de chips forestales (F-101)',
    description: 'Combustión limpia de chips de pino/eucalipto implantado (~1,9 kg biomasa/kg canchada).',
    phaseIndex: 0,
  },
  {
    n: 3,
    name: 'Secadero de cinta multipiso (D-101)',
    description: 'Cintas perforadas a 90–110 °C durante 3–6 h que llevan la humedad de ~45% a 3–5%.',
    phaseIndex: 1,
  },
  {
    n: 4,
    name: 'Campana extractora de vapor',
    description: 'Evacua 1.250 kg de agua evaporada por tonelada de yerba canchada producida.',
    phaseIndex: 1,
  },
  {
    n: 5,
    name: 'Triturador canchador grueso',
    description: 'Fragmenta la hoja seca quebradiza en trozos gruesos listos para ensacar y madurar.',
    phaseIndex: 2,
  },
  {
    n: 6,
    name: 'Cámara de estacionamiento (S-201)',
    description: 'Maduración controlada a 50–60 °C (30–60 d) donde se degradan clorofilas y redondea el sabor.',
    phaseIndex: 2,
  },
  {
    n: 7,
    name: 'Batería de zarandas vibratorias (M-301)',
    description: 'Clasifica hoja gruesa, hoja fina, polvo y palo calibrado según CAA Art. 1194 (>=65% hoja).',
    phaseIndex: 3,
  },
  {
    n: 8,
    name: 'Salida de palo grueso (compost)',
    description: 'Fracción leñosa excedente revalorizada como compost orgánico o combustible de biomasa.',
    phaseIndex: 3,
  },
  {
    n: 9,
    name: 'Silo dosificador y envasadora (X-301)',
    description: 'Empaque hermético de 500 g/1 kg verificando humedad <=9,5% y extracto acuoso >=25%.',
    phaseIndex: 4,
  },
  {
    n: 10,
    name: 'Despacho nacional y exportación HS 0903',
    description: '324.769 t/año salida de molino (INYM 2025) y USD 100,22 M exportados (UN Comtrade).',
    phaseIndex: 4,
  },
] as const;

export function buildYerbaMateTeMechanism(kit: InkworksKit): MechanismModel3D {
  const T = kit.THREE;
  const root = new T.Group();
  kit.scene.add(root);

  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup, flowsGroup);

  const mLeafGreen = kit.toon('#6eb26f');
  const mYerbaDry = kit.toon('#9cb06d');
  const mWoodChip = kit.toon('#d9a96d');
  const mWarmAir = kit.toon('#e8b272');

  // Plancha base del complejo industrial del NEA
  const basePlate = kit.part(new T.BoxGeometry(12.8, 0.16, 4.6), kit.M.concrete, {
    edges: 28,
    outline: true,
  });
  basePlate.position.set(0.7, -0.08, 0);
  root.add(basePlate);

  // ==================== ETAPA 1: SAPECADOR + QUEMADOR DE CHIPS ====================
  // Tolva de recepción hoja verde
  const hopper = kit.part(new T.CylinderGeometry(0.62, 0.3, 0.85, 6), kit.M.steel);
  hopper.position.set(-5.0, 1.3, 0.15);
  root.add(hopper);

  const leafPile = kit.part(new T.ConeGeometry(0.5, 0.35, 8), mLeafGreen, { outline: false });
  leafPile.position.set(-5.0, 1.72, 0.15);
  root.add(leafPile);

  // Quemador de chips forestales (F-101) detrás/junto al sapecador
  const burner = kit.part(new T.BoxGeometry(1.15, 0.95, 1.05), kit.M.refractory);
  burner.position.set(-4.1, 0.56, -1.25);
  root.add(burner);

  const chipBin = kit.part(new T.BoxGeometry(0.75, 0.6, 0.8), mWoodChip);
  chipBin.position.set(-5.15, 0.38, -1.25);
  root.add(chipBin);

  // Ducto de gases calientes al sapecador
  const hotDuct = kit.part(new T.CylinderGeometry(0.18, 0.18, 1.1, 10), kit.M.copper, { outline: false });
  hotDuct.rotation.x = Math.PI / 2;
  hotDuct.position.set(-3.9, 0.95, -0.45);
  root.add(hotDuct);

  // Tambor sapecador rotativo (R-101)
  const sapecadorPivot = new T.Group();
  sapecadorPivot.position.set(-3.65, 1.18, 0.15);
  root.add(sapecadorPivot);

  const drumBody = kit.part(new T.CylinderGeometry(0.54, 0.54, 1.95, 16), kit.M.alloy);
  drumBody.rotation.z = Math.PI / 2;
  sapecadorPivot.add(drumBody);

  // Aletas exteriores visibles para mostrar la rotación
  for (let i = 0; i < 4; i++) {
    const fin = kit.part(new T.BoxGeometry(1.75, 0.08, 0.12), kit.M.copper, { outline: false });
    const a = (i * Math.PI) / 2;
    fin.position.set(0, Math.cos(a) * 0.56, Math.sin(a) * 0.56);
    sapecadorPivot.add(fin);
  }

  // Carcasa fantasma protectora del sapecador
  const sapecadorCasing = kit.ghost(new T.BoxGeometry(2.15, 1.35, 1.35));
  sapecadorCasing.position.set(-3.65, 1.18, 0.15);
  casingsGroup.add(sapecadorCasing);

  // ==================== ETAPA 2: SECADERO DE CINTA CONTINUA (D-101) ====================
  const dryerFrame = kit.part(new T.BoxGeometry(2.65, 0.2, 1.55), kit.M.concreteDark);
  dryerFrame.position.set(-1.35, 0.1, 0.1);
  root.add(dryerFrame);

  // 3 pisos internos de cintas metálicas con colchón de hoja
  const beltRollers: Array<ReturnType<InkworksKit['part']>> = [];
  for (let tier = 0; tier < 3; tier++) {
    const ty = 0.62 + tier * 0.46;
    const beltBed = kit.part(new T.BoxGeometry(2.2, 0.08, 1.1), kit.M.steel, { outline: false });
    beltBed.position.set(-1.35, ty, 0.1);
    root.add(beltBed);

    const leafLayer = kit.part(new T.BoxGeometry(2.05, 0.09, 0.96), tier === 2 ? mLeafGreen : mYerbaDry, {
      edges: false,
      outline: false,
    });
    leafLayer.position.set(-1.35, ty + 0.08, 0.1);
    root.add(leafLayer);

    for (const dx of [-1.05, 1.05]) {
      const roller = kit.part(new T.CylinderGeometry(0.11, 0.11, 1.18, 10), kit.M.dark, { outline: false });
      roller.rotation.x = Math.PI / 2;
      roller.position.set(-1.35 + dx, ty, 0.1);
      root.add(roller);
      beltRollers.push(roller);
    }
  }

  // Carcasa transparente del secadero + campana extractora de vapor
  const dryerCasing = kit.ghost(new T.BoxGeometry(2.55, 1.85, 1.45));
  dryerCasing.position.set(-1.35, 1.12, 0.1);
  casingsGroup.add(dryerCasing);

  const hood = kit.part(new T.CylinderGeometry(0.28, 0.68, 0.65, 4), kit.M.alloy);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(-1.35, 2.38, 0.1);
  root.add(hood);

  const stack = kit.part(new T.CylinderGeometry(0.22, 0.24, 0.72, 12), kit.M.steel);
  stack.position.set(-1.35, 3.0, 0.1);
  root.add(stack);

  // Ducto de aire caliente desde quemador F-101 al secadero D-101
  const airDuct = kit.part(new T.BoxGeometry(2.7, 0.24, 0.24), mWarmAir, { outline: false });
  airDuct.position.set(-2.55, 0.42, -1.05);
  root.add(airDuct);

  // ==================== ETAPA 3: CANCHADOR Y CÁMARA DE ESTACIONAMIENTO (S-201) ====================
  const canchador = kit.part(new T.BoxGeometry(0.65, 0.72, 0.78), kit.M.cobalt);
  canchador.position.set(0.35, 0.46, 0.1);
  root.add(canchador);

  // Cámara climatizada en corte con big-bags de yerba canchada estacionando
  const chamberBase = kit.part(new T.BoxGeometry(1.95, 0.16, 1.85), kit.M.concreteDark);
  chamberBase.position.set(1.72, 0.08, 0.05);
  root.add(chamberBase);

  for (const bx of [1.22, 1.72, 2.22]) {
    for (const by of [0.55, 1.28]) {
      const bag = kit.part(new T.BoxGeometry(0.42, 0.62, 0.62), mYerbaDry, { outline: false });
      bag.position.set(bx, by, 0.05);
      root.add(bag);
    }
  }

  const chamberFan = kit.part(new T.CylinderGeometry(0.26, 0.26, 0.12, 12), kit.M.emerald);
  chamberFan.position.set(1.72, 2.02, 0.05);
  root.add(chamberFan);

  const chamberCasing = kit.ghost(new T.BoxGeometry(1.95, 2.05, 1.8));
  chamberCasing.position.set(1.72, 1.18, 0.05);
  casingsGroup.add(chamberCasing);

  // ==================== ETAPA 4: MOLINO Y ZARANDAS VIBRATORIAS (M-301) ====================
  const millHousing = kit.part(new T.CylinderGeometry(0.42, 0.42, 0.82, 12), kit.M.steel);
  millHousing.position.set(3.25, 1.25, 0.1);
  root.add(millHousing);

  const sifterGroup = new T.Group();
  sifterGroup.position.set(3.85, 0.92, 0.1);
  root.add(sifterGroup);

  const sifterBox = kit.part(new T.BoxGeometry(1.05, 0.85, 1.15), kit.M.alloy);
  sifterBox.rotation.z = -0.14;
  sifterGroup.add(sifterBox);

  // Tolva de palo grueso descartado al costado frontal
  const stemBin = kit.part(new T.BoxGeometry(0.65, 0.48, 0.62), mWoodChip);
  stemBin.position.set(3.85, 0.32, 1.25);
  root.add(stemBin);

  // ==================== ETAPA 5: SILO MEZCLADOR, ENVASADORA Y DESPACHO (X-301) ====================
  const blendSilo = kit.part(new T.CylinderGeometry(0.46, 0.46, 1.45, 14), kit.M.alloy);
  blendSilo.position.set(4.95, 1.42, 0.1);
  root.add(blendSilo);

  const siloCone = kit.part(new T.CylinderGeometry(0.46, 0.14, 0.45, 14), kit.M.steel);
  siloCone.position.set(4.95, 0.47, 0.1);
  root.add(siloCone);

  const packer = kit.part(new T.BoxGeometry(0.75, 1.18, 0.82), kit.M.cobalt);
  packer.position.set(5.55, 0.68, 0.1);
  root.add(packer);

  // Pallet de paquetes 500 g / 1 kg y bolsas de exportación HS 0903
  const pallet = kit.part(new T.BoxGeometry(0.95, 0.12, 0.95), mWoodChip, { outline: false });
  pallet.position.set(6.15, 0.12, 0.1);
  root.add(pallet);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const pack = kit.part(new T.BoxGeometry(0.36, 0.48, 0.36), kit.M.emerald, { outline: false });
      pack.position.set(5.95 + col * 0.4, 0.42 + row * 0.48, 0.1);
      root.add(pack);
    }
  }

  // ==================== FLUJOS DETERMINISTAS ====================
  const sHojaVerde = kit.stream(
    [
      new T.Vector3(-5.0, 1.8, 0.15),
      new T.Vector3(-4.4, 1.25, 0.15),
      new T.Vector3(-2.65, 1.25, 0.15),
      new T.Vector3(-2.1, 1.68, 0.1),
      new T.Vector3(-0.35, 1.18, 0.1),
      new T.Vector3(0.35, 0.72, 0.1),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 24, size: 7.2, parent: flowsGroup }
  );

  const sBiomasaCalor = kit.stream(
    [
      new T.Vector3(-5.15, 0.55, -1.25),
      new T.Vector3(-4.1, 0.75, -1.25),
      new T.Vector3(-3.8, 1.05, -0.35),
      new T.Vector3(-2.4, 0.52, -0.95),
      new T.Vector3(-1.35, 0.55, 0.1),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 18, size: 7.0, parent: flowsGroup }
  );

  const sVaporSecanza = kit.stream(
    [
      new T.Vector3(-1.35, 1.75, 0.1),
      new T.Vector3(-1.35, 2.55, 0.1),
      new T.Vector3(-1.35, 3.45, 0.1),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 12, size: 6.5, parent: flowsGroup }
  );

  const sYerbaElaborada = kit.stream(
    [
      new T.Vector3(0.55, 0.65, 0.1),
      new T.Vector3(1.72, 1.05, 0.05),
      new T.Vector3(3.25, 1.25, 0.1),
      new T.Vector3(3.85, 0.95, 0.1),
      new T.Vector3(4.95, 1.35, 0.1),
      new T.Vector3(5.55, 0.75, 0.1),
      new T.Vector3(6.15, 0.65, 0.1),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 22, size: 7.0, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...YERBA_MATE_TE_CALLOUT_META[0]!, at: (v) => v.set(-3.65, 1.62, 0.15) },
    { ...YERBA_MATE_TE_CALLOUT_META[1]!, at: (v) => v.set(-4.1, 1.05, -1.25) },
    { ...YERBA_MATE_TE_CALLOUT_META[2]!, at: (v) => v.set(-1.35, 1.38, 0.75) },
    { ...YERBA_MATE_TE_CALLOUT_META[3]!, at: (v) => v.set(-1.35, 2.85, 0.1) },
    { ...YERBA_MATE_TE_CALLOUT_META[4]!, at: (v) => v.set(0.35, 0.88, 0.1) },
    { ...YERBA_MATE_TE_CALLOUT_META[5]!, at: (v) => v.set(1.72, 1.98, 0.05) },
    { ...YERBA_MATE_TE_CALLOUT_META[6]!, at: (v) => v.set(3.85, 1.32, 0.1) },
    { ...YERBA_MATE_TE_CALLOUT_META[7]!, at: (v) => v.set(3.85, 0.56, 1.25) },
    { ...YERBA_MATE_TE_CALLOUT_META[8]!, at: (v) => v.set(5.25, 1.55, 0.1) },
    { ...YERBA_MATE_TE_CALLOUT_META[9]!, at: (v) => v.set(6.15, 0.95, 0.1) },
  ];

  let lastTheta = 0;
  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dRaw) < 180 ? Math.max(0, dRaw) : 0;
    const phi = mod(thetaDeg, YERBA_MATE_TE_CYCLE_DEG);
    const rad = phi * D2R;

    // Cinemática suave gobernada por theta
    sapecadorPivot.rotation.x = rad * 4.5;
    for (const r of beltRollers) r.rotation.z = -rad * 6;
    chamberFan.rotation.y = rad * 10;
    sifterGroup.position.x = 3.85 + Math.sin(rad * 18) * 0.045;
    sifterGroup.position.y = 0.92 + Math.cos(rad * 18) * 0.02;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    sHojaVerde.advance(rate * 1.0);
    sBiomasaCalor.advance(rate * 1.1);
    sVaporSecanza.advance(rate * 1.25);
    sYerbaElaborada.advance(rate * 0.95);

    const p = Math.min(4, Math.floor(phi / 72));
    sHojaVerde.mat.opacity = p <= 1 ? 1.0 : 0.45;
    sBiomasaCalor.mat.opacity = p <= 1 ? 1.0 : 0.4;
    sVaporSecanza.mat.opacity = p === 1 ? 1.0 : 0.42;
    sYerbaElaborada.mat.opacity = p >= 2 ? 1.0 : 0.45;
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
