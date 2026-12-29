/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Vitivinicultura Industrial y Mosto Concentrado (MCR):
 *   Paso 01 (vit-p1-recepcion-molienda): Tolva de vendimia, despalilladora-prensa neumática en corte (M-101) y sulfitador SO2 (V-102)
 *   Paso 02 (vit-p2-fermentacion-controlada): Fermentadores de acero inoxidable encamisados en corte (R-201) con agua glicolada y venteo CO2
 *   Paso 03 (vit-p3-clarificacion-frio): Descube/prensa de orujos (S-202) a Ruta 2 y estabilizador tartárico en frío -4 °C (E-301)
 *   Paso 04 (vit-p4-desulfitado-evaporacion-mcr): Columna desulfitadora + resinas IX (T-302) y evaporador multiefecto al vacío MCR 68 °Brix (E-303)
 *   Paso 05 (vit-p5-filtracion-fraccionamiento): Filtración tangencial de membranas (S-401), línea de embotellado y despacho MCR (V-402)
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

export const VITIVINICULTURA_CYCLE_DEG = 360;

export const VITIVINICULTURA_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción, despalillado, prensado neumático y sulfitado (SO2)',
    short: 'Molienda y prensa',
    pasoId: 'vit-p1-recepcion-molienda',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.6, 1.5, 0.0],
    cameraDir: [0.3, 0.45, 0.92],
    cameraRadius: 3.15,
    summary:
      'La uva fresca (relación legal INV de 122-130 kg por 100 L de vino) ingresa a la tolva con sinfín, atraviesa la despalilladora-prensa neumática horizontal para separar escobajos y hollejos, y recibe dosificación antioxidante de anhídrido sulfuroso (SO2).',
    inputLabel: 'Uva fresca Vitis vinifera (18-24 °Brix) + SO2 enológico',
    machineAction: 'Despalilladora y prensa neumática en corte (M-101) + sulfitador (V-102)',
    outputLabel: 'Mosto virgen clarificado / pasta con hollejos + escobajos',
    tempDisplay: '12-22 °C · 122-130 kg/hl',
    tempC: 17,
  },
  {
    index: 1,
    code: '02',
    name: 'Maceración y fermentación alcohólica en tanques encamisados',
    short: 'Fermentación',
    pasoId: 'vit-p2-fermentacion-controlada',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.2, 1.65, 0.0],
    cameraDir: [0.18, 0.46, 0.95],
    cameraRadius: 3.2,
    summary:
      'Las levaduras Saccharomyces cerevisiae convierten glucosa y fructosa en etanol y CO2 biogénico (reacción exotérmica -70 a -106 kJ/mol). Las camisas de agua glicolada sostienen 10-18 °C en blancos y 20-30 °C en tintos para preservar aromas y evitar paradas térmicas.',
    inputLabel: 'Mosto sulfitado (hexosas) + levaduras + agua glicolada fría',
    machineAction: 'Fermentadores cilindro-cónicos encamisados en corte (R-201)',
    outputLabel: 'Vino base (11-14,5% v/v) + CO2 biogénico y VOC etanol (EPA AP-42)',
    tempDisplay: '10-30 °C · Exotérmica',
    tempC: 24,
  },
  {
    index: 2,
    code: '03',
    name: 'Descube, prensa de orujos y estabilización tartárica en frío',
    short: 'Frío tartárico',
    pasoId: 'vit-p3-clarificacion-frio',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.2, 1.55, 0.0],
    cameraDir: [0.08, 0.48, 0.96],
    cameraRadius: 3.25,
    summary:
      'Tras el descube se separan los orujos prensados y borras ricas en bitartrato de potasio y alcohol residual hacia la biorrefinería de Ruta 2 (Palmira, Mendoza). El vino base se enfría entre -4 y 0 °C para precipitar el exceso de crémor tártaro (KHC4H4O6) antes del envasado.',
    inputLabel: 'Vino base fermentado + frío mecánico (-4 a 0 °C)',
    machineAction: 'Prensa de descube (S-202) + estabilizador tartárico en corte (E-301)',
    outputLabel: 'Vino estable en tartratos + orujos y borras para ácido tartárico',
    tempDisplay: '-4 a 0 °C · KHC4H4O6',
    tempC: -2,
  },
  {
    index: 3,
    code: '04',
    name: 'Desulfitación, resinas IX y evaporación multiefecto a MCR (68 °Brix)',
    short: 'Evaporación MCR',
    pasoId: 'vit-p4-desulfitado-evaporacion-mcr',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.6, 1.75, 0.0],
    cameraDir: [-0.14, 0.45, 0.95],
    cameraRadius: 3.3,
    summary:
      'En la rama mostera (liderada por San Juan y Mendoza), el mosto sulfitado atraviesa columnas de desulfitación térmica y resinas de intercambio iónico antes de concentrarse al vacío en múltiples efectos hasta 65-68 °Brix (>= 1,24 g/mL OIV) sin caramelización.',
    inputLabel: 'Mosto virgen sulfitado + vapor saturado + vacío (0,10-0,40 bar)',
    machineAction: 'Desulfitador y resinas IX (T-302) + evaporador multiefecto en corte (E-303)',
    outputLabel: 'Mosto concentrado rectificado incoloro (MCR 65-68 °Brix)',
    tempDisplay: '45-78 °C · 65-68 °Brix',
    tempC: 62,
  },
  {
    index: 4,
    code: '05',
    name: 'Filtración tangencial, embotellado y despacho industrial',
    short: 'Filtración y llenado',
    pasoId: 'vit-p5-filtracion-fraccionamiento',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.85, 1.45, 0.0],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.2,
    summary:
      'El vino estabilizado atraviesa módulos de filtración tangencial por membranas y pasa a la línea de embotellado isobárico en vidrio o granel (HS 2204), mientras el MCR 68 °Brix se despacha en tambores e isotanques para exportación (HS 2009.69).',
    inputLabel: 'Vino estabilizado + MCR 68 °Brix + botellas de vidrio e isotanques',
    machineAction: 'Módulo de filtración tangencial (S-401) + llenadora y despacho MCR (V-402)',
    outputLabel: 'Vino terminado (1,08 M m³ país) + MCR exportable (66,6 kt en 2025)',
    tempDisplay: '12-20 °C · HS 2204/2009',
    tempC: 16,
  },
];

