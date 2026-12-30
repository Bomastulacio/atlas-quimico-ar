import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import empresasData from '../data/validated/empresas.json';

interface LogoSourceSpec {
  /** Títulos de archivo en Wikimedia Commons (prioridad alta por fidelidad vectorial oficial) */
  wikimediaFiles?: string[];
  /** URLs directas curadas de imagen/SVG oficial */
  directUrls?: string[];
  /** Páginas web oficiales a inspeccionar buscando <img logo>, inline <svg>, apple-touch-icon */
  webPages?: string[];
  /** Dominio para fallback controlado a favicon/marca de alta resolución (>= 64px) */
  domain?: string;
  /** Reutilizar el PNG de la sociedad matriz cuando la filial/VPU opera sin marca gráfica propia */
  aliasTo?: string;
}

const OUT_DIR = path.resolve('public/logos/empresas');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const TS_OUT_PATH = path.resolve('src/lib/companyLogos.ts');

const UA = 'AtlasQuimicoArgentino/1.0 (https://atlas-quimico-ar.vercel.app)';

const LOGO_SOURCES: Record<string, LogoSourceSpec> = {
  'ypf-sa': {
    wikimediaFiles: ['File:Logo de YPF.svg', 'File:YPF S.A. logo.svg'],
    webPages: ['https://www.ypf.com/'],
    domain: 'ypf.com',
  },
  'dow-pbbpolisur': {
    wikimediaFiles: ['File:Dow Chemical Company logo.svg', 'File:Dow_Chemical_Company_logo.svg'],
    webPages: ['https://ar.dow.com/es-ar.html', 'https://www.dow.com/en-us.html'],
    domain: 'dow.com',
  },
  'unipar-indupa': {
    wikimediaFiles: ['File:Unipar Carbocloro logo.svg'],
    webPages: ['https://unipar.com/es/acerca-de-unipar', 'https://unipar.com/es/'],
    domain: 'unipar.com',
  },
  'rio-tinto-litio-ar': {
    wikimediaFiles: ['File:Rio Tinto (corporation) logo.svg', 'File:Rio Tinto logo.svg'],
    webPages: ['https://www.riotinto.com/'],
    domain: 'riotinto.com',
  },
  'aluar-saic': {
    wikimediaFiles: ['File:Aluar logo.svg', 'File:Logo Aluar.png'],
    webPages: ['https://www.aluar.com.ar/'],
    domain: 'aluar.com.ar',
  },
  'newmont-cerro-negro': {
    wikimediaFiles: ['File:Newmont Corporation - Logo.svg', 'File:Newmont-Mining-Logo.svg'],
    webPages: ['https://www.newmont.com/'],
    domain: 'newmont.com',
  },
  'arauco-argentina-sa': {
    wikimediaFiles: ['File:Arauco logo.svg', 'File:Celulosa Arauco y Constitución logo.svg'],
    webPages: ['https://www.arauco.com/'],
    domain: 'arauco.com',
  },
  'totalenergies-austral': {
    wikimediaFiles: ['File:TotalEnergies logo.svg'],
    webPages: ['https://totalenergies.com.ar/', 'https://totalenergies.com/'],
    domain: 'totalenergies.com.ar',
  },
  'pampa-energia-sa': {
    wikimediaFiles: ['File:Pampa Energía logo.svg', 'File:Pampa Energia logo.svg'],
    webPages: ['https://www.pampa.com/'],
    domain: 'pampa.com',
  },
  'tgs-sa': {
    wikimediaFiles: ['File:TGS (Argentina) logo.svg', 'File:Transportadora de Gas del Sur logo.svg'],
    webPages: ['https://www.tgs.com.ar/'],
    domain: 'tgs.com.ar',
  },
  'transener-sa': {
    wikimediaFiles: ['File:Transener logo.svg'],
    webPages: ['https://www.transener.com.ar/', 'https://transener.com.ar/'],
    domain: 'transener.com.ar',
  },
  'loma-negra-ciasa': {
    wikimediaFiles: ['File:Loma Negra logo.svg', 'File:Loma Negra.svg'],
    webPages: ['https://www.lomanegra.com/'],
    domain: 'lomanegra.com',
  },
  'ferrosur-roca-sa': {
    wikimediaFiles: ['File:Logo de Ferrosur Roca.svg', 'File:Ferrosur Roca logo.svg'],
    webPages: ['https://www.ferrosur.com.ar/', 'https://ferrosur.com.ar/'],
    domain: 'ferrosur.com.ar',
  },
  'ldc-argentina-sa': {
    wikimediaFiles: ['File:Louis dreyfus logo.svg', 'File:Louis Dreyfus Company logo.svg'],
    webPages: ['https://www.ldc.com/ar/es/', 'https://www.ldc.com/'],
    domain: 'ldc.com',
  },
  'profertil-sa': {
    wikimediaFiles: ['File:Profertil logo.svg', 'File:Profertil.png'],
    webPages: ['https://www.profertil.com.ar/'],
    domain: 'profertil.com.ar',
  },
  'petrocuyo-saic': {
    webPages: ['https://www.petrocuyo.com/'],
    domain: 'petrocuyo.com',
  },
  'molinos-agro-sa': {
    webPages: ['https://molinosagro.com.ar/'],
    domain: 'molinosagro.com.ar',
  },
  'renova-sa': {
    directUrls: [
      'https://renova.com.ar/config/img/favicon/android-icon-192x192.png',
      'https://renova.com.ar/config/img/favicon/apple-icon-180x180.png',
    ],
    domain: 'renova.com.ar',
  },
  'buyatti-saica': {
    webPages: ['https://buyatti.com.ar/'],
    domain: 'buyatti.com.ar',
  },
  'caleras-san-juan-sa': {
    webPages: ['https://calerassanjuan.com/'],
    domain: 'calerassanjuan.com',
  },
  'polo-citricola-concordia': {
    webPages: ['https://www.fecier.org.ar/'],
    domain: 'fecier.org.ar',
  },
  'grupo-san-francisco-sa': {
    webPages: ['https://gruposanfrancisco.com.ar/'],
    domain: 'gruposanfrancisco.com.ar',
  },
  'bio4-argentina': {
    webPages: ['https://bio4.com.ar/'],
    domain: 'bio4.com.ar',
  },
  'aca-bio': {
    directUrls: ['https://www.acacoop.com.ar/images/logo.png'],
    webPages: ['https://www.acabio.com.ar/', 'https://www.acacoop.com.ar/'],
    domain: 'acacoop.com.ar',
  },
  'bioenergetica-la-florida': {
    directUrls: [
      'https://balcanes.com.ar/icon.png',
      'https://balcanes.com.ar/logoblancoamarillo.png',
      'https://idep.gov.ar/webidep/wp-content/uploads/2021/07/logo-balcanes.jpg',
    ],
    webPages: ['https://balcanes.com.ar/'],
    domain: 'balcanes.com.ar',
  },
  'alpat-saic': {
    wikimediaFiles: ['File:Grupo Indalo (logo).png'],
    webPages: ['https://alcalisdelapatagonia.com.ar/', 'https://grupoindalo.com.ar/'],
    domain: 'alpat.com.ar',
  },
  'cerro-vanguardia-sa': {
    webPages: ['https://www.cerrovanguardia.com.ar/'],
    domain: 'cerrovanguardia.com.ar',
  },
  'dos-anclas-ciba': {
    directUrls: ['https://www.dosanclas.com.ar/wp-content/uploads/2025/11/Capa_1-2-5.svg'],
    webPages: ['https://www.dosanclas.com.ar/'],
    domain: 'dosanclas.com.ar',
  },
  'cementos-avellaneda-sa': {
    webPages: ['https://www.cementosavellaneda.com.ar/'],
    domain: 'cementosavellaneda.com.ar',
  },
  'unitan-saica': {
    directUrls: [
      'https://unitan.net/wp-content/uploads/2025/06/Mesa-de-trabajo-1@2x.png',
      'https://unitan.net/wp-content/uploads/2025/06/Mesa-de-trabajo-2.png',
    ],
    webPages: ['https://www.unitan.net/'],
    domain: 'unitan.net',
  },
  'valle-de-la-puerta-sa': {
    webPages: ['https://valledelapuerta.com.ar/'],
    domain: 'valledelapuerta.com.ar',
  },
  'agro-aceitunera-sa': {
    webPages: ['https://agroaceitunera.com.ar/', 'https://nucete.com/'],
    domain: 'agroaceitunera.com.ar',
  },
  'maprimed-sa': {
    webPages: ['https://www.maprimed.com/', 'https://www.insudpharma.com/'],
    domain: 'maprimed.com',
  },
  'druetta-hnos-sa': {
    webPages: ['https://www.druetta.com.ar/'],
    domain: 'druetta.com.ar',
  },
  'minera-del-altiplano-sa': {
    aliasTo: 'rio-tinto-litio-ar',
  },
  'sales-de-jujuy-sa': {
    aliasTo: 'rio-tinto-litio-ar',
  },
  'rincon-mining-rigi': {
    aliasTo: 'rio-tinto-litio-ar',
  },
  'hidroelectrica-futaleufu-sa': {
    directUrls: [
      'https://www.chfutaleufu.com.ar/images/headerHome1.jpg',
      'https://www.chfutaleufu.com.ar/images/botHome.jpg',
    ],
    webPages: ['https://www.chfutaleufu.com.ar/'],
    domain: 'chfutaleufu.com.ar',
  },
  'infa-sau': {
    webPages: ['https://www.infa.com.ar/', 'https://infa.com.ar/'],
    domain: 'infa.com.ar',
  },
  'compania-mega-sa': {
    directUrls: [
      'https://www.ciamega.com.ar/static/img/logo-azul.png',
      'https://www.ciamega.com.ar/static/img/logo-blanco.png',
    ],
    webPages: ['https://www.ciamega.com.ar/'],
    domain: 'ciamega.com.ar',
  },
  'ypf-energia-electrica-sa': {
    wikimediaFiles: ['File:YPF Luz logo.svg'],
    webPages: ['https://www.ypfluz.com/'],
    domain: 'ypfluz.com',
  },
  'opessa-ypf': {
    aliasTo: 'ypf-sa',
  },
  'oldelval-sa': {
    directUrls: [
      'https://www.oldelval.com/wp-content/uploads/2020/02/isologo.png',
      'https://www.oldelval.com/wp-content/uploads/2020/02/favicon-oldelval.png',
    ],
    webPages: ['https://www.oldelval.com/'],
    domain: 'oldelval.com',
  },
  'termap-sa': {
    webPages: ['https://www.termap.com.ar/', 'https://termap.com.ar/'],
    domain: 'termap.com.ar',
  },
  'central-puerto-sa': {
    wikimediaFiles: ['File:Central Puerto logo.svg', 'File:Central_Puerto_logo.svg'],
    webPages: ['https://www.centralpuerto.com/'],
    domain: 'centralpuerto.com',
  },
  'solalban-energia-sa': {
    aliasTo: 'unipar-indupa',
  },
  'vista-energy-ar': {
    wikimediaFiles: ['File:Vista Energy logo.svg', 'File:Vista_Oil_%26_Gas_logo.svg'],
    webPages: ['https://vistaenergy.com/', 'https://www.vistaenergy.com/'],
    domain: 'vistaenergy.com',
  },
  'tecpetrol-sa': {
    directUrls: [
      'https://www.tecpetrol.com/media/10wjchh2/tp_isologo_white.png',
      'https://www.tecpetrol.com/media/oa3pltak/tp_isologo.jpg',
    ],
    webPages: ['https://www.tecpetrol.com/en/press-room'],
    domain: 'tecpetrol.com',
  },
  'pan-american-energy': {
    wikimediaFiles: ['File:Pan American Energy logo.svg', 'File:PAE_logo.svg'],
    webPages: ['https://www.pan-energy.com/'],
    domain: 'pan-energy.com',
  },
  'pluspetrol-sa': {
    wikimediaFiles: ['File:Pluspetrol logo.svg', 'File:Logo_Pluspetrol.svg'],
    webPages: ['https://www.pluspetrol.net/'],
    domain: 'pluspetrol.net',
  },
  'vmos-sa': {
    webPages: ['https://vmos.ar/'],
    domain: 'vmos.ar',
  },
  'otasa-sa': {
    aliasTo: 'ypf-sa',
  },
  'shell-argentina-sa': {
    wikimediaFiles: ['File:Shell logo.svg', 'File:Royal Dutch Shell logo.svg'],
    webPages: ['https://www.shell.com.ar/'],
    domain: 'shell.com.ar',
  },
  'chevron-argentina-srl': {
    wikimediaFiles: ['File:Chevron Logo.svg', 'File:Chevron Corporation logo.svg'],
    webPages: ['https://www.chevron.com/worldwide/argentina'],
    domain: 'chevron.com',
  },
  'gyp-neuquen-sa': {
    directUrls: [
      'https://www.gypnqn.com.ar/img/logo2023.png',
      'https://www.gypnqn.com.ar/images/preloader/GyP_Logo%20Nuevo_Chico.PNG',
    ],
    webPages: ['https://www.gypnqn.com.ar/'],
    domain: 'gypnqn.com.ar',
  },
  'air-liquide-argentina-sa': {
    wikimediaFiles: ['File:Air Liquide logo.svg', 'File:Air_Liquide_logo.svg', 'File:Air Liquide.svg'],
    webPages: ['https://www.airliquide.com/'],
    domain: 'airliquide.com',
  },
  'ternium-argentina-sa': {
    wikimediaFiles: ['File:Ternium_Logo.svg'],
    webPages: ['https://ar.ternium.com/'],
    domain: 'ternium.com',
  },
  'signar-energy-sau': {
    directUrls: [
      'https://www.signarenergy.com/brand/signar-logo-positivo.svg',
      'https://www.signarenergy.com/brand/signar-logo-negativo.svg',
    ],
    webPages: ['https://www.signarenergy.com/'],
    domain: 'signarenergy.com',
  },
  'papel-misionero-saifc': {
    wikimediaFiles: ['File:Arcor_logo.svg', 'File:Logo_Arcor.svg'],
    webPages: ['https://www.arcor.com/ar/nuestros-negocios-packaging'],
    domain: 'arcor.com',
  },
  'jucofer-coop-ltda': {
    directUrls: ['https://jucofer.com.ar/wp-content/uploads/2019/02/logo_a70.png'],
    webPages: ['https://jucofer.com.ar/'],
    domain: 'jucofer.com.ar',
  },
  'diclas-sa': {
    directUrls: [
      'https://www.diclas.com.ar/logo-diclas.png',
      'https://www.diclas.com.ar/logo-diclas.svg',
    ],
    webPages: ['https://www.diclas.com.ar/'],
    domain: 'diclas.com.ar',
  },
  'algoservicios-sa': {
    directUrls: ['https://algoservicios.com.ar/wp-content/uploads/2020/03/Logoblanco.png'],
    webPages: ['https://algoservicios.com.ar/'],
    domain: 'algoservicios.com.ar',
  },
  'bunge-argentina-sa': {
    wikimediaFiles: ['File:Bunge_Limited_Logo.svg', 'File:Bunge_logo.svg'],
    webPages: ['https://www.bunge.ar/'],
    domain: 'bunge.ar',
  },
  'fabricaciones-militares-sau': {
    wikimediaFiles: ['File:Logo_Fabricaciones_Militares.svg', 'File:Fabricaciones_Militares_logo.png'],
    webPages: ['https://www.fm.gob.ar/'],
    domain: 'fm.gob.ar',
  },
  'vasa-sa': {
    webPages: ['https://www.vasa.com.ar/'],
    domain: 'vasa.com.ar',
  },
  'rayen-cura-verallia-saic': {
    wikimediaFiles: ['File:Verallia_logo.svg', 'File:Verallia_Logo.svg'],
    webPages: ['https://ar.verallia.com/'],
    domain: 'verallia.com',
  },
  'rigolleau-sa': {
    webPages: ['https://www.rigolleau.com.ar/'],
    domain: 'rigolleau.com.ar',
  },
  'insuga-sa': {
    directUrls: [
      'https://insuga.com.ar/wp-content/uploads/2021/06/insuga.png',
      'https://grupoinsuga.com/wp-content/uploads/2024/07/logo-insuga.svg',
    ],
    webPages: ['https://insuga.com.ar/', 'https://grupoinsuga.com/'],
    domain: 'grupoinsuga.com',
  },
  'insuga-chaco-sa': {
    aliasTo: 'insuga-sa',
  },
  'diamond-protein-sa': {
    aliasTo: 'insuga-sa',
  },
  'protegras-srl': {
    directUrls: ['https://protegras.com.ar/wp-content/uploads/2021/07/Protegras_logO-HZ.png'],
    webPages: ['https://protegras.com.ar/'],
    domain: 'protegras.com.ar',
  },
  'evasio-marmetto-sa': {
    domain: 'evasiomarmetto.com.ar',
  },
  'quilmes-saicag': {
    wikimediaFiles: ['File:Quilmes Logo.svg', 'File:Cerveceria quilmes textlogo.svg', 'File:Quilmes Logo Nuevo.png'],
    webPages: ['https://www.cerveceriaymalteriaquilmes.com/'],
    domain: 'cerveceriaymalteriaquilmes.com',
  },
  'malteria-pampa-sa': {
    aliasTo: 'quilmes-saicag',
  },
  'ccu-cicsa-sa': {
    wikimediaFiles: ['File:CCU_logo_(2018).svg', 'File:Logo_de_CCU.svg'],
    webPages: ['https://www.ccu.com.ar/', 'https://www.ccu.cl/'],
    domain: 'ccu.com.ar',
  },
  'boortmalt-argentina-sau': {
    wikimediaFiles: ['File:Boortmalt.svg'],
    directUrls: ['https://www.boortmalt.com/sites/default/files/logo.png'],
    webPages: ['https://www.boortmalt.com/'],
    domain: 'boortmalt.com',
  },
  'mastellone-hnos-sa': {
    wikimediaFiles: ['File:La_Serenisma_Logo.svg', 'File:La_Serenisima_logo.png'],
    webPages: ['https://www.mastellone.com.ar/', 'https://www.laserenisima.com.ar/'],
    domain: 'mastellone.com.ar',
  },
  'molfino-hnos-sa': {
    wikimediaFiles: ['File:Saputo_Logo.svg'],
    webPages: ['https://www.saputo.com/'],
    domain: 'saputo.com',
  },
  'l3n-sa': {
    wikimediaFiles: ['File:Logo_Adecoagro.jpg'],
    webPages: ['https://adecoagro.com/'],
    domain: 'adecoagro.com',
  },
  'sucesores-williner-sa': {
    wikimediaFiles: ['File:Ilolay_logo.png', 'File:Savencia_Fromage_%26_Dairy_logo.svg'],
    webPages: ['https://www.ilolay.com.ar/', 'https://www.savencia-fd.com.ar/'],
    domain: 'ilolay.com.ar',
  },
  'ledesma-saai': {
    wikimediaFiles: ['File:Ledesma_argentina_textlogo.svg', 'File:Ledesma_logo.svg'],
    webPages: ['https://www.ledesma.com.ar/'],
    domain: 'ledesma.com.ar',
  },
  'seaboard-energias-renovables-srl': {
    directUrls: [
      'https://www.seaboardcorp.com/wp-content/uploads/2020/08/seaboard-corp-logo-dark-correct.svg',
      'https://wordpress-341525-1053703.cloudwaysapps.com/wp-content/uploads/2020/08/seaboard-corp-logo-dark-correct.svg',
      'https://i0.wp.com/www.seaboardcorp.com/wp-content/uploads/2015/06/sbd-globe-5577697cv1_site_icon.png?fit=270%2C270&ssl=1',
    ],
    webPages: ['https://www.seaboard.com.ar/', 'https://www.seaboardcorp.com/'],
    domain: 'seaboard.com.ar',
  },
  'arcor-saic': {
    aliasTo: 'papel-misionero-saifc',
  },
  'los-balcanes-sa': {
    aliasTo: 'bioenergetica-la-florida',
  },
  'establecimiento-las-marias-sacifa': {
    directUrls: [
      'https://static.wixstatic.com/media/dfa120_6558dcef90b94a9682e0f5017cadf785~mv2.png',
      'https://static.wixstatic.com/media/dfa120_7919108918b14b52a68cbc08d16b5f93~mv2.png',
    ],
    webPages: ['https://www.lasmarias.com.ar/'],
    domain: 'lasmarias.com.ar',
  },
  'cooperativa-colonia-liebig-ltda': {
    directUrls: [
      'https://cooperativaliebig.com.ar/wp-content/uploads/2024/06/logo_coopliebig_negro-2.png',
      'https://cooperativaliebig.com.ar/wp-content/uploads/2024/05/logoliebig-3.png',
    ],
    webPages: ['https://cooperativaliebig.com.ar/'],
    domain: 'cooperativaliebig.com.ar',
  },
  'molinos-rio-de-la-plata-sa': {
    directUrls: [
      'https://www.molinos.com.ar/media/2023/03/molinos-con-claim.webp',
      'https://www.molinos.com.ar/media/2022/09/logo-blanco.svg',
    ],
    wikimediaFiles: ['File:Molinos_Río_de_la_Plata_logo.svg', 'File:Logo_Molinos_Rio_de_la_Plata.png'],
    webPages: ['https://www.molinos.com.ar/'],
    domain: 'molinos.com.ar',
  },
  'productores-santo-pipo-scl': {
    directUrls: [
      'https://www.pipore.com.ar/wp-content/uploads/2018/01/Disfrutá-piporé.png',
      'https://www.pipore.com.ar/wp-content/themes/pipore/favicon.png',
    ],
    webPages: ['https://www.pipore.com.ar/'],
    domain: 'pipore.com.ar',
  },
  'klimiuk-hermanos-sa': {
    directUrls: [
      'https://image.jimcdn.com/app/cms/image/transf/dimension=464x10000:format=png/path/sf6e56563824ffad7/image/idf11e6b3b6199600/version/1775153395/image.png',
    ],
    webPages: ['https://www.klimiukinfusiones.com/'],
    domain: 'klimiukinfusiones.com',
  },
  'laboratorios-bago-sa': {
    directUrls: [
      'https://www.bago.com.ar/wp-content/uploads/2025/08/logo-bago.svg',
      'https://www.bago.com.ar/wp-content/uploads/2025/08/cropped-favicon-192x192.png',
    ],
    webPages: ['https://www.bago.com.ar/'],
    domain: 'bago.com.ar',
  },
  'quimica-montpellier-sa': {
    directUrls: [
      'https://www.montpellier.com.ar/img/logo01.png',
    ],
    webPages: ['https://www.montpellier.com.ar/'],
    domain: 'montpellier.com.ar',
  },
  'laboratorios-casasco-saic': {
    directUrls: [
      'https://www.casasco.com.ar/sites/default/files/logo_casasco.svg',
      'https://www.casasco.com.ar/sites/default/files/favicon.png',
    ],
    webPages: ['https://www.casasco.com.ar/es'],
    domain: 'casasco.com.ar',
  },
  'biosintex-sa': {
    directUrls: [
      'https://www.biosintex.com.ar/logo-biosintex.png',
      'https://www.biosintex.com/logo-biosintex.png',
    ],
    webPages: ['https://www.biosintex.com.ar/es'],
    domain: 'biosintex.com.ar',
  },
  'coca-cola-femsa-ba': {
    directUrls: [
      'https://coca-colafemsa.com/assets/img/globales/kof-logo.png',
    ],
    webPages: ['https://coca-colafemsa.com/'],
    domain: 'coca-colafemsa.com',
  },
  'central-costanera-sa': {
    directUrls: [
      'https://www.centralcostanera.com/wp-content/themes/ceco-theme/images/logo.svg',
      'https://www.centralcostanera.com/wp-content/uploads/sites/4/2025/08/cp-favicon.png',
    ],
    webPages: ['https://www.centralcostanera.com/'],
    domain: 'centralcostanera.com',
  },
  'swift-argentina-sa': {
    directUrls: [
      'https://sitio.swift.com.ar/img/logo-menu.png',
      'https://sitio.swift.com.ar/img/MF_logo.png',
    ],
    webPages: ['https://sitio.swift.com.ar/'],
    domain: 'swift.com.ar',
  },
  'quickfood-sa': {
    directUrls: [
      'https://paty-arg.s3.us-west-2.amazonaws.com/assets/template/brand.svg?v=1.2',
      'https://paty-arg.s3.us-west-2.amazonaws.com/assets/template/logo-mbrf-black.webp?v=1.2',
    ],
    webPages: ['https://www.paty.com.ar/'],
    domain: 'paty.com.ar',
  },
  'frigorifico-gorina-saic': {
    directUrls: [
      'https://www.friggorina.com/imgs/logo.svg',
      'https://www.friggorina.com/imgs/ico-gorina.svg',
    ],
    webPages: ['https://www.friggorina.com/'],
    domain: 'friggorina.com',
  },
  'frigorifico-rioplatense-saicif': {
    directUrls: [
      'https://rioplatense.com/wp-content/uploads/2025/10/Rioplatense-Logo-N.png',
      'https://rioplatense.com/wp-content/uploads/2025/10/Rioplatense-Logo-B.png',
    ],
    webPages: ['https://www.rioplatense.com/'],
    domain: 'rioplatense.com',
  },
  'granja-tres-arroyos-sacafi': {
    directUrls: [
      'https://www.grupogta.com.ar/themes/custom/gta/logo.png',
    ],
    webPages: ['https://www.grupogta.com.ar/'],
    domain: 'grupogta.com.ar',
  },
  'las-camelias-sa': {
    directUrls: [
      'https://www.lascamelias.com.ar/wp-content/uploads/2024/12/logo-10.png',
    ],
    webPages: ['https://www.lascamelias.com.ar/'],
    domain: 'lascamelias.com.ar',
  },
  'paladini-sa': {
    directUrls: [
      'https://www.paladini.com/assets/images/logo-paladini-nZMplrz.svg',
    ],
    webPages: ['https://www.paladini.com/'],
    domain: 'paladini.com',
  },
  'sinteplast-sa': {
    directUrls: [
      'https://www.sinteplast.com.ar/images/lg_sinteplast_RGB.png',
    ],
    webPages: ['https://www.sinteplast.com.ar/'],
    domain: 'sinteplast.com.ar',
  },
  'akzo-nobel-argentina-sa': {
    wikimediaFiles: ['File:AkzoNobel logo.svg'],
    directUrls: [
      'https://images.akzonobel.com/akzonobel-corporate/global/en/admin/logo-akzonobel.png?impolicy=.auto',
      'https://www.alba.com.ar/assets/images/logos/flourish/alba-light.svg',
    ],
    webPages: ['https://www.alba.com.ar/es', 'https://www.akzonobel.com/en'],
    domain: 'alba.com.ar',
  },
  'sherwin-williams-argentina-sa': {
    directUrls: [
      'https://sherwin.com.ar/wp-content/themes/sherwinwilliams/assets/images/logo-sherin-blue.svg',
      'https://sherwin.com.ar/wp-content/uploads/2023/02/logo-loader.png',
    ],
    wikimediaFiles: ['File:Sherwin-Williams logo.svg'],
    webPages: ['https://sherwin.com.ar/'],
    domain: 'sherwin.com.ar',
  },
  'disal-sa': {
    directUrls: [
      'https://tersuave.com.ar/wp-content/themes/tersuave/assets/images/logo.png',
      'https://tersuave.com.ar/wp-content/themes/tersuave/assets/images/logo-grupo-disal.webp',
    ],
    webPages: ['https://tersuave.com.ar/'],
    domain: 'tersuave.com.ar',
  },
  'fadepa-sa': {
    directUrls: [
      'http://www.pinturasfadepa.com.ar/latex/images/Fadepa.jpg',
    ],
    webPages: ['http://www.pinturasfadepa.com.ar/'],
    domain: 'pinturasfadepa.com.ar',
  },
  'ppg-industries-argentina-sa': {
    directUrls: [
      'https://assets-eu-01.kc-usercontent.com/cce44467-0106-013b-6c0b-26132a361492/330b9fb6-e1aa-4f5b-a448-bf83f86cc942/ppg-logo.svg',
      'https://www.ppg.com/assets/img/ppg-footer-logo.png',
    ],
    wikimediaFiles: ['File:PPG Logo.svg', 'File:PPG_Industries_logo.svg'],
    webPages: ['https://www.ppg.com/es-AR'],
    domain: 'ppg.com',
  },
  'derivados-vinicos-sa': {
    directUrls: [
      'https://www.dervinsa.com.ar/img/logo.png',
      'https://www.dervinsa.com.ar/img/isologo.png',
    ],
    webPages: ['https://www.dervinsa.com.ar/'],
    domain: 'dervinsa.com.ar',
  },
  'fecovita-coop-ltda': {
    directUrls: [
      'https://fecovita.com/wp-content/uploads/2025/02/GRUPO-FECOVITA-3.png',
      'https://fecovita.com/wp-content/uploads/2021/09/cropped-favicon-192x192.png',
    ],
    webPages: ['https://www.fecovita.com/'],
    domain: 'fecovita.com',
  },
  'grupo-penaflor-sa': {
    directUrls: [
      'https://grupopenaflor.com.ar/themes/penaflor/assets/img/logo.png',
      'https://grupopenaflor.com.ar/themes/penaflor/assets/img/logoW.svg',
    ],
    webPages: ['https://www.grupopenaflor.com.ar/'],
    domain: 'grupopenaflor.com.ar',
  },
  'enav-sa': {
    directUrls: [
      'https://www.enav.com.ar/statics/images/logo.png',
      'https://www.enav.com.ar/favicon.png',
    ],
    webPages: ['https://www.enav.com.ar/'],
    domain: 'enav.com.ar',
  },
  'mosto-mat-sa': {
    directUrls: [
      'https://mostomat.com.ar/wp-content/uploads/2021/07/logo_foo-e1627560682224.png',
      'https://mostomat.com.ar/wp-content/uploads/2021/09/logoCenBLANCO_v3.png',
    ],
    webPages: ['https://www.mostomat.com.ar/'],
    domain: 'mostomat.com.ar',
  },
  'la-riojana-coop-ltda': {
    directUrls: [
      'https://www.lariojana.com.ar/wp-content/themes/divit/src/assets/images/logo-la-riojana-bodega-vertical.svg',
      'https://www.lariojana.com.ar/wp-content/themes/divit/src/assets/images/logo-la-riojana-bodega-blanco.svg',
    ],
    webPages: ['https://www.lariojana.com.ar/'],
    domain: 'lariojana.com.ar',
  },
  'conarpesa-sa': {
    webPages: ['https://conarpesa.com.ar/'],
    domain: 'conarpesa.com.ar',
  },
  'iberconsa-argentina-sa': {
    webPages: ['https://www.iberconsa.com/'],
    domain: 'iberconsa.com',
  },
  'pesquera-santa-cruz-sau': {
    aliasTo: 'iberconsa-argentina-sa',
  },
  'argenova-sa': {
    webPages: ['https://argenova.com.ar/'],
    domain: 'argenova.com.ar',
  },
  'newsan-sa': {
    wikimediaFiles: ['File:Newsan_logo.svg', 'File:Grupo_Newsan_logo.svg', 'File:Logo_Newsan.png'],
    webPages: ['https://www.newsan.com.ar/'],
    domain: 'newsan.com.ar',
  },
  'pesantar-sa': {
    webPages: ['https://pesantar.com/'],
    domain: 'pesantar.com',
  },
  'fuhrmann-sa': {
    webPages: ['https://fuhrmann-argentina.com/'],
    domain: 'fuhrmann-argentina.com',
  },
  'chargeurs-wool-argentina-sa': {
    wikimediaFiles: ['File:LOGO Chargeurs gris.png'],
    domain: 'chargeurs.com',
  },
  'ferroglobe-argentina-srl': {
    wikimediaFiles: ['File:Ferroglobe_logo.svg', 'File:Ferroglobe_PLC_logo.svg'],
    webPages: ['https://www.ferroglobe.com/'],
    domain: 'ferroglobe.com',
  },
  'pilaga-sa': {
    webPages: ['https://www.molinosala.com.ar/'],
    domain: 'molinosala.com.ar',
  },
  'dos-hermanos-sa': {
    webPages: ['https://dos-hermanos.com/'],
    domain: 'dos-hermanos.com',
  },
  'petroquimica-rio-tercero-sa': {
    webPages: ['https://www.pr3.com.ar/'],
    domain: 'pr3.com.ar',
  },
  'atanor-sca': {
    wikimediaFiles: ['File:Atanor_logo.svg', 'File:Albaugh_logo.svg'],
    webPages: ['https://www.albaugh.com/'],
    domain: 'albaugh.com',
  },
  'jugos-sa': {
    directUrls: ['https://static.wixstatic.com/media/a2f3b8_9f3074bd222048c1aea9f9d507947f6e.png'],
    webPages: ['https://jugossa.com/', 'https://www.jugos-sa.com.ar/'],
    domain: 'jugossa.com',
  },
  'natural-juice-sa': {
    webPages: ['https://naturaljuice.com.ar/'],
    domain: 'naturaljuice.com.ar',
  },
  'patagonia-beverage-srl': {
    webPages: ['https://purafrutta.com/'],
    domain: 'purafrutta.com',
  },
  'saenz-briones-saic': {
    aliasTo: 'ccu-cicsa-sa',
    webPages: ['https://www.ccu.com.ar/'],
    domain: 'ccu.com.ar',
  },
  'kleppe-sa': {
    webPages: ['https://www.kleppe.com.ar/'],
    domain: 'kleppe.com.ar',
  },
  'mono-azul-saciya': {
    webPages: ['https://www.mazul.com.ar/'],
    domain: 'mazul.com.ar',
  },
  'borax-argentina-sa': {
    webPages: ['https://www.boraxargentina.com/'],
    domain: 'boraxargentina.com',
  },
  'minera-santa-rita-srl': {
    webPages: ['https://www.santaritasrl.com/'],
    domain: 'santaritasrl.com',
  },
  'manufacturas-los-andes-sa': {
    webPages: ['https://www.mandes.com.ar/'],
    domain: 'mandes.com.ar',
    aliasTo: 'minera-santa-rita-srl',
  },
  'ulex-sa': {
    webPages: ['https://www.ulex.com.ar/'],
    domain: 'ulex.com.ar',
  },
  'agd-sa': {
    wikimediaFiles: ['File:Logo AGD.webp'],
    webPages: ['https://www.agd.com.ar/'],
    domain: 'agd.com.ar',
  },
  'prodeman-sa': {
    directUrls: ['https://www.prodeman.com/static/resources/main/logo_simplified.e6b05ec023d4.png'],
    domain: 'prodeman.com',
  },
  'oc-bioenergia-sas': {
    aliasTo: 'prodeman-sa',
  },
  'lorenzati-ruetsch-sa': {
    webPages: ['https://www.lorenzati.com/'],
    domain: 'lorenzati.com',
  },
  'generacion-ticino-biomasa-sa': {
    aliasTo: 'lorenzati-ruetsch-sa',
  },
  'golden-peanut-sa': {
    webPages: ['https://www.goldenpeanut.com/'],
    domain: 'goldenpeanut.com',
  },
  'olega-sa': {
    domain: 'olega.com.ar',
  },
  'maniagro-sa': {
    webPages: ['https://www.maniagroargentina.com.ar/'],
    domain: 'maniagroargentina.com.ar',
  },
  'manisel-sa': {
    webPages: ['https://www.manisel.com.ar/'],
    domain: 'manisel.com.ar',
  },
  'adeco-agropecuaria-sa': {
    aliasTo: 'l3n-sa',
  },
  'pelayo-agronomia-sa': {
    domain: 'pelayosa.com.ar',
  },
  'tostadero-la-orquidea': {
    webPages: ['https://www.tostaderolaorquidea.com.ar/'],
    domain: 'tostaderolaorquidea.com.ar',
  },
  'coteminas-argentina-sa': {
    directUrls: ['https://www.coteminas.com.ar/img/logo.png'],
    webPages: ['https://www.coteminas.com.ar/'],
    domain: 'coteminas.com.ar',
  },
  'santista-argentina-sa': {
    directUrls: [
      'https://www.santista.com.ar/sntar/wp-content/uploads/2017/07/Icono-Santista-versiones.png',
      'https://www.santistaworkwear.com.ar/wp-content/uploads/2026/10/logo-santista-100-anos.png',
    ],
    webPages: ['https://www.santista.com.ar/sntar/', 'https://www.santistaworkwear.com.ar/'],
    domain: 'santista.com.ar',
  },
  'algodonera-del-valle-sa': {
    directUrls: ['https://www.algodoneradelvalle.com.ar/wp-content/uploads/2024/05/logo_Nuevo.png'],
    webPages: ['https://www.algodoneradelvalle.com.ar/'],
    domain: 'algodoneradelvalle.com.ar',
  },
  'ritex-sa': {
    directUrls: ['https://gruporitex.com/cdn/shop/files/LOGO_RITEX_rojo.png?v=1772549868&width=640'],
    webPages: ['https://gruporitex.com/'],
    domain: 'gruporitex.com',
  },
  'enod-sa': {
    directUrls: ['https://www.cladd.com.ar/wp-content/uploads/2020/03/Logo-CLADD-vectorizado.png'],
    webPages: ['https://www.cladd.com.ar/'],
    domain: 'cladd.com.ar',
  },
  'colortex-sa': {
    directUrls: ['https://karatex.com.ar/wp-content/uploads/2026/07/favicon-1-300x300.webp'],
    webPages: ['https://karatex.com.ar/'],
    domain: 'karatex.com.ar',
  },
  'hilado-sa': {
    directUrls: ['https://tnplatex.com/wp-content/uploads/2024/02/TN-PLATEX-Logos__Horizontal_Negro.png'],
    webPages: ['https://tnplatex.com/'],
    domain: 'tnplatex.com',
  },
  'sueno-fueguino-sa': {
    directUrls: ['https://www.suenofueguino.com.ar/wp-content/uploads/2023/09/descarga-23.png'],
    webPages: ['https://www.suenofueguino.com.ar/quienes-somos/'],
    domain: 'suenofueguino.com.ar',
  },
  'dioxitek-sa': {
    directUrls: ['https://framerusercontent.com/images/7Mys0MgfFVOi81INBQqgliCN68I.png'],
    webPages: ['https://dioxitek.com.ar/'],
    domain: 'dioxitek.com.ar',
  },
  'conuar-sa': {
    directUrls: ['https://conuar.ar/wp-content/uploads/2025/05/logo_conuar1.svg'],
    webPages: ['https://conuar.ar/'],
    domain: 'conuar.ar',
  },
  'nucleoelectrica-argentina-sa': {
    directUrls: ['https://www.na-sa.com.ar/img/isologotipo.png?v=2'],
    webPages: ['https://www.na-sa.com.ar/'],
    domain: 'na-sa.com.ar',
  },
  'ensi-se': {
    directUrls: ['https://ensi.com.ar/wp-content/uploads/2026/10/cropped-ENSI_logo_azul-400-192x192.png'],
    webPages: ['https://ensi.com.ar/'],
    domain: 'ensi.com.ar',
  },
  cnea: {
    wikimediaFiles: ['File:Logo CNEA.svg'],
    directUrls: ['https://www.argentina.gob.ar/sites/default/files/styles/isotipo/public/imagenEncabezado/cnea-logo-blanco-rgb_332x332_2.png?itok=J2_HD8fQ'],
    webPages: ['https://www.argentina.gob.ar/cnea'],
    domain: 'argentina.gob.ar',
  },
  'invap-se': {
    wikimediaFiles: ['File:Logo INVAP.svg'],
    directUrls: ['https://www.invap.com.ar/wp-content/themes/invap-2024/images/INVAP-50_LOGO-COLOR.svg'],
    webPages: ['https://www.invap.com.ar/'],
    domain: 'invap.com.ar',
  },
};

