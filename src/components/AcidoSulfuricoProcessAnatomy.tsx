import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  ACIDO_SULFURICO_CALLOUT_META,
  ACIDO_SULFURICO_CYCLE_DEG,
  ACIDO_SULFURICO_OVERVIEW_CAMERA,
  ACIDO_SULFURICO_PHASES,
  buildAcidoSulfuricoMechanism,
} from './acido-sulfurico-fosfatados/acidoSulfuricoInkworksMechanism';

interface AcidoSulfuricoProcessAnatomyProps {
  pasos: PasoProceso[];
  impH2so4UsdM: number | null;
  impSspUsdM: number | null;
}

export function AcidoSulfuricoProcessAnatomy({
  pasos,
  impH2so4UsdM,
  impSspUsdM,
}: AcidoSulfuricoProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Ácido sulfúrico (DCDA) y Superfosfato Simple (SSP)"
      exportPrefix="acido-sulfurico-ssp"
      canvasAriaLabel="Simulación 3D interactiva de síntesis de ácido sulfúrico por doble contacto y granulación de superfosfato simple"
      phases={ACIDO_SULFURICO_PHASES}
      overviewCamera={ACIDO_SULFURICO_OVERVIEW_CAMERA}
      calloutsMeta={ACIDO_SULFURICO_CALLOUT_META}
      buildMechanism={buildAcidoSulfuricoMechanism}
      pasos={pasos}
      cycleDeg={ACIDO_SULFURICO_CYCLE_DEG}
      kpis={[
        {
          label: 'Conversión DCDA',
          value: '>99,5% SO2',
        },
        {
          label: 'Imp. H2SO4 (2024)',
          value:
            impH2so4UsdM !== null
              ? `USD ${impH2so4UsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Imp. HS 3103 (2024)',
          value:
            impSspUsdM !== null
              ? `USD ${impSspUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
