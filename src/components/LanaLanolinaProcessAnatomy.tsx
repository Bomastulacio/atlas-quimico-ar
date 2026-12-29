import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  LANA_CALLOUT_META,
  LANA_CYCLE_DEG,
  LANA_OVERVIEW_CAMERA,
  LANA_PHASES,
  buildLanaLanolinaMechanism,
} from './lana-lanolina/lanaLanolinaInkworksMechanism';

interface LanaLanolinaProcessAnatomyProps {
  pasos: PasoProceso[];
  exportacionTopsUsdM: number | null;
  exportacionTopsT: number | null;
}

export function LanaLanolinaProcessAnatomy({
  pasos,
  exportacionTopsUsdM,
  exportacionTopsT,
}: LanaLanolinaProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Lavado industrial de lana Merino y lanolina (Trelew, Chubut)"
      exportPrefix="lana-lanolina-trelew"
      canvasAriaLabel="Simulación 3D interactiva del lavado industrial de lana en contracorriente y recuperación centrífuga de lanolina en Trelew"
      phases={LANA_PHASES}
      overviewCamera={LANA_OVERVIEW_CAMERA}
      calloutsMeta={LANA_CALLOUT_META}
      buildMechanism={buildLanaLanolinaMechanism}
      pasos={pasos}
      cycleDeg={LANA_CYCLE_DEG}
      kpis={[
        {
          label: 'Lavado (TXT BREF)',
          value: '50-65 °C',
        },
        {
          label: 'Exp. tops (2025)',
          value:
            exportacionTopsUsdM !== null
              ? `USD ${exportacionTopsUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Vol. tops (2025)',
          value:
            exportacionTopsT !== null
              ? `${Math.round(exportacionTopsT).toLocaleString('es-AR')} t`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
      ]}
    />
  );
}
