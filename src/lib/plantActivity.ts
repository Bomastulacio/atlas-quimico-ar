import type { Planta, Producto } from '@/schemas';
import { shortChainLabel } from './chainLabels';

export interface PlantLocalActivity {
  /** Etiqueta breve para el pin del mapa real y chips (ej. "Crudo · OTP", "Gas · CPF", "Cloro-PVC") */
  badge: string;
  /** Qué opera concretamente esta planta en esta localidad (solo hechos verificados) */
  summary: string;
  /** True solo si el boceto 3D interactivo de la cadena modela directamente esta tecnología/planta */
  hasExact3D: boolean;
  /** Proceso específico preferido para enlazar al PFD cuando la cadena tiene múltiples rutas */
  preferredProcesoId?: string;
}

const PRODUCTS_WITH_3D = new Set<string>([
  'aluminio',
  'algodon',
  'metanol',
  'polipropileno',
  'bioetanol-maiz',
  'bioetanol-cana',
  'soda-solvay',
  'cal-industrial',
  'oro-plata',
  'celulosa-kraft',
  'glp-gas-natural',
  'sal-industrial',
  'cemento-clinker',
  'citricos-limoneno',
  'resina-colofonia',
  'tanino-quebracho',
  'aceite-oliva',
  'farmoquimica-ifa',
  'galvanizado-caliente',
  'acido-sulfurico-fosfatados',
  'vidrio-industrial',
  'rendering-sebo-oleoquimica',
  'malteria-cerveceria',
  'lacteos-leche-polvo',
  'azucar-cana-cogeneracion',
  'yerba-mate-te',
  'bebidas-analcoholicas',
  'generacion-termoelectrica',
  'frigorificos-carnes',
  'pinturas-recubrimientos',
  'vitivinicultura-mosto-tartarico',
  'pesca-harina-aceite-omega3',
  'lana-lanolina',
  'ferroaleaciones-carburo-calcio',
  'arroz-cogeneracion',
  'quimica-rio-tercero',
  'jugos-alto-valle-aromas',
  'boratos-acido-borico',
  'mani-aceite-cogeneracion',
  'textil-tintoreria-acabado',
  'ciclo-nuclear-quimico',
]);

