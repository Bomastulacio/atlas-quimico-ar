/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Industria Frigorífica y Proteína Cárnica (Ciclo I-II Bovino + Frío NH3 + Biogás):
 *   Paso 01 (frig-p1-faena): Playa de faena higiénica con riel aéreo, sangrado segregado y eviscerado (Ciclo I)
 *   Paso 02 (frig-p2-oreo-nh3): Cámara de oreo/maduración en corte alimentada por central de amoníaco NH3 (<= 7 °C)
 *   Paso 03 (frig-p3-desposte-vacio): Sala climatizada de desposte (Ciclo II), vacío termoencogible y salida a rendering
 *   Paso 04 (frig-p4-tunel-congelado): Túnel de congelación rápida (-35 °C) con ventiladores NH3 y despacho exportación (-18 °C)
 *   Paso 05 (frig-p5-efluentes-biogas): Flotación DAF, digestor anaerobio mesofílico (37 °C) y recuperación de biogás (CH4)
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

export const FRIGORIFICOS_CYCLE_DEG = 360;

export const FRIGORIFICOS_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Faena higiénica, sangrado y eviscerado (Ciclo I)',
    short: 'Faena Ciclo I',
    pasoId: 'frig-p1-faena',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-4.5, 1.55, 0.0],
    cameraDir: [0.32, 0.46, 0.92],
    cameraRadius: 3.15,
    summary:
      'En la playa de faena bajo inspección veterinaria SENASA se realiza el insensibilizado, sangrado con captación segregada (para evitar carga orgánica al efluente), desollado, eviscerado y división en medias reses colgadas en riel aéreo inoxidable.',
    inputLabel: 'Hacienda bovina inspeccionada + agua potable y esterilizadores 82 °C',
    machineAction: 'Riel aéreo inoxidable continuo (L-101) + canal segregado de sangre y lavado',
    outputLabel: 'Medias reses frescas (37 °C) + cueros/vísceras hacia curtiembre y rendering',
    tempDisplay: '35-38 °C · 2,8 m³/t agua',
    tempC: 37,
  },
  {
    index: 1,
    code: '02',
    name: 'Enfriamiento rápido y maduración en cámaras de frío NH3',
    short: 'Frío NH3 (<= 7 °C)',
    pasoId: 'frig-p2-oreo-nh3',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-2.1, 1.6, 0.0],
    cameraDir: [0.22, 0.46, 0.94],
    cameraRadius: 3.2,
    summary:
      'Las medias reses ingresan inmediatamente a cámaras de oreo alimentadas por una central frigorífica industrial de amoníaco (NH3, BAT 20, ODP=0, GWP=0). Evaporadores aleteados bajan la temperatura interna hasta <= 7 °C estabilizando el pH muscular.',
    inputLabel: 'Medias reses frescas (37 °C) + circuito cerrado de amoníaco NH3',
    machineAction: 'Cámara de oreo en corte (C-201) + sala de compresores a tornillo NH3 (K-202)',
    outputLabel: 'Medias reses enfriadas y maduradas (<= 7 °C, pH < 5,8) listas para desposte',
    tempDisplay: '0-2 °C cámara / <= 7 °C res',
    tempC: 2,
  },
  {
    index: 2,
    code: '03',
    name: 'Desposte climatizado (Ciclo II) y envasado al vacío',
    short: 'Desposte y vacío',
    pasoId: 'frig-p3-desposte-vacio',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.25, 1.45, 0.0],
    cameraDir: [0.14, 0.48, 0.96],
    cameraRadius: 3.15,
    summary:
      'En sala climatizada a 8-12 °C se realiza el cuarteo, deshuesado y tipificación anatómica. Los cortes enfriados de exportación (HS 0201.30) se sellan en bolsas barrera al vacío termoencogibles, mientras huesos y grasa se derivan a plantas de rendering.',
    inputLabel: 'Medias reses maduradas (<= 7 °C) + bolsas multicapa barrera O2',
    machineAction: 'Mesas sanitarias inox de desposte + cámara termoencogible al vacío (V-301)',
    outputLabel: 'Cortes enfriados al vacío (HS 0201.30) + subproductos cárnicos a rendering',
    tempDisplay: '8-12 °C sala · 0,01 bar',
    tempC: 10,
  },
  {
    index: 3,
    code: '04',
    name: 'Túneles de congelación rápida (-35 °C) y cámaras de despacho',
    short: 'Túnel -35 °C',
    pasoId: 'frig-p4-tunel-congelado',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [2.55, 1.55, 0.0],
    cameraDir: [-0.1, 0.48, 0.96],
    cameraRadius: 3.2,
    summary:
      'Las cajas de cortes destinados a congelación atraviesan túneles de convección forzada a -35/-40 °C con compresión NH3 en doble etapa para preservar la microestructura celular, pasando luego a cámaras de despacho a -18 °C (HS 0202.30).',
    inputLabel: 'Cajas de cortes al vacío + compresión NH3 doble etapa',
    machineAction: 'Túnel de congelación rápida en corte (E-401) con ventiladores axiales y cámara -18 °C',
    outputLabel: 'Carne bovina congelada deshuesada (HS 0202.30) para puertos de exportación',
    tempDisplay: '-35 a -40 °C túnel / -18 °C',
    tempC: -35,
  },
  {
    index: 4,
    code: '05',
    name: 'Flotación DAF, digestión anaerobia y recuperación de biogás',
    short: 'DAF y Biogás CH4',
    pasoId: 'frig-p5-efluentes-biogas',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.75, 1.5, 0.0],
    cameraDir: [-0.28, 0.48, 0.92],
    cameraRadius: 3.25,
    summary:
      'Los efluentes de alta carga orgánica (DQO ~4,1 kg/m³) pasan por flotación por aire disuelto (DAF) para separar grasas y luego a digestores anaerobios mesofílicos que generan biogás (CH4) para calderas o motogeneradores (1,5 MW en Gorina; recuperación en Rioplatense).',
    inputLabel: 'Efluente frigorífico (1,85-3,90 m³/t) + contenido ruminal',
    machineAction: 'Celda DAF (S-501) + biodigestor anaerobio mesofílico en corte (R-502) + gasómetro',
    outputLabel: 'Biogás combustible (CH4) retornado a planta + agua depurada BAT-AEL',
    tempDisplay: '35-38 °C digestor · B0 0,25',
    tempC: 37,
  },
];

