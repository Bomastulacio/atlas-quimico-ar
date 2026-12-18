import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  YERBA_MATE_TE_CALLOUT_META,
  YERBA_MATE_TE_CYCLE_DEG,
  YERBA_MATE_TE_OVERVIEW_CAMERA,
  YERBA_MATE_TE_PHASES,
  buildYerbaMateTeMechanism,
} from './yerba-mate-te/yerbaMateTeInkworksMechanism';

interface YerbaMateTeProcessAnatomyProps {
  pasos: PasoProceso[];
  yerbaPaisT: number | null;
  expYerbaUsdM: number | null;
}

export function YerbaMateTeProcessAnatomy({
  pasos,
  yerbaPaisT,
  expYerbaUsdM,
}: YerbaMateTeProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Secadero y molino industrial de yerba mate (NEA)"
      exportPrefix="yerba-mate-te"
      canvasAriaLabel="Simulación 3D interactiva de elaboración industrial de yerba mate con tambor sapecador a 450 °C, quemador de chips de biomasa forestal, secadero de cinta continuo, cámara de estacionamiento, zarandas CAA y envasado"
      phases={YERBA_MATE_TE_PHASES}
      overviewCamera={YERBA_MATE_TE_OVERVIEW_CAMERA}
      calloutsMeta={YERBA_MATE_TE_CALLOUT_META}
      buildMechanism={buildYerbaMateTeMechanism}
      pasos={pasos}
      cycleDeg={YERBA_MATE_TE_CYCLE_DEG}
      kpis={[
        {
          label: 'Salida de molino AR (INYM 2025)',
          value:
            yerbaPaisT !== null
              ? `${Math.round(yerbaPaisT).toLocaleString('es-AR')} t`
              : 's/d',
        },
        {
          label: 'Exp. yerba HS 0903 (2025)',
          value:
            expYerbaUsdM !== null
              ? `USD ${expYerbaUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Biomasa secanza (INTI)',
          value: '1,9 kg / kg',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