export const VITIVINICULTURA_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.5, 0.0],
  dir: [0.06, 0.42, 0.98],
  radius: 6.45,
  worldBox: [
    [-6.1, 0.0, -2.1],
    [6.3, 3.65, 2.1],
  ],
};

export const VITIVINICULTURA_CALLOUT_META: AnatomyCalloutMeta[] = [
  {
    n: 1,
    phaseIndex: 0,
    name: 'Despalilladora y prensa (M-101)',
    description: 'Separación de escobajos y prensado neumático suave (122-130 kg uva/100 L).',
  },
  {
    n: 2,
    phaseIndex: 0,
    name: 'Sulfitador de mosto (V-102)',
    description: 'Dosificación antioxidante y antimicrobiana de SO2 para rama vino o MCR.',
  },
  {
    n: 3,
    phaseIndex: 1,
    name: 'Fermentador en corte (R-201)',
    description: 'Conversión exotérmica C6H12O6 -> 2 C2H5OH + 2 CO2 bajo control térmico.',
  },
  {
    n: 4,
    phaseIndex: 1,
    name: 'Camisa de agua glicolada',
    description: 'Remueve calor de fermentación (10-18 °C blancos; 20-30 °C tintos).',
  },
  {
    n: 5,
    phaseIndex: 1,
    name: 'Venteo CO2 y VOC (EPA AP-42)',
    description: 'CO2 biogénico (0,955 kg/kg EtOH) y emisión etanol 0,22-0,55 kg/m³.',
  },
  {
    n: 6,
    phaseIndex: 2,
    name: 'Prensa de descube (S-202)',
    description: 'Separa el vino base de orujos fermentados y borras gruesas.',
  },
  {
    n: 7,
    phaseIndex: 2,
    name: 'Estabilizador frío -4 °C (E-301)',
    description: 'Precipita el exceso de bitartrato de potasio (KHC4H4O6) antes de filtrar.',
  },
  {
    n: 8,
    phaseIndex: 2,
    name: 'Orujos y borras a Ruta 2',
    description: 'Biomasa vitivinícola derivada a biorrefinería de ácido tartárico y alcohol.',
  },
  {
    n: 9,
    phaseIndex: 3,
    name: 'Desulfitador y resinas IX (T-302)',
    description: 'Remueve SO2, sales minerales y pigmentos hacia jarabe azucarado neutro.',
  },
  {
    n: 10,
    phaseIndex: 3,
    name: 'Evaporador multiefecto (E-303)',
    description: 'Concentración al vacío (0,10-0,40 bar) a 65-68 °Brix sin caramelización.',
  },
  {
    n: 11,
    phaseIndex: 3,
    name: 'Condensador barométrico',
    description: 'Recupera condensado vegetal y sostiene el vacío en los efectos térmicos.',
  },
  {
    n: 12,
    phaseIndex: 4,
    name: 'Filtro tangencial (S-401)',
    description: 'Membranas de pulido para claridad y estabilidad microbiológica del vino.',
  },
  {
    n: 13,
    phaseIndex: 4,
    name: 'Línea de embotellado (V-402)',
    description: 'Fraccionamiento automatizado en botellas de vidrio (HS 2204).',
  },
  {
    n: 14,
    phaseIndex: 4,
    name: 'Despacho MCR 68 °Brix',
    description: 'Tambores e isotanques de mosto concentrado rectificado (HS 2009.69).',
  },
];

