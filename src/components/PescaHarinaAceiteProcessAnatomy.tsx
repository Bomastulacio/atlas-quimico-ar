import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  PESCA_CALLOUT_META,
  PESCA_CYCLE_DEG,
  PESCA_OVERVIEW_CAMERA,
  PESCA_PHASES,
  buildPescaHarinaAceiteMechanism,
} from './pesca-harina-aceite-omega3/pescaHarinaAceiteInkworksMechanism';

interface PescaHarinaAceiteProcessAnatomyProps {
  pasos: PasoProceso[];
  exportacionLangostinoUsdM: number | null;
  exportacionHarinaUsdM: number | null;
}

export function PescaHarinaAceiteProcessAnatomy({
  pasos,
  exportacionLangostinoUsdM,
  exportacionHarinaUsdM,
}: PescaHarinaAceiteProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Reducción pesquera: harina proteica y aceite Omega-3 (Patagonia)"
      exportPrefix="pesca-omega3-patagonia"
      canvasAriaLabel="Simulación 3D interactiva de la planta de reducción húmeda de harina proteica y aceite Omega-3 en Patagonia"
      phases={PESCA_PHASES}
      overviewCamera={PESCA_OVERVIEW_CAMERA}
      calloutsMeta={PESCA_CALLOUT_META}
      buildMechanism={buildPescaHarinaAceiteMechanism}
      pasos={pasos}
      cycleDeg={PESCA_CYCLE_DEG}
      kpis={[
        {
          label: 'Rend. harina (FAO 142)',
          value: '20-25%',
        },
        {
          label: 'Exp. langostino (2025)',
          value:
            exportacionLangostinoUsdM !== null
              ? `USD ${exportacionLangostinoUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Exp. harina (2025)',
          value:
            exportacionHarinaUsdM !== null
              ? `USD ${exportacionHarinaUsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
      ]}
    />
  );
}
