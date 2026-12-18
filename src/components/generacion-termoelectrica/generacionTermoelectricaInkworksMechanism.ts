/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Generación Termoeléctrica en Ciclo Combinado (Puerto Nuevo y Costanera, CABA):
 *   Paso 01 (term-p1-gas): Estación reguladora de gas natural (25-35 bar) y tanques de respaldo gasoil/fuel oil
 *   Paso 02 (term-p2-turbina-gas): Turbina de Gas Brayton en corte con compresor axial, cámara Dry Low NOx y generador
 *   Paso 03 (term-p3-hrsg): Caldera recuperadora HRSG multipresión en corte con chimenea y agua desmineralizada
 *   Paso 04 (term-p4-turbina-vapor): Turbina de Vapor Rankine multicuerpo AP/MP/BP en corte acoplada a generador
 *   Paso 05 (term-p5-condensacion-sadi): Condensador refrigerado por Río de la Plata y transformadores 132/220 kV al SADI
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

export const TERMO_CYCLE_DEG = 360;

export const TERMO_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Acondicionamiento de gas natural y respaldo líquido',
    short: 'Gas natural 30 bar',
    pasoId: 'term-p1-gas',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-4.5, 1.35, 0.0],
    cameraDir: [0.34, 0.48, 0.92],
    cameraRadius: 3.1,
    summary:
      'El gas natural troncal (96% de la matriz térmica argentina en 2025) atraviesa filtración coalescente, medición fiscal y regulación a 25-35 bar; tanques portuarios almacenan gasoil y fuel oil de respaldo para picos invernales.',
    inputLabel: 'Gas natural de gasoducto troncal (contrato TGS) + respaldo portuario GO/FO',
    machineAction: 'Estación de filtrado y regulación de presión (F-101) + tanques de respaldo',
    outputLabel: 'Gas combustible seco y regulado hacia quemadores Dry Low NOx',
    tempDisplay: '20-45 °C · 25-35 bar',
    tempC: 35,
  },
  {
    index: 1,
    code: '02',
    name: 'Compresión y combustión en Turbina de Gas (Brayton)',
    short: 'Turbina Gas (TG)',
    pasoId: 'term-p2-turbina-gas',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-2.0, 1.5, 0.0],
    cameraDir: [0.22, 0.48, 0.95],
    cameraRadius: 3.2,
    summary:
      'El compresor axial eleva la presión del aire filtrado (15-20:1) antes de la combustión de CH4 en quemadores Dry Low NOx (< 5-30 mg/Nm³ BAT-AEL). La expansión produce ~2/3 de la potencia del ciclo combinado y libera gases a 580 °C.',
    inputLabel: 'Gas natural (CH4) + aire filtrado comprimido (18 bar)',
    machineAction: 'Compresor axial (K-102) + Turbina de Gas Dry Low NOx en corte (R-103)',
    outputLabel: 'Potencia eléctrica TG (~2/3) + gases de escape calientes (~580 °C)',
    tempDisplay: '1.350 °C TIT -> 580 °C',
    tempC: 1350,
  },
  {
    index: 2,
    code: '03',
    name: 'Caldera recuperadora HRSG y agua desmineralizada',
    short: 'Caldera HRSG',
    pasoId: 'term-p3-hrsg',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.4, 1.85, 0.0],
    cameraDir: [0.16, 0.44, 0.96],
    cameraRadius: 3.4,
    summary:
      'Los gases de escape ceden su calor sensible a tres niveles de presión (AP/MP/BP) dentro de la caldera HRSG alimentada con agua ultrapura de ósmosis inversa y lecho mixto, saliendo por chimenea a ~95 °C.',
    inputLabel: 'Gases de escape TG (~580 °C) + agua desmineralizada (OI + lecho mixto)',
    machineAction: 'Caldera recuperadora HRSG en corte (E-201) + planta química de agua (T-202)',
    outputLabel: 'Vapor sobrecalentado AP (110 bar, 550 °C) + chimenea (~345 kg CO2/MWh)',
    tempDisplay: '580 -> 95 °C · 110 bar',
    tempC: 550,
  },
  {
    index: 3,
    code: '04',
    name: 'Expansión en Turbina de Vapor (Rankine) y generador',
    short: 'Turbina Vapor (TV)',
    pasoId: 'term-p4-turbina-vapor',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [2.65, 1.45, 0.0],
    cameraDir: [-0.08, 0.48, 0.96],
    cameraRadius: 3.15,
    summary:
      'El vapor sobrecalentado se expande en los cuerpos AP, MP y BP de la turbina de vapor, aportando ~1/3 adicional de potencia eléctrica sin quemar más combustible y llevando la eficiencia neta a 57-60,5% LHV.',
    inputLabel: 'Vapor sobrecalentado multipresión desde caldera HRSG',
    machineAction: 'Turbina de Vapor multicuerpo en corte (K-301) acoplada a generador síncrono',
    outputLabel: 'Potencia eléctrica TV (~1/3) + vapor húmedo de escape hacia condensador',
    tempDisplay: '550 -> 35 °C · η 58,5%',
    tempC: 550,
  },
  {
    index: 4,
    code: '05',
    name: 'Condensación por Río de la Plata y despacho SADI',
    short: 'Río y red 220 kV',
    pasoId: 'term-p5-condensacion-sadi',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.75, 1.4, 0.1],
    cameraDir: [-0.26, 0.48, 0.92],
    cameraRadius: 3.3,
    summary:
      'El condensador superficial refrigerado por agua del Río de la Plata cierra el ciclo de agua-vapor en vacío (0,05 bar). Los transformadores elevan a 132 y 220 kV para inyectar 3.536 MW instalados de Puerto Nuevo y Costanera al SADI.',
    inputLabel: 'Vapor de escape BP + agua de enfriamiento del Río de la Plata',
    machineAction: 'Condensador superficial (E-302) + patio de transformadores 132/220 kV (V-401)',
    outputLabel: 'Energía eléctrica neta al SADI vía Edenor y Edesur + retorno de condensado',
    tempDisplay: '35 -> 28 °C · 132/220 kV',
    tempC: 30,
  },
];

