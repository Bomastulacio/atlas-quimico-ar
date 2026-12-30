/**
 * Mecanismo 3D de la cadena de boratos y ácido bórico de la Puna (Salta y Jujuy / Campo Quijano):
 * Acopio de ulexita e hidroboracita -> Molienda y clasificación -> Reactores continuos de lixiviación
 * con H2SO4 y agua madre -> Separador hidráulico y filtro prensa -> Cristalizadores por enfriamiento H3BO3 ->
 * Centrífuga, secador rotativo y silos de despacho.
 *
 * Construido según la skill `atlas-bocetos-proceso` sobre `src/lib/inkworks-kit.ts`.
 */
import * as THREE from 'three';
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
} from '../ProcessAnatomy3DPlayer';

export const BORATOS_CYCLE_DEG = 360;

export const BORATOS_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Recepción de boratos y molienda',
    short: 'Molienda Puna',
    pasoId: 'boratos-p1-recepcion-molienda',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-5.1, 1.3, 0.15],
    cameraDir: [3.1, 3.4, 7.6],
    cameraRadius: 3.3,
    summary:
      'Concentrados de ulexita (NaCaB5O9·8H2O) e hidroboracita provenientes de salares de Salta y Jujuy ingresan al playón de Campo Quijano y pasan por tolva y molienda fina para maximizar la superficie de ataque ácido.',
    inputLabel: 'Concentrado de ulexita / hidroboracita de la Puna',
    machineAction: 'Tolva dosificadora, cinta y molino rotativo con clasificador',
    outputLabel: 'Mineral molido clasificado hacia reactores de lixiviación',
    tempDisplay: '20-30 °C',
    tempC: 25,
  },
  {
    index: 1,
    code: '02',
    name: 'Lixiviación continua con H2SO4',
    short: 'Ataque H2SO4',
    pasoId: 'boratos-p2-lixiviacion-sulfurica',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.red,
    cameraTarget: [-2.05, 1.3, 0.15],
    cameraDir: [2.7, 3.3, 7.4],
    cameraRadius: 3.15,
    summary:
      'En reactores agitados en serie con inyección de vapor (85-95 °C), el mineral molido reacciona con ácido sulfúrico (H2SO4) y agua madre reciclada para liberar ácido bórico disuelto y precipitar sulfato de calcio.',
    inputLabel: 'Borato molido + H2SO4 + agua madre reciclada + vapor',
    machineAction: 'Reactores continuos agitados en serie (digestión ácida)',
    outputLabel: 'Pulpa caliente de H3BO3 disuelto + CaSO4·2H2O + Na2SO4',
    tempDisplay: '85-95 °C',
    tempC: 90,
  },
  {
    index: 2,
    code: '03',
    name: 'Separador hidráulico y filtro prensa',
    short: 'Filtración caliente',
    pasoId: 'boratos-p3-separacion-filtracion',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.95, 1.25, 0.2],
    cameraDir: [2.5, 3.2, 7.2],
    cameraRadius: 3.05,
    summary:
      'Un separador hidráulico retira arenas gruesas y los filtros prensa retienen arcillas finas y yeso manteniendo la temperatura alta para impedir la cristalización prematura de H3BO3 en las cañerías.',
    inputLabel: 'Pulpa caliente ácida con arcillas y sulfato de calcio',
    machineAction: 'Separador hidráulico de gruesos + filtro prensa de placas',
    outputLabel: 'Solución clara caliente rica en H3BO3 + torta sólida de yeso',
    tempDisplay: '80-90 °C',
    tempC: 85,
  },
  {
    index: 3,
    code: '04',
    name: 'Cristalización controlada de H3BO3',
    short: 'Cristalizadores',
    pasoId: 'boratos-p4-cristalizacion-enfriamiento',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [3.65, 1.35, 0.15],
    cameraDir: [2.6, 3.2, 7.2],
    cameraRadius: 3.1,
    summary:
      'Al descender gradualmente la temperatura en los cristalizadores, la solubilidad del ácido bórico cae abruptamente y precipitan escamas cristalinas puras de H3BO3; el agua madre vuelve al circuito cerrado.',
    inputLabel: 'Licor clarificado caliente saturado en ácido bórico',
    machineAction: 'Cristalizadores en cascada por enfriamiento y vacío controlado',
    outputLabel: 'Suspensión de cristales de H3BO3 + agua madre a reciclo',
    tempDisplay: '25-35 °C',
    tempC: 30,
  },
  {
    index: 4,
    code: '05',
    name: 'Centrifugado, secado rotativo y despacho',
    short: 'Secado y despacho',
    pasoId: 'boratos-p5-centrifugado-secado',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [6.2, 1.15, 0.25],
    cameraDir: [3.1, 3.1, 6.8],
    cameraRadius: 3.05,
    summary:
      'La pulpa cristalina se centrifuga y se lava para remover sulfatos residuales; luego los cristales se secan en secador rotativo con aire caliente y pasan a silos y despacho en big-bags (HS 2810.00).',
    inputLabel: 'Torta húmeda de cristales de ácido bórico',
    machineAction: 'Centrífuga de lavado + secador rotativo + silos y big-bags',
    outputLabel: 'Ácido bórico técnico/HPN seco listo para despacho',
    tempDisplay: '70-90 °C',
    tempC: 80,
  },
];

