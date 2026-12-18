/**
 * Mecanismo 3D interactivo (Inkworks-Atlas) para Bebidas Analcohólicas y Embotellado Industrial (Planta Alcorta, CABA):
 *   Paso 01 (beb-p1-agua): Tratamiento y purificación de agua (carbón activado, ósmosis inversa y UV)
 *   Paso 02 (beb-p2-jarabe): Disolutor de jarabe simple, pasteurizador HTST y tanque jarabe terminado
 *   Paso 03 (beb-p3-carbonatacion): Enfriador-desaireador y carbonatador isobárico en corte con CO2 (2-4 °C, 4,5 bar)
 *   Paso 04 (beb-p4-soplado-llenado): Horno IR + sopladora PET y carrusel llenador isobárico con tapado
 *   Paso 05 (beb-p5-empaque-cip): Paletizado, estación CIP con reciclo cerrado y planta biológica de efluentes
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

export const BEBIDAS_CYCLE_DEG = 360;

export const BEBIDAS_PHASES: ProcessPhaseDef3D[] = [
  {
    index: 0,
    code: '01',
    name: 'Tratamiento y purificación de agua de proceso',
    short: 'Agua + OI',
    pasoId: 'beb-p1-agua',
    startDeg: 0,
    endDeg: 72,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [-4.4, 1.4, 0.0],
    cameraDir: [0.32, 0.48, 0.92],
    cameraRadius: 3.1,
    summary:
      'El agua de red municipal (AySA en Planta Alcorta) atraviesa filtros multimedia, columnas de carbón activado para remover cloro libre, membranas de ósmosis inversa y esterilización UV antes de entrar a jarabería y dilución.',
    inputLabel: 'Agua de red municipal + carbón activado y membranas OI',
    machineAction: 'Columnas de carbón activado y rack de ósmosis inversa (F-101)',
    outputLabel: 'Agua purificada grado bebida (0,90 m³/m³) hacia jarabería y mezcla',
    tempDisplay: '15-22 °C · 3,5 bar',
    tempC: 20,
  },
  {
    index: 1,
    code: '02',
    name: 'Jarabe simple, pasteurización y jarabe terminado',
    short: 'Jarabería HTST',
    pasoId: 'beb-p2-jarabe',
    startDeg: 72,
    endDeg: 144,
    color: ATLAS_PHASE_HUES.ochre,
    cameraTarget: [-2.1, 1.5, 0.0],
    cameraDir: [0.24, 0.46, 0.94],
    cameraRadius: 3.1,
    summary:
      'Azúcar refinado o JMAF se disuelve en tanques agitados de acero inoxidable 316L (60-65 °Brix), se pasteuriza en intercambiador de placas regenerativo a 85 °C y se estandariza con concentrados y acidulantes en sala de jarabe terminado.',
    inputLabel: 'Agua tratada + azúcar/JMAF + concentrados y acidulantes',
    machineAction: 'Disolutor agitado (R-102) + pasteurizador de placas HTST (E-103) + tanque (T-104)',
    outputLabel: 'Jarabe terminado estandarizado a 20 °C bajo control de °Brix y pH',
    tempDisplay: '85 -> 20 °C · HTST',
    tempC: 85,
  },
  {
    index: 2,
    code: '03',
    name: 'Desaireación, enfriamiento y carbonatación isobárica',
    short: 'Carbonatación CO2',
    pasoId: 'beb-p3-carbonatacion',
    startDeg: 144,
    endDeg: 216,
    color: ATLAS_PHASE_HUES.cobalt,
    cameraTarget: [0.2, 1.6, 0.0],
    cameraDir: [0.18, 0.46, 0.96],
    cameraRadius: 3.15,
    summary:
      'La mezcla proporcionada agua-jarabe se desairea al vacío, se enfría con glicol hasta 2-4 °C y absorbe CO2 grado alimenticio (>99,9%) en el carbonatador isobárico a 3,5-5,0 bar formando ácido carbónico en equilibrio.',
    inputLabel: 'Jarabe terminado + agua purificada + CO2 criogénico (>99,9%)',
    machineAction: 'Enfriador-desaireador (E-201) + torre carbonatadora isobárica en corte (C-202)',
    outputLabel: 'Bebida carbonatada fría presurizada (2-4 °C, 4,5 bar)',
    tempDisplay: '2-4 °C · 3,5-5,0 bar',
    tempC: 3,
  },
  {
    index: 3,
    code: '04',
    name: 'Soplado PET de alta presión y llenado isobárico',
    short: 'Soplado y llenado',
    pasoId: 'beb-p4-soplado-llenado',
    startDeg: 216,
    endDeg: 288,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [2.5, 1.45, 0.0],
    cameraDir: [-0.08, 0.48, 0.96],
    cameraRadius: 3.15,
    summary:
      'Las preformas PET se acondicionan por infrarrojo (~105 °C) y se moldean por estirado-soplado a 25-40 bar; de inmediato pasan a la llenadora rotativa isobárica con contrapresión de CO2 para evitar espuma, tapado e inspección.',
    inputLabel: 'Bebida carbonatada fría (4 °C) + preformas PET + aire 35 bar',
    machineAction: 'Sopladora rotativa PET (K-301) + carrusel llenador isobárico (V-302)',
    outputLabel: 'Botellas llenas, tapadas y codificadas listas para empaque',
    tempDisplay: '4 °C llenado / 105 °C PET',
    tempC: 4,
  },
  {
    index: 4,
    code: '05',
    name: 'Empaque, limpieza CIP y tratamiento de efluentes',
    short: 'Empaque y CIP',
    pasoId: 'beb-p5-empaque-cip',
    startDeg: 288,
    endDeg: 360,
    color: ATLAS_PHASE_HUES.emerald,
    cameraTarget: [4.65, 1.4, 0.0],
    cameraDir: [-0.26, 0.48, 0.92],
    cameraRadius: 3.2,
    summary:
      'Los packs termocontraíbles se paletizan para distribución urbana en AMBA. En paralelo, la estación CIP recupera soluciones alcalinas (NaOH) en circuito cerrado y la planta de efluentes mantiene descargas en el rango BAT-AEPL (0,08-0,20 m³/hL).',
    inputLabel: 'Envases llenos + purgas de enjuague CIP con trazas de jarabe',
    machineAction: 'Paletizador de despacho + estación CIP recuperativa y reactor biológico (T-401)',
    outputLabel: 'Bebida paletizada + efluente depurado (0,08-0,20 m³/hL, FDM BREF)',
    tempDisplay: '20-80 °C CIP · 0,022 MWh/hL',
    tempC: 75,
  },
];

export const BEBIDAS_OVERVIEW_CAMERA: OverviewCameraDef3D = {
  target: [0.15, 1.45, 0.0],
  dir: [0.16, 0.46, 0.96],
  radius: 6.7,
  worldBox: [
    [-5.8, 0.0, -2.2],
    [6.1, 3.4, 2.2],
  ],
};

export const BEBIDAS_CALLOUT_META: readonly AnatomyCalloutMeta[] = [
  { n: 1, name: 'Carbón activado y OI (F-101)', description: 'Purificación de agua municipal AySA por carbón activado y membranas OI.', phaseIndex: 0 },
  { n: 2, name: 'Esterilización UV en línea', description: 'Agua grado bebida libre de cloro residual y estable microbiológicamente.', phaseIndex: 0 },
  { n: 3, name: 'Disolutor jarabe simple (R-102)', description: 'Disolución agitada de azúcar o JMAF a 60-65 °Brix en inox 316L.', phaseIndex: 1 },
  { n: 4, name: 'Pasteurizador placas HTST (E-103)', description: 'Pasteurización rápida 85 -> 20 °C con recuperación térmica regenerativa.', phaseIndex: 1 },
  { n: 5, name: 'Tanque jarabe terminado (T-104)', description: 'Dosificación de concentrados, saborizantes y acidulantes bajo control °Brix.', phaseIndex: 1 },
  { n: 6, name: 'Carbonatador isobárico (C-202)', description: 'Equilibrio CO2(g) + H2O <-> H2CO3 a 2-4 °C y 3,5-5,0 bar en corte.', phaseIndex: 2 },
  { n: 7, name: 'Tanque CO2 criogénico (>99,9%)', description: 'Abastecimiento de CO2 grado alimenticio presurizado al saturador.', phaseIndex: 2 },
  { n: 8, name: 'Sopladora PET alta presión (K-301)', description: 'Horno infrarrojo a 105 °C y estirado-soplado de preformas PET a 35 bar.', phaseIndex: 3 },
  { n: 9, name: 'Llenadora isobárica (V-302)', description: 'Llenado rotativo bajo contrapresión de CO2 sin espuma, tapado e inspección.', phaseIndex: 3 },
  { n: 10, name: 'Despacho paletizado AMBA', description: 'Packs termocontraíbles y logística urbana desde Planta Alcorta (Comuna 4).', phaseIndex: 4 },
  { n: 11, name: 'Estación CIP y efluentes (T-401)', description: 'Reciclo de NaOH y tratamiento biológico (0,08-0,20 m³/hL FDM BREF).', phaseIndex: 4 },
];

export function buildBebidasAnalcoholicasMechanism(kit: InkworksKit): MechanismModel3D {
  const { THREE, M, part, ghost, stream } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const casingsGroup = new THREE.Group();
  const flowsGroup = new THREE.Group();
  root.add(casingsGroup, flowsGroup);

  // Base industrial porcelana / hormigón de planta embotelladora
  const slab = part(new THREE.BoxGeometry(12.2, 0.24, 4.4), M.concrete, { edges: 35 });
  slab.position.set(0.15, -0.12, 0);
  root.add(slab);

  // =========================================================================
  // ETAPA 01: FILTROS CARBÓN ACTIVADO + ÓSMOSIS INVERSA (x = -4.5)
  // =========================================================================
  const gAgua = new THREE.Group();
  gAgua.position.set(-4.5, 0, 0);
  root.add(gAgua);

  for (const offsetZ of [-0.55, 0.55]) {
    const col = part(new THREE.CylinderGeometry(0.36, 0.36, 1.85, 16), M.cobalt);
    col.position.set(-0.35, 1.05, offsetZ);
    gAgua.add(col);
    const cap = part(new THREE.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.steel);
    cap.position.set(-0.35, 1.97, offsetZ);
    gAgua.add(cap);
  }
  // Rack de tubos horizontales de ósmosis inversa + lámpara UV
  for (let i = 0; i < 3; i++) {
    const roTube = part(new THREE.CylinderGeometry(0.14, 0.14, 1.25, 14), M.alloy);
    roTube.rotation.z = Math.PI / 2;
    roTube.position.set(0.55, 0.55 + i * 0.42, 0);
    gAgua.add(roTube);
  }
  const uvReactor = part(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 12), M.glassEmerald);
  uvReactor.position.set(0.55, 2.0, 0);
  gAgua.add(uvReactor);

  // =========================================================================
  // ETAPA 02: JARABERÍA — DISOLUTOR + PASTEURIZADOR HTST + TANQUE TERMINADO (x = -2.1)
  // =========================================================================
  const gJarabe = new THREE.Group();
  gJarabe.position.set(-2.1, 0, 0);
  root.add(gJarabe);

  const disolutorShell = ghost(new THREE.CylinderGeometry(0.54, 0.54, 1.7, 18));
  disolutorShell.position.set(-0.45, 1.05, -0.3);
  casingsGroup.add(disolutorShell);
  const disolutorLiquid = part(new THREE.CylinderGeometry(0.47, 0.47, 1.05, 16), M.ochreBath, { outline: false });
  disolutorLiquid.position.set(-0.45, 0.72, -0.3);
  gJarabe.add(disolutorLiquid);

  // Agitador rotativo de jarabe
  const agitator = new THREE.Group();
  agitator.position.set(-0.45, 1.1, -0.3);
  const shaft = part(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 10), M.steel);
  const blade1 = part(new THREE.BoxGeometry(0.7, 0.08, 0.12), M.alloy);
  blade1.position.y = -0.55;
  const blade2 = part(new THREE.BoxGeometry(0.12, 0.08, 0.7), M.alloy);
  blade2.position.y = -0.55;
  agitator.add(shaft, blade1, blade2);
  gJarabe.add(agitator);

  // Pasteurizador de placas HTST
  const htstFrame = part(new THREE.BoxGeometry(0.75, 0.95, 0.48), M.copper);
  htstFrame.position.set(0.35, 0.65, 0.55);
  gJarabe.add(htstFrame);

  // Tanque jarabe terminado
  const tankTerm = part(new THREE.CylinderGeometry(0.42, 0.42, 1.85, 16), M.alloy);
  tankTerm.position.set(0.55, 1.05, -0.45);
  gJarabe.add(tankTerm);

  // =========================================================================
  // ETAPA 03: ENFRIADOR-DESAIREADOR + CARBONATADOR ISOBÁRICO EN CORTE + CO2 (x = 0.2)
  // =========================================================================
  const gCarb = new THREE.Group();
  gCarb.position.set(0.2, 0, 0);
  root.add(gCarb);

  // Tanque criogénico de CO2 (vertical atrás)
  const co2Tank = part(new THREE.CylinderGeometry(0.38, 0.38, 2.35, 16), M.ceramic);
  co2Tank.position.set(-0.4, 1.28, -0.85);
  gCarb.add(co2Tank);
  const co2Cap = part(new THREE.SphereGeometry(0.38, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.cobalt);
  co2Cap.position.set(-0.4, 2.45, -0.85);
  gCarb.add(co2Cap);

  // Torre carbonatadora isobárica en corte
  const carbOuter = ghost(new THREE.CylinderGeometry(0.52, 0.52, 2.2, 18));
  carbOuter.position.set(0.2, 1.28, 0.2);
  casingsGroup.add(carbOuter);
  const carbCore = part(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 16), M.cobalt, { outline: false });
  carbCore.position.set(0.2, 0.85, 0.2);
  gCarb.add(carbCore);
  for (let i = 0; i < 3; i++) {
    const tray = part(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 16), M.steel);
    tray.position.set(0.2, 1.55 + i * 0.28, 0.2);
    gCarb.add(tray);
  }

  // =========================================================================
  // ETAPA 04: SOPLADORA PET + LLENADORA ISOBÁRICA ROTATIVA (x = 2.5)
  // =========================================================================
  const gLlenado = new THREE.Group();
  gLlenado.position.set(2.5, 0, 0);
  root.add(gLlenado);

  // Horno IR + sopladora PET
  const irOven = part(new THREE.BoxGeometry(0.85, 0.85, 0.65), M.refractory);
  irOven.position.set(-0.55, 0.65, -0.6);
  gLlenado.add(irOven);

  const blowerWheel = new THREE.Group();
  blowerWheel.position.set(-0.45, 0.85, 0.35);
  const blowerDrum = part(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 16), M.steel);
  blowerWheel.add(blowerDrum);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mold = part(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 10), M.alloy);
    mold.position.set(Math.cos(a) * 0.42, 0.3, Math.sin(a) * 0.42);
    blowerWheel.add(mold);
  }
  gLlenado.add(blowerWheel);

  // Carrusel llenador isobárico
  const fillerCarousel = new THREE.Group();
  fillerCarousel.position.set(0.6, 0.95, 0.15);
  const fillerBowl = part(new THREE.CylinderGeometry(0.68, 0.68, 0.32, 18), M.alloy);
  fillerBowl.position.y = 0.6;
  const fillerBase = part(new THREE.CylinderGeometry(0.62, 0.62, 0.35, 18), M.steel);
  fillerBase.position.y = -0.55;
  const fillerCol = part(new THREE.CylinderGeometry(0.18, 0.18, 1.1, 14), M.cobalt);
  fillerCarousel.add(fillerBowl, fillerBase, fillerCol);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bottle = part(new THREE.CylinderGeometry(0.06, 0.075, 0.42, 10), M.glassEmerald);
    bottle.position.set(Math.cos(a) * 0.5, -0.1, Math.sin(a) * 0.5);
    fillerCarousel.add(bottle);
  }
  gLlenado.add(fillerCarousel);

  // =========================================================================
  // ETAPA 05: PALETIZADO + ESTACIÓN CIP Y REACTOR DE EFLUENTES (x = 4.65)
  // =========================================================================
  const gFinal = new THREE.Group();
  gFinal.position.set(4.65, 0, 0);
  root.add(gFinal);

  // Cinta transportadora + pallets de packs
  const belt = part(new THREE.BoxGeometry(1.5, 0.16, 0.62), M.dark);
  belt.position.set(-0.15, 0.45, 0.65);
  gFinal.add(belt);
  for (let i = 0; i < 2; i++) {
    const pack = part(new THREE.BoxGeometry(0.48, 0.44, 0.44), M.emerald);
    pack.position.set(-0.4 + i * 0.68, 0.78, 0.65);
    gFinal.add(pack);
  }

  // Estación CIP (2 tanques inox) + reactor biológico de efluentes
  const cipNaoh = part(new THREE.CylinderGeometry(0.32, 0.32, 1.55, 14), M.steel);
  cipNaoh.position.set(-0.35, 0.9, -0.75);
  const cipAcid = part(new THREE.CylinderGeometry(0.32, 0.32, 1.55, 14), M.alloy);
  cipAcid.position.set(0.4, 0.9, -0.75);
  const efluenteTank = part(new THREE.CylinderGeometry(0.55, 0.55, 1.05, 18), M.cobalt);
  efluenteTank.position.set(0.65, 0.62, 0.35);
  gFinal.add(cipNaoh, cipAcid, efluenteTank);

  // =========================================================================
  // FLUJOS DE PARTÍCULAS DETERMINISTAS
  // =========================================================================
  const sAguaJarabe = stream(
    [
      new THREE.Vector3(-3.95, 2.0, 0.0),
      new THREE.Vector3(-3.2, 2.0, -0.3),
      new THREE.Vector3(-2.55, 1.85, -0.3),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 16, size: 7.0, parent: flowsGroup }
  );
  const sJarabeCarb = stream(
    [
      new THREE.Vector3(-1.55, 1.4, -0.45),
      new THREE.Vector3(-0.7, 1.4, -0.1),
      new THREE.Vector3(0.2, 1.9, 0.2),
    ],
    ATLAS_PHASE_HUES.ochre,
    { count: 16, size: 7.0, parent: flowsGroup }
  );
  const sCo2 = stream(
    [
      new THREE.Vector3(-0.2, 1.1, -0.85),
      new THREE.Vector3(0.2, 0.55, 0.2),
      new THREE.Vector3(0.2, 2.1, 0.2),
    ],
    ATLAS_PHASE_HUES.cobalt,
    { count: 18, size: 6.5, parent: flowsGroup }
  );
  const sBebidaLlenado = stream(
    [
      new THREE.Vector3(0.7, 0.9, 0.2),
      new THREE.Vector3(1.8, 0.9, 0.2),
      new THREE.Vector3(3.1, 1.4, 0.15),
    ],
    ATLAS_PHASE_HUES.emerald,
    { count: 18, size: 7.0, parent: flowsGroup }
  );
  const sCipReciclo = stream(
    [
      new THREE.Vector3(4.3, 1.75, -0.75),
      new THREE.Vector3(1.6, 2.75, -0.9),
      new THREE.Vector3(-1.55, 2.25, -0.45),
    ],
    0x48627f,
    { count: 20, size: 6.0, parent: flowsGroup }
  );

  const callouts: CalloutAnchorDef[] = [
    { ...BEBIDAS_CALLOUT_META[0]!, at: (v) => v.set(-4.85, 2.15, 0.55) },
    { ...BEBIDAS_CALLOUT_META[1]!, at: (v) => v.set(-3.95, 2.35, 0.0) },
    { ...BEBIDAS_CALLOUT_META[2]!, at: (v) => v.set(-2.55, 2.0, -0.3) },
    { ...BEBIDAS_CALLOUT_META[3]!, at: (v) => v.set(-1.75, 1.25, 0.55) },
    { ...BEBIDAS_CALLOUT_META[4]!, at: (v) => v.set(-1.55, 2.15, -0.45) },
    { ...BEBIDAS_CALLOUT_META[5]!, at: (v) => v.set(0.4, 2.45, 0.2) },
    { ...BEBIDAS_CALLOUT_META[6]!, at: (v) => v.set(-0.2, 2.75, -0.85) },
    { ...BEBIDAS_CALLOUT_META[7]!, at: (v) => v.set(2.05, 1.45, 0.35) },
    { ...BEBIDAS_CALLOUT_META[8]!, at: (v) => v.set(3.1, 1.75, 0.15) },
    { ...BEBIDAS_CALLOUT_META[9]!, at: (v) => v.set(4.5, 1.15, 0.65) },
    { ...BEBIDAS_CALLOUT_META[10]!, at: (v) => v.set(5.3, 1.35, -0.45) },
  ];

  let prevTheta = 0;

  return {
    root,
    callouts,
    compactCalloutIds: [1, 3, 6, 9, 11],
    pose(thetaDeg: number, dt: number, loadFactor: number) {
      const th = mod(thetaDeg, BEBIDAS_CYCLE_DEG);
      const dTheta = mod(th - prevTheta + 180, 360) - 180;
      prevTheta = th;
      const step = Math.max(0.002, (Math.abs(dTheta) / 360) * 1.4 + dt * 0.14 * loadFactor);

      agitator.rotation.y = th * 4 * D2R;
      blowerWheel.rotation.y = -th * 3 * D2R;
      fillerCarousel.rotation.y = th * 2.5 * D2R;

      sAguaJarabe.advance(step);
      sJarabeCarb.advance(step);
      sCo2.advance(step * 1.25);
      sBebidaLlenado.advance(step);
      sCipReciclo.advance(step * 0.75);
    },
    setLayer(key, visible) {
      if (key === 'casings') casingsGroup.visible = visible;
      if (key === 'flows') flowsGroup.visible = visible;
    },
  };
}