async function fetchWithTimeout(url: string, timeoutMs = 12000): Promise<Response> {
  return fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'image/*,application/json,text/html;q=0.9,*/*;q=0.8',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
  });
}

async function resolveWikimediaFileUrl(title: string): Promise<string | null> {
  try {
    const api = new URL('https://commons.wikimedia.org/w/api.php');
    api.searchParams.set('action', 'query');
    api.searchParams.set('titles', title);
    api.searchParams.set('prop', 'imageinfo');
    api.searchParams.set('iiprop', 'url|mime');
    api.searchParams.set('format', 'json');
    const res = await fetchWithTimeout(api.toString(), 9000);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      query?: { pages?: Record<string, { imageinfo?: Array<{ url?: string; mime?: string }> }> };
    };
    const pages = json.query?.pages;
    if (!pages) return null;
    for (const p of Object.values(pages)) {
      const u = p.imageinfo?.[0]?.url;
      if (u) return u;
    }
    return null;
  } catch {
    return null;
  }
}

function extractCandidatesFromHtml(html: string, baseUrl: string): Array<{ kind: 'url' | 'svg'; value: string; score: number }> {
  const candidates: Array<{ kind: 'url' | 'svg'; value: string; score: number }> = [];

  const toAbs = (raw: string): string | null => {
    const cleaned = raw.trim().replace(/&amp;/g, '&');
    if (!cleaned || cleaned.startsWith('data:image/gif')) return null;
    if (cleaned.startsWith('data:image/')) return cleaned;
    try {
      return new URL(cleaned, baseUrl).toString();
    } catch {
      return null;
    }
  };

  // 1) <img ...> con atributos logo / brand / header
  const imgMatches = html.matchAll(/<img\b[^>]*>/gi);
  for (const m of imgMatches) {
    const tag = m[0];
    const srcMatch = tag.match(/\b(?:src|data-src|data-lazy-src)\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch) continue;
    const abs = toAbs(srcMatch[1]!);
    if (!abs) continue;
    const lowerTag = tag.toLowerCase();
    const lowerSrc = abs.toLowerCase();
    let score = 0;
    if (lowerSrc.includes('logo')) score += 45;
    if (lowerTag.includes('logo')) score += 35;
    if (lowerTag.includes('brand') || lowerTag.includes('navbar') || lowerTag.includes('header')) score += 15;
    if (lowerSrc.endsWith('.svg')) score += 20;
    if (lowerSrc.endsWith('.png') || lowerSrc.endsWith('.webp')) score += 10;
    if (
      lowerSrc.includes('iso') ||
      lowerSrc.includes('certif') ||
      lowerSrc.includes('banner') ||
      lowerSrc.includes('hero') ||
      lowerSrc.includes('qr') ||
      lowerSrc.includes('datafiscal') ||
      lowerSrc.includes('afip') ||
      lowerSrc.includes('facebook') ||
      lowerSrc.includes('instagram') ||
      lowerSrc.includes('linkedin') ||
      lowerSrc.includes('youtube') ||
      lowerSrc.includes('whatsapp')
    ) {
      score -= 80;
    }
    if (score >= 25) {
      candidates.push({ kind: 'url', value: abs, score });
    }
  }

  // 2) <link rel="apple-touch-icon" ...> o <link rel="icon" ...>
  const linkMatches = html.matchAll(/<link\b[^>]*>/gi);
  for (const m of linkMatches) {
    const tag = m[0];
    const rel = (tag.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1] ?? '').toLowerCase();
    const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    const abs = toAbs(href);
    if (!abs) continue;
    if (rel.includes('apple-touch-icon')) {
      candidates.push({ kind: 'url', value: abs, score: 34 });
    } else if (rel.includes('icon')) {
      const sizeMatch = tag.match(/sizes\s*=\s*["'](\d+)x\d+["']/i);
      const sz = sizeMatch ? Number(sizeMatch[1]) : 32;
      candidates.push({ kind: 'url', value: abs, score: sz >= 96 ? 32 : abs.endsWith('.svg') ? 36 : 18 });
    }
  }

  // 3) Inline SVG dentro de contenedores de logo o navbar
  const svgMatches = html.matchAll(/<(?:a|div|span|header)\b[^>]*(?:logo|brand|navbar-brand)[^>]*>[\s\S]{0,1800}?(<svg\b[\s\S]{30,8000}?<\/svg>)/gi);
  for (const m of svgMatches) {
    const svg = m[1]!;
    if (!svg.includes('<script') && svg.includes('viewBox')) {
      candidates.push({ kind: 'svg', value: svg, score: 42 });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates;
}

async function normalizeToPng(rawBuffer: Buffer, isSvgHint = false): Promise<{
  png: Buffer;
  width: number;
  height: number;
  surface: 'light' | 'dark';
} | null> {
  try {
    let working = rawBuffer;
    const headText = rawBuffer.subarray(0, 300).toString('utf8').trim().toLowerCase();
    const looksSvg = isSvgHint || headText.includes('<svg') || headText.startsWith('<?xml');

    if (looksSvg) {
      const cleanSvg = rawBuffer.toString('utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
      working = await sharp(Buffer.from(cleanSvg, 'utf8'), { density: 320 }).png().toBuffer();
    } else {
      working = await sharp(rawBuffer).png().toBuffer();
    }

    const metaInit = await sharp(working).metadata();
    if (!metaInit.width || !metaInit.height || metaInit.width < 16 || metaInit.height < 16) {
      return null;
    }

    // Recortar bordes uniformes/transparentes con seguridad
    let trimmed = working;
    try {
      const candidateTrim = await sharp(working).trim({ threshold: 8 }).png().toBuffer();
      const tMeta = await sharp(candidateTrim).metadata();
      if (tMeta.width && tMeta.height && tMeta.width >= 12 && tMeta.height >= 12) {
        trimmed = candidateTrim;
      }
    } catch {
      // ignore trim errors on single-color icons
    }

    const resized = await sharp(trimmed)
      .resize({
        width: 160,
        height: 160,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .png({ compressionLevel: 9, palette: false })
      .toBuffer();

    const { data, info } = await sharp(resized)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    let lumSum = 0;
    let opaqueCount = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3]!;
      if (a < 45) continue;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumSum += lum;
      opaqueCount++;
    }

    const avgLum = opaqueCount > 0 ? lumSum / opaqueCount : 128;
    const surface: 'light' | 'dark' = avgLum > 218 ? 'dark' : 'light';

    return {
      png: resized,
      width: info.width,
      height: info.height,
      surface,
    };
  } catch {
    return null;
  }
}

async function fetchCandidateBuffer(url: string): Promise<{ buf: Buffer; isSvg: boolean } | null> {
  try {
    if (url.startsWith('data:image/svg+xml')) {
      const [, payload = ''] = url.split(',', 2);
      const isB64 = url.includes(';base64');
      const buf = isB64 ? Buffer.from(payload, 'base64') : Buffer.from(decodeURIComponent(payload), 'utf8');
      return { buf, isSvg: true };
    }
    if (url.startsWith('data:image/')) {
      const [, payload = ''] = url.split(',', 2);
      return { buf: Buffer.from(payload, 'base64'), isSvg: false };
    }
    const res = await fetchWithTimeout(url, 12000);
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') ?? '').toLowerCase();
    if (ct.includes('text/html') || ct.includes('application/json')) return null;
    const ab = await res.arrayBuffer();
    const buf = Buffer.from(ab);
    if (buf.length < 80) return null;
    return { buf, isSvg: ct.includes('svg') || url.toLowerCase().includes('.svg') };
  } catch {
    return null;
  }
}

async function acquireLogoForCompany(spec: LogoSourceSpec): Promise<{
  png: Buffer;
  width: number;
  height: number;
  surface: 'light' | 'dark';
  sourceUrl: string;
  originKind: 'wikimedia' | 'official_site' | 'domain_favicon';
} | null> {
  // 1) Wikimedia Commons
  for (const title of spec.wikimediaFiles ?? []) {
    const fileUrl = await resolveWikimediaFileUrl(title);
    if (!fileUrl) continue;
    const fetched = await fetchCandidateBuffer(fileUrl);
    if (!fetched) continue;
    const norm = await normalizeToPng(fetched.buf, fetched.isSvg);
    if (norm && (norm.width >= 32 || norm.height >= 32)) {
      return { ...norm, sourceUrl: fileUrl, originKind: 'wikimedia' };
    }
  }

  // 2) URLs directas
  for (const url of spec.directUrls ?? []) {
    const fetched = await fetchCandidateBuffer(url);
    if (!fetched) continue;
    const norm = await normalizeToPng(fetched.buf, fetched.isSvg);
    if (norm) {
      return { ...norm, sourceUrl: url, originKind: 'official_site' };
    }
  }

  // 3) Páginas web oficiales
  for (const pageUrl of spec.webPages ?? []) {
    try {
      const res = await fetchWithTimeout(pageUrl, 12000);
      if (!res.ok) continue;
      const html = await res.text();
      const cands = extractCandidatesFromHtml(html, res.url || pageUrl);
      for (const c of cands.slice(0, 8)) {
        if (c.kind === 'svg') {
          const norm = await normalizeToPng(Buffer.from(c.value, 'utf8'), true);
          if (norm && (norm.width >= 24 || norm.height >= 24)) {
            return { ...norm, sourceUrl: `${res.url || pageUrl}#inline-svg`, originKind: 'official_site' };
          }
        } else {
          const fetched = await fetchCandidateBuffer(c.value);
          if (!fetched) continue;
          const norm = await normalizeToPng(fetched.buf, fetched.isSvg);
          if (norm && norm.width >= 24 && norm.height >= 20) {
            return { ...norm, sourceUrl: c.value, originKind: 'official_site' };
          }
        }
      }
    } catch {
      // try next URL
    }
  }

  // 4) Favicon de alta resolución del dominio oficial como respaldo verificado
  if (spec.domain) {
    const gUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(spec.domain)}&sz=256`;
    const fetched = await fetchCandidateBuffer(gUrl);
    if (fetched) {
      const norm = await normalizeToPng(fetched.buf, fetched.isSvg);
      if (norm && norm.width >= 32 && norm.height >= 32) {
        return { ...norm, sourceUrl: gUrl, originKind: 'domain_favicon' };
      }
    }
  }

  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const onlyMissing = process.argv.includes('--only-missing');
  let prevLogos: Record<string, any> = {};
  if (onlyMissing) {
    try {
      const prevRaw = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8')) as {
        logos?: Record<string, any>;
      };
      prevLogos = prevRaw.logos ?? {};
    } catch {
      prevLogos = {};
    }
  }

  const fechaHoy = new Date().toISOString().slice(0, 10);
  const resolved: Record<
    string,
    {
      empresaId: string;
      src: string;
      width: number;
      height: number;
      surface: 'light' | 'dark';
      sha256: string;
      sourceUrl: string;
      originKind: 'wikimedia' | 'official_site' | 'domain_favicon' | 'group_alias';
      aliasTo?: string;
    }
  > = {};

  const aliases: Array<{ empresaId: string; aliasTo: string }> = [];
  const missing: string[] = [];

  for (const emp of empresasData) {
    const id = emp.empresa_id;
    const spec: LogoSourceSpec = LOGO_SOURCES[id] ?? {
      webPages: emp.sitio_web_oficial ? [emp.sitio_web_oficial] : [],
      domain: emp.sitio_web_oficial ? new URL(emp.sitio_web_oficial).hostname : undefined,
    };

    if (spec.aliasTo) {
      aliases.push({ empresaId: id, aliasTo: spec.aliasTo });
      continue;
    }

    const outPath = path.join(OUT_DIR, `${id}.png`);
    if (onlyMissing && prevLogos[id] && (await fs.stat(outPath).catch(() => null))) {
      resolved[id] = prevLogos[id];
      continue;
    }
    console.log(`[logos] Resolviendo ${id}...`);
    const acquired = await acquireLogoForCompany(spec);

    if (!acquired) {
      // Conservar archivo existente si ya fue validado previamente en disco
      try {
        const existingBuf = await fs.readFile(outPath);
        const meta = await sharp(existingBuf).metadata();
        const hash = createHash('sha256').update(existingBuf).digest('hex');
        resolved[id] = {
          empresaId: id,
          src: `/logos/empresas/${id}.png`,
          width: meta.width ?? 64,
          height: meta.height ?? 64,
          surface: 'light',
          sha256: `sha256:${hash}`,
          sourceUrl: 'local-existing',
          originKind: 'official_site',
        };
        console.log(`  -> Conservado existente (${meta.width}x${meta.height})`);
        continue;
      } catch {
        missing.push(id);
        console.warn(`  -> SIN LOGO encontrado para ${id}`);
        continue;
      }
    }

    await fs.writeFile(outPath, acquired.png);
    const hash = createHash('sha256').update(acquired.png).digest('hex');
    resolved[id] = {
      empresaId: id,
      src: `/logos/empresas/${id}.png`,
      width: acquired.width,
      height: acquired.height,
      surface: acquired.surface,
      sha256: `sha256:${hash}`,
      sourceUrl: acquired.sourceUrl,
      originKind: acquired.originKind,
    };
    console.log(
      `  -> OK [${acquired.originKind}] ${acquired.width}x${acquired.height} (${acquired.surface}) · ${acquired.sourceUrl.slice(0, 75)}`
    );
  }

  for (const al of aliases) {
    const parent = resolved[al.aliasTo];
    if (parent) {
      resolved[al.empresaId] = {
        ...parent,
        empresaId: al.empresaId,
        originKind: 'group_alias',
        aliasTo: al.aliasTo,
      };
    } else {
      missing.push(al.empresaId);
    }
  }

  await fs.writeFile(
    MANIFEST_PATH,
    JSON.stringify(
      {
        version: 1,
        generated_at: fechaHoy,
        total_empresas: empresasData.length,
        resolved_count: Object.keys(resolved).length,
        missing,
        logos: resolved,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  const lines: string[] = [
    '// Archivo generado por scripts/sync-company-logos.ts — no editar a mano.',
    'export interface CompanyLogoEntry {',
    '  empresaId: string;',
    '  src: string;',
    '  width: number;',
    '  height: number;',
    "  surface: 'light' | 'dark';",
    '  sha256: string;',
    '  sourceUrl: string;',
    "  originKind: 'wikimedia' | 'official_site' | 'domain_favicon' | 'group_alias';",
    '  aliasTo?: string;',
    '}',
    '',
    `export const COMPANY_LOGOS: Record<string, CompanyLogoEntry> = ${JSON.stringify(resolved, null, 2)};`,
    '',
    'export function getCompanyLogo(empresaId: string | null | undefined): CompanyLogoEntry | null {',
    '  if (!empresaId) return null;',
    '  return COMPANY_LOGOS[empresaId] ?? null;',
    '}',
    '',
  ];

  await fs.writeFile(TS_OUT_PATH, lines.join('\n'), 'utf8');

  console.log(
    `\n[data:logos] Listo: ${Object.keys(resolved).length}/${empresasData.length} empresas con logo PNG. Faltantes: ${missing.length}`
  );
  if (missing.length > 0) {
    console.log('Faltantes:', missing.join(', '));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