export const BORATOS_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.35, 1.25, 0.1],
  dir: [4.2, 4.1, 9.0],
  radius: 5.25,
  worldBox: [
    [-7.8, -0.4, -2.8],
    [7.8, 3.6, 2.8],
  ],
};

export const BORATOS_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  {
    n: 1,
    name: 'Acopio de boratos de la Puna',
    description: 'Concentrados de ulexita e hidroboracita extraídos en salares de Salta y Jujuy.',
    phaseIndex: 0,
  },
  {
    n: 2,
    name: 'Tolva y cinta dosificadora',
    description: 'Alimenta de forma continua el mineral triturado hacia molienda fina.',
    phaseIndex: 0,
  },
  {
    n: 3,
    name: 'Molino de mineral y clasificador',
    description: 'Reduce la granulometría para acelerar la disolución ácida en reactores.',
    phaseIndex: 0,
  },
  {
    n: 4,
    name: 'Tanque dosificador de H2SO4',
    description: 'Aporta ácido sulfúrico (de producción cautiva o regional) para la acidulación.',
    phaseIndex: 1,
  },
  {
    n: 5,
    name: 'Reactores de lixiviación (90 °C)',
    description: 'Digestión continua con vapor y agua madre reciclada hacia H3BO3 disuelto.',
    phaseIndex: 1,
  },
  {
    n: 6,
    name: 'Separador hidráulico de gruesos',
    description: 'Aísla arenas insolubles pesadas antes de la filtración fina en caliente.',
    phaseIndex: 2,
  },
  {
    n: 7,
    name: 'Filtro prensa de yeso y arcillas',
    description: 'Clarifica la solución rica en ácido bórico y descarga torta sólida de CaSO4.',
    phaseIndex: 2,
  },
  {
    n: 8,
    name: 'Cristalizadores por enfriamiento',
    description: 'Precipitación selectiva de cristales blancos de H3BO3 al enfriar a 25-35 °C.',
    phaseIndex: 3,
  },
  {
    n: 9,
    name: 'Circuito de agua madre reciclada',
    description: 'Retorna licor boratado remanente a los reactores para maximizar recuperación.',
    phaseIndex: 3,
  },
  {
    n: 10,
    name: 'Centrífuga y lavado de cristales',
    description: 'Separa los cristales de H3BO3 del agua madre y remueve trazas de sulfatos.',
    phaseIndex: 4,
  },
  {
    n: 11,
    name: 'Secador rotativo de aire caliente',
    description: 'Deshidrata los cristales en tambor giratorio hasta especificación comercial.',
    phaseIndex: 4,
  },
  {
    n: 12,
    name: 'Silos y big-bags (HS 2810.00)',
    description: 'Almacenamiento y despacho de ácido bórico hacia industria del vidrio y Brasil.',
    phaseIndex: 4,
  },
] as const;

