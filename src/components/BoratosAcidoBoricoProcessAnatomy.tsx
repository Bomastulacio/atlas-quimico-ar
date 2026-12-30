import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  BORATOS_CALLOUT_META,
  BORATOS_CYCLE_DEG,
  BORATOS_OVERVIEW_CAMERA,
  BORATOS_PHASES,
  buildBoratosMechanism,
} from './boratos-acido-borico/boratosAcidoBoricoInkworksMechanism';

interface BoratosAcidoBoricoProcessAnatomyProps {
  pasos: PasoProceso[];
  produccionArgentinaT: number | null;
  exportacionAcidoBoricoT: number | null;
}

export function BoratosAcidoBoricoProcessAnatomy({
  pasos,
  produccionArgentinaT,
  exportacionAcidoBoricoT,
}: BoratosAcidoBoricoProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Planta de boratos y ácido bórico (Puna y Campo Quijano)"
      exportPrefix="boratos-acido-borico-puna"
      canvasAriaLabel="Simulación 3D interactiva de lixiviación sulfúrica y cristalización de ácido bórico en la Puna salteña y jujeña"
      phases={BORATOS_PHASES}
      overviewCamera={BORATOS_OVERVIEW_CAMERA}
      calloutsMeta={BORATOS_CALLOUT_META}
      buildMechanism={buildBoratosMechanism}
      pasos={pasos}
      cycleDeg={BORATOS_CYCLE_DEG}
      kpis={[
        {
          label: 'Mineral crudo (USGS 2024)',
          value:
            produccionArgentinaT !== null
              ? `${Math.round(produccionArgentinaT / 1000).toLocaleString('es-AR')} kt`
              : 's/d',
        },
        {
          label: 'Cap. Campo Quijano MSR',
          value: '36 kt/año H3BO3',
          accentClass: 'text-cobalt',
        },
        {
          label: 'Exp. H3BO3 (2023)',
          value:
            exportacionAcidoBoricoT !== null
              ? `${(exportacionAcidoBoricoT / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} kt`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
