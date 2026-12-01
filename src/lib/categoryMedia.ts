import type { Producto } from '@/schemas';

export interface CategoryMediaAsset {
  webp: string;
  jpg: string;
  width: number;
  height: number;
  alt: string;
}

export const CATEGORY_MEDIA: Record<Producto['categoria'], CategoryMediaAsset> = {
  metalurgia: {
    webp: '/images/cadenas/metalurgia.webp',
    jpg: '/images/cadenas/metalurgia.jpg',
    width: 800,
    height: 480,
    alt: 'Nave industrial metalúrgica con lingotes, bobinas y celdas electrolíticas sin operarios',
  },
  mineria_quimica: {
    webp: '/images/cadenas/mineria_quimica.webp',
    jpg: '/images/cadenas/mineria_quimica.jpg',
    width: 800,
    height: 480,
    alt: 'Vista aérea geométrica de piletas de evaporación de salmuera y sales minerales',
  },
  fertilizantes: {
    webp: '/images/cadenas/fertilizantes.webp',
    jpg: '/images/cadenas/fertilizantes.jpg',
    width: 800,
    height: 480,
    alt: 'Torre de perlado e instalaciones de proceso de fertilizantes nitrogenados',
  },
  agroindustria: {
    webp: '/images/cadenas/agroindustria.webp',
    jpg: '/images/cadenas/agroindustria.jpg',
    width: 800,
    height: 480,
    alt: 'Silos industriales y galerías de embarque en terminal agroindustrial fluvial',
  },
  petroquimica: {
    webp: '/images/cadenas/petroquimica.webp',
    jpg: '/images/cadenas/petroquimica.jpg',
    width: 800,
    height: 480,
    alt: 'Columnas de destilación y racks de cañerías petroquímicas al crepúsculo',
  },
  bioenergia: {
    webp: '/images/cadenas/bioenergia.webp',
    jpg: '/images/cadenas/bioenergia.jpg',
    width: 800,
    height: 480,
    alt: 'Tanques de fermentación y columnas de destilación de biorrefinería',
  },
};

export function getCategoryMedia(categoria: Producto['categoria']): CategoryMediaAsset {
  return CATEGORY_MEDIA[categoria];
}
