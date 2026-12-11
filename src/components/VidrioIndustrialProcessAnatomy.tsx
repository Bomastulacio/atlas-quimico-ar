import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  VIDRIO_INDUSTRIAL_CALLOUT_META,
  VIDRIO_INDUSTRIAL_CYCLE_DEG,
  VIDRIO_INDUSTRIAL_OVERVIEW_CAMERA,
  VIDRIO_INDUSTRIAL_PHASES,
  buildVidrioIndustrialMechanism,
} from './vidrio-industrial/vidrioIndustrialInkworksMechanism';

interface VidrioIndustrialProcessAnatomyProps {
  pasos: PasoProceso[];
  expEnvasesUsdM: number | null;
  saldoEnvasesUsdM: number | null;
}

export function VidrioIndustrialProcessAnatomy({
  pasos,
  expEnvasesUsdM,
  saldoEnvasesUsdM,
}: VidrioIndustrialProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Fusión regenerativa de vidrio (Float y envases IS)"
      exportPrefix="vidrio-industrial"
      canvasAriaLabel="Simulación 3D interactiva de fusión regenerativa de vidrio plano Float y envases con reciclo de cullet"
      phases={VIDRIO_INDUSTRIAL_PHASES}
      overviewCamera={VIDRIO_INDUSTRIAL_OVERVIEW_CAMERA}
      calloutsMeta={VIDRIO_INDUSTRIAL_CALLOUT_META}
      buildMechanism={buildVidrioIndustrialMechanism}
      pasos={pasos}
      cycleDeg={VIDRIO_INDUSTRIAL_CYCLE_DEG}
      kpis={[
        {
          label: 'Fusión Float (BREF)',
          value: '5,0-8,5 GJ/t',
        },
        {
          label: 'CO2 proceso (IPCC)',
          value: '0,20 t/t vidrio',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Exp. envases (2024)',
          value:
            expEnvasesUsdM !== null
              ? `USD ${expEnvasesUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : saldoEnvasesUsdM !== null
                ? `USD ${saldoEnvasesUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
                : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
