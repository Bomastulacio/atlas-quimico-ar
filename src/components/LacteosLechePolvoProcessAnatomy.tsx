import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  LACTEOS_LECHE_POLVO_CALLOUT_META,
  LACTEOS_LECHE_POLVO_CYCLE_DEG,
  LACTEOS_LECHE_POLVO_OVERVIEW_CAMERA,
  LACTEOS_LECHE_POLVO_PHASES,
  buildLacteosLechePolvoMechanism,
} from './lacteos-leche-polvo/lacteosLechePolvoInkworksMechanism';

interface LacteosLechePolvoProcessAnatomyProps {
  pasos: PasoProceso[];
  lechePaisM3: number | null;
  expPolvoUsdM: number | null;
}

export function LacteosLechePolvoProcessAnatomy({
  pasos,
  lechePaisM3,
  expPolvoUsdM,
}: LacteosLechePolvoProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Evaporación MVR al vacío y torre de secado spray lácteo"
      exportPrefix="lacteos-leche-polvo"
      canvasAriaLabel="Simulación 3D interactiva de planta de leche en polvo con silos refrigerados, pasteurizador HTST, evaporador MVR en corte, torre de secado spray y lecho fluidizado FBD"
      phases={LACTEOS_LECHE_POLVO_PHASES}
      overviewCamera={LACTEOS_LECHE_POLVO_OVERVIEW_CAMERA}
      calloutsMeta={LACTEOS_LECHE_POLVO_CALLOUT_META}
      buildMechanism={buildLacteosLechePolvoMechanism}
      pasos={pasos}
      cycleDeg={LACTEOS_LECHE_POLVO_CYCLE_DEG}
      kpis={[
        {
          label: 'Leche cruda AR (2025)',
          value:
            lechePaisM3 !== null
              ? `${(lechePaisM3 / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M m³`
              : 's/d',
        },
        {
          label: 'Exp. leche en polvo HS 0402 (2025)',
          value:
            expPolvoUsdM !== null
              ? `USD ${expPolvoUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Relación técnica (DNL/OCLA)',
          value: '8,755 L / kg LPE',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
