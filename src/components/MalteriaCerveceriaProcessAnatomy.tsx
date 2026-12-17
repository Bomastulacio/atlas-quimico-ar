import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  MALTERIA_CERVECERIA_CALLOUT_META,
  MALTERIA_CERVECERIA_CYCLE_DEG,
  MALTERIA_CERVECERIA_OVERVIEW_CAMERA,
  MALTERIA_CERVECERIA_PHASES,
  buildMalteriaCerveceriaMechanism,
} from './malteria-cerveceria/malteriaCerveceriaInkworksMechanism';

interface MalteriaCerveceriaProcessAnatomyProps {
  pasos: PasoProceso[];
  expMaltaUsdM: number | null;
  cebadaPaisT: number | null;
}

export function MalteriaCerveceriaProcessAnatomy({
  pasos,
  expMaltaUsdM,
  cebadaPaisT,
}: MalteriaCerveceriaProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Cervecería industrial y recuperación de CO2 biogénico"
      exportPrefix="malteria-cerveceria"
      canvasAriaLabel="Simulación 3D interactiva de cervecería industrial con maceración, fermentadores cilindro-cónicos CCT y recuperación de CO2 biogénico"
      phases={MALTERIA_CERVECERIA_PHASES}
      overviewCamera={MALTERIA_CERVECERIA_OVERVIEW_CAMERA}
      calloutsMeta={MALTERIA_CERVECERIA_CALLOUT_META}
      buildMechanism={buildMalteriaCerveceriaMechanism}
      pasos={pasos}
      cycleDeg={MALTERIA_CERVECERIA_CYCLE_DEG}
      kpis={[
        {
          label: 'Cebada AR (2024/25)',
          value:
            cebadaPaisT !== null
              ? `${(cebadaPaisT / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mt`
              : 's/d',
        },
        {
          label: 'Exp. malta HS 1107.10 (2024)',
          value:
            expMaltaUsdM !== null
              ? `USD ${expMaltaUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'BAT-AEPL energía (UE)',
          value: '0,02-0,05 MWh/hL',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