export function buildBoratosMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE: T, scene, part, ghost, ghostRings, stream, M } = kit;

  const root = new T.Group();
  scene.add(root);

  const casingsGroup = new T.Group();
  const flowsGroup = new T.Group();
  root.add(casingsGroup);
  root.add(flowsGroup);

  const punaSoilMat = kit.toon('#ddd2be');
  const borateOreMat = kit.toon('#eceae2');
  const boricCrystalMat = kit.toon('#fafbfd');
  const gypsumMat = kit.toon('#d8d2c7');
  const acidBathMat = kit.toon('#eb9f38', {
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: false,
  });
  const crystalBathMat = kit.toon('#7ec4e8', {
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    polygonOffset: false,
  });

  /* =========================================================================
     0. BASE INDUSTRIAL PUNA / CAMPO QUIJANO: PLAYÓN MINERAL + LOSA DE PLANTA
     ========================================================================= */
  const oreYardPad = part(new T.BoxGeometry(3.5, 0.24, 5.2), punaSoilMat);
  oreYardPad.position.set(-6.05, -0.14, 0);
  root.add(oreYardPad);

  const plantSlab = part(new T.BoxGeometry(12.1, 0.28, 5.2), M.concrete);
  plantSlab.position.set(1.75, -0.12, 0);
  root.add(plantSlab);

  const slabPlinth = part(new T.BoxGeometry(15.6, 0.14, 5.36), M.concreteDark);
  slabPlinth.position.set(0, -0.32, 0);
  root.add(slabPlinth);

  /* =========================================================================
     1. PASO 01: ACOPIO DE ULEXITA, TOLVA Y MOLINO DE CONMINUCIÓN
     ========================================================================= */
  // Pila cónica de mineral de borato de la Puna
  const oreStockpile = part(new T.ConeGeometry(1.08, 1.05, 16), borateOreMat);
  oreStockpile.position.set(-6.55, 0.52, 0.35);
  root.add(oreStockpile);

  // Tolva dosificadora sobre bastidor
  const hopperPos = new T.Vector3(-5.05, 0.02, 0.25);
  const hopperCone = part(new T.ConeGeometry(0.62, 0.95, 16), M.steel);
  hopperCone.rotation.x = Math.PI;
  hopperCone.position.set(hopperPos.x, 1.55, hopperPos.z);
  root.add(hopperCone);
  const hopperRim = part(new T.CylinderGeometry(0.64, 0.64, 0.26, 16), M.alloy);
  hopperRim.position.set(hopperPos.x, 2.15, hopperPos.z);
  root.add(hopperRim);
  for (const [lx, lz] of [
    [-0.42, -0.42],
    [0.42, -0.42],
    [-0.42, 0.42],
    [0.42, 0.42],
  ]) {
    const leg = part(new T.CylinderGeometry(0.045, 0.045, 1.15, 10), M.dark);
    leg.position.set(hopperPos.x + lx, 0.58, hopperPos.z + lz);
    root.add(leg);
  }

  // Cinta transportadora inclinada de acopio a tolva
  const feedConveyor = part(new T.BoxGeometry(1.7, 0.14, 0.42), M.dark);
  feedConveyor.position.set(-5.85, 1.38, 0.3);
  feedConveyor.rotation.z = 0.62;
  root.add(feedConveyor);

  // Molino de bolas / martillos con tambor rotativo
  const millPos = new T.Vector3(-3.85, 0.72, 0.25);
  const millPedestal = part(new T.BoxGeometry(1.32, 0.48, 1.12), M.concreteDark);
  millPedestal.position.set(millPos.x, 0.24, millPos.z);
  root.add(millPedestal);

  const millDrum = new T.Group();
  millDrum.position.set(millPos.x, 0.92, millPos.z);
  root.add(millDrum);
  const millBody = part(new T.CylinderGeometry(0.46, 0.46, 1.15, 20), M.cobalt);
  millBody.rotation.z = Math.PI / 2;
  millDrum.add(millBody);
  for (const rx of [-0.34, 0, 0.34]) {
    const rib = part(new T.CylinderGeometry(0.49, 0.49, 0.07, 20), M.alloy);
    rib.rotation.z = Math.PI / 2;
    rib.position.x = rx;
    millDrum.add(rib);
  }

  /* =========================================================================
     2. PASO 02: TANQUE H2SO4 + REACTORES DE LIXIVIACIÓN CONTINUA EN SERIE
     ========================================================================= */
  // Tanque de ácido sulfúrico (H2SO4) atrás
  const acidTankPos = new T.Vector3(-2.35, 0.02, -1.55);
  const acidTankBody = part(new T.CylinderGeometry(0.54, 0.54, 1.65, 20), M.copper);
  acidTankBody.position.set(acidTankPos.x, 1.05, acidTankPos.z);
  root.add(acidTankBody);
  const acidTankDome = part(new T.ConeGeometry(0.56, 0.32, 20), M.alloy);
  acidTankDome.position.set(acidTankPos.x, 2.02, acidTankPos.z);
  root.add(acidTankDome);
  const acidTankSkirt = part(new T.CylinderGeometry(0.56, 0.58, 0.24, 20), M.dark);
  acidTankSkirt.position.set(acidTankPos.x, 0.14, acidTankPos.z);
  root.add(acidTankSkirt);

  // Reactor 1 y Reactor 2 de lixiviación en corte técnico
  const reactorXs = [-2.55, -1.35];
  const agitatorShafts: THREE.Object3D[] = [];
  const leachBaths: THREE.Object3D[] = [];

  for (const rx of reactorXs) {
    const rBase = part(new T.CylinderGeometry(0.54, 0.58, 0.28, 20), M.steel);
    rBase.position.set(rx, 0.16, 0.22);
    root.add(rBase);

    const rShell = ghost(new T.CylinderGeometry(0.52, 0.52, 1.72, 20));
    rShell.position.set(rx, 1.16, 0.22);
    casingsGroup.add(rShell);

    const rCap = part(new T.CylinderGeometry(0.55, 0.55, 0.16, 20), M.steel);
    rCap.position.set(rx, 2.06, 0.22);
    root.add(rCap);

    const motor = part(new T.CylinderGeometry(0.14, 0.16, 0.32, 14), M.cobalt);
    motor.position.set(rx, 2.3, 0.22);
    root.add(motor);

    const bath = part(new T.CylinderGeometry(0.47, 0.47, 1.24, 20), acidBathMat, {
      edges: false,
      outline: false,
    });
    bath.position.set(rx, 0.94, 0.22);
    root.add(bath);
    leachBaths.push(bath);

    const shaft = new T.Group();
    shaft.position.set(rx, 1.15, 0.22);
    root.add(shaft);
    const stem = part(new T.CylinderGeometry(0.045, 0.045, 1.65, 10), M.carbon);
    shaft.add(stem);
    for (const py of [-0.45, 0.05]) {
      const blade = part(new T.BoxGeometry(0.68, 0.08, 0.14), M.alloy);
      blade.position.y = py;
      shaft.add(blade);
    }
    agitatorShafts.push(shaft);
  }

  /* =========================================================================
     3. PASO 03: SEPARADOR HIDRÁULICO DE GRUESOS + FILTRO PRENSA DE YESO
     ========================================================================= */
  // Separador hidráulico cónico
  const hydroPos = new T.Vector3(0.05, 0.02, 0.22);
  const hydroCyl = part(new T.CylinderGeometry(0.36, 0.36, 0.85, 18), M.cobalt);
  hydroCyl.position.set(hydroPos.x, 1.72, hydroPos.z);
  root.add(hydroCyl);
  const hydroCone = part(new T.ConeGeometry(0.36, 0.82, 18), M.cobalt);
  hydroCone.rotation.x = Math.PI;
  hydroCone.position.set(hydroPos.x, 0.88, hydroPos.z);
  root.add(hydroCone);
  const hydroStand = part(new T.BoxGeometry(0.75, 0.48, 0.75), M.dark);
  hydroStand.position.set(hydroPos.x, 0.26, hydroPos.z);
  root.add(hydroStand);

  // Filtro prensa de placas múltiples
  const pressPos = new T.Vector3(1.55, 0.02, 0.22);
  const pressLegL = part(new T.BoxGeometry(0.18, 1.45, 0.96), M.dark);
  pressLegL.position.set(pressPos.x - 0.65, 0.74, pressPos.z);
  root.add(pressLegL);
  const pressLegR = part(new T.BoxGeometry(0.18, 1.45, 0.96), M.dark);
  pressLegR.position.set(pressPos.x + 0.65, 0.74, pressPos.z);
  root.add(pressLegR);

  const pressPlatesGroup = new T.Group();
  pressPlatesGroup.position.set(pressPos.x, 1.12, pressPos.z);
  root.add(pressPlatesGroup);
  for (let i = 0; i < 6; i++) {
    const plate = part(new T.BoxGeometry(0.08, 0.82, 0.82), i % 2 === 0 ? M.steel : M.alloy);
    plate.position.x = -0.35 + i * 0.14;
    pressPlatesGroup.add(plate);
  }
  const pressRail = part(new T.BoxGeometry(1.42, 0.1, 0.12), M.cobalt);
  pressRail.position.set(pressPos.x, 1.6, pressPos.z + 0.44);
  root.add(pressRail);

  // Tolva / batea inferior de torta de yeso (CaSO4·2H2O) y arcillas descartadas
  const gypsumBin = part(new T.BoxGeometry(1.05, 0.36, 0.88), gypsumMat);
  gypsumBin.position.set(pressPos.x, 0.2, pressPos.z + 1.15);
  root.add(gypsumBin);

  /* =========================================================================
     4. PASO 04: CRISTALIZADORES EN CASCADA + TANQUE AGUA MADRE RECICLADA
     ========================================================================= */
  const crystXs = [3.1, 4.25];
  const crystAgitators: THREE.Object3D[] = [];
  const crystBaths: THREE.Object3D[] = [];

  for (const cx of crystXs) {
    const cLeg = part(new T.CylinderGeometry(0.5, 0.56, 0.34, 20), M.concreteDark);
    cLeg.position.set(cx, 0.18, 0.18);
    root.add(cLeg);

    const cShell = ghost(new T.CylinderGeometry(0.54, 0.54, 1.52, 20));
    cShell.position.set(cx, 1.38, 0.18);
    casingsGroup.add(cShell);

    const cCone = part(new T.ConeGeometry(0.54, 0.48, 20), M.steel);
    cCone.rotation.x = Math.PI;
    cCone.position.set(cx, 0.42, 0.18);
    root.add(cCone);

    const cTop = part(new T.CylinderGeometry(0.56, 0.56, 0.14, 20), M.emerald);
    cTop.position.set(cx, 2.2, 0.18);
    root.add(cTop);

    const bath = part(new T.CylinderGeometry(0.49, 0.49, 1.24, 20), crystalBathMat, {
      edges: false,
      outline: false,
    });
    bath.position.set(cx, 1.26, 0.18);
    root.add(bath);
    crystBaths.push(bath);

    const cShaft = new T.Group();
    cShaft.position.set(cx, 1.3, 0.18);
    root.add(cShaft);
    cShaft.add(part(new T.CylinderGeometry(0.04, 0.04, 1.5, 10), M.carbon));
    const blade = part(new T.BoxGeometry(0.7, 0.07, 0.12), M.ceramic);
    blade.position.y = -0.35;
    cShaft.add(blade);
    crystAgitators.push(cShaft);
  }

  // Tanque de agua madre reciclada atrás de cristalizadores
  const motherTank = part(new T.CylinderGeometry(0.48, 0.48, 1.35, 18), M.steel);
  motherTank.position.set(3.65, 0.72, -1.52);
  root.add(motherTank);

  /* =========================================================================
     5. PASO 05: CENTRÍFUGA, SECADOR ROTATIVO Y SILOS DE ÁCIDO BÓRICO
     ========================================================================= */
  // Centrífuga de lavado
  const centPos = new T.Vector3(5.35, 0.02, 0.22);
  const centBase = part(new T.BoxGeometry(0.86, 0.42, 0.86), M.dark);
  centBase.position.set(centPos.x, 0.22, centPos.z);
  root.add(centBase);
  const centDrum = new T.Group();
  centDrum.position.set(centPos.x, 0.82, centPos.z);
  root.add(centDrum);
  centDrum.add(part(new T.CylinderGeometry(0.38, 0.38, 0.68, 18), M.cobalt));

  // Secador rotativo horizontal
  const dryerPos = new T.Vector3(6.45, 0.82, 0.22);
  const dryerPier1 = part(new T.BoxGeometry(0.22, 0.65, 0.88), M.concreteDark);
  dryerPier1.position.set(dryerPos.x - 0.42, 0.32, dryerPos.z);
  root.add(dryerPier1);
  const dryerPier2 = part(new T.BoxGeometry(0.22, 0.65, 0.88), M.concreteDark);
  dryerPier2.position.set(dryerPos.x + 0.42, 0.32, dryerPos.z);
  root.add(dryerPier2);

  const rotaryDryer = new T.Group();
  rotaryDryer.position.set(dryerPos.x, dryerPos.y, dryerPos.z);
  rotaryDryer.rotation.z = -0.05;
  root.add(rotaryDryer);
  const dryerShell = part(new T.CylinderGeometry(0.32, 0.32, 1.32, 18), M.refractory);
  dryerShell.rotation.z = Math.PI / 2;
  rotaryDryer.add(dryerShell);
  for (const dx of [-0.36, 0.36]) {
    const tire = part(new T.CylinderGeometry(0.36, 0.36, 0.08, 18), M.alloy);
    tire.rotation.z = Math.PI / 2;
    tire.position.x = dx;
    rotaryDryer.add(tire);
  }

  // Silo producto final H3BO3 + pallet big-bags adelante
  const productSilo = part(new T.CylinderGeometry(0.46, 0.46, 1.45, 18), boricCrystalMat);
  productSilo.position.set(6.8, 1.45, -1.42);
  root.add(productSilo);
  const productSiloCone = part(new T.ConeGeometry(0.46, 0.48, 18), M.steel);
  productSiloCone.rotation.x = Math.PI;
  productSiloCone.position.set(6.8, 0.52, -1.42);
  root.add(productSiloCone);

  const dispatchPallet = part(new T.BoxGeometry(1.25, 0.14, 0.92), M.refractory);
  dispatchPallet.position.set(6.55, 0.08, 1.48);
  root.add(dispatchPallet);
  for (const bx of [6.22, 6.88]) {
    const bigBag = part(new T.BoxGeometry(0.52, 0.56, 0.68), boricCrystalMat);
    bigBag.position.set(bx, 0.44, 1.48);
    root.add(bigBag);
  }

  /* =========================================================================
     6. FLUJOS DE PARTÍCULAS DETERMINISTAS (ACOPLADOS A `theta`)
     ========================================================================= */
  const oreFeedPts = [
    new T.Vector3(-6.45, 0.95, 0.32),
    new T.Vector3(-5.55, 1.65, 0.28),
    new T.Vector3(-5.05, 2.15, 0.25),
    new T.Vector3(-4.55, 1.15, 0.25),
    new T.Vector3(-3.85, 0.92, 0.25),
  ];
  const oreFeedStream = stream(oreFeedPts, ATLAS_PHASE_HUES.ochre, {
    count: 24,
    size: 7.5,
    parent: flowsGroup,
  });
  casingsGroup.add(ghostRings(oreFeedStream.curve, 0.14, 6));

  const acidFeedStream = stream(
    [
      new T.Vector3(-2.35, 1.85, -1.55),
      new T.Vector3(-2.45, 1.95, -0.65),
      new T.Vector3(-2.55, 1.85, 0.22),
      new T.Vector3(-1.95, 1.15, 0.22),
      new T.Vector3(-1.35, 1.15, 0.22),
    ],
    ATLAS_PHASE_HUES.red,
    { count: 22, size: 7.5, parent: flowsGroup }
  );

  const hotClarifyStream = stream(
    [
      new T.Vector3(-0.85, 1.55, 0.22),
      new T.Vector3(0.05, 1.82, 0.22),
      new T.Vector3(0.75, 1.25, 0.22),
      new T.Vector3(1.55, 1.15, 0.22),
      new T.Vector3(2.45, 1.55, 0.18),
      new T.Vector3(3.1, 1.55, 0.18),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 24, size: 7.5, parent: flowsGroup }
  );

  const crystalStream = stream(
    [
      new T.Vector3(3.1, 1.15, 0.18),
      new T.Vector3(3.68, 1.42, 0.18),
      new T.Vector3(4.25, 1.15, 0.18),
      new T.Vector3(4.85, 0.92, 0.2),
      new T.Vector3(5.35, 0.86, 0.22),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 20, size: 7.5, parent: flowsGroup }
  );

  // Reciclo de agua madre desde cristalizadores hacia reactores de lixiviación
  const motherRecyclePts = [
    new T.Vector3(4.25, 1.55, -0.35),
    new T.Vector3(3.65, 1.15, -1.52),
    new T.Vector3(0.55, 1.85, -1.25),
    new T.Vector3(-2.55, 1.92, -0.45),
  ];
  const recycleStream = stream(motherRecyclePts, ATLAS_PHASE_HUES.emerald, {
    count: 20,
    size: 6.5,
    parent: flowsGroup,
  });
  casingsGroup.add(ghostRings(recycleStream.curve, 0.12, 6));

  const dryProductStream = stream(
    [
      new T.Vector3(5.72, 0.86, 0.22),
      new T.Vector3(6.45, 0.84, 0.22),
      new T.Vector3(6.8, 1.25, -0.65),
      new T.Vector3(6.8, 1.85, -1.42),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 16, size: 7.5, parent: flowsGroup }
  );

  /* =========================================================================
     7. CINEMÁTICA DETERMINISTA `pose(theta)`
     ========================================================================= */
  let lastTheta = 0;

  function pose(thetaDeg: number, _dt: number, loadFactor: number) {
    const dThetaRaw = thetaDeg - lastTheta;
    lastTheta = thetaDeg;
    const stepDeg = Math.abs(dThetaRaw) < 180 ? Math.max(0, dThetaRaw) : 0;
    const phi = mod(thetaDeg, BORATOS_CYCLE_DEG);
    const rad = phi * D2R;

    // Paso 01: rotación del molino de mineral
    millDrum.rotation.x = rad * 4;

    // Paso 02: agitación en los reactores continuos de lixiviación
    agitatorShafts.forEach((sh, idx) => {
      sh.rotation.y = rad * 6 + idx * 1.1;
    });
    leachBaths.forEach((b, idx) => {
      b.scale.y = 0.96 + 0.04 * Math.sin(rad * 4 + idx);
    });

    // Paso 03: ligero movimiento de compactación del paquete de placas del filtro prensa
    pressPlatesGroup.scale.x = 0.95 + 0.05 * Math.sin(rad * 3);

    // Paso 04: giro suave en cristalizadores por enfriamiento
    crystAgitators.forEach((sh, idx) => {
      sh.rotation.y = -rad * 3 + idx * 0.9;
    });
    crystBaths.forEach((b, idx) => {
      b.scale.y = 0.97 + 0.03 * Math.cos(rad * 3 + idx);
    });

    // Paso 05: rotación de centrífuga y tambor secador rotativo
    centDrum.rotation.y = rad * 10;
    rotaryDryer.rotation.x = rad * 4;

    const rate = stepDeg * (0.0042 + 0.002 * loadFactor);
    oreFeedStream.advance(rate * 1.1);
    acidFeedStream.advance(rate * 1.05);
    hotClarifyStream.advance(rate * 1.05);
    crystalStream.advance(rate * 1.0);
    recycleStream.advance(rate * 0.9);
    dryProductStream.advance(rate * 1.05);

    const activePhase = Math.min(
      BORATOS_PHASES.length - 1,
      Math.floor(phi / (BORATOS_CYCLE_DEG / BORATOS_PHASES.length))
    );
    oreFeedStream.mat.opacity = activePhase === 0 ? 1.0 : 0.52;
    acidFeedStream.mat.opacity = activePhase === 1 ? 1.0 : 0.52;
    hotClarifyStream.mat.opacity = activePhase === 2 ? 1.0 : 0.52;
    crystalStream.mat.opacity = activePhase === 3 ? 1.0 : 0.52;
    recycleStream.mat.opacity = activePhase === 1 || activePhase === 3 ? 0.95 : 0.45;
    dryProductStream.mat.opacity = activePhase === 4 ? 1.0 : 0.52;
  }

  /* =========================================================================
     8. PUNTOS DE ANCLAJE 3D PARA LAS 2-3 ETIQUETAS POR ETAPA
     ========================================================================= */
  const callouts: CalloutAnchorDef[] = [
    { ...BORATOS_CALLOUT_META[0]!, at: (v) => v.set(-6.55, 0.95, 0.35) },
    { ...BORATOS_CALLOUT_META[1]!, at: (v) => v.set(-5.05, 1.95, 0.25) },
    { ...BORATOS_CALLOUT_META[2]!, at: (v) => v.set(-3.85, 1.15, 0.25) },
    { ...BORATOS_CALLOUT_META[3]!, at: (v) => v.set(-2.35, 1.65, -1.55) },
    { ...BORATOS_CALLOUT_META[4]!, at: (v) => v.set(-1.95, 1.35, 0.22) },
    { ...BORATOS_CALLOUT_META[5]!, at: (v) => v.set(0.05, 1.55, 0.22) },
    { ...BORATOS_CALLOUT_META[6]!, at: (v) => v.set(1.55, 1.35, 0.22) },
    { ...BORATOS_CALLOUT_META[7]!, at: (v) => v.set(3.68, 1.55, 0.18) },
    { ...BORATOS_CALLOUT_META[8]!, at: (v) => v.set(3.65, 1.15, -1.52) },
    { ...BORATOS_CALLOUT_META[9]!, at: (v) => v.set(5.35, 0.95, 0.22) },
    { ...BORATOS_CALLOUT_META[10]!, at: (v) => v.set(6.45, 0.95, 0.22) },
    { ...BORATOS_CALLOUT_META[11]!, at: (v) => v.set(6.55, 0.55, 1.48) },
  ];

  return {
    root,
    callouts,
    compactCalloutIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    pose,
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
