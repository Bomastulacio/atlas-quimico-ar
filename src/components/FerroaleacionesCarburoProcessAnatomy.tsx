import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  FERRO_CALLOUT_META,
  FERRO_CYCLE_DEG,
  FERRO_OVERVIEW_CAMERA,
  FERRO_PHASES,
  buildFerroaleacionesCarburoMechanism,
} from './ferroaleaciones-carburo-calcio/ferroaleacionesCarburoInkworksMechanism';

interface FerroaleacionesCarburoProcessAnatomyProps {
  pasos: PasoProceso[];
  importacionFeSiUsdM: number | null;
  importacionCaC2UsdM: number | null;
}

export function FerroaleacionesCarburoProcessAnatomy({
  pasos,
  importacionFeSiUsdM,
  importacionCaC2UsdM,
}: FerroaleacionesCarburoProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Horno de arco sumergido: FeSi 75% y CaC2 (San Juan / Mendoza)"
      exportPrefix="ferroaleaciones-saf-cuyo"
      canvasAriaLabel="Simulación 3D interactiva del horno eléctrico de arco sumergido para ferrosilicio y carburo de calcio en Cuyo"
      phases={FERRO_PHASES}
      overviewCamera={FERRO_OVERVIEW_CAMERA}
      calloutsMeta={FERRO_CALLOUT_META}
      buildMechanism={buildFerroaleacionesCarburoMechanism}
      pasos={pasos}
      cycleDeg={FERRO_CYCLE_DEG}
      kpis={[
        {
          label: 'Consumo SAF (FeSi)',
          value: '8,5 MWh/t',
          accentClass: 'text-cobalt',
        },
        {
          label: 'Imp. FeSi (2025)',
          value:
            importacionFeSiUsdM !== null
              ? `USD ${importacionFeSiUsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Imp. CaC2 (2025)',
          value:
            importacionCaC2UsdM !== null
              ? `USD ${importacionCaC2UsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-signal-red',
        },
      ]}
    />
  );
}
