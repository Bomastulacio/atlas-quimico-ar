import type { Producto } from '@/schemas';
import type { FichaProducto } from './index';

export interface ProductKpiCard {
  label: string;
  value: string;
  sublabel: string;
  valueClass?: string;
  scope?: 'nacional' | 'proceso' | 'planta';
}

export interface ProductAnatomyHeader {
  title: string;
  description: string;
  hint: string;
}

export interface ProcesoRouteMeta {
  etiqueta: string;
  etiquetaCorta: string;
  ubicacion: string;
  ubicacionCorta: string;
  categoriaKicker: string;
  formulaTag?: string;
}

export interface ProductPageDerivedView {
  seoTitle: string;
  seoDescription: string;
  badgeBgClass: string;
  formulaTextClass: string;
  jurisdiccionLine: string;
  kpis: ProductKpiCard[];
  anatomy?: ProductAnatomyHeader;
  diagramTitle: string;
  diagramDescription: string;
  diagramBadge?: { label: string; strong: string };
  procesoMetaById?: Record<string, ProcesoRouteMeta>;
  ncmLabels: Record<string, string>;
  sinDatosProduccionExplicacion?: string;
}

const CATEGORY_STYLE: Record<
  Producto['categoria'],
  { bg: string; text: string }
> = {
  metalurgia: { bg: 'bg-cobalt', text: 'text-cobalt' },
  fertilizantes: { bg: 'bg-cobalt', text: 'text-cobalt' },
  mineria_quimica: { bg: 'bg-emerald-react', text: 'text-emerald-react' },
  bioenergia: { bg: 'bg-emerald-react', text: 'text-emerald-react' },
  agroindustria: { bg: 'bg-ochre-metal', text: 'text-ochre-metal' },
  petroquimica: { bg: 'bg-signal-red', text: 'text-signal-red' },
};

