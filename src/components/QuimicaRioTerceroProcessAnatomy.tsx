import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  QUIMICA_RT_CALLOUT_META,
  QUIMICA_RT_CYCLE_DEG,
  QUIMICA_RT_OVERVIEW_CAMERA,
  QUIMICA_RT_PHASES,
  buildQuimicaRioTerceroMechanism,
} from './quimica-rio-tercero/quimicaRioTerceroInkworksMechanism';

interface QuimicaRioTerceroProcessAnatomyProps {
  pasos: PasoProceso[];
  importacionH2O2UsdM: number | null;
  importacionHClUsdM: number | null;
}

export function QuimicaRioTerceroProcessAnatomy({
  pasos,
  importacionH2O2UsdM,
  importacionHClUsdM,
}: QuimicaRioTerceroProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Polo Químico Río Tercero: Cloro-Soda, HCl y PAC (Córdoba)"
      exportPrefix="quimica-rio-tercero-cordoba"
      canvasAriaLabel="Simulación 3D interactiva del proceso cloro-soda en celdas de membrana, quemador de grafito HCl y autoclave de policloruro de aluminio en Río Tercero"
      phases={QUIMICA_RT_PHASES}
      overviewCamera={QUIMICA_RT_OVERVIEW_CAMERA}
      calloutsMeta={QUIMICA_RT_CALLOUT_META}
      buildMechanism={buildQuimicaRioTerceroMechanism}
      pasos={pasos}
      cycleDeg={QUIMICA_RT_CYCLE_DEG}
      kpis={[
        {
          label: 'Membrana Cl2 (BAT)',
          value: '2,5 MWh/t',
          accentClass: 'text-cobalt',
        },
        {
          label: 'Imp. H2O2 (2025)',
          value:
            importacionH2O2UsdM !== null
              ? `USD ${importacionH2O2UsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-signal-red',
        },
        {
          label: 'Imp. HCl (2025)',
          value:
            importacionHClUsdM !== null
              ? `USD ${importacionHClUsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