export function getVitiviniculturaPhaseIndexAt(deg: number): number {
  const d = mod(deg, VITIVINICULTURA_CYCLE_DEG);
  for (const ph of VITIVINICULTURA_PHASES) {
    if (d >= ph.startDeg && d < ph.endDeg) return ph.index;
  }
  return 0;
}

export function buildVitiviniculturaMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, scene, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Plataforma de hormigón industrial y canales de drenaje sanitario
  const basePlate = part(new THREE.BoxGeometry(12.8, 0.24, 4.3), M.concrete, { edges: 35 });
  basePlate.position.set(0.15, -0.12, 0);
  root.add(basePlate);

  const trench = part(new THREE.BoxGeometry(12.2, 0.03, 0.42), M.concreteDark, {
    edges: 35,
    outline: false,
  });
  trench.position.set(0.15, 0.015, 1.55);
  root.add(trench);

  // Materiales calibrados claros para mosto rubí, MCR dorado y cristales tartáricos
  const rubyWineMat = M.copper;
  const mcrGoldMat = M.ochreBath;
  const coldFluidMat = M.cobalt;
  const crystalWhiteMat = M.ceramic;

  // ── ETAPA 01: Recepción, despalilladora-prensa neumática (M-101) y sulfitador (V-102) ──
  const x1 = -4.6;
  const hopper = part(new THREE.CylinderGeometry(0.68, 0.26, 0.95, 16), M.steel);
  hopper.position.set(x1 - 0.72, 2.05, -0.2);
  root.add(hopper);

  const hopperLeg1 = part(new THREE.BoxGeometry(0.1, 1.6, 0.1), M.dark);
  hopperLeg1.position.set(x1 - 1.05, 0.8, -0.5);
  const hopperLeg2 = part(new THREE.BoxGeometry(0.1, 1.6, 0.1), M.dark);
  hopperLeg2.position.set(x1 - 0.4, 0.8, 0.1);
  root.add(hopperLeg1, hopperLeg2);

  // Prensa neumática horizontal en corte (tambor giratorio + carcasa ghost)
  const pressFrame = part(new THREE.BoxGeometry(1.55, 0.35, 0.95), M.concreteDark);
  pressFrame.position.set(x1 + 0.18, 0.18, -0.2);
  root.add(pressFrame);

  const pressDrum = new THREE.Group();
  pressDrum.position.set(x1 + 0.18, 1.05, -0.2);
  const innerDrum = part(new THREE.CylinderGeometry(0.44, 0.44, 1.32, 18), M.alloy);
  innerDrum.rotation.z = Math.PI / 2;
  pressDrum.add(innerDrum);
  for (let i = -2; i <= 2; i++) {
    const rib = part(new THREE.TorusGeometry(0.46, 0.028, 8, 18), M.cobalt, { outline: false });
    rib.rotation.y = Math.PI / 2;
    rib.position.x = i * 0.26;
    pressDrum.add(rib);
  }
  root.add(pressDrum);

  const pressShell = ghost(new THREE.CylinderGeometry(0.56, 0.56, 1.48, 20), 26);
  pressShell.rotation.z = Math.PI / 2;
  pressShell.position.set(x1 + 0.18, 1.05, -0.2);
  casingsGroup.add(pressShell);

  // Tanque sulfitador SO2 (V-102)
  const sulfTank = part(new THREE.CylinderGeometry(0.4, 0.4, 1.25, 18), M.alloy);
  sulfTank.position.set(x1 + 0.35, 0.82, 0.95);
  root.add(sulfTank);
  const so2Cyl = part(new THREE.CylinderGeometry(0.12, 0.12, 0.82, 12), M.ochreBath);
  so2Cyl.position.set(x1 - 0.3, 0.42, 1.08);
  root.add(so2Cyl);

  // ── ETAPA 02: Batería de fermentadores encamisados (R-201) ──
  const x2 = -2.2;
  // Fermentador trasero sólido
  const fermBack = part(new THREE.CylinderGeometry(0.58, 0.58, 2.35, 20), M.alloy);
  fermBack.position.set(x2 - 0.32, 1.42, -0.78);
  const fermBackCone = part(new THREE.ConeGeometry(0.58, 0.42, 20), M.steel);
  fermBackCone.position.set(x2 - 0.32, 2.8, -0.78);
  root.add(fermBack, fermBackCone);

  // Fermentador frontal en corte ghost mostrando mosto en fermentación + camisa de frío
  const fermBase = part(new THREE.CylinderGeometry(0.66, 0.36, 0.45, 20), M.dark);
  fermBase.position.set(x2 + 0.2, 0.24, 0.32);
  root.add(fermBase);

  const fermLiquid = part(new THREE.CylinderGeometry(0.54, 0.54, 1.55, 20), rubyWineMat, {
    outline: false,
  });
  fermLiquid.position.set(x2 + 0.2, 1.24, 0.32);
  root.add(fermLiquid);

  // Cap de espuma/maceración pulsante
  const fermCap = part(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 20), M.ochreBath, {
    outline: false,
  });
  fermCap.position.set(x2 + 0.2, 2.1, 0.32);
  root.add(fermCap);

  // Anillos de camisa de agua glicolada fría
  for (const ry of [0.88, 1.32, 1.76]) {
    const jacket = part(new THREE.TorusGeometry(0.64, 0.04, 8, 20), coldFluidMat, {
      outline: false,
    });
    jacket.rotation.x = Math.PI / 2;
    jacket.position.set(x2 + 0.2, ry, 0.32);
    root.add(jacket);
  }

  const fermShell = ghost(new THREE.CylinderGeometry(0.66, 0.66, 2.28, 22), 26);
  fermShell.position.set(x2 + 0.2, 1.58, 0.32);
  casingsGroup.add(fermShell);

  const ventPipe = part(new THREE.CylinderGeometry(0.07, 0.07, 0.72, 12), M.steel);
  ventPipe.position.set(x2 + 0.2, 3.05, 0.32);
  root.add(ventPipe);

  // ── ETAPA 03: Descube (S-202), salida de orujos a Ruta 2 y estabilizador frío (E-301) ──
  const x3 = 0.2;
  // Prensa/centrífuga de descube frontal
  const descubeBody = part(new THREE.CylinderGeometry(0.32, 0.38, 1.08, 16), M.steel);
  descubeBody.rotation.z = Math.PI / 2;
  descubeBody.position.set(x3 - 0.15, 0.72, 0.88);
  root.add(descubeBody);

  const pomaceBin = part(new THREE.BoxGeometry(0.86, 0.56, 0.66), M.ochreBath);
  pomaceBin.position.set(x3 + 0.52, 0.28, 1.15);
  root.add(pomaceBin);

  // Estabilizador tartárico en frío (-4 a 0 °C) en corte ghost + depósito de cristales KHC4H4O6
  const coldCone = part(new THREE.CylinderGeometry(0.62, 0.16, 0.62, 20), M.steel);
  coldCone.position.set(x3 + 0.1, 0.45, -0.45);
  root.add(coldCone);

  const tartrateBed = part(new THREE.ConeGeometry(0.42, 0.38, 16), crystalWhiteMat, {
    outline: false,
  });
  tartrateBed.rotation.x = Math.PI;
  tartrateBed.position.set(x3 + 0.1, 0.56, -0.45);
  root.add(tartrateBed);

  const coldWine = part(new THREE.CylinderGeometry(0.52, 0.52, 1.3, 20), rubyWineMat, {
    outline: false,
  });
  coldWine.position.set(x3 + 0.1, 1.48, -0.45);
  root.add(coldWine);

  const coldShell = ghost(new THREE.CylinderGeometry(0.62, 0.62, 1.95, 22), 26);
  coldShell.position.set(x3 + 0.1, 1.72, -0.45);
  casingsGroup.add(coldShell);

  // Intercambiador de placas frío lateral
  const plateExchanger = part(new THREE.BoxGeometry(0.46, 0.92, 0.52), coldFluidMat);
  plateExchanger.position.set(x3 - 0.78, 0.52, -0.45);
  root.add(plateExchanger);

  // ── ETAPA 04: Desulfitador + resinas IX (T-302) y Evaporador multiefecto al vacío MCR (E-303) ──
  const x4 = 2.6;
  // Dos columnas gemelas de intercambio iónico / desulfitación (T-302)
  for (const offsetZ of [-0.55, 0.35]) {
    const ixCol = part(new THREE.CylinderGeometry(0.24, 0.24, 2.05, 16), M.steel);
    ixCol.position.set(x4 - 0.68, 1.15, offsetZ);
    root.add(ixCol);
    const ixCap = part(new THREE.SphereGeometry(0.24, 14, 10), M.cobalt);
    ixCap.position.set(x4 - 0.68, 2.18, offsetZ);
    root.add(ixCap);
  }

  // Torre evaporadora multiefecto al vacío (E-303) en corte ghost con tubos calandria + MCR dorado
  const evapBase = part(new THREE.CylinderGeometry(0.56, 0.42, 0.45, 20), M.dark);
  evapBase.position.set(x4 + 0.28, 0.24, -0.1);
  root.add(evapBase);

  for (const [tx, tz] of [
    [-0.18, -0.14],
    [0.18, -0.14],
    [0.0, 0.18],
    [-0.16, 0.14],
    [0.16, 0.14],
  ]) {
    const tube = part(new THREE.CylinderGeometry(0.055, 0.055, 2.05, 10), mcrGoldMat, {
      outline: false,
    });
    tube.position.set(x4 + 0.28 + tx, 1.52, -0.1 + tz);
    root.add(tube);
  }

  const evapShell = ghost(new THREE.CylinderGeometry(0.56, 0.56, 2.55, 22), 26);
  evapShell.position.set(x4 + 0.28, 1.72, -0.1);
  casingsGroup.add(evapShell);

  const evapDome = part(new THREE.SphereGeometry(0.56, 18, 12), M.alloy);
  evapDome.scale.set(1, 0.52, 1);
  evapDome.position.set(x4 + 0.28, 3.0, -0.1);
  root.add(evapDome);

  // Condensador barométrico de vacío
  const baroCond = part(new THREE.CylinderGeometry(0.28, 0.28, 1.55, 16), M.cobalt);
  baroCond.position.set(x4 + 0.98, 2.25, -0.82);
  const baroLeg = part(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 10), M.dark);
  baroLeg.position.set(x4 + 0.98, 0.78, -0.82);
  root.add(baroCond, baroLeg);

  // ── ETAPA 05: Filtración tangencial (S-401), línea de embotellado y despacho MCR (V-402) ──
  const x5 = 4.9;
  // Bastidor de membranas tangenciales (S-401)
  const filterSkid = part(new THREE.BoxGeometry(0.95, 0.24, 0.85), M.concreteDark);
  filterSkid.position.set(x5 - 0.65, 0.12, -0.65);
  root.add(filterSkid);
  for (const fy of [0.58, 0.96, 1.34]) {
    const memb = part(new THREE.CylinderGeometry(0.11, 0.11, 0.88, 14), M.alloy);
    memb.rotation.z = Math.PI / 2;
    memb.position.set(x5 - 0.65, fy, -0.65);
    root.add(memb);
  }

  // Cinta transportadora + llenadora rotativa (V-402)
  const conveyor = part(new THREE.BoxGeometry(2.15, 0.14, 0.56), M.steel);
  conveyor.position.set(x5 + 0.18, 0.72, 0.55);
  root.add(conveyor);
  const convLeg1 = part(new THREE.BoxGeometry(0.1, 0.72, 0.44), M.dark);
  convLeg1.position.set(x5 - 0.72, 0.36, 0.55);
  const convLeg2 = part(new THREE.BoxGeometry(0.1, 0.72, 0.44), M.dark);
  convLeg2.position.set(x5 + 1.05, 0.36, 0.55);
  root.add(convLeg1, convLeg2);

  // Cabezal rotativo de llenadora
  const fillerRotor = new THREE.Group();
  fillerRotor.position.set(x5 + 0.15, 1.52, 0.55);
  const fillerHead = part(new THREE.CylinderGeometry(0.36, 0.36, 0.35, 16), M.alloy);
  fillerRotor.add(fillerHead);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const nozzle = part(new THREE.CylinderGeometry(0.03, 0.025, 0.32, 8), M.cobalt, {
      outline: false,
    });
    nozzle.position.set(Math.cos(a) * 0.24, -0.32, Math.sin(a) * 0.24);
    fillerRotor.add(nozzle);
  }
  root.add(fillerRotor);

  // Helper para tuberías sanitarias en acero inoxidable entre estaciones
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));
  const addPipe = (
    pts: [number, number, number][],
    radius = 0.052,
    mat = M.steel
  ) => {
    const curve = new THREE.CatmullRomCurve3(v3(pts), false, 'catmullrom', 0.15);
    const tube = part(new THREE.TubeGeometry(curve, 20, radius, 8, false), mat, {
      outline: false,
      edges: 40,
    });
    root.add(tube);
  };

  // Botellas animadas avanzando sobre la cinta
  const bottles: Array<InstanceType<InkworksKit['THREE']['Group']>> = [];
  for (let b = 0; b < 5; b++) {
    const bg = new THREE.Group();
    const body = part(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 10), M.emerald, {
      outline: false,
    });
    body.position.y = 0.14;
    const neck = part(new THREE.CylinderGeometry(0.028, 0.055, 0.14, 10), M.emerald, {
      outline: false,
    });
    neck.position.y = 0.35;
    bg.add(body, neck);
    bg.position.set(x5 - 0.75 + b * 0.45, 0.8, 0.55);
    root.add(bg);
    bottles.push(bg);
  }

  // Tambores / isotanque de despacho MCR 68 °Brix
  for (const [dx, dz] of [
    [0.55, -0.68],
    [0.98, -0.68],
    [0.76, -0.3],
  ]) {
    const drum = part(new THREE.CylinderGeometry(0.18, 0.18, 0.62, 14), mcrGoldMat);
    drum.position.set(x5 + dx, 0.32, dz);
    root.add(drum);
  }

  // Tuberías físicas de interconexión en acero sanitario
  addPipe([
    [x1 + 0.88, 1.05, -0.2],
    [x1 + 1.35, 1.05, -0.2],
    [x2 - 0.65, 2.35, 0.32],
    [x2 + 0.2, 2.55, 0.32],
  ]);
  addPipe([
    [x2 + 0.82, 0.58, 0.32],
    [x3 - 0.78, 0.58, -0.45],
    [x3 - 0.35, 1.85, -0.45],
    [x3 + 0.1, 2.25, -0.45],
  ]);
  addPipe(
    [
      [x1 + 0.72, 0.62, 0.95],
      [x4 - 0.68, 0.62, 0.95],
      [x4 - 0.68, 1.95, 0.35],
      [x4 + 0.28, 2.65, -0.1],
    ],
    0.048,
    M.cobalt
  );
  addPipe([
    [x4 + 0.8, 0.45, -0.1],
    [x5 - 0.65, 0.96, -0.65],
    [x5 + 0.15, 1.55, 0.55],
  ]);

  // ── CORRIENTES ANIMADAS DETERMINISTAS (stream LUT GPU-friendly) ──
  const sPressToFerm = stream(
    v3([
      [x1 + 0.88, 1.05, -0.2],
      [x1 + 1.35, 1.05, -0.2],
      [x2 - 0.65, 2.35, 0.32],
      [x2 + 0.2, 2.55, 0.32],
    ]),
    0x9b2c3b,
    { count: 18, size: 7.0, parent: flowsGroup }
  );

  const sCo2Bubbles = stream(
    v3([
      [x2 + 0.2, 0.65, 0.32],
      [x2 + 0.2, 1.65, 0.32],
      [x2 + 0.2, 2.7, 0.32],
      [x2 + 0.2, 3.5, 0.32],
    ]),
    0x0e6ba8,
    { count: 16, size: 6.5, parent: flowsGroup }
  );

  const sFermToCold = stream(
    v3([
      [x2 + 0.82, 0.58, 0.32],
      [x3 - 0.78, 0.58, -0.45],
      [x3 - 0.35, 1.85, -0.45],
      [x3 + 0.1, 2.25, -0.45],
    ]),
    0x8c2332,
    { count: 18, size: 6.8, parent: flowsGroup }
  );

  const sPomaceOut = stream(
    v3([
      [x3 - 0.15, 0.72, 0.88],
      [x3 + 0.22, 0.66, 1.02],
      [x3 + 0.52, 0.56, 1.15],
    ]),
    0xd95d24,
    { count: 12, size: 6.5, parent: flowsGroup }
  );

  const sMustToEvap = stream(
    v3([
      [x1 + 0.72, 0.62, 0.95],
      [x4 - 0.68, 0.62, 0.95],
      [x4 - 0.68, 1.95, 0.35],
      [x4 + 0.28, 2.65, -0.1],
      [x4 + 0.28, 0.52, -0.1],
    ]),
    0xd99b26,
    { count: 24, size: 6.8, parent: flowsGroup }
  );

  const sEvapToDispatch = stream(
    v3([
      [x4 + 0.8, 0.45, -0.1],
      [x5 - 0.65, 0.96, -0.65],
      [x5 + 0.15, 1.55, 0.55],
    ]),
    0x0d8a6a,
    { count: 18, size: 6.8, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...VITIVINICULTURA_CALLOUT_META[0]!, at: (v) => v.set(x1 + 0.18, 1.65, -0.2) },
    { ...VITIVINICULTURA_CALLOUT_META[1]!, at: (v) => v.set(x1 + 0.35, 1.48, 0.95) },
    { ...VITIVINICULTURA_CALLOUT_META[2]!, at: (v) => v.set(x2 + 0.2, 1.85, 0.32) },
    { ...VITIVINICULTURA_CALLOUT_META[3]!, at: (v) => v.set(x2 + 0.82, 1.32, 0.32) },
    { ...VITIVINICULTURA_CALLOUT_META[4]!, at: (v) => v.set(x2 + 0.2, 3.25, 0.32) },
    { ...VITIVINICULTURA_CALLOUT_META[5]!, at: (v) => v.set(x3 - 0.15, 1.15, 0.88) },
    { ...VITIVINICULTURA_CALLOUT_META[6]!, at: (v) => v.set(x3 + 0.1, 2.35, -0.45) },
    { ...VITIVINICULTURA_CALLOUT_META[7]!, at: (v) => v.set(x3 + 0.52, 0.66, 1.15) },
    { ...VITIVINICULTURA_CALLOUT_META[8]!, at: (v) => v.set(x4 - 0.68, 2.35, 0.35) },
    { ...VITIVINICULTURA_CALLOUT_META[9]!, at: (v) => v.set(x4 + 0.28, 2.95, -0.1) },
    { ...VITIVINICULTURA_CALLOUT_META[10]!, at: (v) => v.set(x4 + 0.98, 2.85, -0.82) },
    { ...VITIVINICULTURA_CALLOUT_META[11]!, at: (v) => v.set(x5 - 0.65, 1.55, -0.65) },
    { ...VITIVINICULTURA_CALLOUT_META[12]!, at: (v) => v.set(x5 + 0.15, 1.85, 0.55) },
    { ...VITIVINICULTURA_CALLOUT_META[13]!, at: (v) => v.set(x5 + 0.76, 0.72, -0.45) },
  ];

  const compactCalloutIds = [1, 3, 7, 10, 13];
  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds,
    pose(thetaDeg: number, dt: number, loadFactor: number) {
      const rad = thetaDeg * D2R;
      const dTheta = mod(thetaDeg - prevTheta + 540, 360) - 180;
      prevTheta = thetaDeg;
      const adv = (Math.abs(dTheta) > 0.0001 ? dTheta / 360 : dt * 0.18) * (0.65 + 0.55 * loadFactor);

      // Rotación tambor de prensa neumática y cabezal llenador
      pressDrum.rotation.x = rad * 2.0;
      fillerRotor.rotation.y = -rad * 3.0;

      // Pulsación orgánica del sombrero de fermentación (efervescencia CO2)
      fermCap.position.y = 2.08 + Math.sin(rad * 6) * 0.045 * loadFactor;
      tartrateBed.scale.setScalar(0.92 + 0.12 * (0.5 + 0.5 * Math.sin(rad * 2)));

      // Avance continuo de botellas en cinta de fraccionamiento
      const phaseFrac = mod(thetaDeg / 72, 1);
      for (let b = 0; b < bottles.length; b++) {
        const u = mod(b / bottles.length + phaseFrac, 1);
        bottles[b]!.position.x = x5 - 0.82 + u * 2.0;
      }

      // Flujos de partículas
      sPressToFerm.advance(adv * 1.4);
      sCo2Bubbles.advance(adv * 1.9);
      sFermToCold.advance(adv * 1.3);
      sPomaceOut.advance(adv * 1.1);
      sMustToEvap.advance(adv * 1.25);
      sEvapToDispatch.advance(adv * 1.35);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
