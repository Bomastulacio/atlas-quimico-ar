/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Pinturas, Barnices y Recubrimientos (Formulación y Dispersión Batch):
 *   Paso 01 (pin-p1-dosificacion-empaste): Tolva pesadora de pigmentos (TiO2/CaCO3), filtro de mangas (F-101) y tanque de empaste (T-102)
 *   Paso 02 (pin-p2-dispersion-cowles): Dispersor de alto cizallamiento Cowles (M-201, 20-25 m/s) y molino de perlas (M-202, Hegman 6-7+)
 *   Paso 03 (pin-p3-completado-letdown): Tanque cerrado de completado let-down (T-301), dosificación de resinas y condensador COV (C-302)
 *   Paso 04 (pin-p4-ajuste-qc-iram): Tanque de ajuste reológico/tintométrico (T-401) y banco QC Norma IRAM 1109 (90-100 KU)
 *   Paso 05 (pin-p5-filtracion-envasado): Filtros bolsa de seguridad 100-150 µm (S-402) y línea gravimétrica de envasado (1-20 L)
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

export const PINTURAS_CYCLE_DEG = 360;

export const PINTURAS_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Dosificación de vehículo y empaste de pigmentos (TiO2 / CaCO3)',
    short: 'Empaste y mangas',
    pasoId: 'pin-p1-dosificacion-empaste',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.55, 1.55, 0.0],
    cameraDir: [0.3, 0.46, 0.92],
    cameraRadius: 3.15,
    summary:
      'A temperatura ambiente (20-25 °C) se dosifican agua desmineralizada o solvente y dispersantes en el tanque de empaste. Los pigmentos secos (dióxido de titanio TiO2 y CaCO3) caen bajo campana aspirada hacia un filtro de mangas que abate 90% del material particulado (US EPA AP-42 §6.4.1).',
    inputLabel: 'TiO2 rutilo (HS 3206.11) + CaCO3 + vehículo (H2O o solvente) y dispersantes',
    machineAction: 'Tolva pesadora (V-101) + filtro de mangas (F-101) + tanque de empaste (T-102)',
    outputLabel: 'Pasta de empaste (mill-base) de alta viscosidad + polvo recuperado a proceso',
    tempDisplay: '20-25 °C · 90% ctrl MP',
    tempC: 23,
  },
  {
    index: 1,
    code: '02',
    name: 'Dispersión de alto cizallamiento (Cowles) y molienda de perlas',
    short: 'Dispersor Cowles',
    pasoId: 'pin-p2-dispersion-cowles',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.15, 1.55, 0.0],
    cameraDir: [0.2, 0.48, 0.94],
    cameraRadius: 3.15,
    summary:
      'El disco dentado Cowles gira a 20-25 m/s de velocidad periférica en cuba encamisada para romper aglomerados de TiO2 sin reacciones químicas. En esmaltes sintéticos e industriales de alto brillo la pasta pasa además por molino horizontal de microesferas hasta finura Hegman 6-7+ (<= 12,5-25 µm).',
    inputLabel: 'Pasta mill-base concentrada + agua de enfriamiento en camisa',
    machineAction: 'Dispersor hidráulico Cowles en corte (M-201) + molino horizontal de perlas (M-202)',
    outputLabel: 'Pasta pigmentaria homogénea estabilizada (finura Hegman 6-7+)',
    tempDisplay: '25-45 °C · 20-25 m/s',
    tempC: 35,
  },
  {
    index: 2,
    code: '03',
    name: 'Completado (let-down) en tanque cerrado y control de COV',
    short: 'Let-down y COV',
    pasoId: 'pin-p3-completado-letdown',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.25, 1.6, 0.0],
    cameraDir: [0.12, 0.48, 0.96],
    cameraRadius: 3.25,
    summary:
      'Bajo agitación suave en tanque cerrado se agrega la emulsión acrílica/estireno-acrílica (en látex) o la resina alquídica/poliuretánica (en esmaltes) junto con coalescentes y biocidas. En líneas solvente los vapores (1-2% pérdida típica) se conducen a condensador y abatimiento de COV.',
    inputLabel: 'Pasta dispersa + emulsión acrílica o resina alquídica + aditivos',
    machineAction: 'Tanque cerrado let-down con agitador ancla (T-301) + condensador COV (C-302)',
    outputLabel: 'Pintura base formulada + solvente condensado reciclado',
    tempDisplay: '20-30 °C · 99% ctrl COV',
    tempC: 25,
  },
  {
    index: 3,
    code: '04',
    name: 'Ajuste reológico, colorimétrico y control de calidad (IRAM 1109)',
    short: 'Ajuste y QC IRAM',
    pasoId: 'pin-p4-ajuste-qc-iram',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.55, 1.5, 0.0],
    cameraDir: [-0.1, 0.48, 0.96],
    cameraRadius: 3.15,
    summary:
      'En el tanque de ajuste se estabilizan la viscosidad Stormer (90-100 KU en látex arquitectónicos), el pH y el tono exacto mediante bases tintométricas. El laboratorio audita finura Hegman, densidad, sólidos no volátiles y poder cubritivo bajo Norma IRAM 1109.',
    inputLabel: 'Pintura base completada + modificadores reológicos y bases de color',
    machineAction: 'Tanque de ajuste con carrusel tintométrico (T-401) + laboratorio QC IRAM 1109',
    outputLabel: 'Lote liberado en especificación de color, viscosidad y cubritivo',
    tempDisplay: '20-25 °C · 90-100 KU',
    tempC: 22,
  },
  {
    index: 4,
    code: '05',
    name: 'Filtración de seguridad (100-150 µm) y envasado gravimétrico',
    short: 'Filtración y llenado',
    pasoId: 'pin-p5-filtracion-envasado',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.7, 1.45, 0.0],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.2,
    summary:
      'La pintura certificada atraviesa filtros bolsa de malla 100-150 µm para retener pieles o aglomerados antes de ingresar a la llenadora gravimétrica automatizada (envases de 1 a 20 litros o tambores). Las aguas de lavado de cubas se segregan hacia recirculación o planta de efluentes.',
    inputLabel: 'Lote aprobado QC IRAM 1109 + envases metálicos/plásticos (1-20 L)',
    machineAction: 'Batería de filtros bolsa (S-402) + llenadora gravimétrica y cinta transportadora',
    outputLabel: 'Pinturas envasadas (HS 3209 látex / HS 3208 solvente) + lavado segregado',
    tempDisplay: '20-25 °C · 100-150 µm',
    tempC: 22,
  },
];

