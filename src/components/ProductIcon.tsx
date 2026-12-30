import type { SVGProps } from 'react';

interface ProductIconProps extends SVGProps<SVGSVGElement> {
  iconId: string;
  size?: number;
}

/**
 * Íconos geométricos propios por producto industrial/químico.
 * Nunca se utilizan logos de marcas ni empresas.
 */
export function ProductIcon({ iconId, size = 18, className = '', ...props }: ProductIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    className,
    'aria-hidden': true,
    ...props,
  };

  switch (iconId) {
    // Aluminio: lingote trapezoidal + arco eléctrico Hall-Héroult
    case 'aluminio-lingote':
      return (
        <svg {...common}>
          <path d="M5 17L7.5 11H16.5L19 17H5Z" />
          <path d="M9.5 11V6.5M14.5 11V6.5" />
          <path d="M7.5 6.5H16.5" />
          <path d="M3.5 19.5H20.5" />
        </svg>
      );

    // Litio: cristal hexagonal / red de salmuera
    case 'litio-salmuera':
      return (
        <svg {...common}>
          <polygon points="12,3 19.5,7.5 19.5,16.5 12,21 4.5,16.5 4.5,7.5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <path d="M12 3V7.5M19.5 16.5L15.5 14.2M4.5 16.5L8.5 14.2" />
        </svg>
      );

    // Urea y fertilizantes: estructura molecular C(=O)(NH2)2 estilizada
    case 'urea-prill':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="12" cy="4.5" r="1.8" />
          <circle cx="5.5" cy="17.5" r="1.8" />
          <circle cx="18.5" cy="17.5" r="1.8" />
          <path d="M11.1 9.5V6.3M12.9 9.5V6.3" />
          <path d="M9.9 13.4L7 16.1M14.1 13.4L17 16.1" />
        </svg>
      );

    // Algodón: cápsula geométrica de 3 lóbulos y tallo
    case 'algodon-fibra':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.2" />
          <circle cx="8" cy="12.5" r="3" />
          <circle cx="16" cy="12.5" r="3" />
          <path d="M12 15.5V21" />
          <path d="M9 18L12 16L15 18" />
        </svg>
      );

    // Soja y derivados: vaina + granos alineados
    case 'soja-molienda':
      return (
        <svg {...common}>
          <path d="M18.5 5.5C15 5.5 7 9.5 5.5 18.5C14.5 17 18.5 9 18.5 5.5Z" />
          <circle cx="10.2" cy="14" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="13.8" cy="10.4" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );

    // Petroquímica: torre de fraccionamiento / craqueo
    case 'petroquimica-cracker':
      return (
        <svg {...common}>
          <path d="M9 20V6C9 4.5 10.2 3.5 12 3.5C13.8 3.5 15 4.5 15 6V20" />
          <path d="M6 20H18" />
          <path d="M9 9H15M9 13H15M9 17H15" />
          <path d="M15 8H18.5V15H15" />
        </svg>
      );

    // Biodiésel: gota combustible + enlace éster interno
    case 'biodiesel-ester':
      return (
        <svg {...common}>
          <path d="M12 3.5C12 3.5 6 10.5 6 14.8C6 18.2 8.7 20.5 12 20.5C15.3 20.5 18 18.2 18 14.8C18 10.5 12 3.5 12 3.5Z" />
          <path d="M9.5 15.2L12 12.2L14.5 15.2" />
          <path d="M12 12.2V17.5" />
        </svg>
      );

    // Metanol: molécula CH3-OH geométrica (carbono central + grupo hidroxilo)
    case 'metanol-sintesis':
      return (
        <svg {...common}>
          <circle cx="9.5" cy="12" r="3" />
          <circle cx="17.5" cy="12" r="2.2" />
          <path d="M12.5 12H15.3M9.5 9V5.5M9.5 15V18.5M6.5 12H3.8" />
        </svg>
      );

    // Polipropileno: cadena polimérica en zig-zag con grupo metilo lateral
    case 'polipropileno-pellet':
      return (
        <svg {...common}>
          <path d="M3.5 15.5L8 10.5L12.5 15.5L17 10.5L20.5 14" />
          <path d="M8 10.5V5.5M17 10.5V5.5" />
          <circle cx="8" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    // Bioetanol de maíz: mazorca geométrica + gota combustible
    case 'bioetanol-maiz':
      return (
        <svg {...common}>
          <rect x="8.5" y="4.5" width="7" height="12.5" rx="3.5" />
          <path d="M8.5 9H15.5M8.5 13H15.5M12 4.5V17" />
          <path d="M6 15.5C7 18.5 9.2 20 12 20C14.8 20 17 18.5 18 15.5" />
        </svg>
      );

    // Bioetanol y azúcar de caña: tallo segmentado con nudos + hojas
    case 'bioetanol-cana':
      return (
        <svg {...common}>
          <path d="M12 4V20" />
          <path d="M9.5 9H14.5M9.5 14.5H14.5" />
          <path d="M12 9L17.5 5.5M12 14.5L6.5 11" />
        </svg>
      );

    // Soda Solvay: cristal hexagonal + torres de carbonatación
    case 'soda-solvay':
      return (
        <svg {...common}>
          <polygon points="12 3.5 18.5 7.2 18.5 14.8 12 18.5 5.5 14.8 5.5 7.2" />
          <path d="M12 3.5V18.5M5.5 11H18.5" />
        </svg>
      );

    // Cal industrial: horno vertical PFRK + llama de calcinación
    case 'cal-industrial':
      return (
        <svg {...common}>
          <path d="M7.5 4.5H16.5L18 19.5H6L7.5 4.5Z" />
          <path d="M9 11.5H15M12 15.5V19.5" />
          <circle cx="12" cy="8.2" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    // Oro y plata doré: lingote trapezoidal + destello metálico
    case 'oro-plata':
      return (
        <svg {...common}>
          <polygon points="5.5 17.5 8 10.5 16 10.5 18.5 17.5" />
          <path d="M12 4V7.5M8.2 5.8L9.8 7.6M15.8 5.8L14.2 7.6" />
        </svg>
      );

    // Celulosa Kraft: fardo prensado con zunchos + hoja de pino
    case 'celulosa-kraft':
      return (
        <svg {...common}>
          <rect x="4.5" y="7" width="15" height="12" />
          <path d="M9.5 7V19M14.5 7V19M12 3.5L9.5 7H14.5L12 3.5Z" />
        </svg>
      );

    // GLP gas natural: esfera presurizada sobre patas + válvula superior
    case 'glp-gas-natural':
      return (
        <svg {...common}>
          <circle cx="12" cy="11.5" r="5.5" />
          <path d="M6.5 11.5H17.5M12 6V3.5M9.5 3.5H14.5" />
          <path d="M8.5 16L7 20.5M15.5 16L17 20.5M12 17V20.5" />
        </svg>
      );

    // Sal industrial NaCl: cristal cúbico isométrico
    case 'sal-industrial':
      return (
        <svg {...common}>
          <polygon points="12 3.5 19.5 7.8 19.5 16.2 12 20.5 4.5 16.2 4.5 7.8" />
          <path d="M4.5 7.8L12 12L19.5 7.8M12 12V20.5" />
        </svg>
      );

    // Cemento Portland: horno rotativo inclinado + torre ciclónica
    case 'cemento-clinker':
      return (
        <svg {...common}>
          <rect x="4.5" y="5" width="4.5" height="14" />
          <path d="M9 11L19.5 13.5V17L9 14.5" />
          <path d="M3.5 19H20.5" />
        </svg>
      );

    // Cítricos y aceite esencial D-limoneno: gajos geométricos + gota de aceite
    case 'citricos-limoneno':
      return (
        <svg {...common}>
          <circle cx="11.5" cy="12.5" r="6.5" />
          <path d="M11.5 6V19M5 12.5H18M7 8L16 17M16 8L7 17" />
          <path d="M16.5 4.5L19 7" />
        </svg>
      );

    // Resina de pino y colofonia: conífera geométrica + gota resinosa
    case 'resina-colofonia':
      return (
        <svg {...common}>
          <path d="M12 3.5L6.5 11H17.5L12 3.5Z" />
          <path d="M12 8.5L5.5 16.5H18.5L12 8.5Z" />
          <path d="M12 16.5V20.5" />
        </svg>
      );

    // Extracto de quebracho (tanino): anillo polifenólico + matraz difusor
    case 'tanino-quebracho':
      return (
        <svg {...common}>
          <polygon points="12 4 17.5 7.2 17.5 13.6 12 16.8 6.5 13.6 6.5 7.2" />
          <path d="M9 19.5H15M12 16.8V19.5" />
          <circle cx="12" cy="10.4" r="1.8" />
        </svg>
      );

    // Aceite de oliva virgen extra: aceituna + hoja + gota dorada
    case 'aceite-oliva':
      return (
        <svg {...common}>
          <ellipse cx="10.5" cy="13.5" rx="4.5" ry="6" />
          <path d="M12 7.5C13.5 5 16.5 4 19 4.5C18.5 7.5 16 9.5 13 9" />
          <circle cx="10.5" cy="13.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );

    // Farmoquímica e IFAs: cápsula farmacéutica + retículo molecular
    case 'farmoquimica-ifa':
      return (
        <svg {...common}>
          <rect x="6" y="4.5" width="12" height="15" rx="6" />
          <path d="M6 12H18" />
          <path d="M12 7.5V10.5M10.5 9H13.5" />
        </svg>
      );

    // Galvanizado por inmersión en caliente: viga de acero sumergida en batea de zinc
    case 'galvanizado-caliente':
      return (
        <svg {...common}>
          <path d="M4 11V19H20V11" />
          <path d="M4 14.5H20" />
          <path d="M8.5 5H15.5M12 5V11.5M9 11.5H15" />
        </svg>
      );

    // Siderurgia y acero integrado: bobina laminada concéntrica + planchón
    case 'siderurgia-acero':
      return (
        <svg {...common}>
          <circle cx="9.5" cy="11.5" r="5.5" />
          <circle cx="9.5" cy="11.5" r="2.2" />
          <path d="M9.5 17H19.5V13.5H14.5" />
          <path d="M9.5 6H17.5" />
        </svg>
      );

    // Ácido sulfúrico y fosfatados (SSP): matraz Erlenmeyer con gota ácida y nivel
    case 'sulfurico-fosfato':
      return (
        <svg {...common}>
          <path d="M9 4H15" />
          <path d="M10 4V9L5.5 18.5H18.5L14 9V4" />
          <path d="M7.5 14.5H16.5" />
          <circle cx="11.2" cy="16.7" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.2" cy="16.2" r="0.7" fill="currentColor" stroke="none" />
        </svg>
      );

    // Vidrio industrial (plano Float y envases): lámina vítrea inclinada + reflejo especular
    case 'vidrio-float':
      return (
        <svg {...common}>
          <polygon points="4.5,7 19.5,4.5 19.5,17 4.5,19.5" />
          <path d="M8.5 9.5L13 7.5M8.5 13.5L15.5 10.5" />
        </svg>
      );

    // Rendering industrial y sebo: vaso digestor cilíndrico con gota lipídica clarificada
    case 'rendering-sebo':
      return (
        <svg {...common}>
          <path d="M12 3.5C12 3.5 7 9.5 7 13.5C7 16.5 9.2 18.8 12 18.8C14.8 18.8 17 16.5 17 13.5C17 9.5 12 3.5 12 3.5Z" />
          <path d="M7.5 14H16.5" />
          <path d="M5 20.5H19" />
        </svg>
      );

    // Maltería y cervecería: tanque cilindro-cónico fermentador CCT + espiga de cebada
    case 'malteria-cerveza':
      return (
        <svg {...common}>
          <path d="M7 5H17V13.5L12 19.5L7 13.5V5Z" />
          <path d="M7 9.5H17" />
          <path d="M12 3V5M12 19.5V21" />
        </svg>
      );

    // Lácteos industriales, leche en polvo y lactosuero: cámara torre de secado spray con atomizador superior y ciclón
    case 'lacteos-leche-polvo':
      return (
        <svg {...common}>
          <path d="M6.5 6H15.5V13.5L11 19.5L6.5 13.5V6Z" />
          <path d="M9 3.5H13M11 3.5V8.5" />
          <path d="M9.5 10.5L11 8.5L12.5 10.5" />
          <path d="M15.5 9H19V14.5L17.25 17.5L15.5 14.5" />
        </svg>
      );

    // Azúcar de caña y cogeneración: cristal romboidal de sacarosa + caña/rayo energético de bagazo
    case 'azucar-cana-cogeneracion':
      return (
        <svg {...common}>
          <polygon points="10,4.5 15.5,10 10,15.5 4.5,10" />
          <path d="M10 4.5V15.5M4.5 10H15.5" />
          <path d="M17.5 8L15 13.5H18.5L16 19.5" />
        </svg>
      );

    // Bebidas analcohólicas y embotellado: botella silueta geométrica + burbujas de carbonatación CO2
    case 'bebidas-analcoholicas':
      return (
        <svg {...common}>
          <path d="M9.5 3.5H14.5V6.5L16.5 9.5V20.5H7.5V9.5L9.5 6.5V3.5Z" />
          <path d="M7.5 13H16.5" />
          <circle cx="10.5" cy="16.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="13.5" cy="17.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );

    // Generación termoeléctrica CCGT: turbina / caldera HRSG + rayo SADI
    case 'generacion-termoelectrica':
      return (
        <svg {...common}>
          <path d="M4 9.5L11 7.5V16.5L4 14.5V9.5Z" />
          <path d="M11 10H14.5V14H11" />
          <path d="M18.5 5.5L15.5 12H19.5L16.5 19" />
        </svg>
      );

    // Industria frigorífica y proteína cárnica: cámara frigorífica + cristal de frío NH3 + gancho industrial
    case 'frigorificos-carnes':
      return (
        <svg {...common}>
          <rect x="4" y="4.5" width="16" height="15" rx="2" />
          <path d="M12 8V16" />
          <path d="M8.5 10L15.5 14" />
          <path d="M15.5 10L8.5 14" />
          <circle cx="12" cy="12" r="1.4" />
        </svg>
      );

    // Pinturas, barnices y recubrimientos: cuba cilíndrica + disco dispersor Cowles + gota de esmalte
    case 'pinturas-recubrimientos':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="7" rx="6.5" ry="2.2" />
          <path d="M5.5 7V17.5C5.5 18.8 8.4 19.8 12 19.8C15.6 19.8 18.5 18.8 18.5 17.5V7" />
          <path d="M12 3.5V14.5M9.2 14.5H14.8" />
          <path d="M8.5 11.5C9.8 12.6 11.2 11.2 12 11.8C12.8 12.4 14.2 11.2 15.5 11.9" />
        </svg>
      );

    // Vitivinicultura, mosto concentrado y ácido tartárico: copa/fermentador + racimo + cristal tartárico
    case 'vitivinicultura-mosto-tartarico':
      return (
        <svg {...common}>
          <path d="M7.5 4.5H16.5V9.5C16.5 12.2 14.5 14 12 14C9.5 14 7.5 12.2 7.5 9.5V4.5Z" />
          <path d="M7.5 9.5H16.5" />
          <path d="M12 14V19.5M8.5 19.5H15.5" />
          <polygon points="18.2,13.5 20.5,15.8 18.2,18.1 15.9,15.8" />
        </svg>
      );

    // Harina y aceite de pescado Omega-3: silueta pesquera geométrica + gota lipídica EPA/DHA
    case 'pesca-harina-aceite-omega3':
      return (
        <svg {...common}>
          <path d="M3.5 12C6 8 10.5 7 15.5 10.5L20 7.5V16.5L15.5 13.5C10.5 17 6 16 3.5 12Z" />
          <circle cx="8.2" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 4.5C12 4.5 10.2 6.5 10.2 7.6C10.2 8.5 11 9.2 12 9.2C13 9.2 13.8 8.5 13.8 7.6C13.8 6.5 12 4.5 12 4.5Z" />
        </svg>
      );

    // Lavado industrial de lana y lanolina: bobina de tops peinados + gota de cera lanar
    case 'lana-lanolina':
      return (
        <svg {...common}>
          <circle cx="10.5" cy="12" r="6" />
          <path d="M6.8 9.2C9.5 10.8 11.5 13.2 14.2 14.8M6.8 14.8C9.5 13.2 11.5 10.8 14.2 9.2" />
          <path d="M18.5 5.5C18.5 5.5 16.5 8 16.5 9.5C16.5 10.6 17.4 11.5 18.5 11.5C19.6 11.5 20.5 10.6 20.5 9.5C20.5 8 18.5 5.5 18.5 5.5Z" />
        </svg>
      );

    // Ferroaleaciones y carburo de calcio: horno eléctrico de arco sumergido con 3 electrodos Søderberg
    case 'ferroaleaciones-carburo-calcio':
      return (
        <svg {...common}>
          <path d="M4.5 11H19.5V18.5H4.5V11Z" />
          <path d="M8.5 4.5V13.5M12 4.5V14.5M15.5 4.5V13.5" />
          <path d="M7.5 16H16.5" />
        </svg>
      );

    // Arroz industrial y cogeneración con cáscara: grano de arroz + espiga / llama biomasa
    case 'arroz-cogeneracion':
      return (
        <svg {...common}>
          <ellipse cx="9.5" cy="12" rx="3.8" ry="7" transform="rotate(-18 9.5 12)" />
          <path d="M9.5 6.5V17.5" transform="rotate(-18 9.5 12)" />
          <path d="M17.5 7.5L15 13H18.5L16 19" />
        </svg>
      );

    // Química de Río Tercero (PAC, Cloro-Soda y H2O2): celda electrolítica de membrana + enlace peróxido O-O
    case 'quimica-rio-tercero':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="16" height="12" />
          <path d="M12 6V18" strokeDasharray="2 2" />
          <path d="M8 3.5V10.5M16 3.5V10.5" />
          <circle cx="8" cy="14" r="1.4" />
          <circle cx="16" cy="14" r="1.4" />
          <path d="M9.4 14H14.6" />
        </svg>
      );

    // Jugos concentrados 70 °Brix, aromas y sidra del Alto Valle: manzana estilizada + alambique de stripping
    case 'jugos-alto-valle-aromas':
      return (
        <svg {...common}>
          <path d="M12 7.5C9.5 6.8 6.5 8.5 6.5 12.8C6.5 17.2 9.2 20 11.4 20C12 20 12 19.3 12.6 20C14.8 20 17.5 17.2 17.5 12.8C17.5 8.5 14.5 6.8 12 7.5Z" />
          <path d="M12 7.5V4.2" />
          <path d="M12 4.5C14 3.5 16 4 17 5.5" />
          <circle cx="10.2" cy="13.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );

    // Boratos, bórax y ácido bórico: cristal romboédrico/hexagonal con centro trigonal B(OH)3
    case 'boratos-cristal':
      return (
        <svg {...common}>
          <polygon points="12,3.5 19,8.5 16.5,19 7.5,19 5,8.5" />
          <circle cx="12" cy="12" r="1.8" />
          <path d="M12 5.5V10.2M16.5 15L13.5 13M7.5 15L10.5 13" />
        </svg>
      );

    // Maní industrial, aceite y cogeneración con cáscara: vaina bilobulada + gota/rayo bioenergético
    case 'mani-aceite-cogeneracion':
      return (
        <svg {...common}>
          <path d="M8.5 5.5C6.2 5.5 4.8 7.5 5.3 9.7C5.6 11 6.5 11.7 6.5 12.5C6.5 13.3 5.4 14.2 5.4 16C5.4 18.2 7 20 9.2 20C11.3 20 12.8 18.4 12.8 16.2C12.8 14.6 11.8 13.6 11.8 12.5C11.8 11.4 12.5 10.6 12.5 9C12.5 6.8 10.8 5.5 8.5 5.5Z" />
          <path d="M17.8 6.5L15 12.5H18.8L16 19" />
        </svg>
      );

    // Textiles, tintorería y acabado: cono de hilado + trama + gota de baño H2O2/índigo
    case 'textil-tintoreria':
      return (
        <svg {...common}>
          <path d="M5.5 18.5L8 5.5H13L15.5 18.5H5.5Z" />
          <path d="M7.2 10H13.8M6.5 14H14.5" />
          <path d="M18.5 7.5C18.5 7.5 15.8 11.2 15.8 13.5C15.8 15.2 17 16.5 18.5 16.5C20 16.5 21.2 15.2 21.2 13.5C21.2 11.2 18.5 7.5 18.5 7.5Z" />
        </svg>
      );

    // Ciclo nuclear químico: pastilla UO2 central + órbitas elípticas simétricas
    case 'ciclo-nuclear-uo2':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(35 12 12)" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(-35 12 12)" />
          <ellipse cx="12" cy="12" rx="3.4" ry="8.5" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
  }
}