const ANATOMY_BY_PRODUCT: Record<string, ProductAnatomyHeader> = {
  aluminio: {
    title: 'Circuito 3D en movimiento en Aluar (Puerto Madryn)',
    description:
      'Lámina técnica interactiva en 3D desde el Golfo Nuevo y el Muelle Almirante Storni hasta la fundición: muestra cómo viaja la alúmina por succión neumática a los silos, el monorriel de ánodos, el interior de la cuba Hall-Héroult, el reciclo GTC y el crisol de sifonado hacia colada.',
    hint: 'Orbitá en 3D, arrastrá el ciclo 0° a 360° o grabá un clip WebM a 60 fps',
  },
  algodon: {
    title: 'Circuito 3D en movimiento en Chaco (Las Breñas y polo algodonero)',
    description:
      'Lámina técnica interactiva en 3D desde los módulos de algodón en bruto hasta la hilatura textil: muestra la succión neumática y secado, el banco de sierras desmotadoras que separa fibra (1,0 t) y semilla (1,7 t), la prensa hidráulica HVI y el blanqueo libre de cloro con H2O2.',
    hint: 'Orbitá en 3D, cambiá de paso o grabá un clip WebM a 60 fps',
  },
  metanol: {
    title: 'Circuito 3D en movimiento en Neuquén (Plaza Huincul)',
    description:
      'Lámina interactiva en 3D del proceso gas-químico: desulfuración ZnO, horno reformador SMR a 850 °C, compresión de syngas a 65 bar, reactor catalítico Cu/ZnO con reciclo cerrado y destilación grado AA.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  polipropileno: {
    title: 'Circuito 3D de referencia: Polipropileno FCC (modelo Luján de Cuyo, Mendoza)',
    description:
      'Lámina interactiva en 3D desde el craqueo catalítico fluido FCC de refinería y el splitter C3 hasta la polimerización fase gas Ziegler-Natta, reciclo de monómero y extrusión de pellets de polipropileno.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'bioetanol-maiz': {
    title: 'Circuito 3D en movimiento en Córdoba (Río Cuarto y Villa María)',
    description:
      'Lámina interactiva en 3D de una biorrefinería de molienda seca: silos y molino de martillos, hidrólisis enzimática a 95 °C, fermentación cerrada con captura de CO2, tamices moleculares 3A y centrifugado de burlanda proteica DDGS.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'bioetanol-cana': {
    title: 'Circuito 3D en movimiento en Tucumán (Depto. Cruz Alta)',
    description:
      'Lámina interactiva en 3D del complejo sucroalcoholero: tandem de trapiches, clarificación y tacho de azúcar flexible, fermentación rápida con reciclo de levaduras, destilería 3A y caldera de cogeneración a bagazo.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'soda-solvay': {
    title: 'Circuito 3D en movimiento en Río Negro (San Antonio Oeste)',
    description:
      'Lámina interactiva en 3D del proceso Solvay: purificación de salmuera y horno vertical de caliza, absorción de amoníaco, torres de carbonatación de NaHCO3, calcinador rotativo y recuperación cerrada de NH3.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'cal-industrial': {
    title: 'Circuito 3D en movimiento en San Juan (Los Berros, Sarmiento)',
    description:
      'Lámina interactiva en 3D del polo calero industrial: trituración y zarandeo de caliza, horno vertical regenerativo PFRK de doble cuba a 1.050 °C, filtro de mangas, hidratador continuo y silos de despacho.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'oro-plata': {
    title: 'Circuito 3D en movimiento en Santa Cruz (Macizo del Deseado)',
    description:
      'Lámina interactiva en 3D de la hidrometalurgia aurífera: molienda SAG/bolas, lixiviación cianurada aireada, precipitación Merrill-Crowe con zinc, fundición a lingotes doré y detoxificación INCO.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'celulosa-kraft': {
    title: 'Circuito 3D en movimiento en Misiones (Puerto Esperanza)',
    description:
      'Lámina interactiva en 3D de la planta Kraft de fibra larga: descortezado y chipeado de pino, digestor continuo con licor blanco a 168 °C, blanqueo ECF, túnel secador y ciclo cerrado de caldera recuperadora y caustificación.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'glp-gas-natural': {
    title: 'Circuito 3D de referencia: Procesamiento criogénico de gas y GLP (modelo Cuenca Austral)',
    description:
      'Lámina interactiva en 3D de una planta criogénica de acondicionamiento y fraccionamiento de GLP (modelo Río Grande, Tierra del Fuego): slug catcher a 75 bar, tamices moleculares 4A, turbo-expansión a -95 °C, tren de columnas C2/C3/C4 y esferas presurizadas.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'sal-industrial': {
    title: 'Circuito 3D en movimiento en La Pampa (Salinas Grandes de Hidalgo)',
    description:
      'Lámina interactiva en 3D de la refinación de cloruro de sodio: cosecha evaporítica en salina, molienda húmeda, lavado contracorriente en salmuera saturada, centrifugación pusher, secado en lecho fluido y silos.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'cemento-clinker': {
    title: 'Circuito 3D de referencia: Horno cementero vía seca (modelo La Calera, San Luis)',
    description:
      'Lámina interactiva en 3D de una planta cementera vía seca con torre precalcinadora: molino vertical de crudo, torre de 5 ciclones a 900 °C, horno rotativo a 1.450 °C, enfriador de parrilla con aire terciario y molienda con yeso.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'citricos-limoneno': {
    title: 'Circuito 3D en movimiento en Entre Ríos (Concordia y Federación)',
    description:
      'Lámina interactiva en 3D del complejo citrícola entrerriano: extracción integral en frío, centrifugación y winterización de aceite esencial D-limoneno, evaporación multiefecto TASTE a 65 °Brix y secado de cáscara.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'resina-colofonia': {
    title: 'Circuito 3D en movimiento en Corrientes (Gobernador Virasoro)',
    description:
      'Lámina interactiva en 3D del proceso forestoquímico: fusión de miera de Pinus elliottii, filtración prensa y lavado, decantación continua, destilación por arrastre de vapor a 175 °C y recuperación de trementina y colofonia.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'tanino-quebracho': {
    title: 'Circuito 3D de referencia: Extracción de extracto de quebracho (Formosa y Chaco)',
    description:
      'Lámina interactiva en 3D de la extracción de polifenoles de quebracho colorado: chipeado de duramen, batería de autoclaves difusores a 110 °C, caldera de biomasa, evaporación al vacío, sulfitación y torre spray.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'aceite-oliva': {
    title: 'Circuito 3D en movimiento en La Rioja (Chilecito y Aimogasta)',
    description:
      'Lámina interactiva en 3D de la almazara continua de dos fases: deshojado y molienda, malaxado en frío por debajo de 27 °C, decanter horizontal ecológico, centrífuga vertical y bodega inox bajo manta de N2.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'farmoquimica-ifa': {
    title: 'Circuito 3D en movimiento en CABA (Comuna 9, Mataderos)',
    description:
      'Lámina interactiva en 3D de síntesis orgánica fina GMP: reactor batch vitrificado inertizado, clarificación y columna recuperadora de solventes en ciclo cerrado, cristalización, centrífuga Nutsche y secador al vacío ISO 8.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'galvanizado-caliente': {
    title: 'Circuito 3D en movimiento en General Rodríguez (Druetta Hnos. S.A.)',
    description:
      'Lámina interactiva en 3D del galvanizado por inmersión en caliente: puente grúa de 12 t, desengrase alcalino, decapado en HCl, fluxado y secado (60-100 °C), cuba principal de zinc fundido de 13 m a 450 °C, enfriamiento y lavado de humos.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'acido-sulfurico-fosfatados': {
    title: 'Circuito 3D en movimiento: Ácido sulfúrico (DCDA) y Superfosfato Simple (SSP)',
    description:
      'Lámina interactiva en 3D de la síntesis de ácido sulfúrico por doble contacto y doble absorción (combustión de azufre a 1.050 °C, caldera de vapor, convertidor V2O5 de 4 lechos y torres de absorción) acoplada a la acidulación de roca fosfórica y granulación de SSP.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'vidrio-industrial': {
    title: 'Circuito 3D en movimiento: Fusión regenerativa de vidrio (Float y envases IS)',
    description:
      'Lámina interactiva en 3D de la industria vidriera sódico-cálcica: dosificación de arena silícea, soda Solvay, caliza y cullet reciclado, horno regenerativo a 1.550 °C, baño de estaño fundido Float / conformado IS, túnel de recocido y filtro de gases.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'rendering-sebo-oleoquimica': {
    title: 'Circuito 3D en movimiento: Rendering seco continuo (sebo y harinas proteicas)',
    description:
      'Lámina interactiva en 3D de la valorización de subproductos cárnicos y avícolas: recepción bajo depresión, trituración (<50 mm), digestor continuo encamisado con discos a vapor (115-133 °C), percolación y prensa a tornillo, clarificación de sebo, molienda de harina proteica y biofiltro MTD de vahos.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'malteria-cerveceria': {
    title: 'Circuito 3D de referencia: Cervecería industrial y recuperación de CO2 biogénico',
    description:
      'Lámina interactiva en 3D del proceso cervecero industrial: maceración enzimática (65-75 °C) y cuba filtro lauter tun, paila de cocción con lúpulo (100 °C) y enfriador de placas, batería de fermentadores cilindro-cónicos CCT en corte, planta recuperadora y licuefacción de CO2 alimenticio (-20 °C, 17 bar), filtración y pasteurización.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'lacteos-leche-polvo': {
    title: 'Circuito 3D de referencia: Evaporación MVR al vacío y torre de secado spray lácteo',
    description:
      'Lámina interactiva en 3D del corazón térmico de la industria láctea exportadora: recepción refrigerada (4 °C) y descremadora centrífuga, pasteurizador de placas HTST regenerativo, evaporador de película descendente al vacío (MVR) en corte, torre de secado spray con atomizador rotativo a 190 °C, lecho fluidizado FBD y ciclones con retorno de finos.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'azucar-cana-cogeneracion': {
    title: 'Circuito 3D de referencia: Ingenio azucarero integrado y caldera de cogeneración a bagazo',
    description:
      'Lámina interactiva en 3D del complejo sucroenergético del NOA: tándem de molinos con imbibición, clarificador continuo de jugo a 105 °C, batería de evaporación de múltiple efecto en corte, tachos de cristalización al vacío (65 °C, 0,18 bar), centrífugas con salida de melaza y caldera acuotubular de alta presión (67 bar) con turbogenerador a bagazo.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'yerba-mate-te': {
    title: 'Circuito 3D de referencia: Secadero a biomasa, estacionamiento y molino de yerba mate',
    description:
      'Lámina interactiva en 3D de la industrialización de yerba mate en Misiones y Corrientes: recepción de hoja verde, tambor sapecador rotativo (450 °C, 25 s) alimentado por quemador de chips forestales, secadero de cinta multipiso en corte (90-110 °C), cámara de estacionamiento acelerado (50-60 °C), zarandas vibratorias CAA Art. 1194 y envasado.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'bebidas-analcoholicas': {
    title: 'Circuito 3D en movimiento en CABA (Planta Alcorta, Comuna 4)',
    description:
      'Lámina técnica interactiva en 3D del embotellado industrial de bebidas carbonatadas: tren de carbón activado y ósmosis inversa, sala de jarabe simple y pasteurizador de placas, enfriador-carbonatador isobárico a 2-4 °C en corte, sopladora rotativa PET + llenadora isobárica y estación CIP con planta de efluentes.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'generacion-termoelectrica': {
    title: 'Circuito 3D en movimiento en CABA (Puerto Nuevo y Costanera)',
    description:
      'Lámina técnica interactiva en 3D de una central termoeléctrica en ciclo combinado Brayton-Rankine a orillas del Río de la Plata: estación de gas natural (96% matriz térmica), turbina de gas Dry Low NOx en corte, caldera recuperadora HRSG multipresión con chimenea, turbina de vapor + condensador refrigerado por río y patio de transformadores 132/220 kV hacia el SADI.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'frigorificos-carnes': {
    title: 'Circuito 3D de referencia: Frigorífico bovino Ciclo I-II, frío NH3 y biogás',
    description:
      'Lámina técnica interactiva en 3D de un frigorífico bovino exportador: playa de faena higiénica con riel aéreo (Ciclo I), cámara de oreo alimentada por central de amoníaco NH3 (<= 7 °C), sala climatizada de desposte y envasado al vacío (Ciclo II), túnel de congelación rápida a -35 °C y tren DAF + digestor anaerobio de biogás.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'pinturas-recubrimientos': {
    title: 'Circuito 3D de referencia: Formulación batch, dispersor Cowles y control COV',
    description:
      'Lámina técnica interactiva en 3D de una planta de pinturas arquitectónicas e industriales: tolva de TiO2 y CaCO3 con filtro de mangas (90% abatimiento MP), dispersor de alto cizallamiento Cowles (20-25 m/s) y molino de perlas, tanque cerrado let-down con condensador de COV, ajuste tintométrico IRAM 1109 y línea gravimétrica de envasado.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'vitivinicultura-mosto-tartarico': {
    title: 'Circuito 3D de referencia: Vinificación industrial, frío tartárico y evaporación MCR',
    description:
      'Lámina técnica interactiva en 3D del complejo vitivinícola y mostero de Cuyo y el NOA: despalilladora y prensa neumática en corte, fermentadores encamisados con agua glicolada y venteo CO2/VOC, estabilización tartárica en frío (-4 °C) con salida de orujos a Ruta 2, desulfitador/resinas IX + evaporador multiefecto al vacío (65-68 °Brix) y línea de embotellado.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'pesca-harina-aceite-omega3': {
    title: 'Circuito 3D de referencia: Reducción pesquera a harina proteica y aceite Omega-3',
    description:
      'Lámina técnica interactiva en 3D del tren húmedo de reducción pesquera en Patagonia (Chubut, Santa Cruz y Tierra del Fuego): cocedor indirecto a vapor (90-95 °C), prensa doble tornillo, decánter y centrífugas trifásicas de aceite EPA/DHA, evaporador multiefecto de agua de cola y secador rotativo a harina estabilizada.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'lana-lanolina': {
    title: 'Circuito 3D en movimiento en Trelew (Polo Lanero del Parque Industrial)',
    description:
      'Lámina técnica interactiva en 3D del lavado industrial de lana Merino patagónica y recuperación de lanolina: apertura de vellones, tren de 5 bateas en contracorriente (50-65 °C), centrífugas de grasa lanar (85-95 °C) con reciclo acuoso, secador de tambor y cardado/peinado en bobinas tops.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'ferroaleaciones-carburo-calcio': {
    title: 'Circuito 3D de referencia: Horno eléctrico de arco sumergido (FeSi 75% y CaC2)',
    description:
      'Lámina técnica interactiva en 3D de la electrometalurgia cuyana (San Juan y Mendoza): dosificación de cuarzo/coque, horno de arco sumergido trifásico (1.800-2.000 °C) con electrodos Søderberg, colada en cuchara, torre de enfriamiento y filtro de mangas para microsílice amorfa y línea de trituración/cored wire.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'arroz-cogeneracion': {
    title: 'Circuito 3D de referencia: Molino arrocero industrial y caldera a cáscara de arroz',
    description:
      'Lámina técnica interactiva en 3D del complejo arrocero del Litoral y NEA (Corrientes, Entre Ríos y Formosa): silos y secadora continua, descascaradora de rodillos (20% cáscara biomasa), autoclave de parboilizado hidrotermal, blanqueadores y selectora óptica, y caldera de biomasa con retorno de vapor a secado.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'quimica-rio-tercero': {
    title: 'Circuito 3D en movimiento en Río Tercero (Cloro-Soda, HCl y PAC)',
    description:
      'Lámina técnica interactiva en 3D del complejo inorgánico del Polo Químico de Río Tercero (Córdoba): purificación de salmuera, electrolizador de membrana Cl2/NaOH/H2, horno quemador de síntesis de HCl 33% y torre de hipoclorito, reactor autoclave de digestión de hidróxido de aluminio para PAC y tanques de despacho.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'jugos-alto-valle-aromas': {
    title: 'Circuito 3D en movimiento en el Alto Valle (Villa Regina y General Roca)',
    description:
      'Lámina técnica interactiva en 3D de la industrialización de manzanas y peras: lavado y prensado de fruta, maceración enzimática con pectinasas y ultrafiltración, columna de stripping de aromas volátiles (1:150), evaporación multiefecto al vacío (70 °Brix) y despacho aséptico en frío.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'boratos-acido-borico': {
    title: 'Circuito 3D de referencia: Lixiviación ácida de boratos y cristalización de H3BO3 (Campo Quijano)',
    description:
      'Lámina técnica interactiva en 3D del beneficio químico de ulexita e hidroboracita de la Puna: molienda fina, lixiviación continua con H2SO4 y agua madre a 90 °C, separación hidráulica y filtro prensa de yeso, cristalizadores por enfriamiento, centrifugado y secador rotativo de ácido bórico.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'mani-aceite-cogeneracion': {
    title: 'Circuito 3D de referencia: Procesamiento de maní, aceite y caldera de cáscara (Córdoba / La Pampa)',
    description:
      'Lámina técnica interactiva en 3D del complejo manisero integrado: silos aireados y secado controlado (<10% H2O), descascarado con aspiración neumática de cáscara, horno blancheador y selectora óptica HPS, extracción de aceite por expeller y hexano y caldera acuotubular de cáscara para cogeneración al SADI.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'textil-tintoreria-acabado': {
    title: 'Circuito 3D de referencia: Hilatura, blanqueo H2O2, mercerizado NaOH, tintorería y PTAR',
    description:
      'Lámina técnica interactiva en 3D del proceso húmedo y seco textil: apertura e hilatura, telar de tela cruda, desengomado enzimático y blanqueo libre de cloro (H2O2), mercerizado bajo tensión con reciclo de NaOH, autoclaves Jet y torre de oxidación índigo, rama ténter (170 °C) y clarificador biológico MBR/UF.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
  'ciclo-nuclear-quimico': {
    title: 'Circuito 3D en movimiento: Purificación UO2 (Córdoba) y Combustibles PHWR (Ezeiza)',
    description:
      'Lámina técnica interactiva en 3D desde la disolución nítrica de U3O8 y extracción TBP hasta los haces combustibles: muestra la precipitación continua de AUC, la reducción térmica en lecho fluidizado con H2 a polvo UO2, el horno de sinterizado a 1.750 °C, la laminación de vainas Zircaloy-4 y la soldadura TIG bajo helio.',
    hint: 'Orbitá en 3D, cambiá de etapa o grabá un clip WebM a 60 fps',
  },
};

const PROCESO_META_BY_PRODUCT: Record<
  string,
  Record<string, ProcesoRouteMeta>
> = {
  litio: {
    'litio-salmuera-carbonatacion': {
      etiqueta: 'Evaporación solar y carbonatación',
      etiquetaCorta: 'Evaporación solar',
      ubicacion: 'Salar de Olaroz, Susques (Jujuy)',
      ubicacionCorta: 'Olaroz · Jujuy',
      categoriaKicker: 'Evaporación solar',
      formulaTag: 'Li2CO3',
    },
    'litio-dle-adsorcion': {
      etiqueta: 'Extracción Directa de Litio por adsorción (DLE)',
      etiquetaCorta: 'Extracción directa (DLE)',
      ubicacion: 'Fénix (Catamarca) y Rincón (Salta)',
      ubicacionCorta: 'Fénix y Rincón',
      categoriaKicker: 'Extracción directa (DLE)',
      formulaTag: 'Li2CO3 · DLE',
    },
  },
  petroquimica: {
    'petroquimica-steam-cracking-polietileno': {
      etiqueta: 'Steam Cracking de etano a Polietileno',
      etiquetaCorta: 'Etileno y Polietileno',
      ubicacion: 'Complejo Dow Bahía Blanca (LDPE / LLDPE / HDPE)',
      ubicacionCorta: 'Dow · Bahía Blanca',
      categoriaKicker: 'Petroquímica · Olefinas',
      formulaTag: 'C2H4 / PE',
    },
    'petroquimica-cloro-alcali-pvc': {
      etiqueta: 'Cloro-Álcali de membrana y cadena PVC',
      etiquetaCorta: 'Cloro-Álcali y PVC',
      ubicacion: 'Complejo Unipar Indupa Bahía Blanca (NaOH + PVC)',
      ubicacionCorta: 'Unipar · Bahía Blanca',
      categoriaKicker: 'Petroquímica · Cloro-vinílica',
      formulaTag: 'Cl2 / NaOH / PVC',
    },
    'petroquimica-reformado-btx-ensenada': {
      etiqueta: 'Reformado catalítico y aromáticos BTX',
      etiquetaCorta: 'Aromáticos BTX',
      ubicacion: 'Complejo Industrial Ensenada (YPF CIE)',
      ubicacionCorta: 'YPF CIE · Ensenada',
      categoriaKicker: 'Petroquímica · Aromáticos',
      formulaTag: 'BTX',
    },
    'petroquimica-estireno-poliestireno-sbr': {
      etiqueta: 'Etilbenceno, estireno monómero, SBR y poliestireno',
      etiquetaCorta: 'Estireno, SBR y PS',
      ubicacion: 'Pampa Energía · PGSM (Santa Fe) y Zárate (Buenos Aires)',
      ubicacionCorta: 'Pampa · PGSM y Zárate',
      categoriaKicker: 'Petroquímica · Estirénicos',
      formulaTag: 'C8H8 / PS / SBR',
    },
    'petroquimica-refinacion-conversion-campana': {
      etiqueta: 'Refinación de conversión total (Coker, FCC y ULSD)',
      etiquetaCorta: 'Refinación Campana',
      ubicacion: 'Refinería Campana · AXION energy / PAE (Buenos Aires)',
      ubicacionCorta: 'AXION · Campana',
      categoriaKicker: 'Refinación',
      formulaTag: 'ULSD / Naftas / Coque',
    },
    'petroquimica-refinacion-la-plata': {
      etiqueta: 'Refinación de conversión profunda (Topping A/C/D, Coqueo y FCC)',
      etiquetaCorta: 'Refinación La Plata',
      ubicacion: 'Complejo Industrial La Plata (YPF CILP · Ensenada)',
      ubicacionCorta: 'YPF CILP · Ensenada',
      categoriaKicker: 'Refinación',
      formulaTag: 'Crudo · ULSD / Coque',
    },
  },
  'glp-gas-natural': {
    'glp-fraccionamiento-austral': {
      etiqueta: 'Procesamiento criogénico de gas y GLP (Cuenca Austral)',
      etiquetaCorta: 'Criogénico Cuenca Austral',
      ubicacion: 'Río Cullen, Río Grande (Tierra del Fuego)',
      ubicacionCorta: 'TotalEnergies · T. del Fuego',
      categoriaKicker: 'Gas y GLP criogénico',
      formulaTag: 'C3H8 / C4H10',
    },
    'glp-acondicionamiento-vaca-muerta': {
      etiqueta: 'Acondicionamiento de gas y extracción NGL/GLP',
      etiquetaCorta: 'Acondicionamiento de gas',
      ubicacion: 'Vaca Muerta (Añelo y Loma La Lata) + TGS Cerri (Bahía Blanca)',
      ubicacionCorta: 'Vaca Muerta y Cerri',
      categoriaKicker: 'Acondicionamiento de gas',
      formulaTag: 'CH4 / NGL',
    },
    'glp-tratamiento-crudo-vaca-muerta': {
      etiqueta: 'Tratamiento y estabilización de crudo (PTC / OTP)',
      etiquetaCorta: 'Tratamiento de crudo',
      ubicacion: 'Loma Campana (YPF) y Bajada del Palo Oeste (Vista), Añelo',
      ubicacionCorta: 'Añelo · Vaca Muerta',
      categoriaKicker: 'Tratamiento de crudo',
      formulaTag: 'Shale Oil',
    },
  },
  'cemento-clinker': {
    'cemento-horno-seco-san-luis': {
      etiqueta: 'Clinkerización vía seca con torre precalcinadora',
      etiquetaCorta: 'Clinkerización vía seca',
      ubicacion: 'Olavarría, San Luis, Catamarca y Zapala',
      ubicacionCorta: 'Plantas integradas',
      categoriaKicker: 'Clinkerización',
      formulaTag: 'Ca3SiO5 / Ca2SiO4',
    },
    'cemento-molienda-escoria-ramallo': {
      etiqueta: 'Molienda de cemento Portland y escoria',
      etiquetaCorta: 'Molienda de cemento',
      ubicacion: 'Planta Loma Negra Ramallo (Buenos Aires)',
      ubicacionCorta: 'Loma Negra · Ramallo',
      categoriaKicker: 'Molienda de cemento',
      formulaTag: 'Cemento + Escoria',
    },
  },
  'malteria-cerveceria': {
    'malteria-cebada-malteado': {
      etiqueta: 'Malteado industrial de cebada (remojo, germinación y kilning)',
      etiquetaCorta: 'Malteado de cebada',
      ubicacion: 'Tres Arroyos, Puán, Bahía Blanca y Punta Alvear',
      ubicacionCorta: 'Malterías · BA y SF',
      categoriaKicker: 'Maltería industrial',
      formulaTag: 'HS 1107.10 · Malta',
    },
    'cerveceria-fermentacion-co2': {
      etiqueta: 'Elaboración de cerveza industrial y recuperación de CO2',
      etiquetaCorta: 'Cervecería y CO2',
      ubicacion: 'Quilmes, Zárate, Luján y Santa Fe',
      ubicacionCorta: 'Quilmes y CCU · BA/SF',
      categoriaKicker: 'Cervecería industrial',
      formulaTag: 'C2H5OH / CO2',
    },
  },
  'lacteos-leche-polvo': {
    'lacteos-leche-polvo-spray': {
      etiqueta: 'Evaporación al vacío (MVR/TVR) y secado spray de leche en polvo',
      etiquetaCorta: 'Leche en polvo (Spray)',
      ubicacion: 'General Rodríguez, Morteros, Tío Pujio y Chivilcoy',
      ubicacionCorta: 'Secado · BA y CBA',
      categoriaKicker: 'Leche en polvo · Spray',
      formulaTag: 'HS 0402 · LPE/LPD',
    },
    'lacteos-quesos-lactosuero': {
      etiqueta: 'Quesería industrial y fraccionamiento de lactosuero por membranas (UF/RO)',
      etiquetaCorta: 'Quesos y Lactosuero',
      ubicacion: 'Rafaela, Bella Italia y Trenque Lauquen',
      ubicacionCorta: 'Cuenca central · SF/BA',
      categoriaKicker: 'Quesos y Lactosuero · UF/RO',
      formulaTag: 'HS 0406 / 0404 · WPC',
    },
  },
  'azucar-cana-cogeneracion': {
    'azucar-cana-cristalizacion': {
      etiqueta: 'Ingenio azucarero integrado (evaporación y cristalización al vacío)',
      etiquetaCorta: 'Ingenio azucarero',
      ubicacion: 'Ledesma (Jujuy), Orán (Salta), Monteros y Cruz Alta (Tucumán)',
      ubicacionCorta: 'NOA · JUJ / SAL / TUC',
      categoriaKicker: 'Ingenio azucarero',
      formulaTag: 'C12H22O11 · HS 1701',
    },
    'azucar-cogeneracion-bagazo': {
      etiqueta: 'Cogeneración térmica y eléctrica de alta presión con bagazo (CHP)',
      etiquetaCorta: 'Cogeneración bagazo',
      ubicacion: 'Tabacal (48 MW SADI), Ledesma y polos sucroenergéticos del NOA',
      ubicacionCorta: 'Caldera HP · 67 bar',
      categoriaKicker: 'Cogeneración · Bagazo',
      formulaTag: 'Bagazo -> Vapor + MW',
    },
  },
  'yerba-mate-te': {
    'yerba-mate-sapecado-molienda': {
      etiqueta: 'Yerba mate: sapecado térmico, secanza a biomasa, estacionamiento y molienda',
      etiquetaCorta: 'Yerba mate (Sapecado)',
      ubicacion: 'Virasoro, Colonia Liebig, San José/Apóstoles y Santo Pipó (NEA)',
      ubicacionCorta: 'NEA · COR / MIS',
      categoriaKicker: 'Yerba mate · Sapecado y molino',
      formulaTag: 'HS 0903.00 · CAA 1194',
    },
    'te-negro-marchitado-oxidacion': {
      etiqueta: 'Té negro industrial CTC: marchitado, oxidación enzimática y secado FBD',
      etiquetaCorta: 'Té negro CTC',
      ubicacion: 'Campo Viera / Oberá (Misiones) y Virasoro (Corrientes)',
      ubicacionCorta: 'Oberá y Virasoro · CTC',
      categoriaKicker: 'Té negro industrial · CTC',
      formulaTag: 'HS 0902.40 · TF/TR',
    },
  },
  'frigorificos-carnes': {
    'frigorifico-bovino-frio-nh3': {
      etiqueta: 'Frigorífico bovino Ciclo I-II: faena, frío industrial NH3, desposte y biogás',
      etiquetaCorta: 'Bovino Ciclo I-II (NH3)',
      ubicacion: 'Villa Gobernador Gálvez, San Jorge, La Plata y General Pacheco',
      ubicacionCorta: 'Swift, Quickfood, Gorina y Rioplatense',
      categoriaKicker: 'Frigorífico bovino · Frío NH3',
      formulaTag: 'HS 0201 / 0202 · NH3',
    },
    'frigorifico-aviar-chacinados': {
      etiqueta: 'Procesamiento aviar (chiller / IQF) y elaboración industrial de chacinados',
      etiquetaCorta: 'Aviar IQF y Chacinados',
      ubicacion: 'Concepción del Uruguay, San José (ER) y Villa Gobernador Gálvez',
      ubicacionCorta: 'GTA, Las Camelias y Paladini',
      categoriaKicker: 'Aviar IQF y Chacinados',
      formulaTag: 'HS 0207.14 / 1601 · NaNO2',
    },
  },
  'vitivinicultura-mosto-tartarico': {
    'vinificacion-mosto-mcr': {
      etiqueta: 'Vinificación industrial y evaporación multiefecto de mosto concentrado (MCR)',
      etiquetaCorta: 'Vinificación y MCR',
      ubicacion: 'Maipú (Mendoza), Chimbas y Santa Lucía (San Juan), Cafayate y Chilecito',
      ubicacionCorta: 'MZA · SJ · SAL · LR',
      categoriaKicker: 'Vinificación y Mosto MCR',
      formulaTag: 'HS 2204 / 2009.69',
    },
    'acido-tartarico-alcohol-vinico': {
      etiqueta: 'Biorrefinería circular de ácido L(+)-tartárico natural y alcohol vínico',
      etiquetaCorta: 'Ácido tartárico y alcohol',
      ubicacion: 'Biorrefinería Dervinsa · Palmira, San Martín (Mendoza)',
      ubicacionCorta: 'Dervinsa · San Martín',
      categoriaKicker: 'Biorrefinería · Ácido tartárico',
      formulaTag: 'C4H6O6 · HS 2918.12',
    },
  },
  'pesca-harina-aceite-omega3': {
    'pesca-reduccion-harina-aceite-omega3': {
      etiqueta: 'Reducción húmeda a harina proteica y aceite Omega-3 (EPA/DHA)',
      etiquetaCorta: 'Harina y Aceite Omega-3',
      ubicacion: 'Puerto Madryn (Harinas Patagónicas) y Ushuaia (Pesantar / Echizen Maru)',
      ubicacionCorta: 'Madryn y Ushuaia',
      categoriaKicker: 'Reducción pesquera · Omega-3',
      formulaTag: 'EPA / DHA · HS 2301.20 / 1504.20',
    },
    'pesca-procesamiento-congelado-patagonia': {
      etiqueta: 'Procesamiento pesquero industrial, fileteado y congelación (-35 °C)',
      etiquetaCorta: 'Procesamiento y Congelado',
      ubicacion: 'Puerto Madryn y Rawson (Chubut), Puerto Deseado (SC) y Ushuaia (TDF)',
      ubicacionCorta: 'CHU · SC · TDF',
      categoriaKicker: 'Procesamiento pesquero · IQF',
      formulaTag: 'HS 0306.17 / 0304.74',
    },
  },
  'ferroaleaciones-carburo-calcio': {
    'ferroaleaciones-horno-arco-fesi': {
      etiqueta: 'Reducción carbotérmica de ferrosilicio (FeSi 75%) en horno de arco sumergido',
      etiquetaCorta: 'Ferrosilicio (FeSi 75%)',
      ubicacion: 'Ferroglobe · Luján de Cuyo (Mendoza · 2x25 MVA, parada temporal)',
      ubicacionCorta: 'Mendoza · 50 MVA',
      categoriaKicker: 'Ferroaleaciones · Horno de arco',
      formulaTag: 'FeSi 75% · HS 7202.21',
    },
    'carburo-calcio-horno-arco-cac2': {
      etiqueta: 'Síntesis electrotérmica de carburo de calcio (CaC2) en horno de arco sumergido',
      etiquetaCorta: 'Carburo de calcio (CaC2)',
      ubicacion: 'Electrometalúrgica Andina (EMA) · Chimbas (San Juan · inactiva)',
      ubicacionCorta: 'EMA · San Juan',
      categoriaKicker: 'Carburo de calcio · CaC2',
      formulaTag: 'CaC2 · HS 2849.10',
    },
  },
  'quimica-rio-tercero': {
    'riotercero-cloro-soda-pac': {
      etiqueta: 'Electrólisis cloro-soda de membrana, HCl y policloruro de aluminio (PAC)',
      etiquetaCorta: 'Cloro-Soda, HCl y PAC',
      ubicacion: 'Petroquímica Río Tercero S.A. (PR3) · Río Tercero (Córdoba)',
      ubicacionCorta: 'PR3 · Río Tercero',
      categoriaKicker: 'Química inorgánica · Cloro-Soda / PAC',
      formulaTag: 'NaOH / HCl / PAC',
    },
    'riotercero-peroxido-hidrogeno-eaq': {
      etiqueta: 'Síntesis de peróxido de hidrógeno (H2O2) por ciclo antraquinona (EAQ)',
      etiquetaCorta: 'Peróxido de hidrógeno (H2O2)',
      ubicacion: 'Atanor S.C.A. (Albaugh) · Polo Químico Río Tercero (Córdoba)',
      ubicacionCorta: 'Atanor · Río Tercero',
      categoriaKicker: 'Peróxido de hidrógeno · Ciclo EAQ',
      formulaTag: 'H2O2 · HS 2847.00',
    },
  },
  'jugos-alto-valle-aromas': {
    'jugos-concentrado-aromas-valle': {
      etiqueta: 'Concentración de jugo de manzana y pera (70 °Brix) y recuperación de aromas',
      etiquetaCorta: 'Jugo 70 °Brix y aromas',
      ubicacion: 'Villa Regina, General Roca y Cipolletti (Alto Valle, RN / NQN)',
      ubicacionCorta: 'Alto Valle · Jugos',
      categoriaKicker: 'Jugos concentrados · 70 °Brix',
      formulaTag: '70 °Brix · Ésteres 1:150',
    },
    'jugos-sidra-fermentacion-valle': {
      etiqueta: 'Elaboración industrial de sidra de manzana (fermentación controlada)',
      etiquetaCorta: 'Sidra y fermentación',
      ubicacion: 'Allen y Villa Regina (Alto Valle de Río Negro)',
      ubicacionCorta: 'Allen y Regina · Sidra',
      categoriaKicker: 'Sidrería industrial · Fermentación',
      formulaTag: 'C2H5OH · HS 2206.00',
    },
  },
  'boratos-acido-borico': {
    'boratos-acido-borico-h2so4': {
      etiqueta: 'Acidulación sulfúrica de ulexita e hidroboracita hacia ácido bórico',
      etiquetaCorta: 'Ácido bórico (H3BO3)',
      ubicacion: 'Campo Quijano y Olacapato (Salta)',
      ubicacionCorta: 'Campo Quijano · Salta',
      categoriaKicker: 'Ácido bórico · Lixiviación H2SO4',
      formulaTag: 'H3BO3 · HS 2810.00',
    },
    'boratos-refinacion-borax': {
      etiqueta: 'Concentración de boratos y refinación de bórax (Tincalayu, Sijes y Palpalá)',
      etiquetaCorta: 'Boratos y bórax',
      ubicacion: 'Salar del Hombre Muerto, Sijes, Alvarado (Salta) y Palpalá / Cauchari (Jujuy)',
      ubicacionCorta: 'Puna · Salta y Jujuy',
      categoriaKicker: 'Boratos y bórax refinado',
      formulaTag: 'Na2B4O7 · HS 2528 / 2840',
    },
  },
  'ciclo-nuclear-quimico': {
    'ciclo-nuclear-uo2-combustibles': {
      etiqueta: 'Purificación UO2 (línea AUC), Zircaloy-4 y Combustibles PHWR',
      etiquetaCorta: 'UO2 y Combustibles',
      ubicacion: 'Alta Córdoba (Dioxitek), Ezeiza (CONUAR) y Atucha / Embalse (NA-SA)',
      ubicacionCorta: 'Córdoba y Ezeiza',
      categoriaKicker: 'Ciclo nuclear · Combustibles UO2',
      formulaTag: 'UO2 / Zircaloy-4',
    },
    'ciclo-nuclear-d2o-radioisotopos': {
      etiqueta: 'Agua Pesada D2O (PIAP NH3/H2) y Radioisótopos Médicos (RA-3 / PPRF)',
      etiquetaCorta: 'Agua pesada y Radioisótopos',
      ubicacion: 'Arroyito (ENSI PIAP), Ezeiza (CNEA RA-3) y Bariloche (INVAP)',
      ubicacionCorta: 'PIAP, RA-3 e INVAP',
      categoriaKicker: 'Ciclo nuclear · D2O y Mo-99',
      formulaTag: 'D2O / 99Mo / 131I',
    },
  },
};

const NCM_LABELS: Record<string, string> = {
  '76': 'Capítulo 76 NCM (Aluminio y sus manufacturas)',
  '2818.20': 'Alúmina calcinada importada (HS 2818.20)',
  '2836.91': 'Carbonato de litio (HS 2836.91)',
  '3102.10': 'Urea incluso en disolución acuosa (HS 3102.10)',
  '3901.10': 'Polietileno baja densidad / lineal (HS 3901.10)',
  '3901.20': 'Polietileno alta densidad (HS 3901.20)',
  '3904.10': 'Policloruro de vinilo sin mezclar (HS 3904.10)',
  '2304.00': 'Harina y pellets de soja (HS 2304.00)',
  '1507.10': 'Aceite crudo de soja (HS 1507.10)',
  '1201.90': 'Poroto de soja (HS 1201.90)',
  '3826.00': 'Biodiésel FAME y sus mezclas (HS 3826.00)',
  '5201.00': 'Fibra de algodón sin cardar ni peinar (HS 5201.00)',
  '2905.11': 'Metanol / alcohol metílico (HS 2905.11)',
  '3902.10': 'Polipropileno en formas primarias (HS 3902.10)',
  '2207.10': 'Alcohol etílico sin desnaturalizar >=80% vol (HS 2207.10)',
  '1701.14': 'Azúcar de caña en bruto / crudo (HS 1701.14)',
  '1701.99': 'Azúcar de caña refinado y blanco (HS 1701.99)',
  '0903.00': 'Yerba mate elaborada y canchada (HS 0903.00)',
  '0902.40': 'Té negro fermentado en envases > 3 kg (HS 0902.40)',
  '2836.20': 'Carbonato de disodio / Soda Solvay (HS 2836.20)',
  '2522.10': 'Cal viva industrial CaO (HS 2522.10)',
  '7108.12': 'Oro en bruto / barras doré (HS 7108.12)',
  '7106.91': 'Plata en bruto (HS 7106.91)',
  '4703.21': 'Pasta química Kraft de coníferas blanqueada (HS 4703.21)',
  '2711.12': 'Propano licuado GLP (HS 2711.12)',
  '2711.13': 'Butanos licuados GLP (HS 2711.13)',
  '2501.00': 'Sal industrial y cloruro de sodio puro (HS 2501.00)',
  '2523.29': 'Cemento Portland gris / común (HS 2523.29)',
  '2523.10': 'Clínker de cemento hidráulico (HS 2523.10)',
  '2009.11': 'Jugo de naranja congelado / concentrado (HS 2009.11)',
  '3301.12': 'Aceite esencial de naranja / D-limoneno (HS 3301.12)',
  '3806.10': 'Colofonia y ácidos resínicos de pino (HS 3806.10)',
  '3805.10': 'Esencias de trementina / aguarrás vegetal (HS 3805.10)',
  '3201.10': 'Extracto de quebracho / tanino vegetal (HS 3201.10)',
  '1509.20': 'Aceite de oliva virgen extra (HS 1509.20)',
  '1509.10': 'Aceite de oliva virgen (HS 1509.10)',
  '1509.90': 'Otros aceites de oliva refinados/mezcla (HS 1509.90)',
  '3004.90': 'Especialidades medicinales dosificadas (HS 3004.90)',
  '2933.99': 'Compuestos heterocíclicos nitrogenados / IFAs (HS 2933.99)',
  '7901.11': 'Zinc en bruto sin alear >= 99,99% SHG (HS 7901.11)',
  '7901.12': 'Zinc en bruto sin alear < 99,99% (HS 7901.12)',
  '7308.90': 'Estructuras y partes de hierro o acero (HS 7308.90)',
  '7208': 'Laminados planos de acero en caliente >= 600 mm (HS 7208)',
  '7207': 'Semielaborados y planchones de hierro o acero sin alear (HS 7207)',
  '2807': 'Ácido sulfúrico y óleum grado industrial (HS 2807)',
  '3103': 'Abonos minerales o químicos fosfatados / superfosfatos (HS 3103)',
  '7005': 'Vidrio flotado y vidrio desbastado o pulido en placas (HS 7005)',
  '7010': 'Botellas, frascos y envases de vidrio industrial (HS 7010)',
  '1502.10': 'Sebo bovino, ovino o caprino grado industrial (HS 1502.10)',
  '2301.10': 'Harinas y pellets de carne, hueso y despojos (HS 2301.10)',
  '1107.10': 'Malta de cebada sin tostar (HS 1107.10)',
  '2203.00': 'Cerveza de malta envasada y a granel (HS 2203.00)',
  '0402.21': 'Leche en polvo entera y descremada (HS 0402)',
  '0406.90': 'Quesos blandos, semiduros y duros (HS 0406)',
  '0404.10': 'Lactosuero, WPC y permeado en polvo (HS 0404)',
  '2202.10': 'Agua con azúcar, edulcorantes o aromatizantes / gaseosas (HS 2202.10)',
  '2202.99': 'Demás bebidas analcohólicas envasadas (HS 2202.99)',
  '2716.00': 'Energía eléctrica en intercambios internacionales (HS 2716.00)',
  '0201.30': 'Carne bovina deshuesada fresca o refrigerada (HS 0201.30)',
  '0202.30': 'Carne bovina deshuesada congelada (HS 0202.30)',
  '0207.14': 'Trozos y despojos de pollo congelados (HS 0207.14)',
  '1601.00': 'Embutidos, chacinados y productos cárnicos curados (HS 1601.00)',
  '3208': 'Pinturas y barnices en medio no acuoso / base solvente (HS 3208)',
  '3209': 'Pinturas y barnices en medio acuoso / látex (HS 3209)',
  '3206.11': 'Pigmentos a base de dióxido de titanio TiO2 >= 80% (HS 3206.11)',
  '2204': 'Vino de uvas frescas fraccionado y a granel (HS 2204)',
  '2009.69': 'Mosto y jugo concentrado de uva > 30° Brix (HS 2009.69)',
  '2918.12': 'Ácido tartárico natural L(+) (HS 2918.12)',
  '0306.17': 'Langostinos y demás camarones congelados (HS 0306.17)',
  '0304.74': 'Filetes congelados de merluza Merluccius spp. (HS 0304.74)',
  '2301.20': 'Harina, polvo y pellets de pescado y crustáceos (HS 2301.20)',
  '1504.20': 'Grasas y aceites de pescado ricos en Omega-3 EPA/DHA (HS 1504.20)',
  '5105.29': 'Tops y lana peinada de Merino patagónico (HS 5105.29)',
  '5101.21': 'Lana lavada esquilada sin carbonizar (HS 5101.21)',
  '1505.00': 'Grasa de lana y lanolina cosmética/farmacéutica (HS 1505.00)',
  '7202.21': 'Ferrosilicio con contenido > 55% de silicio en peso (HS 7202.21)',
  '2849.10': 'Carburo de calcio CaC2 (HS 2849.10)',
  '1006.30': 'Arroz semiblanqueado, blanqueado o parboilizado (HS 1006.30)',
  '1006.20': 'Arroz descascarillado / cargo o integral (HS 1006.20)',
  '1006.40': 'Arroz partido industrial (HS 1006.40)',
  '2847.00': 'Peróxido de hidrógeno H2O2 incluso solidificado con urea (HS 2847.00)',
  '2815.12': 'Hidróxido de sodio (soda cáustica) en disolución acuosa (HS 2815.12)',
  '2806.10': 'Cloruro de hidrógeno / ácido clorhídrico HCl (HS 2806.10)',
  '2827.32': 'Cloruro y policloruro de aluminio PAC (HS 2827.32)',
  '2009.79': 'Jugo de manzana concentrado y demás jugos de manzana > 20 °Brix (HS 2009.79)',
  '2009.89': 'Jugo concentrado de pera y demás frutas de pepita (HS 2009.89)',
  '2206.00': 'Sidra, perada y demás bebidas fermentadas de frutas (HS 2206.00)',
  '2810.00': 'Ácido bórico y óxidos de boro (HS 2810.00)',
  '2528.00': 'Boratos naturales en bruto y sus concentrados (HS 2528.00)',
  '2840.19': 'Tetraborato de disodio / bórax refinado hidratado y anhidro (HS 2840.19)',
  '1202.42': 'Maní sin cáscara confitero / blancheado incluso quebrantado (HS 1202.42)',
  '1508.10': 'Aceite de maní en bruto (HS 1508.10)',
  '1508.90': 'Aceite de maní refinado y sus fracciones (HS 1508.90)',
  '2008.11': 'Maníes tostados, blancheados elaborados y pasta de maní (HS 2008.11)',
  '5205': 'Hilados de algodón con contenido >= 85% sin acondicionar (HS 5205)',
  '5208': 'Tejidos de algodón >= 85% de gramaje <= 200 g/m² (HS 5208)',
  '5209': 'Tejidos de algodón >= 85% de gramaje > 200 g/m², incl. denim (HS 5209)',
  '5509': 'Hilados de fibras sintéticas discontinuas sin acondicionar (HS 5509)',
  '6006': 'Demás tejidos de punto acabados (HS 6006)',
  '2844': 'Elementos químicos e isótopos radiactivos, uranio y radioisótopos (HS 2844)',
  '2845': 'Agua pesada D2O y demás isótopos estables (HS 2845)',
};

const SIN_DATOS_PRODUCCION_COPY: Record<string, string> = {
  petroquimica:
    'El dataset público histórico de petroquímica se interrumpió y el recurso CKAN equivalente presentó inconsistencias de origen descartadas en auditoría. Se informan flujos aduaneros verificados UN Comtrade.',
  metanol:
    'El Complejo Industrial Plaza Huincul (YPF) concentra la síntesis argentina de metanol desde gas natural neuquino para biodiésel y resinas locales. Al no publicarse series anuales abiertas auditadas de toneladas producidas, queda explícitamente declarado sin datos.',
  polipropileno:
    'No existen series públicas abiertas auditadas de toneladas anuales de polipropileno por planta en portales estadísticos nacionales. Se consignan únicamente los flujos verificados de comercio exterior aduanero (UN Comtrade HS 3902.10).',
  'soda-solvay':
    'USGS MCS 2025 no desagrega la producción anual individual de carbonato de sodio de Argentina ni existe serie abierta de toneladas de ALPAT. El campo permanece explícitamente sin datos y se muestran las importaciones netas verificadas (UN Comtrade HS 2836.20).',
  'cal-industrial':
    'USGS MCS 2025 no desagrega producción anual individual de cal viva para Argentina. Se presentan las exportaciones físicas verificadas (476 kt en 2024, UN Comtrade HS 2522.10) encabezadas por el polo calero de Los Berros (San Juan).',
  'celulosa-kraft':
    'No existe serie abierta anual descargable en CSV oficial por planta para pulpa Kraft blanqueada en Misiones. El campo de producción anual queda declarado sin datos y se consignan los flujos aduaneros HS 4703.21.',
  'glp-gas-natural':
    'No existe serie pública abierta auditada desagregada por planta para gas acondicionado y GLP en Cuenca Neuquina, Cuenca Austral y Bahía Blanca. Se informan las capacidades declaradas por complejo y las exportaciones nacionales verificadas de propano y butano licuados (716 kt combinadas en 2024, UN Comtrade HS 2711.12 y 2711.13).',
  'sal-industrial':
    'USGS MCS 2025 Salt no desagrega la producción individual de Argentina en la tabla mundial ni existe serie provincial abierta de La Pampa. El campo queda declarado sin datos y se informan los flujos aduaneros oficiales HS 2501.00.',
  'cemento-clinker':
    'No existe serie pública abierta descargable desagregada por planta cementera (San Luis, Buenos Aires, Catamarca y Neuquén). El campo de producción física permanece explícitamente sin datos mientras se consignan las capacidades nominales auditadas, el proceso vía seca (IPCC Cap. 2.2) y el comercio exterior HS 2523.',
  'citricos-limoneno':
    'No existe balance industrial abierto descargable por planta para jugo concentrado y aceite esencial en Concordia. Se declaran sin datos las toneladas producidas por planta y se exhiben las exportaciones nacionales verificadas de jugo concentrado (HS 2009.11) y aceite esencial (HS 3301.12).',
  'resina-colofonia':
    'No existe serie anual pública abierta desagregada por provincia para colofonia y trementina en Corrientes. Se declara sin datos la serie anual física y se informan la capacidad declarada en Virasoro (13.000 t/año miera) y las exportaciones oficiales UN Comtrade HS 3806.10 y 3805.10.',
  'tanino-quebracho':
    'No existe serie anual oficial abierta desagregada para la planta de Formosa (Unitán publica una capacidad conjunta de ~40.000 t/año entre Formosa y Chaco). Se declara sin datos la producción individual y se consignan las exportaciones oficiales UN Comtrade HS 3201.10.',
  'aceite-oliva':
    'El CSV abierto de SAGyP Estimaciones Agrícolas no desagrega serie anual de aceite de oliva por provincia. El campo de producción anual queda declarado sin datos mientras se consignan las capacidades de almazaras riojanas y las exportaciones verificadas UN Comtrade HS 1509.20 y 1509.10.',
  'farmoquimica-ifa':
    'El informe oficial de INDEC Industria Farmacéutica releva facturación en pesos por ventas internas y exportaciones sin desagregar tonelaje físico de principios activos (IFAs). Se declara sin datos la serie física y se muestran los flujos aduaneros verificados UN Comtrade HS 3004.90 y 2933.99.',
  'galvanizado-caliente':
    'No existe serie estadística pública abierta de toneladas de acero galvanizado por inmersión en caliente por lote ni capacidad nominal anual publicada para la planta de General Rodríguez. Se declara explícitamente sin datos y se muestran las importaciones oficiales de zinc sin alear (HS 7901.11/7901.12) y el comercio exterior de estructuras de acero (HS 7308.90).',
  'acido-sulfurico-fosfatados':
    'No existe serie anual estadística pública abierta de toneladas producidas de ácido sulfúrico (H2SO4) ni superfosfato simple (SSP) desagregada por planta en Ramallo y Río Tercero. El campo de producción física permanece declarado sin datos y se muestran las importaciones verificadas de ácido sulfúrico (HS 2807) y fosfatados (HS 3103) en UN Comtrade.',
  'vidrio-industrial':
    'No existe serie anual pública abierta de toneladas fundidas de vidrio plano Float ni envases de vidrio por horno en Argentina. Se declara explícitamente sin datos la producción física y se muestran el comercio exterior oficial de envases (HS 7010) y vidrio flotado (HS 7005), junto con parámetros energéticos EU BREF Glass y emisiones IPCC 2006.',
  'rendering-sebo-oleoquimica':
    'No existe serie estadística pública abierta desagregada por planta para toneladas procesadas de subproductos cárnicos y avícolas en Argentina. El campo de producción física permanece declarado sin datos y se consignan las exportaciones aduaneras verificadas de sebo bovino (HS 1502.10) y harinas de carne y hueso (HS 2301.10) en UN Comtrade.',
  'bebidas-analcoholicas':
    'Las series públicas abiertas de despachos de gaseosas en datos.gob.ar presentaron divergencias de escala sin conciliación en m³. Como referencia primaria auditada, solo Coca-Cola FEMSA Argentina vendió 178,8 millones de cajas unidad (~1,015 millones de m³) en 2025 (Form 20-F FY2025) y se consignan los flujos aduaneros verificados UN Comtrade HS 2202.10 y 2202.99.',
  'pinturas-recubrimientos':
    'Las series abiertas de producción de pinturas en datos.gob.ar presentaron inconsistencias de escala y el relevamiento INDEC EPI separa construcción (miles de litros) de otros usos (toneladas) sin tabla cruda descargable unificada. Como referencia primaria verificada, solo la planta Alba Garín (AkzoNobel) declara 5.000.000 L/mes de látex y sintéticos, 250.000 L/mes de pintura industrial y 1.600 t/mes de resinas, junto con los flujos aduaneros auditados UN Comtrade 2023-2025 (HS 3208, 3209 y pigmento TiO2 3206.11).',
  'pesca-harina-aceite-omega3':
    'Los registros públicos de desembarques de SAGyP desagregan capturas marítimas por puerto y especie pero no publican una serie física anual unificada de harina y aceite de pescado por planta reductora. Se consignan capacidades terrestres verificadas (Conarpesa: 45 t/día en Madryn y 75 t/día en Rawson) y los flujos aduaneros auditados UN Comtrade 2023-2025 (HS 0306.17, 0304.74, 2301.20 y 1504.20).',
  'lana-lanolina':
    'No existe serie estadística pública abierta descargable de toneladas anuales de lana sucia lavada y lanolina recuperada por establecimiento en Trelew. Se consigna la escala declarada por Fuhrmann (~6.000 t/año base sucia) y las exportaciones verificadas UN Comtrade 2023-2025 de tops peinados (HS 5105.29), lana lavada (HS 5101.21) y lanolina (HS 1505.00).',
  'ferroaleaciones-carburo-calcio':
    'Las dos plantas electrometalúrgicas argentinas relevadas se encuentran inactivas (EMA en Chimbas paralizada desde fines de 2021; Ferroglobe Mendoza en parada operativa temporal desde febrero 2025 con 50 MVA instalados). Se declara explícitamente sin datos la serie física anual actual y se exhiben las importaciones verificadas UN Comtrade 2023-2025 de ferrosilicio (HS 7202.21) y carburo de calcio (HS 2849.10).',
  'quimica-rio-tercero':
    'No existe serie estadística pública abierta desagregada por planta para producción anual de PAC, cloro-soda, HCl ni H2O2 en Río Tercero (tras el cierre de TDI de PR3 en octubre 2024). Se declara explícitamente sin datos la serie física anual y se presentan los flujos aduaneros verificados UN Comtrade 2023-2025 (HS 2847.00, 2815.12, 2806.10 y 2827.32).',
  'jugos-alto-valle-aromas':
    'No existe serie anual estadística pública abierta unificada en toneladas de jugo concentrado 70 °Brix o litros de sidra para el Alto Valle en portales nacionales descargables. Se declaran sin datos las series anuales agregadas y se presentan capacidades verificadas por planta (Jugos S.A., Natural Juice y Pura Frutta) junto con las exportaciones oficiales UN Comtrade 2021-2025 (HS 2009.79, 2009.89 y 2206.00).',
  'textil-tintoreria-acabado':
    'El IPI Manufacturero del INDEC publica números índice (base 2004=100) y variaciones interanuales para productos textiles, hilados y acabado sin divulgar toneladas físicas anuales abiertas. Se consignan capacidades declaradas por planta y flujos aduaneros verificados 2021-2025 (UN Comtrade HS 5205, 5208, 5209, 5509 y 6006).',
};

function fmtNum(v: number, decimals = 0): string {
  return v.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtCompactMass(valor: number, unidad: string): string {
  const cleanUnit = unidad.replace(/\s*\([^)]*\)/g, '').trim();
  if ((cleanUnit === 't' || cleanUnit.startsWith('t ')) && valor >= 1_000_000) {
    const rest = cleanUnit
      .slice(1)
      .replace(/\btotal pa[ií]s\b/gi, '')
      .trim();
    return rest ? `${fmtNum(valor / 1_000_000, 2)} Mt ${rest}` : `${fmtNum(valor / 1_000_000, 2)} Mt`;
  }
  if ((cleanUnit === 'm3' || cleanUnit === 'm³') && valor >= 1_000_000) {
    return `${fmtNum(valor / 1_000_000, 2)} M m³`;
  }
  if (valor > 0 && valor < 1) {
    return `${fmtNum(valor, 1)} ${cleanUnit}`;
  }
  return `${fmtNum(Math.round(valor))} ${cleanUnit}`;
}

function shortSourceLabel(fuente: string): string {
  const f = fuente.trim();
  if (f.toLowerCase().includes('un comtrade')) return 'UN Comtrade';
  if (f.toLowerCase().includes('indec')) return 'INDEC';
  if (f.toLowerCase().includes('estimaciones agrícolas') || f.toLowerCase().includes('sagyp')) {
    return 'SAGyP · Estimaciones Agrícolas';
  }
  if (f.toLowerCase().includes('biocombustibles') || f.toLowerCase().includes('bioetanol')) {
    return 'Secretaría de Energía';
  }
  if (f.toLowerCase().includes('usgs')) return 'USGS Mineral Commodity Summaries';
  if (f.toLowerCase().includes('ipcc')) return 'IPCC Guidelines Vol. 3';
  if (f.toLowerCase().includes('bref')) return 'EU BAT Reference (BREF)';
  if (f.toLowerCase().includes('aluar')) return 'Memoria y EEFF Aluar';
  if (f.toLowerCase().includes('profertil')) return 'Memoria y EEFF Profertil';
  const beforeColon = f.split(':')[0]!.split('(')[0]!.trim();
  return beforeColon.length <= 44 ? beforeColon : `${beforeColon.slice(0, 41).trimEnd()}...`;
}

export function buildProductPageView(ficha: FichaProducto): ProductPageDerivedView {
  const pid = ficha.producto.producto_id;
  const style = CATEGORY_STYLE[ficha.producto.categoria];
  const procPrincipal = ficha.procesos[0]!;

  // Línea jurisdiccional automática desde zonas y departamentos validados
  const byProv = new Map<string, { nombre: string; id: string; deptos: string[] }>();
  for (const z of ficha.zonas) {
    const entry = byProv.get(z.provincia_id) ?? {
      nombre: z.provincia.nombre,
      id: z.provincia_id,
      deptos: [],
    };
    if (z.departamento) {
      const tag = `${z.departamento.nombre} (${z.departamento.departamento_id})`;
      if (!entry.deptos.includes(tag)) entry.deptos.push(tag);
    }
    byProv.set(z.provincia_id, entry);
  }
  const jurisdiccionLine =
    Array.from(byProv.values())
      .map((p) =>
        p.deptos.length > 0
          ? `${p.nombre} (Georef ${p.id}) · ${p.deptos.join(', ')}`
          : `${p.nombre} (Georef ${p.id})`
      )
      .join(' · ') || 'Argentina';

  const provListShort = Array.from(byProv.values())
    .map((p) => p.nombre)
    .join(', ');

  // Derivación limpia de KPIs reales (sin tarjetas vacías de "Sin datos" ni mezclar cultivos provinciales como producto final)
  const prodDato = ficha.produccion
    .filter((r) => r.medicion.estado === 'dato')
    .sort((a, b) => b.anio - a.anio);
  const nationalProd = prodDato.find((r) => r.provincia_id === null);
  const latestProd = nationalProd ?? prodDato[0];

  const comexUsd = ficha.comercioExterior
    .filter((r) => r.metrica === 'valor_usd')
    .sort((a, b) => b.anio - a.anio);
  const comexVol = ficha.comercioExterior
    .filter((r) => r.metrica === 'volumen_t')
    .sort((a, b) => b.anio - a.anio);

  const latestUsd = comexUsd[0];
  const latestVol = comexVol[0];
  const energiaProc =
    ficha.procesos.find((p) => p.proceso.energia_especifica.estado === 'dato')?.proceso ??
    procPrincipal.proceso;
  const plantasConCap = ficha.plantas.filter((p) => p.capacidad.estado === 'dato');
  const uniquePlantaCap = plantasConCap.length === 1 ? plantasConCap[0] : null;

  const kpis: ProductKpiCard[] = [];

  if (latestProd && latestProd.medicion.estado === 'dato') {
    const scopeTag = latestProd.provincia_id === null ? 'Argentina' : (byProv.get(latestProd.provincia_id)?.nombre ?? 'Provincial');
    kpis.push({
      label: `Producción · ${scopeTag} (${latestProd.anio})`,
      value: fmtCompactMass(latestProd.medicion.valor, latestProd.medicion.unidad),
      sublabel: shortSourceLabel(latestProd.procedencia.fuente),
      valueClass: 'text-ink',
      scope: 'nacional',
    });
  }

  if (latestVol && latestVol.exportacion.estado === 'dato') {
    kpis.push({
      label: `Exportación · Argentina ${latestVol.ncm_codigo ? `HS ${latestVol.ncm_codigo}` : ''} (${latestVol.anio})`,
      value: fmtCompactMass(latestVol.exportacion.valor, latestVol.exportacion.unidad),
      sublabel: shortSourceLabel(latestVol.procedencia.fuente),
      valueClass: 'text-emerald-react',
      scope: 'nacional',
    });
  } else if (latestVol && latestVol.importacion.estado === 'dato') {
    kpis.push({
      label: `Importación · Argentina ${latestVol.ncm_codigo ? `HS ${latestVol.ncm_codigo}` : ''} (${latestVol.anio})`,
      value: fmtCompactMass(latestVol.importacion.valor, latestVol.importacion.unidad),
      sublabel: shortSourceLabel(latestVol.procedencia.fuente),
      valueClass: 'text-ochre-metal',
      scope: 'nacional',
    });
  }

  if (latestUsd && latestUsd.saldo_comercial.estado === 'dato') {
    kpis.push({
      label: `Saldo comercial · Argentina ${latestUsd.ncm_codigo ? `HS ${latestUsd.ncm_codigo}` : ''} (${latestUsd.anio})`,
      value: `${latestUsd.saldo_comercial.valor >= 0 ? '+' : ''}USD ${fmtNum(latestUsd.saldo_comercial.valor, 2)} M`,
      sublabel:
        latestUsd.exportacion.estado === 'dato' && latestUsd.importacion.estado === 'dato'
          ? `Exp. ${fmtNum(latestUsd.exportacion.valor, 2)} / Imp. ${fmtNum(latestUsd.importacion.valor, 2)} M`
          : shortSourceLabel(latestUsd.procedencia.fuente),
      valueClass: latestUsd.saldo_comercial.valor >= 0 ? 'text-cobalt' : 'text-signal-red',
      scope: 'nacional',
    });
  } else if (latestUsd && latestUsd.importacion.estado === 'dato') {
    kpis.push({
      label: `Importación · Argentina ${latestUsd.ncm_codigo ? `HS ${latestUsd.ncm_codigo}` : ''} (${latestUsd.anio})`,
      value: `USD ${fmtNum(latestUsd.importacion.valor, 2)} M`,
      sublabel: shortSourceLabel(latestUsd.procedencia.fuente),
      valueClass: 'text-ochre-metal',
      scope: 'nacional',
    });
  } else if (latestUsd && latestUsd.exportacion.estado === 'dato') {
    kpis.push({
      label: `Exportación · Argentina ${latestUsd.ncm_codigo ? `HS ${latestUsd.ncm_codigo}` : ''} (${latestUsd.anio})`,
      value: `USD ${fmtNum(latestUsd.exportacion.valor, 2)} M`,
      sublabel: shortSourceLabel(latestUsd.procedencia.fuente),
      valueClass: 'text-emerald-react',
      scope: 'nacional',
    });
  }

  if (energiaProc.energia_especifica.estado === 'dato') {
    kpis.push({
      label: 'Energía específica de proceso',
      value: `${fmtNum(energiaProc.energia_especifica.valor, 2)} ${energiaProc.energia_especifica.unidad}`,
      sublabel:
        ficha.procesos.length > 1
          ? `${PROCESO_META_BY_PRODUCT[pid]?.[energiaProc.proceso_id]?.etiquetaCorta ?? energiaProc.nombre}`
          : shortSourceLabel(energiaProc.procedencia.fuente),
      valueClass: 'text-cobalt',
      scope: 'proceso',
    });
  } else if (uniquePlantaCap && uniquePlantaCap.capacidad.estado === 'dato') {
    kpis.push({
      label: `Capacidad · ${uniquePlantaCap.localidad}`,
      value: `${fmtNum(uniquePlantaCap.capacidad.valor)} ${uniquePlantaCap.capacidad.unidad}`,
      sublabel: uniquePlantaCap.nombre,
      valueClass: 'text-ochre-metal',
      scope: 'planta',
    });
  } else {
    kpis.push({
      label: 'Infraestructura relevada',
      value: `${ficha.plantas.length} ${ficha.plantas.length === 1 ? 'planta' : 'plantas'}`,
      sublabel:
        ficha.procesos.length > 1
          ? `${ficha.procesos.length} rutas tecnológicas en ${byProv.size} ${byProv.size === 1 ? 'provincia' : 'provincias'}`
          : `${byProv.size} ${byProv.size === 1 ? 'provincia' : 'provincias'} con plantas verificadas`,
      valueClass: 'text-ink',
      scope: 'nacional',
    });
  }

  const diagramTitle =
    ficha.procesos.length > 1
      ? 'Diagramas de proceso'
      : `Diagrama de proceso · ${procPrincipal.proceso.nombre}`;

  const diagramDescription =
    ficha.procesos.length > 1
      ? 'Seleccioná una ruta operativa para inspeccionar equipos, corrientes y límites de batería.'
      : procPrincipal.proceso.descripcion;
  const diagramBadge =
    ficha.procesos.length === 1 && procPrincipal.proceso.reaccion_global
      ? { label: 'Reacción global', strong: procPrincipal.proceso.reaccion_global }
      : undefined;

  return {
    seoTitle: `${ficha.producto.nombre} (${provListShort || 'Argentina'}) | Atlas Químico Argentino`,
    seoDescription: `${ficha.producto.descripcion_corta} Diagrama PFD ISO 10628, plantas georreferenciadas y fuentes oficiales verificadas.`,
    badgeBgClass: style.bg,
    formulaTextClass: style.text,
    jurisdiccionLine,
    kpis,
    anatomy: ANATOMY_BY_PRODUCT[pid],
    diagramTitle,
    diagramDescription,
    diagramBadge,
    procesoMetaById: PROCESO_META_BY_PRODUCT[pid],
    ncmLabels: NCM_LABELS,
    sinDatosProduccionExplicacion: SIN_DATOS_PRODUCCION_COPY[pid],
  };
}
