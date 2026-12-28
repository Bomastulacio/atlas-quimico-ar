/* Archivo generado por scripts/sync-product-specimens.ts — NO editar a mano */

export type ProductSpecimenFraming = 'cutout' | 'photo';

export interface ProductSpecimenEntry {
  productoId: string;
  nombre: string;
  webp: string;
  png: string;
  width: number;
  height: number;
  framing: ProductSpecimenFraming;
  alt: string;
  sha256: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const PRODUCT_SPECIMENS: Record<string, ProductSpecimenEntry> = {
  "aluminio": {
    "productoId": "aluminio",
    "nombre": "Aluminio primario",
    "webp": "/images/productos/aluminio.webp",
    "png": "/images/productos/aluminio.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Lingotes y barras de aluminio primario metálico",
    "sha256": "sha256:2dfa5fbdb824a9ab8620316742db0264cb45dc2eb74a8b5bd2c962b37aabfda0",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/aluminio"
  },
  "litio": {
    "productoId": "litio",
    "nombre": "Carbonato de litio",
    "webp": "/images/productos/litio.webp",
    "png": "/images/productos/litio.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Carbonato de litio grado batería en polvo cristalino blanco",
    "sha256": "sha256:1714dbcaea389434e3bd27579485c3ee263197d84ffc2e5dbb92bb1a136815ef",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/litio"
  },
  "urea": {
    "productoId": "urea",
    "nombre": "Urea y fertilizantes nitrogenados",
    "webp": "/images/productos/urea.webp",
    "png": "/images/productos/urea.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Prills y gránulos blancos de urea fertilizante",
    "sha256": "sha256:bd021d84a5dd9e9e3f59e7a9057db3ccbebe6cb009751609f7b9e88426668910",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/urea"
  },
  "soja": {
    "productoId": "soja",
    "nombre": "Soja y derivados oleaginosos",
    "webp": "/images/productos/soja.webp",
    "png": "/images/productos/soja.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Granos y aceite crudo de soja del complejo oleaginoso",
    "sha256": "sha256:cdb07b7dd3af0f58cd007eb2783d74c02317fad7b92da1a6508100cf38df5293",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/soja"
  },
  "petroquimica": {
    "productoId": "petroquimica",
    "nombre": "Refinación y petroquímica básica",
    "webp": "/images/productos/petroquimica.webp",
    "png": "/images/productos/petroquimica.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Pellets translúcidos de polietileno y resinas petroquímicas",
    "sha256": "sha256:80e244fdf20b3c1d4e8ad71f345274e1530ee1c68d9ec2b4e6510307f2b956a5",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/petroquimica"
  },
  "biodiesel": {
    "productoId": "biodiesel",
    "nombre": "Biodiésel (FAME)",
    "webp": "/images/productos/biodiesel.webp",
    "png": "/images/productos/biodiesel.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Muestra líquida ámbar de biodiésel FAME en matraz de laboratorio",
    "sha256": "sha256:bac9ca578cf33f6db0715de2d62bfd1504bf71466dfceaf7a3d51979643424e1",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/biodiesel"
  },
  "metanol": {
    "productoId": "metanol",
    "nombre": "Metanol",
    "webp": "/images/productos/metanol.webp",
    "png": "/images/productos/metanol.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Muestra de metanol industrial incoloro en matraz de laboratorio",
    "sha256": "sha256:0be916a770c01441c3c32e13dbfa88acd333630b350c39ccaf2466a246558c6f",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/metanol"
  },
  "polipropileno": {
    "productoId": "polipropileno",
    "nombre": "Polipropileno",
    "webp": "/images/productos/polipropileno.webp",
    "png": "/images/productos/polipropileno.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Gránulos y pellets industriales de polipropileno",
    "sha256": "sha256:4042a15c614c3eb45d15716a4779694f53769c836f2bb7253d4c58df16df992a",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/polipropileno"
  },
  "bioetanol-maiz": {
    "productoId": "bioetanol-maiz",
    "nombre": "Bioetanol de maíz",
    "webp": "/images/productos/bioetanol-maiz.webp",
    "png": "/images/productos/bioetanol-maiz.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Granos de maíz y matraz con bioetanol anhidro",
    "sha256": "sha256:665e17ee0f845c4057db1e9697394046ed67dedd72bcc5ba47e60dd65f259682",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/bioetanol-maiz"
  },
  "bioetanol-cana": {
    "productoId": "bioetanol-cana",
    "nombre": "Bioetanol y azúcar de caña",
    "webp": "/images/productos/bioetanol-cana.webp",
    "png": "/images/productos/bioetanol-cana.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Caña de azúcar y matraz Erlenmeyer con bioetanol",
    "sha256": "sha256:93fae3327e9d335675efecd3f9c674d60116e946cac2ff397a85fd2899286ea0",
    "sourceLabel": "Referencia curada Atlas Químico",
    "sourceUrl": "local://curated/bioetanol-cana"
  },
  "soda-solvay": {
    "productoId": "soda-solvay",
    "nombre": "Carbonato de sodio (Soda Solvay)",
    "webp": "/images/productos/soda-solvay.webp",
    "png": "/images/productos/soda-solvay.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Carbonato de sodio (soda Solvay) en polvo cristalino blanco",
    "sha256": "sha256:93e209b452395e52d6bd4e7adeb53754b033b1f1aaaa5c68c444898ca2f6bc76",
    "sourceLabel": "Referencia curada Atlas Químico",
    "sourceUrl": "local://curated/soda-solvay"
  },
  "cal-industrial": {
    "productoId": "cal-industrial",
    "nombre": "Cal industrial (CaO)",
    "webp": "/images/productos/cal-industrial.webp",
    "png": "/images/productos/cal-industrial.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Cal industrial (óxido e hidróxido de calcio) en polvo y terrones calcinados",
    "sha256": "sha256:cea8ccc70566db87248b8243f650e66776f527bab8c912c7d08649c851789d2f",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/cal-industrial"
  },
  "oro-plata": {
    "productoId": "oro-plata",
    "nombre": "Oro y plata (lingote doré)",
    "webp": "/images/productos/oro-plata.webp",
    "png": "/images/productos/oro-plata.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Lingotes metálicos de oro y plata doré",
    "sha256": "sha256:9d30b151c30cf41601ae2426e2f3608267222a01419093f3eb642cb344572f23",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/oro-plata"
  },
  "celulosa-kraft": {
    "productoId": "celulosa-kraft",
    "nombre": "Celulosa Kraft blanqueada",
    "webp": "/images/productos/celulosa-kraft.webp",
    "png": "/images/productos/celulosa-kraft.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Láminas y fibra blanqueada de pasta celulósica Kraft",
    "sha256": "sha256:c939f6e577d0e43b169a382230f5c593a505e35d38f2c8aa44d7b806cf72b23c",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/celulosa-kraft"
  },
  "glp-gas-natural": {
    "productoId": "glp-gas-natural",
    "nombre": "Gas natural, GLP y procesamiento de hidrocarburos",
    "webp": "/images/productos/glp-gas-natural.webp",
    "png": "/images/productos/glp-gas-natural.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Esfera de almacenamiento criogénico y llama azul de gas natural / GLP",
    "sha256": "sha256:16820921a17d75830835b10e0f7cffc772257b4dfbe40eb5ad433edf0548cb31",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/glp-gas-natural"
  },
  "sal-industrial": {
    "productoId": "sal-industrial",
    "nombre": "Sal industrial (NaCl)",
    "webp": "/images/productos/sal-industrial.webp",
    "png": "/images/productos/sal-industrial.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Cristales cúbicos de cloruro de sodio (sal industrial)",
    "sha256": "sha256:9e04f70394c648161170cfcaa8f98e49b15c79f35765c97c8b73508ad8e6dbda",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/c/c6/Sodium_chloride_crystals.jpg"
  },
  "cemento-clinker": {
    "productoId": "cemento-clinker",
    "nombre": "Cemento Portland (clínker)",
    "webp": "/images/productos/cemento-clinker.webp",
    "png": "/images/productos/cemento-clinker.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Nódulos sinterizados de clinker para cemento Portland",
    "sha256": "sha256:d9a8022b07480baf9c8785bb2bd1df39d5897a4b44d2ad66b3a8b28598ad8a2d",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/03/Clinker.jpg"
  },
  "citricos-limoneno": {
    "productoId": "citricos-limoneno",
    "nombre": "Aceite esencial cítrico y jugo concentrado",
    "webp": "/images/productos/citricos-limoneno.webp",
    "png": "/images/productos/citricos-limoneno.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Limón fresco y frasco ámbar con aceite esencial y D-limoneno",
    "sha256": "sha256:1efc607a157c2f496d38b93eb941674992d656b34c12bdc28ad152f8d74d278b",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/citricos-limoneno"
  },
  "algodon": {
    "productoId": "algodon",
    "nombre": "Algodón y fibra textil",
    "webp": "/images/productos/algodon.webp",
    "png": "/images/productos/algodon.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Capullo abierto de fibra blanca de algodón",
    "sha256": "sha256:aeb17e8dba48cb31caeae8d862ba9f9c7ada34a676cac6dbc7ab098443ac48d3",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/7/7f/Cotton_plant_1.jpg"
  },
  "resina-colofonia": {
    "productoId": "resina-colofonia",
    "nombre": "Resina de pino, colofonia y trementina",
    "webp": "/images/productos/resina-colofonia.webp",
    "png": "/images/productos/resina-colofonia.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Fragmentos vítreos ámbar de resina colofonia de pino",
    "sha256": "sha256:3f0ac703b408fa0db9a60b10779fb1cc18233697fae3dfdcf217120658bc8887",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/3/3e/Rosin.JPG"
  },
  "tanino-quebracho": {
    "productoId": "tanino-quebracho",
    "nombre": "Extracto de quebracho (tanino vegetal)",
    "webp": "/images/productos/tanino-quebracho.webp",
    "png": "/images/productos/tanino-quebracho.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Extracto pulverizado rojizo de tanino y madera de quebracho colorado",
    "sha256": "sha256:c2dca79152389e2dcc3fcbc1ea9c389f62d376725f7e8e2f8871f6629a5538bb",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/tanino-quebracho"
  },
  "aceite-oliva": {
    "productoId": "aceite-oliva",
    "nombre": "Aceite de oliva virgen extra",
    "webp": "/images/productos/aceite-oliva.webp",
    "png": "/images/productos/aceite-oliva.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Aceitunas frescas y aceite de oliva virgen extra",
    "sha256": "sha256:22740bc1de62aab18f32f042d37558934f7094d0c8c5db2d3e0e4e0ffa621fe4",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Oliven_V1.jpg"
  },
  "farmoquimica-ifa": {
    "productoId": "farmoquimica-ifa",
    "nombre": "Farmoquímica y principios activos (IFAs)",
    "webp": "/images/productos/farmoquimica-ifa.webp",
    "png": "/images/productos/farmoquimica-ifa.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Viales estériles de vidrio para ingredientes farmacéuticos activos (IFA)",
    "sha256": "sha256:0654acf4472d5cac79552445b8fd21163a08e4b7f128e0971ea77f29248d97a2",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/9/9d/Drug_vials_%288398232857%29.jpg"
  },
  "galvanizado-caliente": {
    "productoId": "galvanizado-caliente",
    "nombre": "Galvanizado por inmersión en caliente",
    "webp": "/images/productos/galvanizado-caliente.webp",
    "png": "/images/productos/galvanizado-caliente.png",
    "width": 320,
    "height": 320,
    "framing": "photo",
    "alt": "Superficie cristalina de acero galvanizado por inmersión en caliente",
    "sha256": "sha256:e28a3aa5f526396fb132cd2e7169e4986076853020151c671c2774128c24dfaf",
    "sourceLabel": "Wikimedia Commons",
    "sourceUrl": "https://upload.wikimedia.org/wikipedia/commons/0/03/Galvanized_surface.jpg"
  },
  "siderurgia-acero": {
    "productoId": "siderurgia-acero",
    "nombre": "Siderurgia y acero integrado",
    "webp": "/images/productos/siderurgia-acero.webp",
    "png": "/images/productos/siderurgia-acero.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Bobina de chapa de acero laminado en caliente y planchón siderúrgico",
    "sha256": "sha256:b06492c7a5b7740607492f4d10ec066b42ece5bc1bd58dc904f53be26b771c21",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/siderurgia-acero"
  },
  "acido-sulfurico-fosfatados": {
    "productoId": "acido-sulfurico-fosfatados",
    "nombre": "Ácido sulfúrico y fosfatados (SSP)",
    "webp": "/images/productos/acido-sulfurico-fosfatados.webp",
    "png": "/images/productos/acido-sulfurico-fosfatados.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Matraz de ácido sulfúrico (H2SO4), cristal de azufre elemental y gránulos de superfosfato simple (SSP)",
    "sha256": "sha256:b489dc13bd55e564a6a81152e1b670cb7afa3afcf2d900abb1cb2ea2ba12ab3c",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/acido-sulfurico-fosfatados"
  },
  "vidrio-industrial": {
    "productoId": "vidrio-industrial",
    "nombre": "Vidrio industrial (plano Float y envases)",
    "webp": "/images/productos/vidrio-industrial.webp",
    "png": "/images/productos/vidrio-industrial.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Placas apiladas de vidrio plano Float y envases industriales de vidrio claro y verde",
    "sha256": "sha256:0a7e9a4045f80a88d20c0ba446ce66d6d99ae07d3d9a1e901bde68b969ae6c81",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/vidrio-industrial"
  },
  "rendering-sebo-oleoquimica": {
    "productoId": "rendering-sebo-oleoquimica",
    "nombre": "Rendering industrial, sebo y harinas proteicas",
    "webp": "/images/productos/rendering-sebo-oleoquimica.webp",
    "png": "/images/productos/rendering-sebo-oleoquimica.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Vaso de precipitados con sebo bovino industrial clarificado y harina proteica de carne y hueso",
    "sha256": "sha256:61af740480a592fcfb14252e8cfedf5b9334bed853144502c3df50a15b32ed16",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/rendering-sebo-oleoquimica"
  },
  "malteria-cerveceria": {
    "productoId": "malteria-cerveceria",
    "nombre": "Maltería y cervecería industrial",
    "webp": "/images/productos/malteria-cerveceria.webp",
    "png": "/images/productos/malteria-cerveceria.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Granos y espigas de cebada malteada junto a vaso de borosilicato con mosto y cerveza ámbar clarificada",
    "sha256": "sha256:feb942e4fd7b19112dc45553a1b3bbafbaba4096c0f5dacef345df16fef5a997",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/malteria-cerveceria"
  },
  "lacteos-leche-polvo": {
    "productoId": "lacteos-leche-polvo",
    "nombre": "Lácteos industriales, leche en polvo y lactosuero",
    "webp": "/images/productos/lacteos-leche-polvo.webp",
    "png": "/images/productos/lacteos-leche-polvo.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Leche entera en polvo secada por aspersión junto a vaso de borosilicato con leche fluida fresca",
    "sha256": "sha256:cbfb78a305ade7122338e511ea52051e1544b2d831572252b9554a0873e088f7",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/lacteos-leche-polvo"
  },
  "azucar-cana-cogeneracion": {
    "productoId": "azucar-cana-cogeneracion",
    "nombre": "Azúcar de caña y cogeneración con bagazo",
    "webp": "/images/productos/azucar-cana-cogeneracion.webp",
    "png": "/images/productos/azucar-cana-cogeneracion.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Cristales de azúcar blanco refinado y demerara junto a bagazo fibroso seco y segmento de caña de azúcar",
    "sha256": "sha256:8728e2b35a690e9776e417723c8977722d10ada79fd95e6b756a181660dc54ce",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/azucar-cana-cogeneracion"
  },
  "yerba-mate-te": {
    "productoId": "yerba-mate-te",
    "nombre": "Yerba mate y té industrial",
    "webp": "/images/productos/yerba-mate-te.webp",
    "png": "/images/productos/yerba-mate-te.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Yerba mate elaborada con palo junto a hojas oxidadas de té negro industrial y hojas frescas de Ilex paraguariensis",
    "sha256": "sha256:039a066be1d6394a21e87414422f6fd0c96ca12d546296a320417e568fc57e8c",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/yerba-mate-te"
  },
  "bebidas-analcoholicas": {
    "productoId": "bebidas-analcoholicas",
    "nombre": "Bebidas analcohólicas y embotellado industrial",
    "webp": "/images/productos/bebidas-analcoholicas.webp",
    "png": "/images/productos/bebidas-analcoholicas.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Botella y vaso de bebida carbonatada con cilindro dosificador de CO2 grado alimenticio",
    "sha256": "sha256:125b8152b9c46ba77fc3ee64a621b8b58a4401814d4eae4d45346ad2dfec87d2",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/bebidas-analcoholicas"
  },
  "generacion-termoelectrica": {
    "productoId": "generacion-termoelectrica",
    "nombre": "Generación termoeléctrica en ciclo combinado",
    "webp": "/images/productos/generacion-termoelectrica.webp",
    "png": "/images/productos/generacion-termoelectrica.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Modelo en corte de rotor de turbina de gas y vapor en ciclo combinado con serpentines HRSG",
    "sha256": "sha256:727d4bc50d319a5646202cc6b73237b0a06422403333e29d56e9ac49f9365faf",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/generacion-termoelectrica"
  },
  "frigorificos-carnes": {
    "productoId": "frigorificos-carnes",
    "nombre": "Industria frigorífica y proteína cárnica",
    "webp": "/images/productos/frigorificos-carnes.webp",
    "png": "/images/productos/frigorificos-carnes.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Corte bovino al vacío junto a gancho inoxidable, serpentín evaporador de amoníaco y manómetro de frío industrial",
    "sha256": "sha256:e8189f252fab638bd428cb093b62f042c3cc96fc91523b5c6ced20a12c49f047",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/frigorificos-carnes"
  },
  "pinturas-recubrimientos": {
    "productoId": "pinturas-recubrimientos",
    "nombre": "Pinturas, barnices y recubrimientos",
    "webp": "/images/productos/pinturas-recubrimientos.webp",
    "png": "/images/productos/pinturas-recubrimientos.png",
    "width": 320,
    "height": 320,
    "framing": "cutout",
    "alt": "Lata abierta de pintura azul cobalto junto a polvo de dióxido de titanio (TiO2), disco dispersor dentado Cowles y resina alquídica ámbar",
    "sha256": "sha256:025e90bfd70ec40a1d59128fe76d29649694c48b7d4f41a6ded6891279f3b059",
    "sourceLabel": "Estudio Atlas Químico",
    "sourceUrl": "local://studio/pinturas-recubrimientos"
  }
};

export function getProductSpecimen(productoId: string | null | undefined): ProductSpecimenEntry | null {
  if (!productoId) return null;
  return PRODUCT_SPECIMENS[productoId] ?? null;
}
