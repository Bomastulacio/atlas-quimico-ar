import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  AZUCAR_CANA_CALLOUT_META,
  AZUCAR_CANA_CYCLE_DEG,
  AZUCAR_CANA_OVERVIEW_CAMERA,
  AZUCAR_CANA_PHASES,
  buildAzucarCanaCogeneracionMechanism,
} from './azucar-cana-cogeneracion/azucarCanaCogeneracionInkworksMechanism';

interface AzucarCanaCogeneracionProcessAnatomyProps {
  pasos: PasoProceso[];
  azucarPaisT: number | null;
  expAzucarRefUsdM: number | null;
}

export function AzucarCanaCogeneracionProcessAnatomy({
  pasos,
  azucarPaisT,
  expAzucarRefUsdM,
}: AzucarCanaCogeneracionProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Ingenio azucarero integrado y cogeneración a bagazo"
      exportPrefix="azucar-cana-cogeneracion"
      canvasAriaLabel="Simulación 3D interactiva de ingenio azucarero integrado con tándem de molinos, clarificador, evaporadores múltiple efecto, tachos al vacío, centrífugas y caldera de cogeneración a bagazo"
      phases={AZUCAR_CANA_PHASES}
      overviewCamera={AZUCAR_CANA_OVERVIEW_CAMERA}
      calloutsMeta={AZUCAR_CANA_CALLOUT_META}
      buildMechanism={buildAzucarCanaCogeneracionMechanism}
      pasos={pasos}
      cycleDeg={AZUCAR_CANA_CYCLE_DEG}
      kpis={[
        {
          label: 'Azúcar físico AR (Zafra 2026)',
          value:
            azucarPaisT !== null
              ? `${(azucarPaisT / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mt`
              : 's/d',
        },
        {
          label: 'Exp. azúcar refinado HS 1701.99 (2025)',
          value:
            expAzucarRefUsdM !== null
              ? `USD ${expAzucarRefUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Vapor de proceso (EU BREF)',
          value: '0,34 t / t caña',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