export const FRIGORIFICOS_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.5, 0.0],
  dir: [0.15, 0.46, 0.96],
  radius: 6.8,
  worldBox: [
    [-5.9, 0.0, -2.3],
    [6.2, 3.4, 2.3],
  ],
};

export const FRIGORIFICOS_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Playa de faena y riel aéreo (L-101)', description: 'Transporte aéreo inoxidable de medias reses bajo inspección veterinaria SENASA.', phaseIndex: 0 },
  { n: 2, name: 'Captación segregada de sangre', description: 'Recolección separada de sangre para reducir DQO y abastecer harinas/rendering.', phaseIndex: 0 },
  { n: 3, name: 'Cámara de oreo NH3 (C-201)', description: 'Enfriamiento controlado de medias reses hasta <= 7 °C en centro muscular.', phaseIndex: 1 },
  { n: 4, name: 'Central de frío NH3 (K-202)', description: 'Compresores a tornillo con amoníaco (BAT 20, ODP=0, GWP=0) y condensador.', phaseIndex: 1 },
  { n: 5, name: 'Sala de desposte climatizada (8-12 °C)', description: 'Cuarteo y deshuesado Ciclo II con derivación de huesos y grasa hacia rendering.', phaseIndex: 2 },
  { n: 6, name: 'Envasadora al vacío (V-301)', description: 'Sellado en bolsas multicapa barrera O2 y termoencogido para cortes HS 0201.30.', phaseIndex: 2 },
  { n: 7, name: 'Túnel de congelación -35 °C (E-401)', description: 'Convección forzada con ventiladores axiales y evaporadores NH3 doble etapa.', phaseIndex: 3 },
  { n: 8, name: 'Cámara de despacho exportación (-18 °C)', description: 'Estiba refrigerada de cortes bovinos congelados (HS 0202.30) rumbo a puertos.', phaseIndex: 3 },
  { n: 9, name: 'Flotación por aire disuelto DAF (S-501)', description: 'Separación físico-química de grasas, aceites y sólidos suspendidos del efluente.', phaseIndex: 4 },
  { n: 10, name: 'Biodigestor anaerobio mesofílico (R-502)', description: 'Digestión anaerobia a 37 °C: DQO -> CH4 + CO2 (B0 = 0,25 kg CH4/kg DQO).', phaseIndex: 4 },
  { n: 11, name: 'Gasómetro y retorno de biogás (CH4)', description: 'Aprovechamiento térmico/eléctrico en caldera o motogenerador (ej. 1,5 MW Gorina).', phaseIndex: 4 },
];

export function buildFrigorificosCarnesMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Losa sanitaria de hormigón industrial
  const slab = part(new THREE.BoxGeometry(12.4, 0.24, 4.5), M.concrete, { edges: 35 });
  slab.position.set(0.15, -0.12, 0);
  root.add(slab);

  // =========================================================================
  // ETAPA 01: PLAYA DE FAENA HIGIÉNICA + RIEL AÉREO + SANGRE (x = -4.5)
  // =========================================================================
  const gFaena = new THREE.Group();
  gFaena.position.set(-4.5, 0, 0);
  root.add(gFaena);

  // Pórtico y riel aéreo de acero inoxidable
  for (const px of [-0.75, 0.75]) {
    const post = part(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 10), M.steel);
    post.position.set(px, 1.18, -0.55);
    gFaena.add(post);
    const postF = part(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 10), M.steel);
    postF.position.set(px, 1.18, 0.55);
    gFaena.add(postF);
    const cross = part(new THREE.BoxGeometry(0.08, 0.08, 1.2), M.steel);
    cross.position.set(px, 2.32, 0);
    gFaena.add(cross);
  }
  const railBeam = part(new THREE.BoxGeometry(2.15, 0.09, 0.1), M.alloy);
  railBeam.position.set(0.15, 2.24, 0);
  gFaena.add(railBeam);

  // Trolleys / ganchos móviles con medias reses estilizadas
  const railCarriers: InstanceType<typeof THREE.Group>[] = [];
  for (let i = 0; i < 3; i++) {
    const carrier = new THREE.Group();
    const hook = part(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8), M.steel);
    hook.position.y = -0.18;
    const carcass = part(new THREE.CapsuleGeometry(0.17, 0.68, 6, 12), M.copper);
    carcass.position.y = -0.78;
    carrier.add(hook, carcass);
    carrier.position.set(-0.6 + i * 0.6, 2.2, 0);
    gFaena.add(carrier);
    railCarriers.push(carrier);
  }

  // Batea y tanque segregado de sangre (hacia rendering)
  const bloodBasin = part(new THREE.BoxGeometry(1.3, 0.22, 0.75), M.copper);
  bloodBasin.position.set(-0.15, 0.16, 0.1);
  const bloodTank = part(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 14), M.refractory);
  bloodTank.position.set(-0.5, 0.5, -0.95);
  gFaena.add(bloodBasin, bloodTank);

  // =========================================================================
  // ETAPA 02: CÁMARA DE OREO EN CORTE + CENTRAL FRIGORÍFICA NH3 (x = -2.1)
  // =========================================================================
  const gOreo = new THREE.Group();
  gOreo.position.set(-2.1, 0, 0);
  root.add(gOreo);

  // Cámara isotérmica de oreo en corte (panel sándwich translúcido)
  const oreoShell = ghost(new THREE.BoxGeometry(1.75, 2.2, 1.45));
  oreoShell.position.set(0.05, 1.15, 0.25);
  casingsGroup.add(oreoShell);

  // Riel interior + 3 medias reses enfriadas (tono frío)
  const oreoRail = part(new THREE.BoxGeometry(1.65, 0.07, 0.08), M.alloy);
  oreoRail.position.set(0.05, 2.02, 0.25);
  gOreo.add(oreoRail);
  for (let i = 0; i < 3; i++) {
    const chilled = part(new THREE.CapsuleGeometry(0.15, 0.62, 6, 12), M.ceramic);
    chilled.position.set(-0.42 + i * 0.45, 1.32, 0.25);
    gOreo.add(chilled);
  }

  // Evaporador aleteado superior NH3 con 2 ventiladores rotativos
  const evapBox = part(new THREE.BoxGeometry(1.25, 0.36, 0.38), M.cobalt);
  evapBox.position.set(0.05, 1.98, -0.25);
  gOreo.add(evapBox);
  const evapFans: InstanceType<typeof THREE.Group>[] = [];
  for (const fx of [-0.32, 0.38]) {
    const fan = new THREE.Group();
    fan.position.set(fx, 1.98, -0.04);
    const b1 = part(new THREE.BoxGeometry(0.24, 0.05, 0.03), M.alloy);
    const b2 = part(new THREE.BoxGeometry(0.05, 0.24, 0.03), M.alloy);
    fan.add(b1, b2);
    gOreo.add(fan);
    evapFans.push(fan);
  }

  // Central de frío NH3 atrás: recipiente separador + compresor a tornillo
  const nh3Vessel = part(new THREE.CylinderGeometry(0.28, 0.28, 1.35, 16), M.cobalt);
  nh3Vessel.rotation.z = Math.PI / 2;
  nh3Vessel.position.set(0.0, 1.15, -1.15);
  const nh3Comp = part(new THREE.BoxGeometry(0.85, 0.52, 0.52), M.steel);
  nh3Comp.position.set(0.0, 0.42, -1.15);
  gOreo.add(nh3Vessel, nh3Comp);

  // =========================================================================
  // ETAPA 03: SALA DE DESPOSTE CLIMATIZADA (CICLO II) + VACÍO (x = 0.25)
  // =========================================================================
  const gDesposte = new THREE.Group();
  gDesposte.position.set(0.25, 0, 0);
  root.add(gDesposte);

  // Mesa sanitaria inox y cinta de desposte
  const tableTop = part(new THREE.BoxGeometry(1.55, 0.14, 0.85), M.alloy);
  tableTop.position.set(-0.2, 0.82, 0.15);
  const tableBase = part(new THREE.BoxGeometry(1.35, 0.72, 0.65), M.steel);
  tableBase.position.set(-0.2, 0.38, 0.15);
  gDesposte.add(tableTop, tableBase);

  // Cortes en línea sobre cinta
  for (let i = 0; i < 3; i++) {
    const cut = part(new THREE.BoxGeometry(0.26, 0.12, 0.2), M.copper);
    cut.position.set(-0.62 + i * 0.42, 0.96, 0.15);
    gDesposte.add(cut);
  }

  // Envasadora al vacío termoencogible (campana transparente en corte)
  const vacBase = part(new THREE.BoxGeometry(0.75, 0.78, 0.75), M.steel);
  vacBase.position.set(0.62, 0.42, 0.25);
  const vacHood = ghost(new THREE.BoxGeometry(0.68, 0.45, 0.68));
  vacHood.position.set(0.62, 1.05, 0.25);
  casingsGroup.add(vacHood);
  const vacPack = part(new THREE.BoxGeometry(0.32, 0.14, 0.24), M.cobalt);
  vacPack.position.set(0.62, 0.9, 0.25);
  gDesposte.add(vacBase, vacPack);

  // Contenedor de huesos y grasas rumbo a rendering (atrás)
  const rendBin = part(new THREE.BoxGeometry(0.72, 0.62, 0.62), M.ochreBath);
  rendBin.position.set(-0.15, 0.34, -0.95);
  gDesposte.add(rendBin);

  // =========================================================================
  // ETAPA 04: TÚNEL DE CONGELACIÓN RÁPIDA (-35 °C) + DESPACHO (x = 2.55)
  // =========================================================================
  const gTunel = new THREE.Group();
  gTunel.position.set(2.55, 0, 0);
  root.add(gTunel);

  // Envolvente isotérmica del túnel en corte
  const tunnelShell = ghost(new THREE.BoxGeometry(1.75, 1.95, 1.55));
  tunnelShell.position.set(-0.1, 1.05, 0.1);
  casingsGroup.add(tunnelShell);

  // Estantería con cajas de carne congelada (HS 0202.30)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const box = part(new THREE.BoxGeometry(0.46, 0.28, 0.36), M.ceramic);
      box.position.set(-0.42 + col * 0.6, 0.35 + row * 0.42, 0.28);
      gTunel.add(box);
    }
  }

  // Banco de ventiladores axiales de convección forzada (-35 °C)
  const tunnelFans: InstanceType<typeof THREE.Group>[] = [];
  for (const fx of [-0.45, 0.25]) {
    const tf = new THREE.Group();
    tf.position.set(fx, 1.62, -0.35);
    const ring = part(new THREE.TorusGeometry(0.24, 0.035, 8, 16), M.cobalt);
    const bladeA = part(new THREE.BoxGeometry(0.4, 0.06, 0.03), M.alloy);
    const bladeB = part(new THREE.BoxGeometry(0.06, 0.4, 0.03), M.alloy);
    tf.add(ring, bladeA, bladeB);
    gTunel.add(tf);
    tunnelFans.push(tf);
  }

  // Pallet de cajas exportación listo para cámara -18 °C / contenedor reefer
  const palletBase = part(new THREE.BoxGeometry(0.68, 0.12, 0.68), M.dark);
  palletBase.position.set(0.95, 0.1, 0.55);
  const palletStack = part(new THREE.BoxGeometry(0.62, 0.78, 0.62), M.cobalt);
  palletStack.position.set(0.95, 0.56, 0.55);
  gTunel.add(palletBase, palletStack);

  // =========================================================================
  // ETAPA 05: FLOTACIÓN DAF + BIODIGESTOR ANAEROBIO + BIOGÁS CH4 (x = 4.75)
  // =========================================================================
  const gBiogas = new THREE.Group();
  gBiogas.position.set(4.75, 0, 0);
  root.add(gBiogas);

  // Celda DAF (flotación por aire disuelto)
  const dafTank = part(new THREE.BoxGeometry(0.92, 0.72, 0.78), M.steel);
  dafTank.position.set(-0.55, 0.4, 0.62);
  const dafWater = part(new THREE.BoxGeometry(0.84, 0.1, 0.7), M.cobalt, { outline: false });
  dafWater.position.set(-0.55, 0.76, 0.62);
  gBiogas.add(dafTank, dafWater);

  // Biodigestor anaerobio mesofílico en corte (37 °C) con agitador + domo gasómetro
  const digShell = ghost(new THREE.CylinderGeometry(0.76, 0.76, 1.45, 20));
  digShell.position.set(0.35, 0.85, -0.35);
  casingsGroup.add(digShell);
  const digSludge = part(new THREE.CylinderGeometry(0.68, 0.68, 0.95, 18), M.emerald, { outline: false });
  digSludge.position.set(0.35, 0.58, -0.35);
  gBiogas.add(digSludge);

  const digDome = part(
    new THREE.SphereGeometry(0.76, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    M.emerald
  );
  digDome.position.set(0.35, 1.56, -0.35);
  gBiogas.add(digDome);

  const digAgitator = new THREE.Group();
  digAgitator.position.set(0.35, 0.85, -0.35);
  const digShaft = part(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 10), M.steel);
  const digBlade = part(new THREE.BoxGeometry(0.95, 0.08, 0.14), M.alloy);
  digBlade.position.y = -0.35;
  digAgitator.add(digShaft, digBlade);
  gBiogas.add(digAgitator);

  // Motogenerador / caldera de biogás CH4
  const chpBox = part(new THREE.BoxGeometry(0.72, 0.56, 0.52), M.emerald);
  chpBox.position.set(0.55, 0.34, 0.82);
  gBiogas.add(chpBox);

  // =========================================================================
  // FLUJOS DETERMINISTAS DE CORRIENTES (Vector3[])
  // =========================================================================
  const sFaenaOreo = stream(
    [
      new THREE.Vector3(-3.75, 2.15, 0.0),
      new THREE.Vector3(-2.95, 2.1, 0.18),
      new THREE.Vector3(-2.15, 2.02, 0.25),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 16, size: 7.0, parent: flowsGroup }
  );
  const sNh3Loop = stream(
    [
      new THREE.Vector3(-2.1, 1.25, -1.15),
      new THREE.Vector3(-2.1, 2.05, -0.3),
      new THREE.Vector3(2.4, 2.15, -0.55),
      new THREE.Vector3(-1.7, 1.35, -1.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 22, size: 6.5, parent: flowsGroup }
  );
  const sDesposteTunel = stream(
    [
      new THREE.Vector3(-1.25, 1.2, 0.25),
      new THREE.Vector3(0.25, 1.05, 0.2),
      new THREE.Vector3(1.8, 1.0, 0.25),
      new THREE.Vector3(3.4, 0.85, 0.55),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 20, size: 7.0, parent: flowsGroup }
  );
  const sEfluenteDaf = stream(
    [
      new THREE.Vector3(-4.4, 0.28, 0.65),
      new THREE.Vector3(-0.2, 0.24, 1.25),
      new THREE.Vector3(4.15, 0.55, 0.62),
      new THREE.Vector3(5.05, 0.95, -0.35),
    ],
    0x48627f,
    { count: 22, size: 6.0, parent: flowsGroup }
  );
  const sBiogasRetorno = stream(
    [
      new THREE.Vector3(5.1, 2.25, -0.35),
      new THREE.Vector3(1.6, 2.85, -1.15),
      new THREE.Vector3(-2.1, 1.65, -1.15),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 20, size: 6.5, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...FRIGORIFICOS_CALLOUT_META[0]!, at: (v) => v.set(-4.35, 2.38, 0.0) },
    { ...FRIGORIFICOS_CALLOUT_META[1]!, at: (v) => v.set(-5.0, 1.05, -0.95) },
    { ...FRIGORIFICOS_CALLOUT_META[2]!, at: (v) => v.set(-2.05, 2.35, 0.25) },
    { ...FRIGORIFICOS_CALLOUT_META[3]!, at: (v) => v.set(-2.1, 1.5, -1.15) },
    { ...FRIGORIFICOS_CALLOUT_META[4]!, at: (v) => v.set(0.05, 1.25, 0.15) },
    { ...FRIGORIFICOS_CALLOUT_META[5]!, at: (v) => v.set(0.87, 1.38, 0.25) },
    { ...FRIGORIFICOS_CALLOUT_META[6]!, at: (v) => v.set(2.45, 2.12, 0.1) },
    { ...FRIGORIFICOS_CALLOUT_META[7]!, at: (v) => v.set(3.5, 1.15, 0.55) },
    { ...FRIGORIFICOS_CALLOUT_META[8]!, at: (v) => v.set(4.2, 0.95, 0.62) },
    { ...FRIGORIFICOS_CALLOUT_META[9]!, at: (v) => v.set(5.1, 1.55, -0.35) },
    { ...FRIGORIFICOS_CALLOUT_META[10]!, at: (v) => v.set(5.1, 2.42, -0.35) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 3, 6, 7, 10],
    pose(thetaDeg: number, dt: number, loadFactor: number) {
      const th = mod(thetaDeg, FRIGORIFICOS_CYCLE_DEG);
      const dTheta = mod(th - prevTheta + 180, 360) - 180;
      prevTheta = th;
      const step = Math.max(0.002, (Math.abs(dTheta) / 360) * 1.4 + dt * 0.14 * loadFactor);

      // Movimiento cíclico de medias reses sobre el riel aéreo
      const railPhase = th / 360;
      for (let i = 0; i < railCarriers.length; i++) {
        const u = (railPhase + i / railCarriers.length) % 1;
        railCarriers[i]!.position.x = -0.75 + u * 1.65;
      }

      // Rotación de ventiladores evaporadores NH3 y túnel de congelación
      for (const f of evapFans) f.rotation.z = th * 5 * D2R;
      for (const tf of tunnelFans) tf.rotation.z = -th * 6 * D2R;

      // Agitador del biodigestor anaerobio
      digAgitator.rotation.y = th * 2.5 * D2R;

      sFaenaOreo.advance(step);
      sNh3Loop.advance(step * 1.15);
      sDesposteTunel.advance(step);
      sEfluenteDaf.advance(step * 0.85);
      sBiogasRetorno.advance(step * 0.9);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
