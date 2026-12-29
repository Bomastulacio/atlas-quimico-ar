import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  VITIVINICULTURA_CALLOUT_META,
  VITIVINICULTURA_CYCLE_DEG,
  VITIVINICULTURA_OVERVIEW_CAMERA,
  VITIVINICULTURA_PHASES,
  buildVitiviniculturaMechanism,
} from './vitivinicultura-mosto-tartarico/vitiviniculturaMostoTartaricoInkworksMechanism';

interface VitiviniculturaMostoTartaricoProcessAnatomyProps {
  pasos: PasoProceso[];
  vinoPaisM3: number | null;
  expVino2025UsdM: number | null;
  expMosto2025UsdM: number | null;
}

export function VitiviniculturaMostoTartaricoProcessAnatomy({
  pasos,
  vinoPaisM3,
  expVino2025UsdM,
  expMosto2025UsdM,
}: VitiviniculturaMostoTartaricoProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Vinificación industrial y evaporación de mosto (Cuyo y NOA)"
      exportPrefix="vitivinicultura-mosto-tartarico"
      canvasAriaLabel="Simulación 3D interactiva de la vinificación industrial, estabilización tartárica en frío y evaporación multiefecto de mosto concentrado rectificado"
      phases={VITIVINICULTURA_PHASES}
      overviewCamera={VITIVINICULTURA_OVERVIEW_CAMERA}
      calloutsMeta={VITIVINICULTURA_CALLOUT_META}
      buildMechanism={buildVitiviniculturaMechanism}
      pasos={pasos}
      cycleDeg={VITIVINICULTURA_CYCLE_DEG}
      kpis={[
        {
          label: 'Vino país (INV 2025)',
          value:
            vinoPaisM3 !== null
              ? `${(vinoPaisM3 / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M m³`
              : 's/d',
        },
        {
          label: 'Exp. vinos (2025)',
          value:
            expVino2025UsdM !== null
              ? `USD ${Math.round(expVino2025UsdM).toLocaleString('es-AR')} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Exp. mosto MCR (2025)',
          value:
            expMosto2025UsdM !== null
              ? `USD ${Math.round(expMosto2025UsdM).toLocaleString('es-AR')} M`
              : 's/d',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