export function getPlantLocalActivity(
  planta: Pick<Planta, 'planta_id' | 'nombre' | 'localidad' | 'producto_id'>,
  producto?: Producto | null
): PlantLocalActivity {
  const id = planta.planta_id;
  const n = planta.nombre.toLowerCase();

  // Polo energético Vaca Muerta (Añelo / Confluencia), Midstream Cerri y Cuenca Austral
  const isGlp = planta.producto_id === 'glp-gas-natural';
  if (id === 'vista-bajada-del-palo-oeste-anelo' || (isGlp && n.includes('(otp)'))) {
    return {
      badge: 'Crudo · OTP',
      summary:
        'Planta de tratamiento de crudo no convencional (OTP) en Vaca Muerta: separación, deshidratación y estabilización de crudo antes de despacho por oleoducto.',
      hasExact3D: false,
      preferredProcesoId: 'glp-tratamiento-crudo-vaca-muerta',
    };
  }
  if (id === 'ypf-loma-campana-anelo' || (isGlp && (n.includes('(ptc)') || n.includes('tratamiento de crudo')))) {
    return {
      badge: 'Crudo · PTC',
      summary:
        'Planta de tratamiento de crudo no convencional (PTC) en Loma Campana: acondicionamiento y estabilización de shale oil y gas asociado.',
      hasExact3D: false,
      preferredProcesoId: 'glp-tratamiento-crudo-vaca-muerta',
    };
  }
  if (id === 'tgs-tratayen-anelo' || (isGlp && (n.includes('tratayén') || n.includes('tratayen')))) {
    return {
      badge: 'Gas · Acondic.',
      summary:
        'Planta midstream de acondicionamiento de gas natural en Vaca Muerta previa a la inyección en gasoductos troncales.',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'tecpetrol-fortin-de-piedra-anelo' || (isGlp && n.includes('fortín de piedra'))) {
    return {
      badge: 'Gas · CPF',
      summary:
        'Planta central de procesamiento de gas no convencional (CPF) en Fortín de Piedra para acondicionamiento a especificación de transporte.',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'pluspetrol-la-calera-anelo') {
    return {
      badge: 'Gas · CPF',
      summary:
        'Planta central de procesamiento de gas natural y condensados (CPF) en el bloque La Calera (Vaca Muerta).',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'shell-sierras-blancas-anelo' || (isGlp && n.includes('sierras blancas'))) {
    return {
      badge: 'Crudo/Gas · CPF',
      summary:
        'Planta central de procesamiento de hidrocarburos no convencionales (CPF) en Sierras Blancas (Vaca Muerta).',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'mega-loma-la-lata' || (isGlp && n.includes('loma la lata'))) {
    return {
      badge: 'Gas · Separadora',
      summary:
        'Planta separadora de componentes ricos del gas natural neuquino (etano, propano, butano y gasolina natural) enviados por poliducto a Bahía Blanca.',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'tgs-complejo-cerri' || (isGlp && n.includes('cerri'))) {
    return {
      badge: 'Gas · NGL/GLP',
      summary:
        'Complejo procesador criogénico de gas natural y terminal Puerto Galván: recuperación y fraccionamiento de etano, propano, butano y gasolina natural.',
      hasExact3D: false,
      preferredProcesoId: 'glp-acondicionamiento-vaca-muerta',
    };
  }
  if (id === 'totalenergies-rio-cullen-tdf' || (isGlp && (n.includes('río cullen') || n.includes('rio cullen')))) {
    return {
      badge: 'Gas y GLP',
      summary:
        'Complejo terrestre de tratamiento de gas húmedo y fraccionamiento criogénico de GLP de Cuenca Marina Austral 1.',
      hasExact3D: true,
      preferredProcesoId: 'glp-fraccionamiento-austral',
    };
  }

  // Petroquímica (Bahía Blanca, Ensenada, PGSM, Zárate, Campana, Dock Sud)
  const isPetro = planta.producto_id === 'petroquimica';
  if (id === 'unipar-indupa-bahia-blanca' || (isPetro && n.includes('unipar'))) {
    return {
      badge: 'Cloro-PVC',
      summary:
        'Complejo cloro-álcali con celdas de membrana y síntesis integrada de cloro, soda cáustica, EDC, MVC y PVC.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-cloro-alcali-pvc',
    };
  }
  if (id === 'dow-polo-bahia-blanca' || (isPetro && n.includes('dow'))) {
    return {
      badge: 'Etileno / PE',
      summary:
        'Complejo petroquímico con 2 crackers de etileno a partir de etano y 4 plantas de polietileno (LDPE, LLDPE y HDPE).',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-steam-cracking-polietileno',
    };
  }
  if (id === 'ypf-cie-ensenada' || (isPetro && n.includes('cie'))) {
    return {
      badge: 'BTX Ensenada',
      summary:
        'Complejo Industrial Ensenada: reformado catalítico de nafta y extracción de aromáticos BTX (benceno, tolueno, xilenos) y solventes.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-reformado-btx-ensenada',
    };
  }
  if (id === 'pampa-pgsm-petroquimica' || (isPetro && (n.includes('puerto general san mart') || n.includes('pgsm')))) {
    return {
      badge: 'Estireno / SBR',
      summary:
        'Complejo petroquímico en Puerto General San Martín: producción de estireno monómero, etilbenceno, caucho sintético SBR y aromáticos.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-estireno-poliestireno-sbr',
    };
  }
  if (id === 'pampa-zarate-poliestireno' || (isPetro && (n.includes('zárate') || n.includes('zarate')))) {
    return {
      badge: 'Poliestireno',
      summary:
        'Planta petroquímica de polimerización de estireno a poliestireno cristal y de alto impacto.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-estireno-poliestireno-sbr',
    };
  }
  if (id === 'pae-axion-refineria-campana' || (isPetro && (n.includes('refinería campana') || n.includes('refineria campana')))) {
    return {
      badge: 'Refinación · AXION',
      summary:
        'Refinería de conversión total de Pan American Energy (AXION energy, 95.000 bbl/día): destilación ATU/CVU, Delayed Coker de 235.000 L/h, FCC, 3 hidrotratadores ULSD (<10 ppm S), reformado, hexano/solventes y terminal fluvial Paraná km 96,5.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-refinacion-conversion-campana',
    };
  }
  if (id === 'ypf-refineria-la-plata' || (isPetro && (n.includes('refinería la plata') || n.includes('refineria la plata')))) {
    return {
      badge: 'Refinería La Plata',
      summary:
        'Mayor refinería de la Argentina (Complejo Industrial La Plata, 198,9 kbbl/d nominales; 190,2 kbbl/d procesados en 2025): 3 Topping, 2 Vacío, 2 Coqueo Retardado, 2 FCC, hidrotratamiento ULSD y 2 Platforming integrados con YPF CIE y La Plata Cogeneración (218 MW / 400 t/h vapor).',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-refinacion-la-plata',
    };
  }
  if (id === 'signar-refineria-dock-sud' || (isPetro && n.includes('dock sud'))) {
    return {
      badge: 'Refinería Dock Sud',
      summary:
        'Mayor refinería privada de la Argentina (Refinería Buenos Aires, Signar Energy S.A.U. / licencia Shell): más de 100.000 barriles/día de procesamiento y más de 440.000 m³ de almacenamiento integrado en Dock Sud.',
      hasExact3D: false,
      preferredProcesoId: 'petroquimica-refinacion-la-plata',
    };
  }
  if (id === 'ternium-general-savio-ramallo' || planta.producto_id === 'siderurgia-acero') {
    return {
      badge: 'Siderurgia · BF/BOF',
      summary:
        'Complejo siderúrgico integrado de Ternium Argentina (Planta General Savio, 3,0 Mt/año terminados): coquería (1,04 Mt/a), sínter (1,48 Mt/a), altos hornos (2,21 Mt/a), acería BOF (3,50 Mt/a), colada continua, laminación caliente/frío, central térmica 108 MW y escoria granulada a Loma Negra Ramallo.',
      hasExact3D: false,
      preferredProcesoId: 'siderurgia-alto-horno-bof-ramallo',
    };
  }

  // Polipropileno (Luján de Cuyo y Ensenada)
  if (id === 'ypf-cilc-lujan-de-cuyo') {
    return {
      badge: 'Refinería · FCC',
      summary:
        'Complejo Industrial Luján de Cuyo: unidades de craqueo catalítico fluido (FCC) que generan propileno grado polímero para el polo mendocino.',
      hasExact3D: true,
    };
  }
  if (planta.producto_id === 'polipropileno') {
    return {
      badge: 'Polipropileno',
      summary:
        'Polimerización catalítica de propileno proveniente de refinación FCC a pellets de polipropileno homopolímero y copolímero.',
      hasExact3D: true,
    };
  }

  // Ácido sulfúrico y fertilizantes fosfatados (SSP)
  if (id === 'bunge-complejo-ramallo') {
    return {
      badge: 'Fosfatados · SPS Ramallo',
      summary:
        'Complejo Industrial Ramallo de Bunge Argentina: acidulación de roca fosfórica con H2SO4 y granulación de Superfosfato Simple (SPS 0-19-0-12S-20Ca).',
      hasExact3D: true,
      preferredProcesoId: 'acido-sulfurico-dcda-ssp',
    };
  }
  if (id === 'fm-rio-tercero-quimica') {
    return {
      badge: 'Ácido sulfúrico · H2SO4',
      summary:
        'División Química de Fábrica Militar Río Tercero (F.M.S.A.U.): síntesis de ácido sulfúrico (H2SO4) y óleum por doble contacto para la industria nacional.',
      hasExact3D: true,
      preferredProcesoId: 'acido-sulfurico-dcda-ssp',
    };
  }
  if (planta.producto_id === 'acido-sulfurico-fosfatados') {
    return {
      badge: 'Sulfúrico / SSP',
      summary:
        'Síntesis de ácido sulfúrico (H2SO4) por doble contacto y elaboración de fertilizantes fosfatados (Superfosfato Simple).',
      hasExact3D: true,
      preferredProcesoId: 'acido-sulfurico-dcda-ssp',
    };
  }

  // Vidrio industrial (plano Float y envases IS)
  if (id === 'vasa-planta-los-cardales') {
    return {
      badge: 'Vidrio plano · Float 2',
      summary:
        'Planta Los Cardales de VASA (NSG/Saint-Gobain): horno continuo regenerativo y baño de estaño Float 2 para vidrio plano arquitectónico y automotriz.',
      hasExact3D: true,
      preferredProcesoId: 'vidrio-float-envases',
    };
  }
  if (id === 'vasa-planta-llavallol') {
    return {
      badge: 'Vidrio plano · Float 1',
      summary:
        'Planta Llavallol de VASA (Lomas de Zamora): fusión continua y conformado Float 1 de vidrio plano sódico-cálcico.',
      hasExact3D: true,
      preferredProcesoId: 'vidrio-float-envases',
    };
  }
  if (id === 'verallia-rodeo-de-la-cruz') {
    return {
      badge: 'Envases vidrio · Mendoza',
      summary:
        'Planta Rodeo de la Cruz de Rayén Cura S.A.I.C. (Verallia Argentina): 3 hornos continuos y líneas IS de botellas de vidrio para la industria vitivinícola y olivícola.',
      hasExact3D: true,
      preferredProcesoId: 'vidrio-float-envases',
    };
  }
  if (id === 'rigolleau-planta-berazategui') {
    return {
      badge: 'Envases y cristalería',
      summary:
        'Planta Berazategui de Cristalerías Rigolleau S.A.: fabricación de envases de vidrio alimentario, medicinal y cristalería de mesa.',
      hasExact3D: true,
      preferredProcesoId: 'vidrio-float-envases',
    };
  }
  if (planta.producto_id === 'vidrio-industrial') {
    return {
      badge: 'Vidrio industrial',
      summary:
        'Fusión regenerativa de vidrio sódico-cálcico (SiO2 + Na2CO3 + CaCO3) hacia vidrio plano Float y envases.',
      hasExact3D: true,
      preferredProcesoId: 'vidrio-float-envases',
    };
  }

  // Cemento (clinkerización vs. molienda)
  if (id === 'loma-negra-ramallo-ba' || (planta.producto_id === 'cemento-clinker' && n.includes('ramallo'))) {
    return {
      badge: 'Molienda cemento',
      summary:
        'Planta de molienda de cemento Portland y escoria siderúrgica en Ramallo (sin horno propio de clinkerización).',
      hasExact3D: false,
      preferredProcesoId: 'cemento-molienda-escoria-ramallo',
    };
  }
  if (planta.producto_id === 'cemento-clinker') {
    return {
      badge: n.includes('amalí') || n.includes('amali') ? "Cemento · L'Amalí" : 'Cemento / Clínker',
      summary:
        'Planta cementera integrada con horno rotativo vía seca, torre precalcinadora y molienda final de cemento Portland.',
      hasExact3D: true,
      preferredProcesoId: 'cemento-horno-seco-san-luis',
    };
  }

  // Litio (Evaporación solar vs. DLE)
  if (id === 'fenix-hombre-muerto' || id === 'rincon-salta') {
    return {
      badge: 'Litio · DLE',
      summary:
        'Extracción directa de litio por adsorción (DLE) desde salmuera de la Puna y refinación a carbonato de litio.',
      hasExact3D: false,
      preferredProcesoId: 'litio-dle-adsorcion',
    };
  }
  if (planta.producto_id === 'litio') {
    return {
      badge: 'Litio · Solar',
      summary:
        'Concentración solar de salmuera en piletas de evaporación y precipitación química a carbonato de litio.',
      hasExact3D: false,
      preferredProcesoId: 'litio-salmuera-carbonatacion',
    };
  }

  // Agroindustria y bioenergía (Up-River y economías regionales)
  if (n.includes('biodi') || planta.producto_id === 'biodiesel') {
    return {
      badge: 'Biodiésel FAME',
      summary:
        'Transesterificación alcalina de aceite de soja con metanol para producción de biodiésel (FAME) y glicerina refinada.',
      hasExact3D: false,
    };
  }
  if (planta.producto_id === 'soja') {
    return {
      badge: n.includes('timbúes') || n.includes('timbues') ? 'Crushing Timbúes' : 'Molienda soja',
      summary:
        'Complejo oleaginoso de molienda de poroto de soja, extracción continua por solvente (hexano) y despacho portuario de harina y aceite.',
      hasExact3D: false,
    };
  }
  if (planta.producto_id === 'urea') {
    return {
      badge: 'Urea granulada',
      summary:
        'Complejo integrado de reformado de gas natural, síntesis de amoníaco (Haber-Bosch) y granulación de urea fertilizante.',
      hasExact3D: false,
    };
  }
  if (planta.producto_id === 'tanino-quebracho') {
    return {
      badge: 'Tanino quebracho',
      summary:
        'Extracción sólido-líquido contracorriente, evaporación al vacío y secado spray de extracto de quebracho colorado.',
      hasExact3D: true,
    };
  }
  if (id === 'papel-misionero-puerto-mineral') {
    return {
      badge: 'Kraft · Papel Misionero',
      summary:
        'Complejo foresto-industrial integrado de Grupo Arcor en Puerto Mineral (Puerto Leoni): digestión Kraft de fibra virgen de pino, papeles Kraft Linerboard y Sack Kraft y bolsas industriales multipliego.',
      hasExact3D: true,
      preferredProcesoId: 'celulosa-kraft-blanqueada',
    };
  }
  if (id === 'jucofer-villa-del-rosario') {
    return {
      badge: 'Cítricos · JUCOFER',
      summary:
        'Planta agroindustrial cooperativa en Villa del Rosario (Depto. Federación): extracción de jugos cítricos concentrados y recuperación de aceites esenciales de naranja, mandarina, pomelo y limón.',
      hasExact3D: true,
      preferredProcesoId: 'citricos-aceite-jugo-concordia',
    };
  }
  if (id === 'diclas-deslintado-villa-angela') {
    return {
      badge: 'Deslintado H2SO4',
      summary:
        'Planta química de Diclas S.A. en Villa Ángela (RN 95 Km 1026,5): deslintado químico de semilla de algodón con ácido sulfúrico controlado, curado fungicida y laboratorio propio de poder germinativo.',
      hasExact3D: true,
      preferredProcesoId: 'algodon-desmote-refinacion-celulosa',
    };
  }
  if (id === 'marfra-desmotadora-saenz-pena') {
    return {
      badge: 'Desmote · MARFRA',
      summary:
        'Planta desmotadora industrial de MARFRA S.A. en Presidencia Roque Sáenz Peña (RN 16 Km 167): separación mecánica de fibra de celulosa y semilla de algodón en bruto y prensado en fardos.',
      hasExact3D: true,
      preferredProcesoId: 'algodon-desmote-refinacion-celulosa',
    };
  }
  if (id === 'algoservicios-desmotadora-bandera') {
    return {
      badge: 'Desmote · Bandera',
      summary:
        'Planta desmotadora y base operativa algodonera de Algoservicios S.A. (ASSA) en Bandera (Depto. Belgrano, primer departamento productor de algodón de Santiago del Estero).',
      hasExact3D: true,
      preferredProcesoId: 'algodon-desmote-refinacion-celulosa',
    };
  }

  // Rendering industrial, sebo y harinas proteicas (Grupo Insuga, Protegras y Evasio Marmetto)
  if (id === 'insuga-planta-recreo') {
    return {
      badge: 'Rendering · Insuga',
      summary:
        'Planta fundacional de Insuga S.A. (Grupo Insuga, desde 1962) en Recreo (RP 70 Km 2): dry rendering continuo de subproductos cárnicos hacia sebo industrial, harinas de carne y hueso y refinería de grasas bovinas.',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }
  if (id === 'insuga-chaco-puerto-tirol') {
    return {
      badge: 'Rendering · Insuga Chaco',
      summary:
        'Planta de Insuga Chaco S.A. en el Parque Industrial Puerto Tirol (SENASA N° 4926): sebería incomestible, grasería comestible, harina de carne y hueso y división de alimentos balanceados (Insuga Pet Food).',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }
  if (id === 'diamond-protein-aldea-brasilera') {
    return {
      badge: 'Rendering · Diamond',
      summary:
        'Planta de Diamond Protein S.A. (Grupo Insuga) en Aldea Brasilera (RN 11 Km 20,5): rendering de subproductos cárnicos del corredor mesopotámico hacia harinas proteicas y sebo industrial.',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }
  if (id === 'protegras-puerto-diamante') {
    return {
      badge: 'Rendering avícola',
      summary:
        'Planta de Protegras S.R.L. en el predio del Ente Autárquico Puerto Diamante: valorización de subproductos avícolas hacia harina de vísceras, harina de plumas y aceite de pollo.',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }
  if (id === 'evasio-marmetto-necochea') {
    return {
      badge: 'Rendering · Marmetto',
      summary:
        'Planta de Evasio Marmetto S.A. en Necochea (socia de la Cámara de Subproductos Ganaderos): recolección habilitada SENASA y procesamiento térmico de subproductos bovinos hacia sebo industrial y harina proteica.',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }
  if (planta.producto_id === 'rendering-sebo-oleoquimica') {
    return {
      badge: 'Rendering / Sebo',
      summary:
        'Valorización físico-térmica (dry rendering) de subproductos ganaderos y avícolas hacia sebo industrial y harinas proteicas.',
      hasExact3D: true,
      preferredProcesoId: 'rendering-seco-continuo-sebo-harina',
    };
  }

  // Maltería y cervecería industrial (Quilmes, Maltería Pampa, CCU Argentina y Boortmalt)
  if (id === 'quilmes-cerveceria-quilmes') {
    return {
      badge: 'Cervecería · Quilmes',
      summary:
        'Sede fundacional (1890) de Cervecería y Maltería Quilmes S.A.I.C.A. y G.: sala de cocimiento, fermentadores CCT, recuperación de CO2 biogénico y líneas de envasado.',
      hasExact3D: true,
      preferredProcesoId: 'cerveceria-fermentacion-co2',
    };
  }
  if (id === 'quilmes-cerveceria-zarate') {
    return {
      badge: 'Cervecería · Zárate',
      summary:
        'Complejo cervecero industrial de alta escala de Cervecería y Maltería Quilmes en RN 9 Km 94,5 (Zárate): maceración, cocción, fermentación CCT y envasado.',
      hasExact3D: true,
      preferredProcesoId: 'cerveceria-fermentacion-co2',
    };
  }
  if (id === 'quilmes-malteria-tres-arroyos') {
    return {
      badge: 'Maltería · Tres Arroyos',
      summary:
        'Maltería industrial de Cervecería y Maltería Quilmes en el núcleo cebadero del sudeste bonaerense (RN 3 Km 496): remojo, germinación controlada y horneado de malta.',
      hasExact3D: false,
      preferredProcesoId: 'malteria-cebada-malteado',
    };
  }
  if (id === 'malteria-pampa-puan') {
    return {
      badge: 'Maltería · Pampa',
      summary:
        'Planta de Maltería Pampa S.A. (grupo Quilmes / AB InBev) en Puán (sudoeste bonaerense): procesamiento de cebada cervecera hacia malta grado industrial y exportación.',
      hasExact3D: false,
      preferredProcesoId: 'malteria-cebada-malteado',
    };
  }
  if (id === 'ccu-cerveceria-lujan') {
    return {
      badge: 'Cervecería · CCU Luján',
      summary:
        'Cervecería Luján de CCU Argentina (RP 6 y RN 34, >3.000.000 hl/año): elaboración industrial de cerveza e instalación recuperadora de CO2 biogénico alimenticio (Eco2brew).',
      hasExact3D: true,
      preferredProcesoId: 'cerveceria-fermentacion-co2',
    };
  }
  if (id === 'ccu-cerveceria-santa-fe') {
    return {
      badge: 'Cervecería · CCU Santa Fe',
      summary:
        'Cervecería Santa Fe de CCU Argentina (Calchines 1401, Depto. La Capital): sala de cocimiento, fermentación en frío y envasado para el corredor Litoral.',
      hasExact3D: true,
      preferredProcesoId: 'cerveceria-fermentacion-co2',
    };
  }
  if (id === 'boortmalt-malteria-bahia-blanca') {
    return {
      badge: 'Maltería · Boortmalt',
      summary:
        'Maltería portuaria de Boortmalt Argentina S.A.U. en Ingeniero White (Bahía Blanca): malteado de cebada del sur bonaerense orientado a exportación (HS 1107.10).',
      hasExact3D: false,
      preferredProcesoId: 'malteria-cebada-malteado',
    };
  }
  if (id === 'boortmalt-malteria-punta-alvear') {
    return {
      badge: 'Maltería · Punta Alvear',
      summary:
        'Maltería y centro de innovación maltera Latam de Boortmalt Argentina S.A.U. en Punta Alvear (RP 21 Km 287, Depto. Rosario) con salida portuaria sobre el Río Paraná.',
      hasExact3D: false,
      preferredProcesoId: 'malteria-cebada-malteado',
    };
  }
  if (planta.producto_id === 'malteria-cerveceria') {
    return {
      badge: 'Maltería / Cerveza',
      summary:
        'Malteado industrial de cebada y elaboración de cerveza con recuperación de CO2 biogénico.',
      hasExact3D: true,
      preferredProcesoId: 'cerveceria-fermentacion-co2',
    };
  }

  // Lácteos industriales, leche en polvo y lactosuero (Mastellone, Saputo/Molfino, Adecoagro/L3N y Williner/Savencia)
  const isLacteos = planta.producto_id === 'lacteos-leche-polvo';
  if (id === 'mastellone-general-rodriguez') {
    return {
      badge: 'Lácteos · La Serenísima',
      summary:
        'Complejo Industrial Pascual Mastellone en General Rodríguez (sede central desde 1929): pasteurización HTST, evaporación multiefecto al vacío y torres de secado spray para leche en polvo entera y descremada.',
      hasExact3D: true,
      preferredProcesoId: 'lacteos-leche-polvo-spray',
    };
  }
  if (id === 'mastellone-trenque-lauquen') {
    return {
      badge: 'Secado y lactosuero',
      summary:
        'Complejo Industrial Victorio Mastellone en Trenque Lauquen (cuenca Oeste bonaerense): elaboración de quesos, valorización por membranas de lactosuero y secado spray de leche y suero en polvo.',
      hasExact3D: false,
      preferredProcesoId: 'lacteos-quesos-lactosuero',
    };
  }
  if (id === 'adecoagro-morteros') {
    return {
      badge: 'Polvo y quesos · Morteros',
      summary:
        'Complejo industrial de L3N S.A. (Adecoagro / Las Tres Niñas) en Morteros (Depto. San Justo): 980.000 L/día de capacidad (650.000 L/día en torre spray de leche en polvo y 330.000 L/día en línea de quesos).',
      hasExact3D: true,
      preferredProcesoId: 'lacteos-leche-polvo-spray',
    };
  }
  if (id === 'adecoagro-chivilcoy') {
    return {
      badge: 'Leche UHT y crema',
      summary:
        'Planta procesadora de L3N S.A. (Adecoagro / Las Tres Niñas) en Chivilcoy (Buenos Aires): 700.000 L/día de capacidad (600.000 L/día de leche fluida UHT y 100.000 L/día de crema y fórmulas).',
      hasExact3D: false,
      preferredProcesoId: 'lacteos-leche-polvo-spray',
    };
  }
  if (id === 'molfino-rafaela') {
    return {
      badge: 'Quesos y WPC · Saputo',
      summary:
        'Complejo industrial de Molfino Hnos. S.A. (Saputo Argentina) en Rafaela (cuenca central santafesina): elaboración de quesos y fraccionamiento por membranas UF/RO de lactosuero hacia concentrados proteicos (WPC).',
      hasExact3D: false,
      preferredProcesoId: 'lacteos-quesos-lactosuero',
    };
  }
  if (id === 'molfino-tio-pujio') {
    return {
      badge: 'Leche en polvo · Saputo',
      summary:
        'Planta de Molfino Hnos. S.A. (Saputo Argentina) en Tío Pujio (Depto. General San Martín, Córdoba): evaporación al vacío y secado por aspersión (spray) orientado a exportación de leche en polvo.',
      hasExact3D: true,
      preferredProcesoId: 'lacteos-leche-polvo-spray',
    };
  }
  if (id === 'williner-bella-italia') {
    return {
      badge: 'Quesos y suero · ilolay',
      summary:
        'Complejo industrial de Sucesores de Alfredo Williner S.A. (Savencia Argentina / ilolay) en Bella Italia (Depto. Castellanos): quesería industrial, ultrafiltración de lactosuero y lácteos refrigerados.',
      hasExact3D: false,
      preferredProcesoId: 'lacteos-quesos-lactosuero',
    };
  }
  if (isLacteos) {
    return {
      badge: 'Lácteos / Polvo',
      summary:
        'Pasteurización HTST, evaporación multiefecto al vacío, secado spray de leche en polvo y valorización de lactosuero por membranas.',
      hasExact3D: true,
      preferredProcesoId: 'lacteos-leche-polvo-spray',
    };
  }

  // Azúcar de caña y cogeneración con bagazo (Ledesma, Seaboard Tabacal, Arcor La Providencia y Los Balcanes La Florida)
  const isAzucar = planta.producto_id === 'azucar-cana-cogeneracion';
  if (id === 'ledesma-libertador-jujuy') {
    return {
      badge: 'Ingenio · Ledesma',
      summary:
        'Complejo Agroindustrial Ledesma en Libertador General San Martín (Jujuy): mayor ingenio integrado del país con molienda de caña, cristalización al vacío, papel de fibra de caña y cogeneración con biomasa.',
      hasExact3D: true,
      preferredProcesoId: 'azucar-cana-cristalizacion',
    };
  }
  if (id === 'seaboard-ingenio-tabacal') {
    return {
      badge: 'Ingenio y CHP 48 MW',
      summary:
        'Ingenio y Refinería San Martín del Tabacal (Seaboard, RN 50 Km 6,5, Orán): 250.000 t/año de capacidad de azúcar (SEC Form 10-K FY2025) y central de cogeneración a bagazo de 48 MW con inyección al SADI.',
      hasExact3D: true,
      preferredProcesoId: 'azucar-cana-cristalizacion',
    };
  }
  if (id === 'arcor-ingenio-la-providencia') {
    return {
      badge: 'Ingenio · Arcor',
      summary:
        'Ingenio La Providencia de Arcor S.A.I.C. en Río Seco (Monteros, Tucumán): elaboración de azúcar industrial, blanco y orgánico certificado Bonsucro con cogeneración renovable a bagazo.',
      hasExact3D: true,
      preferredProcesoId: 'azucar-cana-cristalizacion',
    };
  }
  if (id === 'los-balcanes-ingenio-la-florida') {
    return {
      badge: 'Ingenio · La Florida',
      summary:
        'Ingenio La Florida de Compañía Azucarera Los Balcanes S.A. en Cruz Alta (Tucumán): molienda de caña y elaboración de azúcar integrada con la destilería de bioetanol Compañía Bioenergética La Florida S.A.',
      hasExact3D: true,
      preferredProcesoId: 'azucar-cana-cristalizacion',
    };
  }
  if (isAzucar) {
    return {
      badge: 'Azúcar / Bagazo',
      summary:
        'Extracción en molinos, clarificación, evaporación múltiple efecto, cristalización al vacío en tachos y cogeneración de vapor y electricidad con bagazo.',
      hasExact3D: true,
      preferredProcesoId: 'azucar-cana-cristalizacion',
    };
  }

  // Yerba mate y té industrial (Las Marías, Cooperativa Colonia Liebig, Molinos, Piporé y Klimiuk Infusiones)
  const isYerbaTe = planta.producto_id === 'yerba-mate-te';
  if (id === 'las-marias-virasoro') {
    return {
      badge: 'Yerba y té · Virasoro',
      summary:
        'Complejo agroindustrial integrado de Establecimiento Las Marías S.A.C.I.F.A. en Gobernador Virasoro (RN 14 Km 739): sapecado y secanza a chips de biomasa forestal, estacionamiento y molienda de yerba mate (Taragüi, Unión, Mañanita, La Merced) junto a elaboración de té negro y verde.',
      hasExact3D: true,
      preferredProcesoId: 'yerba-mate-sapecado-molienda',
    };
  }
  if (id === 'colonia-liebig-playadito') {
    return {
      badge: 'Yerba mate · Playadito',
      summary:
        'Planta industrial de Cooperativa Agrícola de la Colonia Liebig Ltda. en Colonia Liebig (Ituzaingó, Corrientes): secanza, estacionamiento controlado, molienda, tipificación CAA Art. 1194 y envasado automático de Playadito y Liebig Original.',
      hasExact3D: true,
      preferredProcesoId: 'yerba-mate-sapecado-molienda',
    };
  }
  if (id === 'molinos-san-jose-yerba') {
    return {
      badge: 'Yerba mate · Molinos',
      summary:
        'Operación yerbatera de Molinos Río de la Plata S.A. (BYMA: MOLI) en el polo de San José / Apóstoles (Misiones): estacionamiento, molienda y envasado de las marcas Nobleza Gaucha, Cruz de Malta y Chamigo.',
      hasExact3D: true,
      preferredProcesoId: 'yerba-mate-sapecado-molienda',
    };
  }
  if (id === 'santo-pipo-pipore') {
    return {
      badge: 'Yerba mate · Piporé',
      summary:
        'Planta cooperativa de Productores de Yerba Mate de Santo Pipó S.C.L. (San Ignacio, Misiones): elaboración, molienda y exportación de yerba mate Piporé (>5.000 t exportadas hacia 17 países).',
      hasExact3D: true,
      preferredProcesoId: 'yerba-mate-sapecado-molienda',
    };
  }
  if (id === 'klimiuk-campo-viera-te') {
    return {
      badge: 'Té negro CTC · Oberá',
      summary:
        'Complejo tealero y yerbatero de Klimiuk Hermanos S.A. (Klimiuk Infusiones) en Campo Viera (Depto. Oberá, Capital Nacional del Té): marchitado, corte CTC, oxidación enzimática y secado FBD de té negro/verde de exportación (FSSC 22000, Rainforest Alliance) más línea de yerba mate.',
      hasExact3D: false,
      preferredProcesoId: 'te-negro-marchitado-oxidacion',
    };
  }
  if (isYerbaTe) {
    return {
      badge: 'Yerba y té · NEA',
      summary:
        'Sapecado térmico a 450 °C, secanza continua a chips de biomasa forestal, estacionamiento y molienda de yerba mate junto a oxidación enzimática y secado FBD de té negro CTC.',
      hasExact3D: true,
      preferredProcesoId: 'yerba-mate-sapecado-molienda',
    };
  }

  // Polo farmacéutico urbano de CABA (Maprimed, Química Montpellier, Casasco y Biosintex)
  const isFarma = planta.producto_id === 'farmoquimica-ifa';
  if (id === 'maprimed-mataderos-caba') {
    return {
      badge: 'Síntesis IFA · Mataderos',
      summary:
        'Planta química de síntesis orgánica fina de Ingredientes Farmacéuticos Activos (IFAs/APIs) y centro de I+D en Av. Directorio 6155 (Comuna 9, CABA) bajo normas GMP/ANMAT/FDA.',
      hasExact3D: true,
      preferredProcesoId: 'farmoquimica-sintesis-ifa',
    };
  }
  if (id === 'montpellier-soldati-caba') {
    return {
      badge: 'Farma GMP · Soldati',
      summary:
        'Planta industrial de Química Montpellier S.A. (Grupo Bagó) en el Polo Farmacéutico Sur (Av. F. Fernández de la Cruz 4365, Comuna 8, CABA): especialidades medicinales sólidas orales y semisólidas bajo normas GMP.',
      hasExact3D: false,
      preferredProcesoId: 'farmoquimica-sintesis-ifa',
    };
  }
  if (id === 'casasco-flores-caba') {
    return {
      badge: 'Farma GMP · Flores',
      summary:
        'Tradicional planta farmacéutica de Laboratorios Casasco S.A.I.C. en Av. Boyacá 237 (Flores, Comuna 7, CABA): elaboración GMP de formas sólidas, líquidas, semisólidas e inyectables.',
      hasExact3D: false,
      preferredProcesoId: 'farmoquimica-sintesis-ifa',
    };
  }
  if (id === 'biosintex-barracas-caba') {
    return {
      badge: 'Farma / Dermo · Barracas',
      summary:
        'Planta industrial de Biosintex S.A. en Dr. Juan F. Salom 651/657 (Barracas, Comuna 4, CABA): producción GMP de especialidades medicinales, semisólidos y líquidos dermocosméticos.',
      hasExact3D: false,
      preferredProcesoId: 'farmoquimica-sintesis-ifa',
    };
  }
  if (isFarma) {
    return {
      badge: 'Farma GMP · CABA',
      summary:
        'Síntesis de ingredientes farmacéuticos activos (IFAs) y elaboración de especialidades medicinales bajo normas GMP/ANMAT en la Ciudad Autónoma de Buenos Aires.',
      hasExact3D: true,
      preferredProcesoId: 'farmoquimica-sintesis-ifa',
    };
  }

  // Embotellado industrial de bebidas analcohólicas (CABA Comuna 4)
  const isBebidas = planta.producto_id === 'bebidas-analcoholicas';
  if (id === 'kof-alcorta-caba') {
    return {
      badge: 'Bebidas · Planta Alcorta',
      summary:
        'Planta Alcorta de Coca-Cola FEMSA de Buenos Aires S.A. en Av. Amancio Alcorta 3570 (Nueva Pompeya, Comuna 4, CABA): purificación de agua, jarabería, carbonatación isobárica, soplado/llenado PET y planta propia de efluentes.',
      hasExact3D: true,
      preferredProcesoId: 'bebidas-embotellado-carbonatado',
    };
  }
  if (isBebidas) {
    return {
      badge: 'Bebidas · Embotellado',
      summary:
        'Elaboración y embotellado industrial de bebidas carbonatadas y analcohólicas: purificación de agua, jarabería, carbonatación con CO2 grado alimenticio y envasado de alta cadencia.',
      hasExact3D: true,
      preferredProcesoId: 'bebidas-embotellado-carbonatado',
    };
  }

  // Generación termoeléctrica en ciclo combinado y turbinas de vapor (CABA Comunas 2 y 4)
  const isTermo = planta.producto_id === 'generacion-termoelectrica';
  if (id === 'central-puerto-complejo-puerto-caba') {
    return {
      badge: 'Termoeléctrica · 1.747 MW',
      summary:
        'Complejo Puerto de Central Puerto S.A. en Dársena E (Av. Tomás A. Edison 2701, Comuna 2, CABA): ciclo combinado GE de 798 MW (disponibilidad 95,3%) y 5 turbogrupos a vapor de 949 MW en Puerto Nuevo y Nuevo Puerto (4.936 GWh en 2025).',
      hasExact3D: true,
      preferredProcesoId: 'termoelectrica-ciclo-combinado',
    };
  }
  if (id === 'central-costanera-caba') {
    return {
      badge: 'Termoeléctrica · 1.789 MW',
      summary:
        'Complejo Termoeléctrico Central Costanera S.A. (controlada 71,94% por Central Puerto) en Av. España 3301 (Costanera Sur, Comuna 4, CABA): ciclos combinados Mitsubishi (851 MW) y Siemens (277 MW) más 4 turbinas a vapor de 661 MW (3.947 GWh en 2025).',
      hasExact3D: true,
      preferredProcesoId: 'termoelectrica-ciclo-combinado',
    };
  }
  if (isTermo) {
    return {
      badge: 'Ciclo combinado · CCGT',
      summary:
        'Central termoeléctrica de ciclo combinado Brayton-Rankine (turbina de gas Dry Low NOx, caldera HRSG y turbina de vapor) con despacho de potencia al SADI.',
      hasExact3D: true,
      preferredProcesoId: 'termoelectrica-ciclo-combinado',
    };
  }

  // Industria frigorífica y proteína cárnica (bovino Ciclo I-II + aviar / chacinados)
  const isFrig = planta.producto_id === 'frigorificos-carnes';
  if (id === 'swift-vgg-rosario') {
    return {
      badge: 'Frigorífico · Swift VGG',
      summary:
        'Planta histórica N° 13 (SENASA) de Swift Argentina S.A. (Minerva Foods) en Villa Gobernador Gálvez: faena bovina, cámaras de frío industrial NH3, desposte al vacío para exportación y elaborados cárnicos.',
      hasExact3D: true,
      preferredProcesoId: 'frigorifico-bovino-frio-nh3',
    };
  }
  if (id === 'quickfood-san-jorge-sm') {
    return {
      badge: 'Frigorífico · Quickfood',
      summary:
        'Planta frigorífica bovina y elaboradora de hamburguesas de Quickfood S.A. (Marfrig Global Foods) en San Jorge (Depto. San Martín): faena bovina, frío NH3, desposte y cortes exportables.',
      hasExact3D: true,
      preferredProcesoId: 'frigorifico-bovino-frio-nh3',
    };
  }
  if (id === 'gorina-la-plata') {
    return {
      badge: 'Frigorífico · Gorina',
      summary:
        'Planta exportadora SENASA N° 2025 de Frigorífico Gorina S.A.I.C. en Joaquín Gorina (La Plata, ~30.000 cabezas/mes): faena bovina Ciclo I-II, cámaras NH3, túneles -35 °C y biodigestor anaerobio de 1,5 MW.',
      hasExact3D: true,
      preferredProcesoId: 'frigorifico-bovino-frio-nh3',
    };
  }
  if (id === 'rioplatense-pacheco-tigre') {
    return {
      badge: 'Frigorífico · Rioplatense',
      summary:
        'Planta exportadora SENASA N° 1920 de Frigorífico Rioplatense S.A.I.C.I.F. en General Pacheco (Tigre, 1.800-2.000 cabezas/día): Ciclo I-II bovino, desposte al vacío, congelado rápido y planta de efluentes con biogás.',
      hasExact3D: true,
      preferredProcesoId: 'frigorifico-bovino-frio-nh3',
    };
  }
  if (id === 'gta-la-china-uruguay') {
    return {
      badge: 'Aviar · Granja Tres Arroyos',
      summary:
        'Planta Avícola La China de Granja Tres Arroyos S.A.C.A.F.I. en Concepción del Uruguay (Entre Ríos): escaldado controlado, eviscerado automatizado, chiller <= 4 °C, trozado y congelado IQF (-35 °C).',
      hasExact3D: false,
      preferredProcesoId: 'frigorifico-aviar-chacinados',
    };
  }
  if (id === 'las-camelias-san-jose-colon') {
    return {
      badge: 'Aviar + Biogás · Las Camelias',
      summary:
        'Complejo avícola integrado de Las Camelias S.A. en San José (Depto. Colón, Entre Ríos): faena aviar, chiller, congelación rápida IQF y autogeneración renovable con biodigestor anaerobio y parque solar.',
      hasExact3D: false,
      preferredProcesoId: 'frigorifico-aviar-chacinados',
    };
  }
  if (id === 'paladini-vgg-rosario') {
    return {
      badge: 'Chacinados · Paladini',
      summary:
        'Complejo industrial de Paladini S.A. en Villa Gobernador Gálvez (~100.000 t/año de alimentos; >220.000 cerdos/año): emulsión y curado con nitrito, cocción-ahumado BAT 29 y secaderos climatizados.',
      hasExact3D: false,
      preferredProcesoId: 'frigorifico-aviar-chacinados',
    };
  }
  if (isFrig) {
    return {
      badge: 'Frigoríficos / Carnes',
      summary:
        'Faena bovina y aviar, refrigeración industrial por amoníaco (NH3), desposte al vacío, chacinados y recuperación anaerobia de biogás.',
      hasExact3D: true,
      preferredProcesoId: 'frigorifico-bovino-frio-nh3',
    };
  }

  // Pinturas, barnices y recubrimientos (dispersión coloidal y formulación batch)
  const isPinturas = planta.producto_id === 'pinturas-recubrimientos';
  if (id === 'sinteplast-complejo-ezeiza') {
    return {
      badge: 'Pinturas · Sinteplast',
      summary:
        'Complejo industrial central de Sinteplast S.A. en Carlos Spegazzini (Ezeiza): formulación y dispersión de látex arquitectónicos, esmaltes, recubrimientos industriales, automotores y productos para construcción.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'sinteplast-planta-san-luis') {
    return {
      badge: 'Pinturas y resinas · San Luis',
      summary:
        'Planta industrial de Sinteplast S.A. en el Parque Industrial de Ciudad de San Luis orientada a elaboración de pinturas líquidas y síntesis de resinas.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'alba-akzonobel-garin') {
    return {
      badge: 'Pinturas y resinas · Alba',
      summary:
        'Planta industrial de 55.000 m² de Akzo Nobel Argentina S.A. (Alba / Cetol) en Garín (Escobar): capacidad declarada de 5.000.000 L/mes de látex y sintéticos, 250.000 L/mes de pintura industrial y 1.600 t/mes de resinas.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'sherwin-williams-ciudadela') {
    return {
      badge: 'Pinturas · Sherwin-Williams',
      summary:
        'Planta histórica de Sherwin-Williams Argentina en Ciudadela (Tres de Febrero, en operación desde 1939): elaboración de pinturas arquitectónicas (Loxon, Kem, Z-10, Rexpar) y recubrimientos.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'disal-tersuave-villa-mercedes') {
    return {
      badge: 'Pinturas y resinas · Tersuave',
      summary:
        'Complejo industrial de Disal S.A. (Tersuave / Colorín) en Parque Industrial Sur de Villa Mercedes (San Luis): pinturas líquidas, barnices y resinas alquídicas certificadas ISO 9001, 14001 y 45001.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'fadepa-villa-nueva') {
    return {
      badge: 'Pinturas · Fadepa',
      summary:
        'Fábrica Argentina de Pinturas y Afines (Fadepa S.A.) en Villa Nueva (Córdoba): látex arquitectónicos, esmaltes sintéticos, impermeabilizantes, recubrimientos epoxi/poliuretánicos y sistema tintométrico.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (id === 'ppg-parque-industrial-pilar') {
    return {
      badge: 'Recubrimientos OEM · PPG',
      summary:
        'Planta de PPG Industries Argentina S.A. en Parque Industrial Pilar: fabricación y formulación de recubrimientos automotrices OEM, repintado automotor, envases metálicos e industria general.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }
  if (isPinturas) {
    return {
      badge: 'Pinturas y recubrimientos',
      summary:
        'Dispersión físico-coloidal de pigmentos TiO2/CaCO3 y formulación batch de pinturas arquitectónicas, barnices y recubrimientos industriales.',
      hasExact3D: true,
      preferredProcesoId: 'pinturas-dispersion-formulacion-batch',
    };
  }

  // Vitivinicultura industrial, mosto concentrado (MCR) y biorrefinería de ácido L(+)-tartárico
  const isViti = planta.producto_id === 'vitivinicultura-mosto-tartarico';
  if (id === 'dervinsa-palmira-san-martin') {
    return {
      badge: 'Ácido tartárico · Dervinsa',
      summary:
        'Biorrefinería de Derivados Vínicos S.A. (Dervinsa) en Palmira (San Martín, Mendoza): valorización de ~200.000 t/año de orujos y borras hacia ácido L(+)-tartárico natural, crémor tártaro, alcohol vínico (>= 96% v/v), aceite de pepita y compost.',
      hasExact3D: false,
      preferredProcesoId: 'acido-tartarico-alcohol-vinico',
    };
  }
  if (id === 'fecovita-gutierrez-maipu') {
    return {
      badge: 'Vinificación · FECOVITA',
      summary:
        'Complejo central de FECOVITA (29 cooperativas asociadas) en General Gutiérrez (Maipú, Mendoza): más de 95.000 m³ de capacidad de almacenaje, vinificación industrial y fraccionamiento de vinos y mostos.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (id === 'penaflor-trapiche-coquimbito') {
    return {
      badge: 'Bodega · Trapiche / Peñaflor',
      summary:
        'Establecimiento Trapiche en Coquimbito (Maipú, Mendoza), operado por Grupo Peñaflor S.A.U.: fermentación controlada, estabilización tartárica en frío y fraccionamiento exportador.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (id === 'enav-chimbas-san-juan') {
    return {
      badge: 'Mosto MCR · ENAV',
      summary:
        'Planta mostera de ENAV S.A. en Chimbas (San Juan): 20.000 t/año de mosto concentrado de uva (65-68 °Brix), 50.000 t/año de molienda y 40.000 m³ de almacenaje con evaporación multiefecto al vacío.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (id === 'mosto-mat-santa-lucia') {
    return {
      badge: 'Mosto MCR · Mosto Mat',
      summary:
        'Planta industrial de Mosto Mat S.A. en Santa Lucía (San Juan, desde 1987): desulfitación térmica, rectificación por resinas de intercambio iónico y evaporación al vacío de MCR.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (id === 'penaflor-el-esteco-cafayate') {
    return {
      badge: 'Bodega altura · El Esteco',
      summary:
        'Bodega El Esteco (Grupo Peñaflor S.A.U.) en Cafayate (Valles Calchaquíes, Salta): vinificación de altura con fermentación controlada, estabilización en frío y fraccionamiento.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (id === 'la-riojana-chilecito') {
    return {
      badge: 'Bodega · La Riojana',
      summary:
        'Bodega central de La Riojana Coop. Ltda. en Chilecito (La Rioja): elaboración cooperativa de vinos (Torrontés y orgánicos Fairtrade), espumantes y mostos.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }
  if (isViti) {
    return {
      badge: 'Vinos / Mosto / Tartárico',
      summary:
        'Vinificación industrial controlada, concentración al vacío de MCR (65-68 °Brix) y biorrefinería de ácido L(+)-tartárico y alcohol vínico.',
      hasExact3D: true,
      preferredProcesoId: 'vinificacion-mosto-mcr',
    };
  }

  // Harina, aceite de pescado (Omega-3) y procesamiento pesquero patagónico
  const isPesca = planta.producto_id === 'pesca-harina-aceite-omega3';
  if (id === 'conarpesa-puerto-madryn') {
    return {
      badge: 'Pesca · Conarpesa Madryn',
      summary:
        'Planta pesquera de Continental Armadores de Pesca S.A. (Conarpesa) en el Parque Industrial Pesquero de Puerto Madryn (45 t/día y 3.500 t de frío): clasificación, descabezado y congelación de langostino y merluza.',
      hasExact3D: false,
      preferredProcesoId: 'pesca-procesamiento-congelado-patagonia',
    };
  }
  if (id === 'conarpesa-rawson') {
    return {
      badge: 'Pesca · Conarpesa Rawson',
      summary:
        'Planta pesquera de Conarpesa en Rawson (Km 8 Camino Magagna, 75 t/día y 1.700 t de almacenamiento frigorífico): procesamiento en tierra de langostino salvaje patagónico para exportación.',
      hasExact3D: false,
      preferredProcesoId: 'pesca-procesamiento-congelado-patagonia',
    };
  }
  if (id === 'iberconsa-puerto-madryn') {
    return {
      badge: 'Pesca · Iberconsa Madryn',
      summary:
        'Planta frigorífica de Iberconsa de Argentina S.A. en el Parque Industrial Pesquero de Puerto Madryn: fileteado, clasificación y congelación rápida de merluza, langostino y calamar.',
      hasExact3D: false,
      preferredProcesoId: 'pesca-procesamiento-congelado-patagonia',
    };
  }
  if (id === 'harinas-patagonicas-madryn') {
    return {
      badge: 'Harina / Omega-3 · Madryn',
      summary:
        'Planta reductora de Harinas Patagónicas S.R.L. en el Parque Industrial Pesquero de Puerto Madryn: cocción indirecta, prensado, separación de aceite y secado de harina proteica desde subproductos pesqueros.',
      hasExact3D: true,
      preferredProcesoId: 'pesca-reduccion-harina-aceite-omega3',
    };
  }
  if (id === 'argenova-puerto-deseado') {
    return {
      badge: 'Pesca · Argenova Deseado',
      summary:
        'Base portuaria y planta pesquera de Argenova S.A. (Grupo Nueva Pescanova) en Puerto Deseado (Santa Cruz): procesamiento, clasificación y almacenamiento frigorífico de langostino austral, merluza y calamar.',
      hasExact3D: false,
      preferredProcesoId: 'pesca-procesamiento-congelado-patagonia',
    };
  }
  if (id === 'pesantar-ushuaia') {
    return {
      badge: 'Pesca / Harina · Ushuaia',
      summary:
        'Base operativa de Pesantar S.A. en Ushuaia (vinculada a Newsan Food) y buque factoría Echizen Maru: surimi, merluza negra, hoki y planta reductora de harina de pescado a bordo.',
      hasExact3D: true,
      preferredProcesoId: 'pesca-reduccion-harina-aceite-omega3',
    };
  }
  if (isPesca) {
    return {
      badge: 'Pesca / Harina Omega-3',
      summary:
        'Procesamiento pesquero patagónico y reducción húmeda por cocción, prensado y centrifugación trifásica hacia harina proteica y aceite de pescado Omega-3.',
      hasExact3D: true,
      preferredProcesoId: 'pesca-reduccion-harina-aceite-omega3',
    };
  }

  // Lavado industrial de lana Merino y recuperación de lanolina (Polo Trelew)
  const isLana = planta.producto_id === 'lana-lanolina';
  if (id === 'fuhrmann-trelew') {
    return {
      badge: 'Lana / Lanolina · Fuhrmann',
      summary:
        'Lavadero y peinaduría de Fuhrmann S.A.U. en el Parque Industrial de Trelew (~6.000 t/año de lana sucia): tren de lavado en contracorriente, recuperación centrífuga de lanolina y tops Merino certificados.',
      hasExact3D: true,
      preferredProcesoId: 'lana-lavado-lanolina-trelew',
    };
  }
  if (id === 'pelama-chubut-trelew') {
    return {
      badge: 'Lana / Tops · Pelama',
      summary:
        'Planta lanera y peinaduría de Pelama Chubut S.A. (>10.000 m² en el Parque Industrial de Trelew): lavado industrial, peinado de tops de lana Merino y pelos finos patagónicos y recuperación de grasa lanar.',
      hasExact3D: true,
      preferredProcesoId: 'lana-lavado-lanolina-trelew',
    };
  }
  if (id === 'unilan-trelew') {
    return {
      badge: 'Lana / Lanolina · Unilan',
      summary:
        'Lavadero y peinaduría de Unilan Trelew S.A. en el Parque Industrial de Trelew: lavado acuoso en contracorriente, extracción de lanolina y peinado de tops vinculados a exportación internacional.',
      hasExact3D: true,
      preferredProcesoId: 'lana-lavado-lanolina-trelew',
    };
  }
  if (isLana) {
    return {
      badge: 'Lana / Lanolina · Trelew',
      summary:
        'Lavado industrial en contracorriente, recuperación centrífuga de lanolina cosmética/farmacéutica y peinado de tops Merino en Trelew (Chubut).',
      hasExact3D: true,
      preferredProcesoId: 'lana-lavado-lanolina-trelew',
    };
  }

  // Ferroaleaciones (FeSi) y carburo de calcio (CaC2) en San Juan y Mendoza
  const isFerro = planta.producto_id === 'ferroaleaciones-carburo-calcio';
  if (id === 'ema-chimbas-sanjuan') {
    return {
      badge: 'Carburo CaC2 · EMA (inactiva)',
      summary:
        'Complejo histórico de Electrometalúrgica Andina S.A.I.C. (EMA) en Chimbas (San Juan): única planta argentina de carburo de calcio (CaC2) y hornos de ferrosilicio, paralizada desde fines de 2021.',
      hasExact3D: false,
      preferredProcesoId: 'carburo-calcio-horno-arco-cac2',
    };
  }
  if (id === 'ferroglobe-lujan-de-cuyo') {
    return {
      badge: 'FeSi 50 MVA · Ferroglobe',
      summary:
        'Planta de Ferroglobe Argentina S.R.L. en Luján de Cuyo (Mendoza): 2 hornos eléctricos Demag de 25 MVA (50 MVA totales), trituración y alambre cored wire para FeSi/CaSi; en parada operativa temporal desde febrero 2025.',
      hasExact3D: true,
      preferredProcesoId: 'ferroaleaciones-horno-arco-fesi',
    };
  }
  if (isFerro) {
    return {
      badge: 'Ferroaleaciones / CaC2',
      summary:
        'Electrometalurgia en hornos de arco sumergido (1.800-2.200 °C) para ferrosilicio (FeSi), microsílice y carburo de calcio (CaC2).',
      hasExact3D: true,
      preferredProcesoId: 'ferroaleaciones-horno-arco-fesi',
    };
  }

  // Arroz industrial, parboilizado y cogeneración con cáscara (Corrientes, Entre Ríos y Formosa)
  const isArroz = planta.producto_id === 'arroz-cogeneracion';
  if (id === 'adecoagro-ala-san-salvador') {
    return {
      badge: 'Arroz · Molinos Ala ER',
      summary:
        'Complejo arrocero Molinos Ala de Pilagá S.A. (Adecoagro) en San Salvador (Entre Ríos): secado de arroz cáscara, descascarado, parboilizado/pulido óptico y aprovechamiento energético de cáscara.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (id === 'adecoagro-ala-mercedes') {
    return {
      badge: 'Arroz · Molinos Ala COR',
      summary:
        'Molino industrial Molinos Ala de Pilagá S.A. (Adecoagro) en Mercedes (Corrientes): recepción, secado y elaboración industrial en el núcleo de la principal provincia arrocera del país.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (id === 'molinos-gallo-concepcion-uruguay') {
    return {
      badge: 'Arroz · Molinos Gallo',
      summary:
        'Planta industrial arrocera de Molinos Río de la Plata S.A. (marca Gallo) sobre RN 14 Km 126 en Concepción del Uruguay (Entre Ríos): elaboración de arroz blanco, parboilizado y preparados.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (id === 'copra-mercedes') {
    return {
      badge: 'Arroz · Copra Mercedes',
      summary:
        'Complejo arrocero integrado de Copra S.A. sobre RN 119 Km 107 en Mercedes (Corrientes): secado, descascarado y molienda de arroz blanco y parboilizado de exportación regional.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (id === 'dos-hermanos-concordia') {
    return {
      badge: 'Arroz · Dos Hermanos',
      summary:
        'Complejo industrial arrocero de Dos Hermanos S.A. en Villa Adela (Concordia, Entre Ríos): elaboración de arroz tradicional, parboilizado, harinas y derivados libres de gluten.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (id === 'agrofortuc-formosa') {
    return {
      badge: 'Arroz · Agrofortuc Formosa',
      summary:
        'Molino arrocero de Agrofortuc S.R.L. en el Parque Industrial de Formosa Capital (>4 t/h de arroz elaborado): secado, descascarado, pulido y fraccionamiento para el corredor NEA/NOA.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }
  if (isArroz) {
    return {
      badge: 'Arroz / Cogeneración',
      summary:
        'Secado de arroz cáscara, descascarado (20% cáscara biomasa), parboilizado hidrotermal, pulido óptico y valorización térmica de biomasa.',
      hasExact3D: true,
      preferredProcesoId: 'arroz-molienda-parboilizado-cogeneracion',
    };
  }

  // Química industrial de Río Tercero (Cloro-Soda, HCl, PAC y Peróxido de Hidrógeno H2O2)
  const isQuimicaRT = planta.producto_id === 'quimica-rio-tercero';
  if (id === 'pr3-rio-tercero') {
    return {
      badge: 'Cloro-Soda / PAC · PR3',
      summary:
        'Complejo químico de Petroquímica Río Tercero S.A. (RP 6 Km 5, Río Tercero): electrólisis cloro-soda, síntesis de HCl 33%, hipoclorito de sodio y digestión en autoclave de policloruro de aluminio (PAC) para potabilización de agua.',
      hasExact3D: true,
      preferredProcesoId: 'riotercero-cloro-soda-pac',
    };
  }
  if (id === 'atanor-rio-tercero') {
    return {
      badge: 'H2O2 / 2,4-D · Atanor',
      summary:
        'Complejo químico de Atanor S.C.A. (Albaugh) en Río Tercero: única planta argentina fabricante de peróxido de hidrógeno (H2O2) por ciclo antraquinona y única unidad sudamericana de síntesis de molécula 2,4-D.',
      hasExact3D: false,
      preferredProcesoId: 'riotercero-peroxido-hidrogeno-eaq',
    };
  }
  if (isQuimicaRT) {
    return {
      badge: 'Química Río Tercero',
      summary:
        'Electrólisis cloro-soda, síntesis de HCl y policloruro de aluminio (PAC) junto al ciclo antraquinona para peróxido de hidrógeno (H2O2) en Río Tercero.',
      hasExact3D: true,
      preferredProcesoId: 'riotercero-cloro-soda-pac',
    };
  }

  // Jugos concentrados 70 °Brix, aromas volátiles y sidra del Alto Valle (Río Negro / Neuquén)
  const isJugos = planta.producto_id === 'jugos-alto-valle-aromas';
  if (id === 'jugos-planta-jugos-sa-regina' && isJugos) {
    return {
      badge: 'Jugo 70 °Brix · Jugos S.A.',
      summary:
        'Complejo industrial de Jugos S.A. en Villa Regina (1.600 t/día de molienda de manzanas y peras): prensa, maceración con pectinasas, ultrafiltración, recuperación de aromas 1:150, evaporación al vacío a 70 °Brix y línea de sidra base.',
      hasExact3D: true,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (id === 'jugos-planta-natural-juice-roca' && isJugos) {
    return {
      badge: 'Jugo 70 °Brix · Natural Juice',
      summary:
        'Planta de Natural Juice S.A. / Proin en General Roca (800 t/día de capacidad de procesamiento): ultrafiltración tangencial, columna de stripping de aromas y evaporación multiefecto al vacío hacia concentrado 70 °Brix.',
      hasExact3D: true,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (id === 'jugos-planta-pura-frutta-regina' && isJugos) {
    return {
      badge: 'Jugo NFC · Pura Frutta',
      summary:
        'Planta aséptica de Patagonia Beverage S.R.L. (Pura Frutta) en Villa Regina (24.000 m³/año): prensado en frío y envasado aséptico de jugos 100% exprimidos NFC sin concentrar ni azúcares agregados.',
      hasExact3D: false,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (id === 'jugos-planta-saenz-briones-allen' && isJugos) {
    return {
      badge: 'Sidra · Sáenz Briones',
      summary:
        'Bodega sidrera de Sáenz Briones y Cía. S.A.I.C. (CCU Argentina) en Allen (Río Negro): molienda y prensado de manzanas del Alto Valle, fermentación alcohólica controlada (14-18 °C), maduración en frío y fraccionamiento.',
      hasExact3D: false,
      preferredProcesoId: 'jugos-sidra-fermentacion-valle',
    };
  }
  if (id === 'jugos-planta-kleppe-cipolletti' && isJugos) {
    return {
      badge: 'Fruta industria · Kleppe',
      summary:
        'Complejo frutícola e industrial de Kleppe S.A. en Cipolletti (Río Negro): clasificación, conservación en atmósfera controlada y suministro de manzana y pera de industria hacia líneas de jugos y sidra.',
      hasExact3D: false,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (id === 'jugos-planta-mono-azul-regina' && isJugos) {
    return {
      badge: 'Fruta / NFC · Moño Azul',
      summary:
        'Complejo de Moño Azul S.A.C.I. y A. en Villa Regina: acondicionamiento frigorífico y abastecimiento integrado de manzanas y peras del Alto Valle para jugos NFC y concentrados.',
      hasExact3D: false,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (id === 'jugos-planta-mono-azul-vista-alegre' && isJugos) {
    return {
      badge: 'Fruta valle · Vista Alegre',
      summary:
        'Establecimiento de Moño Azul S.A.C.I. y A. en Vista Alegre Norte (Añelo, Neuquén): empaque y conservación frigorífica de pomáceas del valle neuquino con destino industrial y fresco.',
      hasExact3D: false,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }
  if (isJugos) {
    return {
      badge: 'Jugos / Sidra Alto Valle',
      summary:
        'Prensado de manzanas y peras, ultrafiltración, stripping de aromas (1:150), evaporación 70 °Brix y fermentación controlada de sidra.',
      hasExact3D: true,
      preferredProcesoId: 'jugos-concentrado-aromas-valle',
    };
  }

  // Boratos, bórax y ácido bórico (Salta y Jujuy / Puna y Campo Quijano)
  const isBoratos = planta.producto_id === 'boratos-acido-borico';
  if (id === 'borax-campo-quijano' && isBoratos) {
    return {
      badge: 'H3BO3 / Bórax · Campo Quijano',
      summary:
        'Complejo industrial de Borax Argentina S.A. en Campo Quijano (Salta): síntesis de ácido bórico por acidulación sulfúrica, fusión de bórax anhidro y formulación de boratos refinados.',
      hasExact3D: true,
      preferredProcesoId: 'boratos-acido-borico-h2so4',
    };
  }
  if (id === 'mlasa-campo-quijano' && isBoratos) {
    return {
      badge: 'Ácido bórico · MLASA / MSR',
      summary:
        'Planta de Manufacturas Los Andes S.A. (vinculada a Minera Santa Rita S.R.L.) en Campo Quijano (36.000 t/año): lixiviación continua de ulexita con H2SO4, filtración en caliente, cristalización y secado de ácido bórico.',
      hasExact3D: true,
      preferredProcesoId: 'boratos-acido-borico-h2so4',
    };
  }
  if (id === 'msr-olacapato' && isBoratos) {
    return {
      badge: 'Ulexita + H2SO4 · Olacapato',
      summary:
        'Complejo minero-industrial de Minera Santa Rita S.R.L. (MSR) en Olacapato (60.000 t/año de capacidad): beneficio de boratos de la Puna y planta modular cautiva de ácido sulfúrico (50 t/día).',
      hasExact3D: false,
      preferredProcesoId: 'boratos-acido-borico-h2so4',
    };
  }
  if (id === 'borax-tincalayu' && isBoratos) {
    return {
      badge: 'Tincal / Bórax · Tincalayu',
      summary:
        'Yacimiento a cielo abierto y planta de refinación de Borax Argentina S.A. en Salar del Hombre Muerto (Tincalayu, Salta): disolución en caliente y cristalización de bórax decahidratado y pentahidratado.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (id === 'borax-sijes' && isBoratos) {
    return {
      badge: 'Hidroboracita · Sijes',
      summary:
        'Yacimiento y concentrador magnético seco de Borax Argentina S.A. en Salar de Pastos Grandes (Sijes, Salta): concentración de hidroboracita y colemanita de alta ley.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (id === 'borax-porvenir' && isBoratos) {
    return {
      badge: 'Ulexita · Cauchari',
      summary:
        'Yacimiento El Porvenir de Borax Argentina S.A. en Salar de Cauchari (Susques, Jujuy): extracción selectiva de ulexita evaporítica para abastecimiento de plantas químicas.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (id === 'ulex-sol-de-manana' && isBoratos) {
    return {
      badge: 'Hidroboracita · Ulex Sijes',
      summary:
        'Mina Sol de Mañana de Ulex S.A. en Sijes (Los Andes, Salta): extracción de hidroboracita y colemanita de la Puna salteña.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (id === 'ulex-planta-alvarado' && isBoratos) {
    return {
      badge: 'Boratos · Ulex Alvarado',
      summary:
        'Planta industrial de Ulex S.A. en Estación Alvarado (Salta Capital): trituración, lavado, secado térmico y clasificación granulométrica de boratos refinados para exportación.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (id === 'pba-rio-blanco-palpala' && isBoratos) {
    return {
      badge: 'Ulexita · PBA Palpalá',
      summary:
        'Planta industrial de Procesadora de Boratos Argentinos S.A. en Río Blanco (Palpalá, Jujuy): deshidratación, calcinación, molienda fina y embolsado de concentrados de ulexita.',
      hasExact3D: false,
      preferredProcesoId: 'boratos-refinacion-borax',
    };
  }
  if (isBoratos) {
    return {
      badge: 'Boratos / H3BO3',
      summary:
        'Extracción de boratos en la Puna, refinación de bórax y acidulación sulfúrica continua hacia ácido bórico cristalino.',
      hasExact3D: true,
      preferredProcesoId: 'boratos-acido-borico-h2so4',
    };
  }

  // Maní industrial, aceite y cogeneración con cáscara (Córdoba y La Pampa)
  const isMani = planta.producto_id === 'mani-aceite-cogeneracion';
  if (id === 'agd-general-deheza-mani' && isMani) {
    return {
      badge: 'Maní HPS / Aceite · AGD',
      summary:
        'Complejo industrial de Aceitera General Deheza S.A. en General Deheza (600 t/día): selección HPS, blancheado, extracción continua de aceite de maní Reflex y harinas proteicas.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'agd-alejandro-roca-mani' && isMani) {
    return {
      badge: 'Maní HPS · AGD Roca',
      summary:
        'Planta manisera de Aceitera General Deheza S.A. en Alejandro Roca (600 t/día): recepción, secado controlado, descascarado y blancheado de maní confitero de exportación.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'prodeman-general-cabrera' && isMani) {
    return {
      badge: 'Maní HPS · Prodeman',
      summary:
        'Complejo industrial de Pro De Man S.A. en General Cabrera (150.000 t/año): secado, descascarado, blancheado, selectora óptica HPS, tostado y subproductos integrados con biomasa.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'oc-bioenergia-general-cabrera' && isMani) {
    return {
      badge: 'Biomasa cáscara · 10 MW',
      summary:
        'Central de bioenergía OC Bioenergía S.A.S. (Prodeman, 10 MW en General Cabrera): caldera acuotubular alimentada con ~50.000 t/año de cáscara de maní para inyección eléctrica al SADI.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'lorenzati-ruetsch-ticino' && isMani) {
    return {
      badge: 'Maní y aceite · Lorenzati',
      summary:
        'Complejo manisero y aceitero de Lorenzati, Ruetsch y Cía. S.A. en Ticino: descascarado, blancheado HPS, prensado expeller y extracción de aceite con envío de cáscara a cogeneración.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'gtb-ticino-biomasa' && isMani) {
    return {
      badge: 'Biomasa cáscara · 4 MW',
      summary:
        'Central térmica Generación Ticino Biomasa S.A. (4 MW MEM en Ticino): combustión de ~100 t/día de cáscara de maní para abastecer energía eléctrica renovable a la red.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'golden-peanut-alejandro-roca' && isMani) {
    return {
      badge: 'Maní alto oleico · Golden',
      summary:
        'Planta de Golden Peanut and Tree Nuts S.A. en Alejandro Roca (100.000 t/año): descascarado, blancheado y selección óptica de maní alto oleico para exportación.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'olega-villa-reduccion' && isMani) {
    return {
      badge: 'Maní HPS · Olega',
      summary:
        'Planta procesadora de Olega S.A.C.I.I.A. y F. en Villa Reducción (Juárez Celman, Córdoba): acondicionamiento, secado, descascarado y selección de maní confitero.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'maniagro-carnerillo' && isMani) {
    return {
      badge: 'Maní HPS · Maniagro',
      summary:
        'Planta industrial de Maniagro S.A. en Carnerillo (Juárez Celman, Córdoba): recepción, descascarado, blancheado y clasificación óptica de maní de exportación.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'manisel-pasco' && isMani) {
    return {
      badge: 'Maní HPS · Manisel',
      summary:
        'Planta manisera de Manisel S.A. en Pasco (General San Martín, Córdoba): limpieza, descascarado mecánico, blancheado térmico y selección electrónica.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'adecoagro-dalmacio-velez-mani' && isMani) {
    return {
      badge: 'Maní · Adecoagro D. Vélez',
      summary:
        'Planta procesadora de Adeco Agropecuaria S.A. en Dalmacio Vélez Sarsfield (Tercero Arriba, Córdoba): acondicionamiento, descascarado y clasificación de maní de exportación.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'pelayo-general-pico' && isMani) {
    return {
      badge: 'Maní HACCP · Pelayo',
      summary:
        'Planta procesadora de Pelayo Agronomía S.A. en General Pico (Maracó, La Pampa): limpieza, descascarado, blancheado y exportación de maní confitero bajo certificación HACCP.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (id === 'la-orquidea-general-pico' && isMani) {
    return {
      badge: 'Tostado maní · La Orquídea',
      summary:
        'Establecimiento Tostadero La Orquídea en el Parque Agroalimentario de General Pico (La Pampa): tostado, confitado y elaboración de derivados de maní.',
      hasExact3D: false,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }
  if (isMani) {
    return {
      badge: 'Maní / Cogeneración',
      summary:
        'Secado controlado, descascarado, blancheado HPS, extracción de aceite por hexano y cogeneración eléctrica con cáscara de maní.',
      hasExact3D: true,
      preferredProcesoId: 'mani-descascarado-aceite-cogeneracion',
    };
  }

  // Textiles, tintorería industrial y acabado (Catamarca, La Rioja, Santiago del Estero, Tucumán y Tierra del Fuego)
  const isTextil = planta.producto_id === 'textil-tintoreria-acabado';
  if (id === 'coteminas-la-banda' && isTextil) {
    return {
      badge: 'Tintorería / PTAR · Coteminas',
      summary:
        'Complejo textil integrado de Coteminas Argentina S.A. en La Banda (RP 11 Km 3): hilandería, tejeduría, tintorería, estampería, terminación y planta biológica de ultrafiltración (95% remoción DQO).',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'santista-famailla' && isTextil) {
    return {
      badge: 'Denim índigo · Santista',
      summary:
        'Planta integrada de Santista Argentina S.A. en Aguas Blancas (Famaillá, Tucumán): hilatura, tejeduría plana, teñido índigo, gabardinas workwear y planta biológica con lagunas aireadas (ISO 9001 e ISO 14001).',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'algodonera-del-valle-el-pantanillo' && isTextil) {
    return {
      badge: 'Hilandería · El Pantanillo',
      summary:
        'Complejo de Algodonera del Valle S.A. en El Pantanillo (Catamarca, >2.000 t/mes): hilados de algodón cardados, peinados, open-end y air-jet y tejidos de punto crudos.',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'ritex-la-rioja' && isTextil) {
    return {
      badge: 'Tintorería · Ritex La Rioja',
      summary:
        'Complejo vertical de Ritex S.A. en Parque Industrial La Rioja (>80.000 m²): 16.000 t/año en hilandería, >15.000 t/año en tejeduría y 11.000 t/año en tintorería.',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'enod-cladd-la-rioja' && isTextil) {
    return {
      badge: 'Tintorería 31,8 kt · ENOD',
      summary:
        'Planta de ENOD S.A. (Grupo CLADD) en Parque Industrial La Rioja: hilandería, tejeduría circular, tintorería (2.650.000 kg/mes) y estampería rotativa (1.600.000 m/mes).',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'colortex-karatex-la-rioja' && isTextil) {
    return {
      badge: 'Teñido continuo · Colortex',
      summary:
        'Complejo integrado de Colortex S.A. (Karatex, 29.000 m² en La Rioja): hilandería 100% algodón, tejeduría plana/toalla, blanqueo enzimático y tren de teñido continuo (>80 m).',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if ((id === 'hilado-tnplatex-catamarca' || id === 'hilado-tnplatex-la-rioja' || id === 'hilado-tnplatex-los-gutierrez') && isTextil) {
    return {
      badge: 'Hilatura / Tejido · TN&Platex',
      summary:
        'Complejo industrial de Hilado S.A. (TN & Platex): hilatura Open-End y convencional, tejido de punto crudo y textiles técnicos industriales.',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (id === 'sueno-fueguino-rio-grande' && isTextil) {
    return {
      badge: 'Textil · Sueño Fueguino',
      summary:
        'Planta industrial de Sueño Fueguino S.A. en Río Grande (desde 1981, Ley 19.640): fabricación y terminación textil de sábanas y blanquería.',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }
  if (isTextil) {
    return {
      badge: 'Textil / Tintorería',
      summary:
        'Hilatura, tejeduría, blanqueo oxidativo con H2O2, mercerizado con NaOH, teñido reactivo/índigo y acabado textil.',
      hasExact3D: true,
      preferredProcesoId: 'textil-tintoreria-acabado-continuo',
    };
  }

  // Ciclo Nuclear Químico (Dioxitek, CONUAR, NA-SA, ENSI PIAP, CNEA RA-3, INVAP)
  const isNuclear = planta.producto_id === 'ciclo-nuclear-quimico';
  if ((id === 'dioxitek-alta-cordoba' || n.includes('dioxitek')) && isNuclear) {
    return {
      badge: 'UO2 · Línea AUC',
      summary:
        'Única planta argentina de purificación química TBP, precipitación AUC (CNEA E.0.16.126) y reducción en lecho fluidizado H2 a polvo cerámico UO2 grado nuclear (récord 190 t en 2025).',
      hasExact3D: true,
      preferredProcesoId: 'ciclo-nuclear-uo2-combustibles',
    };
  }
  if ((id === 'conuar-ezeiza' || n.includes('conuar')) && isNuclear) {
    return {
      badge: 'Combustibles y Zircaloy',
      summary:
        'Sinterizado de pastillas UO2 (1.750 °C), tubos sin costura de Zircaloy-4 (división TAA ex-FAE) y ensamble del 100% de los elementos combustibles de Atucha I/II, Embalse y RA-3 (210 t U en 2024; 185 t U en 2025).',
      hasExact3D: true,
      preferredProcesoId: 'ciclo-nuclear-uo2-combustibles',
    };
  }
  if ((id === 'nasa-atucha-lima' || n.includes('atucha')) && isNuclear) {
    return {
      badge: 'Centrales Atucha I-II',
      summary:
        'Complejo Nuclear Atucha en Lima (Zárate): Atucha I (362 MWe en extensión de vida) y Atucha II (745 MWe; 5.408.370 MWh netos récord en 2025), alimentados con elementos combustibles de CONUAR.',
      hasExact3D: false,
      preferredProcesoId: 'ciclo-nuclear-uo2-combustibles',
    };
  }
  if ((id === 'nasa-embalse' || n.includes('embalse')) && isNuclear) {
    return {
      badge: 'Central Embalse · CANDU',
      summary:
        'Central Nuclear Embalse (656 MWe CANDU, 5.352.203 MWh netos récord en 2025) con recarga continua de combustibles CONUAR e irradiación de barras de Cobalto-60 junto a CNEA y Dioxitek.',
      hasExact3D: false,
      preferredProcesoId: 'ciclo-nuclear-uo2-combustibles',
    };
  }
  if ((id === 'ensi-piap-arroyito' || n.includes('piap')) && isNuclear) {
    return {
      badge: 'Agua pesada D2O (PIAP)',
      summary:
        'Planta Industrial de Agua Pesada en Arroyito (diseño 200 t/año al 99,85% D2O en dos líneas por intercambio monotérmico amoníaco-hidrógeno, en conservación desde 2017) operada por ENSI S.E.',
      hasExact3D: false,
      preferredProcesoId: 'ciclo-nuclear-d2o-radioisotopos',
    };
  }
  if ((id === 'cnea-cae-ra3' || n.includes('ra-3')) && isNuclear) {
    return {
      badge: 'Radioisótopos · RA-3',
      summary:
        'Centro Atómico Ezeiza de la CNEA: reactor RA-3 (10 MW, 25 EC U3O8 al 19,9%) y celdas calientes para producción médica de Mo-99/Tc-99m, I-131, Sm-153, Cr-51 y P-32, junto al proyecto RA-10/PPRF.',
      hasExact3D: false,
      preferredProcesoId: 'ciclo-nuclear-d2o-radioisotopos',
    };
  }
  if ((id === 'invap-bariloche' || n.includes('invap')) && isNuclear) {
    return {
      badge: 'Ingeniería nuclear · INVAP',
      summary:
        'Sede central de INVAP S.A.U. en Bariloche: diseño y fabricación de reactores de investigación (RA-10, OPAL) y plantas radioquímicas de radioisótopos por fisión (PPRF Mo-99/I-131) para CNEA.',
      hasExact3D: false,
      preferredProcesoId: 'ciclo-nuclear-d2o-radioisotopos',
    };
  }
  if (isNuclear) {
    return {
      badge: 'Ciclo nuclear',
      summary:
        'Purificación de uranio a UO2, fabricación de combustibles PHWR y Zircaloy, agua pesada D2O y radioisótopos médicos.',
      hasExact3D: true,
      preferredProcesoId: 'ciclo-nuclear-uo2-combustibles',
    };
  }

  const fallbackBadge = producto ? shortChainLabel(producto) : planta.localidad;
  return {
    badge: fallbackBadge,
    summary:
      producto?.descripcion_corta ??
      `Complejo industrial operativo en ${planta.localidad}.`,
    hasExact3D: PRODUCTS_WITH_3D.has(planta.producto_id),
  };
}