export const PINTURAS_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.1, 1.5, 0.0],
  dir: [0.14, 0.46, 0.96],
  radius: 6.8,
  worldBox: [
    [-5.9, 0.0, -2.2],
    [6.1, 3.5, 2.2],
  ],
};

export const PINTURAS_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Tolva pesadora de pigmentos (V-101)', description: 'Dosificación gravimétrica de TiO2 rutilo importado (HS 3206.11) y cargas CaCO3.', phaseIndex: 0 },
  { n: 2, name: 'Filtro de mangas 90% MP (F-101)', description: 'Aspiración localizada de polvo seco y retorno de finos al tanque de empaste.', phaseIndex: 0 },
  { n: 3, name: 'Tanque de empaste mill-base (T-102)', description: 'Premezcla física de vehículo (H2O o solvente), dispersantes y pigmentos secos.', phaseIndex: 0 },
  { n: 4, name: 'Dispersor Cowles 20-25 m/s (M-201)', description: 'Disco dentado de alto cizallamiento en cuba encamisada para desaglomerar TiO2.', phaseIndex: 1 },
  { n: 5, name: 'Molino horizontal de perlas (M-202)', description: 'Molienda húmeda con microesferas para esmaltes e industrial hasta Hegman 7+.', phaseIndex: 1 },
  { n: 6, name: 'Tanque cerrado let-down (T-301)', description: 'Agitación suave de completado sin coagular emulsiones acrílicas ni resinas.', phaseIndex: 2 },
  { n: 7, name: 'Dosificación de emulsión / resina', description: 'Incorporación de ligante acrílico (látex) o alquídico (esmalte) y coalescentes.', phaseIndex: 2 },
  { n: 8, name: 'Condensador y control COV (C-302)', description: 'Captación y reciclo de solventes en líneas base solvente (abatimiento hasta 99%).', phaseIndex: 2 },
  { n: 9, name: 'Ajuste reológico y tintometría (T-401)', description: 'Carrusel de concentrados de color y espesantes hasta viscosidad objetivo.', phaseIndex: 3 },
  { n: 10, name: 'Laboratorio QC · IRAM 1109', description: 'Control de viscosidad Stormer (90-100 KU), finura Hegman, pH y cubritivo.', phaseIndex: 3 },
  { n: 11, name: 'Filtros bolsa 100-150 µm (S-402)', description: 'Retención final de pieles y partículas gruesas antes de la línea de llenado.', phaseIndex: 4 },
  { n: 12, name: 'Llenadora gravimétrica (1-20 L)', description: 'Envasado automatizado, tapado y paletizado para despacho arquitectónico e industrial.', phaseIndex: 4 },
];

export function buildPinturasRecubrimientosMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Losa industrial de hormigón con canaletas técnicas
  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.4), M.concrete, { edges: 30 });
  slab.position.set(0.1, -0.12, 0);
  root.add(slab);

  const floorBand = part(new THREE.BoxGeometry(11.6, 0.02, 2.7), M.ceramic, { edges: 45, outline: false });
  floorBand.position.set(0.1, 0.01, 0);
  root.add(floorBand);

  const addPipe = (pts: [number, number, number][], radius = 0.055, mat = M.steel) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const pipe = part(new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), radius, 10, false), mat, { edges: 35 });
    root.add(pipe);
    return pipe;
  };

  // ═══════════════════════════════════════════════════════════
  // FASE 01 (x ~ -4.55): Tolva V-101 + Filtro mangas F-101 + Empaste T-102
  // ═══════════════════════════════════════════════════════════
  const g1 = new THREE.Group();
  root.add(g1);

  // Estructura / entrepiso de carga de pigmentos
  for (const [px, pz] of [[-5.45, -0.75], [-4.25, -0.75], [-5.45, 0.75], [-4.25, 0.75]]) {
    const col = part(new THREE.BoxGeometry(0.1, 1.9, 0.1), M.steel);
    col.position.set(px, 0.95, pz);
    g1.add(col);
  }
  const deck = part(new THREE.BoxGeometry(1.38, 0.09, 1.66), M.concreteDark);
  deck.position.set(-4.85, 1.92, 0);
  g1.add(deck);

  // Tolva pesadora V-101 + big-bag TiO2 superior
  const hopperCyl = part(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 16), M.alloy);
  hopperCyl.position.set(-4.85, 2.52, 0);
  g1.add(hopperCyl);
  const hopperCone = part(new THREE.ConeGeometry(0.36, 0.46, 16), M.steel);
  hopperCone.rotation.x = Math.PI;
  hopperCone.position.set(-4.85, 2.08, 0);
  g1.add(hopperCone);
  const bigBag = part(new THREE.BoxGeometry(0.54, 0.46, 0.54), M.ceramic);
  bigBag.position.set(-4.85, 2.98, 0);
  g1.add(bigBag);

  // Tanque de empaste T-102 en corte
  const empasteBottom = part(new THREE.CylinderGeometry(0.58, 0.56, 0.14, 18), M.steel);
  empasteBottom.position.set(-4.85, 0.18, 0);
  g1.add(empasteBottom);
  const empasteFluid = part(new THREE.CylinderGeometry(0.51, 0.5, 0.86, 18), M.ceramic, { edges: 40 });
  empasteFluid.position.set(-4.85, 0.68, 0);
  g1.add(empasteFluid);
  const empasteShell = ghost(new THREE.CylinderGeometry(0.58, 0.58, 1.18, 18), 32);
  empasteShell.position.set(-4.85, 0.84, 0);
  casingsGroup.add(empasteShell);

  // Agitador de premezcla
  const premixShaft = new THREE.Group();
  premixShaft.position.set(-4.85, 0.72, 0);
  const pRod = part(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 10), M.dark);
  pRod.position.y = 0.25;
  premixShaft.add(pRod);
  for (let i = 0; i < 4; i++) {
    const blade = part(new THREE.BoxGeometry(0.38, 0.04, 0.09), M.copper);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.position.y = -0.18;
    premixShaft.add(blade);
  }
  g1.add(premixShaft);

  // Filtro de mangas F-101 en corte con mangas visibles
  const bagLegs = part(new THREE.BoxGeometry(0.68, 0.55, 0.68), M.concreteDark);
  bagLegs.position.set(-3.7, 0.275, -0.58);
  g1.add(bagLegs);
  const bagHopper = part(new THREE.ConeGeometry(0.42, 0.52, 4), M.steel);
  bagHopper.rotation.x = Math.PI;
  bagHopper.rotation.y = Math.PI / 4;
  bagHopper.position.set(-3.7, 0.82, -0.58);
  g1.add(bagHopper);
  const bagCasing = ghost(new THREE.BoxGeometry(0.76, 1.32, 0.76), 25);
  bagCasing.position.set(-3.7, 1.72, -0.58);
  casingsGroup.add(bagCasing);
  const bagTop = part(new THREE.BoxGeometry(0.82, 0.14, 0.82), M.steel);
  bagTop.position.set(-3.7, 2.42, -0.58);
  g1.add(bagTop);
  const bagChimney = part(new THREE.CylinderGeometry(0.11, 0.11, 0.6, 12), M.alloy);
  bagChimney.position.set(-3.7, 2.78, -0.58);
  g1.add(bagChimney);
  for (const bx of [-0.18, 0.0, 0.18]) {
    for (const bz of [-0.18, 0.18]) {
      const sock = part(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 10), M.ceramic, { outline: false });
      sock.position.set(-3.7 + bx, 1.7, -0.58 + bz);
      g1.add(sock);
    }
  }

  // Ducto aspiración V-101 -> F-101 y retorno finos
  addPipe([[-4.52, 2.35, -0.15], [-4.15, 2.35, -0.4], [-3.85, 2.15, -0.58]], 0.075, M.alloy);
  addPipe([[-3.7, 0.56, -0.58], [-4.12, 0.56, -0.35], [-4.38, 0.95, -0.05]], 0.045, M.steel);

  // ═══════════════════════════════════════════════════════════
  // FASE 02 (x ~ -2.15): Dispersor Cowles M-201 + Molino perlas M-202
  // ═══════════════════════════════════════════════════════════
  const g2 = new THREE.Group();
  root.add(g2);

  // Columna hidráulica + cabezal motor del dispersor Cowles M-201
  const cowlesBase = part(new THREE.BoxGeometry(0.55, 0.18, 0.55), M.concreteDark);
  cowlesBase.position.set(-2.55, 0.09, -0.92);
  g2.add(cowlesBase);
  const cowlesMast = part(new THREE.CylinderGeometry(0.14, 0.16, 2.55, 14), M.steel);
  cowlesMast.position.set(-2.55, 1.38, -0.92);
  g2.add(cowlesMast);
  const cowlesArm = part(new THREE.BoxGeometry(0.46, 0.34, 1.28), M.cobalt);
  cowlesArm.position.set(-2.55, 2.58, -0.36);
  g2.add(cowlesArm);
  const cowlesMotor = part(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 16), M.dark);
  cowlesMotor.position.set(-2.55, 2.98, -0.66);
  g2.add(cowlesMotor);

  // Cuba encamisada Cowles en corte
  const cowlesTankBase = part(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 20), M.steel);
  cowlesTankBase.position.set(-2.55, 0.12, 0.12);
  g2.add(cowlesTankBase);
  const cowlesPaste = part(new THREE.CylinderGeometry(0.54, 0.54, 0.98, 20), M.ochreBath, { edges: 45 });
  cowlesPaste.position.set(-2.55, 0.68, 0.12);
  g2.add(cowlesPaste);
  const cowlesShell = ghost(new THREE.CylinderGeometry(0.64, 0.64, 1.38, 20), 30);
  cowlesShell.position.set(-2.55, 0.88, 0.12);
  casingsGroup.add(cowlesShell);
  // Aros de camisa de enfriamiento
  for (const ry of [0.42, 0.82, 1.22]) {
    const ring = part(new THREE.TorusGeometry(0.66, 0.032, 8, 24), M.cobalt, { outline: false });
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-2.55, ry, 0.12);
    g2.add(ring);
  }

  // Eje y disco dentado Cowles animado
  const cowlesRotor = new THREE.Group();
  cowlesRotor.position.set(-2.55, 0.62, 0.12);
  const cShaft = part(new THREE.CylinderGeometry(0.045, 0.045, 1.95, 12), M.alloy);
  cShaft.position.y = 0.88;
  cowlesRotor.add(cShaft);
  const cDisc = part(new THREE.CylinderGeometry(0.32, 0.32, 0.045, 18), M.steel);
  cowlesRotor.add(cDisc);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const tooth = part(new THREE.BoxGeometry(0.06, 0.11, 0.03), M.dark, { outline: false });
    tooth.position.set(Math.cos(a) * 0.33, i % 2 === 0 ? 0.04 : -0.04, Math.sin(a) * 0.33);
    tooth.rotation.y = -a;
    cowlesRotor.add(tooth);
  }
  g2.add(cowlesRotor);

  // Molino horizontal de perlas M-202 (para esmaltes alto brillo)
  const millStand = part(new THREE.BoxGeometry(1.18, 0.56, 0.68), M.concreteDark);
  millStand.position.set(-1.18, 0.28, 0.62);
  g2.add(millStand);
  const millMotor = part(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 14), M.cobalt);
  millMotor.rotation.z = Math.PI / 2;
  millMotor.position.set(-1.55, 0.88, 0.62);
  g2.add(millMotor);
  const millChamber = ghost(new THREE.CylinderGeometry(0.28, 0.28, 0.82, 18), 30);
  millChamber.rotation.z = Math.PI / 2;
  millChamber.position.set(-0.92, 0.88, 0.62);
  casingsGroup.add(millChamber);
  const millRotor = new THREE.Group();
  millRotor.position.set(-0.92, 0.88, 0.62);
  const mBar = part(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 10), M.dark);
  mBar.rotation.z = Math.PI / 2;
  millRotor.add(mBar);
  for (const dx of [-0.26, -0.09, 0.09, 0.26]) {
    const disc = part(new THREE.CylinderGeometry(0.19, 0.19, 0.035, 14), M.copper, { outline: false });
    disc.rotation.z = Math.PI / 2;
    disc.position.x = dx;
    millRotor.add(disc);
  }
  g2.add(millRotor);

  // Tuberías Fase 01 -> Fase 02 -> Fase 03
  addPipe([[-4.28, 0.32, 0.05], [-3.48, 0.32, 0.12], [-3.2, 1.15, 0.12]], 0.055, M.steel);
  addPipe([[-1.92, 0.42, 0.12], [-1.52, 0.42, 0.48], [-1.32, 0.88, 0.62]], 0.05, M.steel);
  addPipe([[-1.92, 1.02, 0.0], [-0.85, 1.02, -0.05], [-0.4, 1.45, 0.0]], 0.055, M.cobalt);
  addPipe([[-0.5, 0.88, 0.62], [-0.25, 0.88, 0.45], [-0.2, 1.12, 0.18]], 0.05, M.steel);

  // ═══════════════════════════════════════════════════════════
  // FASE 03 (x ~ +0.25): Tanque cerrado let-down T-301 + Resina + Condensador C-302
  // ═══════════════════════════════════════════════════════════
  const g3 = new THREE.Group();
  root.add(g3);

  // Tanque principal cerrado let-down T-301 en corte
  const ldBase = part(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 20), M.concreteDark);
  ldBase.position.set(0.25, 0.09, 0.0);
  g3.add(ldBase);
  const ldFluid = part(new THREE.CylinderGeometry(0.64, 0.64, 1.24, 20), M.cobalt, { edges: 45 });
  ldFluid.position.set(0.25, 0.82, 0.0);
  g3.add(ldFluid);
  const ldShell = ghost(new THREE.CylinderGeometry(0.72, 0.72, 1.72, 20), 28);
  ldShell.position.set(0.25, 1.04, 0.0);
  casingsGroup.add(ldShell);
  const ldDome = part(new THREE.SphereGeometry(0.72, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.alloy);
  ldDome.scale.y = 0.34;
  ldDome.position.set(0.25, 1.9, 0.0);
  g3.add(ldDome);
  const ldMotor = part(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 14), M.dark);
  ldMotor.position.set(0.25, 2.34, 0.0);
  g3.add(ldMotor);

  // Agitador ancla suave en T-301
  const letdownRotor = new THREE.Group();
  letdownRotor.position.set(0.25, 0.86, 0.0);
  const ldShaft = part(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 10), M.steel);
  ldShaft.position.y = 0.42;
  letdownRotor.add(ldShaft);
  const anchorBar = part(new THREE.BoxGeometry(0.98, 0.07, 0.07), M.alloy);
  anchorBar.position.y = -0.48;
  letdownRotor.add(anchorBar);
  for (const sx of [-0.46, 0.46]) {
    const wing = part(new THREE.BoxGeometry(0.07, 0.88, 0.08), M.alloy);
    wing.position.set(sx, -0.06, 0);
    letdownRotor.add(wing);
  }
  g3.add(letdownRotor);

  // Tanque dosificador de emulsión acrílica / resina alquídica (posterior)
  const resinTank = part(new THREE.CylinderGeometry(0.36, 0.36, 1.48, 16), M.ochreBath);
  resinTank.position.set(-0.22, 1.32, -1.18);
  g3.add(resinTank);
  const resinLegs = part(new THREE.CylinderGeometry(0.32, 0.36, 0.58, 12), M.steel);
  resinLegs.position.set(-0.22, 0.29, -1.18);
  g3.add(resinLegs);
  addPipe([[-0.22, 0.72, -0.82], [-0.12, 1.65, -0.42], [0.02, 1.95, -0.18]], 0.05, M.ochreBath);

  // Condensador y columna de control COV C-302
  const condStand = part(new THREE.BoxGeometry(0.7, 0.95, 0.56), M.steel);
  condStand.position.set(1.22, 0.475, -0.92);
  g3.add(condStand);
  const condShell = part(new THREE.CylinderGeometry(0.26, 0.26, 1.24, 16), M.emerald);
  condShell.position.set(1.22, 1.56, -0.92);
  g3.add(condShell);
  const condStack = part(new THREE.CylinderGeometry(0.1, 0.1, 0.65, 12), M.alloy);
  condStack.position.set(1.22, 2.48, -0.92);
  g3.add(condStack);
  // Ducto COV T-301 -> C-302 y retorno solvente
  addPipe([[0.52, 2.04, -0.15], [0.88, 2.15, -0.62], [1.02, 1.95, -0.92]], 0.055, M.emerald);
  addPipe([[1.1, 1.02, -0.88], [0.84, 1.02, -0.45], [0.64, 1.28, -0.15]], 0.04, M.copper);

  // ═══════════════════════════════════════════════════════════
  // FASE 04 (x ~ +2.55): Ajuste reológico/tintométrico T-401 + QC IRAM 1109
  // ═══════════════════════════════════════════════════════════
  const g4 = new THREE.Group();
  root.add(g4);

  // Tanque de ajuste reológico T-401 en corte
  const adjBase = part(new THREE.CylinderGeometry(0.58, 0.58, 0.16, 18), M.concreteDark);
  adjBase.position.set(2.35, 0.08, -0.08);
  g4.add(adjBase);
  const adjFluid = part(new THREE.CylinderGeometry(0.51, 0.51, 0.98, 18), M.cobalt, { edges: 45 });
  adjFluid.position.set(2.35, 0.66, -0.08);
  g4.add(adjFluid);
  const adjShell = ghost(new THREE.CylinderGeometry(0.58, 0.58, 1.32, 18), 30);
  adjShell.position.set(2.35, 0.84, -0.08);
  casingsGroup.add(adjShell);

  // Carrusel tintométrico de 6 cilindros dosificadores sobre T-401
  const tintCarousel = new THREE.Group();
  tintCarousel.position.set(2.35, 2.08, -0.08);
  const ringHub = part(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 18), M.alloy);
  tintCarousel.add(ringHub);
  const tintMats = [M.cobalt, M.ochreBath, M.emerald, M.ceramic, M.copper, M.refractory];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const can = part(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 12), tintMats[i]!);
    can.position.set(Math.cos(a) * 0.38, 0.25, Math.sin(a) * 0.38);
    tintCarousel.add(can);
  }
  g4.add(tintCarousel);
  const tintPost = part(new THREE.CylinderGeometry(0.08, 0.09, 2.1, 12), M.steel);
  tintPost.position.set(2.35, 1.05, -0.92);
  g4.add(tintPost);
  const tintBridge = part(new THREE.BoxGeometry(0.18, 0.12, 0.9), M.steel);
  tintBridge.position.set(2.35, 2.06, -0.5);
  g4.add(tintBridge);

  // Banco laboratorio QC IRAM 1109 (viscosímetro Stormer + galga Hegman)
  const labBench = part(new THREE.BoxGeometry(1.06, 0.78, 0.66), M.ceramic);
  labBench.position.set(3.22, 0.39, 0.88);
  g4.add(labBench);
  const benchTop = part(new THREE.BoxGeometry(1.12, 0.07, 0.72), M.steel);
  benchTop.position.set(3.22, 0.81, 0.88);
  g4.add(benchTop);
  // Viscosímetro Stormer
  const stormerStand = part(new THREE.BoxGeometry(0.08, 0.56, 0.08), M.dark);
  stormerStand.position.set(2.98, 1.12, 0.82);
  g4.add(stormerStand);
  const stormerHead = part(new THREE.BoxGeometry(0.24, 0.2, 0.22), M.cobalt);
  stormerHead.position.set(3.02, 1.38, 0.88);
  g4.add(stormerHead);
  const sampleCup = part(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 14), M.alloy);
  sampleCup.position.set(3.04, 0.94, 0.92);
  g4.add(sampleCup);
  // Galga Hegman y espectrofotómetro
  const hegmanBlock = part(new THREE.BoxGeometry(0.32, 0.05, 0.14), M.alloy);
  hegmanBlock.position.set(3.46, 0.87, 0.92);
  g4.add(hegmanBlock);
  const qcMonitor = part(new THREE.BoxGeometry(0.36, 0.26, 0.06), M.dark);
  qcMonitor.position.set(3.48, 1.08, 0.72);
  g4.add(qcMonitor);

  // Tubería Fase 03 -> Fase 04 -> Fase 05
  addPipe([[0.94, 0.35, 0.0], [1.45, 0.35, -0.05], [1.78, 1.1, -0.08]], 0.055, M.cobalt);
  addPipe([[2.92, 0.34, -0.08], [3.62, 0.34, -0.45], [3.95, 1.08, -0.45]], 0.055, M.cobalt);

  // ═══════════════════════════════════════════════════════════
  // FASE 05 (x ~ +4.7): Filtros bolsa S-402 + Envasadora gravimétrica
  // ═══════════════════════════════════════════════════════════
  const g5 = new THREE.Group();
  root.add(g5);

  // Batería doble de filtros bolsa 100-150 µm S-402
  for (const [idx, fx] of [4.1, 4.62].entries()) {
    const fLeg = part(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 12), M.steel);
    fLeg.position.set(fx, 0.21, -0.52);
    g5.add(fLeg);
    if (idx === 0) {
      const meshBasket = part(new THREE.CylinderGeometry(0.16, 0.15, 0.86, 14), M.emerald, { outline: false });
      meshBasket.position.set(fx, 0.9, -0.52);
      g5.add(meshBasket);
      const fShell = ghost(new THREE.CylinderGeometry(0.24, 0.24, 1.08, 16), 28);
      fShell.position.set(fx, 0.96, -0.52);
      casingsGroup.add(fShell);
    } else {
      const fSolid = part(new THREE.CylinderGeometry(0.24, 0.24, 1.08, 16), M.alloy);
      fSolid.position.set(fx, 0.96, -0.52);
      g5.add(fSolid);
    }
    const fCap = part(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 16), M.cobalt);
    fCap.position.set(fx, 1.54, -0.52);
    g5.add(fCap);
  }
  addPipe([[4.1, 1.55, -0.52], [4.62, 1.55, -0.52], [4.82, 1.55, 0.22]], 0.05, M.cobalt);

  // Cinta transportadora y cabezal llenador gravimétrico
  const convBed = part(new THREE.BoxGeometry(2.05, 0.14, 0.62), M.steel);
  convBed.position.set(4.85, 0.56, 0.35);
  g5.add(convBed);
  for (const lx of [3.95, 4.85, 5.75]) {
    const leg = part(new THREE.BoxGeometry(0.1, 0.5, 0.52), M.concreteDark);
    leg.position.set(lx, 0.25, 0.35);
    g5.add(leg);
  }
  // Pórtico llenador
  for (const pz of [0.02, 0.68]) {
    const pillar = part(new THREE.BoxGeometry(0.1, 1.55, 0.1), M.steel);
    pillar.position.set(4.82, 1.25, pz);
    g5.add(pillar);
  }
  const fillHeader = part(new THREE.BoxGeometry(0.72, 0.28, 0.76), M.cobalt);
  fillHeader.position.set(4.82, 1.88, 0.35);
  g5.add(fillHeader);

  const nozzleGroup = new THREE.Group();
  nozzleGroup.position.set(4.82, 1.52, 0.35);
  for (const nx of [-0.16, 0.16]) {
    const noz = part(new THREE.CylinderGeometry(0.04, 0.032, 0.36, 10), M.alloy);
    noz.position.set(nx, 0, 0);
    nozzleGroup.add(noz);
  }
  g5.add(nozzleGroup);

  // Envases cilíndricos de pintura avanzando sobre la cinta (1-20 L)
  const cans: { group: ReturnType<typeof part>; offset: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const canGrp = new THREE.Group();
    const body = part(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 14), M.alloy);
    body.position.y = 0.17;
    canGrp.add(body);
    const paintTop = part(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 14), M.cobalt, { outline: false });
    paintTop.position.y = 0.345;
    canGrp.add(paintTop);
    canGrp.position.set(4.0 + i * 0.42, 0.64, 0.35);
    g5.add(canGrp);
    cans.push({ group: canGrp as unknown as ReturnType<typeof part>, offset: i / 5 });
  }

  // Pallet de despacho al final de línea
  const pallet = part(new THREE.BoxGeometry(0.72, 0.1, 0.72), M.ochreBath);
  pallet.position.set(5.55, 0.05, -0.58);
  g5.add(pallet);
  for (const px of [-0.18, 0.18]) {
    for (const pz of [-0.18, 0.18]) {
      const pail = part(new THREE.CylinderGeometry(0.15, 0.14, 0.36, 12), M.ceramic);
      pail.position.set(5.55 + px, 0.28, -0.58 + pz);
      g5.add(pail);
      const lid = part(new THREE.CylinderGeometry(0.155, 0.155, 0.04, 12), M.cobalt, { outline: false });
      lid.position.set(5.55 + px, 0.47, -0.58 + pz);
      g5.add(lid);
    }
  }

  // ═══════════════════════════════════════════════════════════
  // CORRIENTES ANIMADAS (stream() con LUT pre-muestreada)
  // ═══════════════════════════════════════════════════════════
  const v3 = (pts: [number, number, number][]) => pts.map((p) => new THREE.Vector3(...p));

  const sPigment = stream(
    v3([[-4.85, 2.38, 0], [-4.85, 1.55, 0], [-4.85, 1.05, 0]]),
    0xd95d24,
    { count: 14, size: 6.5, parent: flowsGroup }
  );
  const sBagDust = stream(
    v3([[-4.52, 2.35, -0.15], [-4.15, 2.35, -0.4], [-3.85, 2.15, -0.58], [-3.7, 1.4, -0.58]]),
    0x64748b,
    { count: 16, size: 6.0, parent: flowsGroup }
  );
  const sMillBase = stream(
    v3([[-4.28, 0.32, 0.05], [-3.48, 0.32, 0.12], [-3.2, 1.15, 0.12], [-2.55, 0.85, 0.12]]),
    0x0e6ba8,
    { count: 20, size: 7.0, parent: flowsGroup }
  );
  const sDispersion = stream(
    v3([[-1.92, 1.02, 0.0], [-0.85, 1.02, -0.05], [-0.4, 1.45, 0.0], [0.25, 1.35, 0.0]]),
    0x0e6ba8,
    { count: 22, size: 7.0, parent: flowsGroup }
  );
  const sResin = stream(
    v3([[-0.22, 0.72, -0.82], [-0.12, 1.65, -0.42], [0.02, 1.95, -0.18], [0.25, 1.5, 0.0]]),
    0xd97706,
    { count: 16, size: 6.5, parent: flowsGroup }
  );
  const sVoc = stream(
    v3([[0.52, 2.04, -0.15], [0.88, 2.15, -0.62], [1.22, 1.95, -0.92], [1.22, 1.05, -0.92], [0.64, 1.28, -0.15]]),
    0x0d8a6a,
    { count: 18, size: 6.0, parent: flowsGroup }
  );
  const sAdjust = stream(
    v3([[0.94, 0.35, 0.0], [1.45, 0.35, -0.05], [1.78, 1.1, -0.08], [2.35, 0.92, -0.08]]),
    0x0e6ba8,
    { count: 18, size: 7.0, parent: flowsGroup }
  );
  const sFill = stream(
    v3([[2.92, 0.34, -0.08], [3.62, 0.34, -0.45], [4.1, 1.1, -0.52], [4.62, 1.55, -0.52], [4.82, 1.55, 0.22], [4.82, 1.05, 0.35]]),
    0x0d8a6a,
    { count: 24, size: 6.8, parent: flowsGroup }
  );

  // ═══════════════════════════════════════════════════════════
  // ANCLAJES DE ETIQUETAS (2-3 por fase)
  // ═══════════════════════════════════════════════════════════
  const callouts: CalloutAnchorDef[] = [
    { ...PINTURAS_CALLOUT_META[0]!, at: (v) => v.set(-4.85, 2.65, 0.0) },
    { ...PINTURAS_CALLOUT_META[1]!, at: (v) => v.set(-3.7, 2.35, -0.58) },
    { ...PINTURAS_CALLOUT_META[2]!, at: (v) => v.set(-4.85, 0.85, 0.56) },
    { ...PINTURAS_CALLOUT_META[3]!, at: (v) => v.set(-2.55, 2.55, 0.12) },
    { ...PINTURAS_CALLOUT_META[4]!, at: (v) => v.set(-0.92, 1.15, 0.62) },
    { ...PINTURAS_CALLOUT_META[5]!, at: (v) => v.set(0.25, 1.45, 0.68) },
    { ...PINTURAS_CALLOUT_META[6]!, at: (v) => v.set(-0.22, 1.85, -1.18) },
    { ...PINTURAS_CALLOUT_META[7]!, at: (v) => v.set(1.22, 2.2, -0.92) },
    { ...PINTURAS_CALLOUT_META[8]!, at: (v) => v.set(2.35, 2.38, -0.08) },
    { ...PINTURAS_CALLOUT_META[9]!, at: (v) => v.set(3.22, 1.38, 0.88) },
    { ...PINTURAS_CALLOUT_META[10]!, at: (v) => v.set(4.35, 1.56, -0.52) },
    { ...PINTURAS_CALLOUT_META[11]!, at: (v) => v.set(4.82, 1.92, 0.35) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 4, 6, 9, 12],
    pose(thetaDeg: number, _dt: number, loadFactor: number) {
      const th = mod(thetaDeg, PINTURAS_CYCLE_DEG);
      const rad = th * D2R;
      const dDeg = mod(th - prevTheta, PINTURAS_CYCLE_DEG);
      const stepFrac = (dDeg > 180 ? 0.008 : dDeg / PINTURAS_CYCLE_DEG) * (0.65 + 0.5 * loadFactor);
      prevTheta = th;

      // Cinemática determinista desde theta
      premixShaft.rotation.y = rad * 4;
      cowlesRotor.rotation.y = rad * 18;
      millRotor.rotation.x = rad * 12;
      letdownRotor.rotation.y = rad * 2.5;
      tintCarousel.rotation.y = rad * 1.2;

      // Llenadora gravimétrica (pulsación suave de boquillas + avance de latas)
      nozzleGroup.position.y = 1.52 - Math.abs(Math.sin(rad * 4)) * 0.16;
      const beltPhase = th / PINTURAS_CYCLE_DEG;
      for (const c of cans) {
        const u = mod(beltPhase * 2 + c.offset, 1);
        c.group.position.x = 3.92 + u * 1.88;
      }

      // Flujos de partículas
      sPigment.advance(stepFrac * 2.2);
      sBagDust.advance(stepFrac * 2.4);
      sMillBase.advance(stepFrac * 1.8);
      sDispersion.advance(stepFrac * 2.0);
      sResin.advance(stepFrac * 1.7);
      sVoc.advance(stepFrac * 2.1);
      sAdjust.advance(stepFrac * 1.9);
      sFill.advance(stepFrac * 2.2);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
