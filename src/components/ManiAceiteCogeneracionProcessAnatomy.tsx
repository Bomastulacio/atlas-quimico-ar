import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  buildManiAceiteCogeneracionMechanism,
  MANI_CALLOUT_META,
  MANI_CYCLE_DEG,
  MANI_OVERVIEW_CAMERA,
  MANI_PHASES,
} from './mani-aceite-cogeneracion/maniAceiteCogeneracionInkworksMechanism';

interface ManiAceiteCogeneracionProcessAnatomyProps {
  pasos: PasoProceso[];
  produccionNacionalT: number | null;
  exportacionManiUsdM: number | null;
}

export function ManiAceiteCogeneracionProcessAnatomy({
  pasos,
  produccionNacionalT,
  exportacionManiUsdM,
}: ManiAceiteCogeneracionProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Planta manisera, extracción de aceite y caldera de cáscara (Córdoba / La Pampa)"
      exportPrefix="mani-aceite-cogeneracion"
      canvasAriaLabel="Simulación 3D interactiva del secado, descascarado, blancheado, extracción de aceite y cogeneración con cáscara de maní"
      phases={MANI_PHASES}
      overviewCamera={MANI_OVERVIEW_CAMERA}
      calloutsMeta={MANI_CALLOUT_META}
      buildMechanism={buildManiAceiteCogeneracionMechanism}
      pasos={pasos}
      cycleDeg={MANI_CYCLE_DEG}
      kpis={[
        {
          label: 'Cosecha (2024/25)',
          value:
            produccionNacionalT !== null
              ? `${(produccionNacionalT / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mt`
              : 's/d',
        },
        {
          label: 'Bioenergía cáscara',
          value: '14 MW MEM',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Exp. confitería (2024)',
          value:
            exportacionManiUsdM !== null
              ? `USD ${exportacionManiUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