export const TERMO_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.55, 0.0],
  dir: [0.15, 0.45, 0.96],
  radius: 6.9,
  worldBox: [
    [-5.8, -0.2, -2.3],
    [6.2, 4.1, 2.5],
  ],
};

export const TERMO_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Estación gas natural (F-101)', description: 'Filtrado coalescente, medición fiscal y regulación de gas troncal a 25-35 bar.', phaseIndex: 0 },
  { n: 2, name: 'Tanques respaldo gasoil / FO', description: 'Almacenamiento portuario en Dársena E y Costanera para picos invernales.', phaseIndex: 0 },
  { n: 3, name: 'Compresor axial de aire (K-102)', description: 'Comprime aire atmosférico filtrado (relación 15-20:1) en el eje principal.', phaseIndex: 1 },
  { n: 4, name: 'Turbina Gas Dry Low NOx (R-103)', description: 'Combustión CH4 + 2 O2 -> CO2 + 2 H2O generando ~2/3 de la potencia CCGT.', phaseIndex: 1 },
  { n: 5, name: 'Caldera recuperadora HRSG (E-201)', description: 'Aprovecha gases a 580 °C en 3 niveles de presión produciendo vapor AP 110 bar.', phaseIndex: 2 },
  { n: 6, name: 'Chimenea de gases enfriados', description: 'Descarga a ~95 °C con BAT-AEL NOx < 5-30 mg/Nm³ al 15% O2 (LCP BREF).', phaseIndex: 2 },
  { n: 7, name: 'Planta agua desmineralizada (T-202)', description: 'Ósmosis inversa e intercambio iónico de lecho mixto para ciclo agua-vapor.', phaseIndex: 2 },
  { n: 8, name: 'Turbina Vapor AP/MP/BP (K-301)', description: 'Expansión en ciclo Rankine (+1/3 potencia sin combustible; η 57-60,5% LHV).', phaseIndex: 3 },
  { n: 9, name: 'Generador síncrono principal', description: 'Conversión electromecánica trifásica a 50 Hz acoplada al tren turbogrupo.', phaseIndex: 3 },
  { n: 10, name: 'Condensador Río de la Plata (E-302)', description: 'Condensación superficial en vacío (0,05 bar) con retorno de condensado.', phaseIndex: 4 },
  { n: 11, name: 'Transformadores 132/220 kV (V-401)', description: 'Elevación y despacho al SADI vía subestaciones Edenor y Edesur.', phaseIndex: 4 },
];

export function buildGeneracionTermoelectricaMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Plataforma costera sobre el Río de la Plata (Dársena E / Costanera Sur)
  const dock = part(new THREE.BoxGeometry(12.2, 0.28, 3.6), M.concrete, { edges: 35 });
  dock.position.set(0.15, -0.14, -0.35);
  root.add(dock);

  const river = part(new THREE.BoxGeometry(12.2, 0.14, 1.5), M.sea, { outline: false });
  river.position.set(0.15, -0.22, 2.2);
  root.add(river);

  // =========================================================================
  // ETAPA 01: ESTACIÓN DE GAS NATURAL + TANQUES RESPALDO LÍQUIDO (x = -4.55)
  // =========================================================================
  const gGas = new THREE.Group();
  gGas.position.set(-4.55, 0, -0.2);
  root.add(gGas);

  const gasScrubber = part(new THREE.CylinderGeometry(0.24, 0.24, 1.35, 14), M.cobalt);
  gasScrubber.position.set(-0.25, 0.8, 0.55);
  const gasManifold = part(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 12), M.alloy);
  gasManifold.rotation.z = Math.PI / 2;
  gasManifold.position.set(0.35, 0.55, 0.55);
  const tankFo = part(new THREE.CylinderGeometry(0.58, 0.58, 1.45, 18), M.steel);
  tankFo.position.set(-0.2, 0.72, -0.75);
  gGas.add(gasScrubber, gasManifold, tankFo);

  // =========================================================================
  // ETAPA 02: TURBINA DE GAS (CICLO BRAYTON) EN CORTE (x = -2.0)
  // =========================================================================
  const gTg = new THREE.Group();
  gTg.position.set(-2.0, 0, -0.15);
  root.add(gTg);

  // Pedestal turbogrupo
  const tgPed = part(new THREE.BoxGeometry(2.3, 0.42, 1.15), M.concreteDark);
  tgPed.position.set(0, 0.21, 0);
  gTg.add(tgPed);

  // Carcasa translúcida en corte
  const tgCasing = ghost(new THREE.CylinderGeometry(0.54, 0.42, 1.85, 18));
  tgCasing.rotation.z = Math.PI / 2;
  tgCasing.position.set(-0.05, 0.98, 0);
  casingsGroup.add(tgCasing);

  // Rotor compresor + turbina de gas
  const tgRotor = new THREE.Group();
  tgRotor.position.set(-0.05, 0.98, 0);
  const tgShaft = part(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 12), M.steel);
  tgShaft.rotation.z = Math.PI / 2;
  tgRotor.add(tgShaft);
  for (let i = 0; i < 6; i++) {
    const r = i < 3 ? 0.34 - i * 0.03 : 0.32 + (i - 3) * 0.05;
    const disc = part(
      new THREE.CylinderGeometry(r, r, 0.08, 14),
      i === 3 ? M.refractory : i < 3 ? M.alloy : M.copper
    );
    disc.rotation.z = Math.PI / 2;
    disc.position.x = -0.72 + i * 0.28;
    tgRotor.add(disc);
  }
  gTg.add(tgRotor);

  // Cámara de combustión anular Dry Low NOx (glow cálido)
  const dlnRing = part(new THREE.TorusGeometry(0.36, 0.09, 10, 18), M.moltenAl, { outline: false });
  dlnRing.rotation.y = Math.PI / 2;
  dlnRing.position.set(0.02, 0.98, 0);
  gTg.add(dlnRing);

  // Filtro de admisión de aire
  const airIntake = part(new THREE.BoxGeometry(0.55, 1.25, 0.85), M.ceramic);
  airIntake.position.set(-1.12, 1.15, 0);
  gTg.add(airIntake);

  // =========================================================================
  // ETAPA 03: CALDERA RECUPERADORA HRSG EN CORTE + CHIMENEA + AGUA DESMI (x = 0.4)
  // =========================================================================
  const gHrsg = new THREE.Group();
  gHrsg.position.set(0.4, 0, -0.2);
  root.add(gHrsg);

  const hrsgShell = ghost(new THREE.BoxGeometry(1.75, 2.05, 1.25));
  hrsgShell.position.set(0, 1.15, 0);
  casingsGroup.add(hrsgShell);

  // 3 bancos de haces tubulares AP / MP / BP
  const bankMats = [M.refractory, M.copper, M.cobalt];
  for (let i = 0; i < 3; i++) {
    const bank = part(new THREE.BoxGeometry(0.34, 1.65, 0.95), bankMats[i]!);
    bank.position.set(-0.52 + i * 0.52, 1.12, 0);
    gHrsg.add(bank);
    const drum = part(new THREE.CylinderGeometry(0.14, 0.14, 1.1, 12), M.steel);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(-0.52 + i * 0.52, 2.32, 0);
    gHrsg.add(drum);
  }

  // Chimenea vertical
  const stack = part(new THREE.CylinderGeometry(0.24, 0.3, 1.75, 16), M.alloy);
  stack.position.set(0.62, 2.95, 0);
  gHrsg.add(stack);

  // Planta de agua desmineralizada (atrás de la HRSG)
  const desmi1 = part(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 14), M.cobalt);
  desmi1.position.set(-0.3, 0.58, -1.15);
  const desmi2 = part(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 14), M.emerald);
  desmi2.position.set(0.28, 0.58, -1.15);
  gHrsg.add(desmi1, desmi2);

  // =========================================================================
  // ETAPA 04: TURBINA DE VAPOR (RANKINE) EN CORTE + GENERADOR SÍNCRONO (x = 2.65)
  // =========================================================================
  const gTv = new THREE.Group();
  gTv.position.set(2.65, 0, -0.15);
  root.add(gTv);

  const tvPed = part(new THREE.BoxGeometry(2.1, 0.42, 1.1), M.concreteDark);
  tvPed.position.set(0, 0.21, 0);
  gTv.add(tvPed);

  const tvCasing = ghost(new THREE.CylinderGeometry(0.35, 0.56, 1.35, 18));
  tvCasing.rotation.z = Math.PI / 2;
  tvCasing.position.set(-0.28, 0.98, 0);
  casingsGroup.add(tvCasing);

  const tvRotor = new THREE.Group();
  tvRotor.position.set(-0.28, 0.98, 0);
  const tvShaft = part(new THREE.CylinderGeometry(0.09, 0.09, 1.45, 12), M.steel);
  tvShaft.rotation.z = Math.PI / 2;
  tvRotor.add(tvShaft);
  for (let i = 0; i < 4; i++) {
    const r = 0.22 + i * 0.08;
    const wheel = part(new THREE.CylinderGeometry(r, r, 0.09, 14), M.emerald);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.x = -0.45 + i * 0.3;
    tvRotor.add(wheel);
  }
  gTv.add(tvRotor);

  // Generador síncrono acoplado
  const gen = part(new THREE.CylinderGeometry(0.42, 0.42, 0.78, 16), M.cobalt);
  gen.rotation.z = Math.PI / 2;
  gen.position.set(0.75, 0.98, 0);
  gTv.add(gen);

  // =========================================================================
  // ETAPA 05: CONDENSADOR RÍO DE LA PLATA + TRANSFORMADORES SADI (x = 4.75)
  // =========================================================================
  const gSadi = new THREE.Group();
  gSadi.position.set(4.75, 0, 0);
  root.add(gSadi);

  // Condensador superficial junto al río
  const condBody = part(new THREE.BoxGeometry(1.15, 0.85, 0.85), M.alloy);
  condBody.position.set(-0.65, 0.55, 0.78);
  const intakePipe = part(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 12), M.cobalt);
  intakePipe.rotation.x = Math.PI / 2;
  intakePipe.position.set(-0.85, 0.22, 1.65);
  const outletPipe = part(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 12), M.ochreBath);
  outletPipe.rotation.x = Math.PI / 2;
  outletPipe.position.set(-0.4, 0.22, 1.65);
  gSadi.add(condBody, intakePipe, outletPipe);

  // Transformadores elevadores 132/220 kV + pórtico SADI
  for (const tz of [-0.85, -0.05]) {
    const tr = part(new THREE.BoxGeometry(0.68, 0.82, 0.52), M.steel);
    tr.position.set(0.45, 0.5, tz);
    gSadi.add(tr);
    for (const bx of [-0.18, 0, 0.18]) {
      const bush = part(new THREE.CylinderGeometry(0.035, 0.05, 0.48, 8), M.ceramic);
      bush.position.set(0.45 + bx, 1.12, tz);
      gSadi.add(bush);
    }
  }
  // Torre pórtico de salida al SADI
  const pylonL = part(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.dark);
  pylonL.position.set(1.05, 1.15, -1.05);
  const pylonR = part(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.dark);
  pylonR.position.set(1.05, 1.15, 0.15);
  const beam = part(new THREE.BoxGeometry(0.12, 0.12, 1.35), M.dark);
  beam.position.set(1.05, 2.25, -0.45);
  gSadi.add(pylonL, pylonR, beam);

  // =========================================================================
  // FLUJOS DE PARTÍCULAS DETERMINISTAS
  // =========================================================================
  const sGas = stream(
    [
      new THREE.Vector3(-4.8, 0.55, 0.35),
      new THREE.Vector3(-3.5, 0.55, 0.35),
      new THREE.Vector3(-2.0, 0.98, -0.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 16, size: 7.0, parent: flowsGroup }
  );
  const sExhaust = stream(
    [
      new THREE.Vector3(-1.1, 0.98, -0.15),
      new THREE.Vector3(-0.3, 1.05, -0.2),
      new THREE.Vector3(1.02, 1.5, -0.2),
      new THREE.Vector3(1.02, 3.8, -0.2),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 22, size: 7.5, parent: flowsGroup }
  );
  const sSteam = stream(
    [
      new THREE.Vector3(0.4, 2.35, -0.2),
      new THREE.Vector3(1.65, 2.35, -0.15),
      new THREE.Vector3(2.35, 1.45, -0.15),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 18, size: 7.0, parent: flowsGroup }
  );
  const sCondensate = stream(
    [
      new THREE.Vector3(4.1, 0.55, 0.78),
      new THREE.Vector3(2.2, 0.3, 0.85),
      new THREE.Vector3(0.4, 0.55, -1.15),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 18, size: 6.5, parent: flowsGroup }
  );
  const sGrid = stream(
    [
      new THREE.Vector3(3.4, 1.25, -0.15),
      new THREE.Vector3(5.2, 1.35, -0.45),
      new THREE.Vector3(5.8, 2.25, -0.45),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 16, size: 6.5, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...TERMO_CALLOUT_META[0]!, at: (v) => v.set(-4.8, 1.55, 0.35) },
    { ...TERMO_CALLOUT_META[1]!, at: (v) => v.set(-4.75, 1.55, -0.95) },
    { ...TERMO_CALLOUT_META[2]!, at: (v) => v.set(-2.6, 1.65, -0.15) },
    { ...TERMO_CALLOUT_META[3]!, at: (v) => v.set(-1.7, 1.65, -0.15) },
    { ...TERMO_CALLOUT_META[4]!, at: (v) => v.set(0.1, 2.45, -0.2) },
    { ...TERMO_CALLOUT_META[5]!, at: (v) => v.set(1.02, 3.85, -0.2) },
    { ...TERMO_CALLOUT_META[6]!, at: (v) => v.set(0.4, 1.25, -1.35) },
    { ...TERMO_CALLOUT_META[7]!, at: (v) => v.set(2.35, 1.65, -0.15) },
    { ...TERMO_CALLOUT_META[8]!, at: (v) => v.set(3.4, 1.55, -0.15) },
    { ...TERMO_CALLOUT_META[9]!, at: (v) => v.set(4.1, 1.15, 0.78) },
    { ...TERMO_CALLOUT_META[10]!, at: (v) => v.set(5.6, 2.35, -0.45) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 4, 5, 8, 11],
    pose(thetaDeg: number, dt: number, loadFactor: number) {
      const th = mod(thetaDeg, TERMO_CYCLE_DEG);
      const dTheta = mod(th - prevTheta + 180, 360) - 180;
      prevTheta = th;
      const step = Math.max(0.002, (Math.abs(dTheta) / 360) * 1.4 + dt * 0.16 * loadFactor);

      // Rotación rápida de turbinas Brayton y Rankine sobre su eje X
      tgRotor.rotation.x = th * 8 * D2R;
      tvRotor.rotation.x = th * 6 * D2R;

      sGas.advance(step);
      sExhaust.advance(step * 1.2);
      sSteam.advance(step * 1.1);
      sCondensate.advance(step * 0.8);
      sGrid.advance(step * 1.3);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
