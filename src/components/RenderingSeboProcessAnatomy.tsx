import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  RENDERING_SEBO_CALLOUT_META,
  RENDERING_SEBO_CYCLE_DEG,
  RENDERING_SEBO_OVERVIEW_CAMERA,
  RENDERING_SEBO_PHASES,
  buildRenderingSeboMechanism,
} from './rendering-sebo-oleoquimica/renderingSeboInkworksMechanism';

interface RenderingSeboProcessAnatomyProps {
  pasos: PasoProceso[];
  expSeboUsdM: number | null;
  expHarinaUsdM: number | null;
}

export function RenderingSeboProcessAnatomy({
  pasos,
  expSeboUsdM,
  expHarinaUsdM,
}: RenderingSeboProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Rendering seco continuo (sebo industrial y harinas proteicas)"
      exportPrefix="rendering-sebo-oleoquimica"
      canvasAriaLabel="Simulación 3D interactiva de planta de rendering seco continuo, separación de sebo y molienda de harinas proteicas"
      phases={RENDERING_SEBO_PHASES}
      overviewCamera={RENDERING_SEBO_OVERVIEW_CAMERA}
      calloutsMeta={RENDERING_SEBO_CALLOUT_META}
      buildMechanism={buildRenderingSeboMechanism}
      pasos={pasos}
      cycleDeg={RENDERING_SEBO_CYCLE_DEG}
      kpis={[
        {
          label: 'Digestión térmica',
          value: '115-133 °C',
        },
        {
          label: 'Exp. sebo HS 1502.10 (2024)',
          value:
            expSeboUsdM !== null
              ? `USD ${expSeboUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Exp. harinas HS 2301.10 (2024)',
          value:
            expHarinaUsdM !== null
              ? `USD ${expHarinaUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
