import type { Producto } from '@/schemas';

export const CATEGORIA_ORDER: Producto['categoria'][] = [
  'metalurgia',
  'mineria_quimica',
  'fertilizantes',
  'agroindustria',
  'petroquimica',
  'bioenergia',
];

export const CATEGORIA_LABEL: Record<Producto['categoria'], string> = {
  metalurgia: 'Metalurgia',
  mineria_quimica: 'Minería química',
  fertilizantes: 'Fertilizantes',
  agroindustria: 'Agroindustria',
  petroquimica: 'Petroquímica',
  bioenergia: 'Bioenergía',
};

export function shortChainLabel(prod: Producto): string {
  switch (prod.producto_id) {
    case 'aluminio':
      return 'Aluminio';
    case 'litio':
      return 'Litio';
    case 'urea':
      return 'Urea';
    case 'soja':
      return 'Soja';
    case 'petroquimica':
      return 'Refinación / Petroq.';
    case 'biodiesel':
      return 'Biodiésel';
    case 'metanol':
      return 'Metanol';
    case 'polipropileno':
      return 'Polipropileno';
    case 'bioetanol-maiz':
      return 'Bioetanol maíz';
    case 'bioetanol-cana':
      return 'Bioetanol caña';
    case 'soda-solvay':
      return 'Soda Solvay';
    case 'cal-industrial':
      return 'Cal industrial';
    case 'oro-plata':
      return 'Oro y plata';
    case 'celulosa-kraft':
      return 'Celulosa Kraft';
    case 'glp-gas-natural':
      return 'GLP y Gas';
    case 'sal-industrial':
      return 'Sal industrial';
    case 'cemento-clinker':
      return 'Cemento / Clinker';
    case 'citricos-limoneno':
      return 'Limoneno';
    case 'algodon':
      return 'Algodón';
    case 'resina-colofonia':
      return 'Colofonia';
    case 'tanino-quebracho':
      return 'Tanino';
    case 'aceite-oliva':
      return 'Oliva V.E.';
    case 'farmoquimica-ifa':
      return 'Farma (IFA)';
    case 'galvanizado-caliente':
      return 'Galvanizado';
    case 'siderurgia-acero':
      return 'Acero integrado';
    case 'acido-sulfurico-fosfatados':
      return 'Sulfúrico / SSP';
    case 'vidrio-industrial':
      return 'Vidrio industrial';
    case 'rendering-sebo-oleoquimica':
      return 'Rendering / Sebo';
    case 'malteria-cerveceria':
      return 'Maltería / Cerveza';
    case 'lacteos-leche-polvo':
      return 'Lácteos / Polvo';
    case 'azucar-cana-cogeneracion':
      return 'Azúcar / Bagazo';
    case 'yerba-mate-te':
      return 'Yerba y té';
    case 'bebidas-analcoholicas':
      return 'Bebidas';
    case 'generacion-termoelectrica':
      return 'Ciclo combinado';
    case 'frigorificos-carnes':
      return 'Frigoríficos / Carnes';
    case 'pinturas-recubrimientos':
      return 'Pinturas / Recubrimientos';
    case 'vitivinicultura-mosto-tartarico':
      return 'Vinos / Tartárico';
    case 'pesca-harina-aceite-omega3':
      return 'Pesca / Omega-3';
    case 'lana-lanolina':
      return 'Lana / Lanolina';
    case 'ferroaleaciones-carburo-calcio':
      return 'Ferroaleaciones / CaC2';
    case 'arroz-cogeneracion':
      return 'Arroz / Biomasa';
    case 'quimica-rio-tercero':
      return 'PAC / H2O2 Río Tercero';
    case 'jugos-alto-valle-aromas':
      return 'Jugos y sidra';
    case 'boratos-acido-borico':
      return 'Boratos y H3BO3';
    case 'mani-aceite-cogeneracion':
      return 'Maní y bioenergía';
    case 'textil-tintoreria-acabado':
      return 'Textil y tintorería';
    case 'ciclo-nuclear-quimico':
      return 'Ciclo nuclear';
    default:
      return prod.nombre.split(' ')[0] ?? prod.producto_id;
  }
}
