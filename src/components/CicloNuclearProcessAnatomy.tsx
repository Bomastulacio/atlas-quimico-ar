import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  CICLO_NUCLEAR_CALLOUT_META,
  CICLO_NUCLEAR_CYCLE_DEG,
  CICLO_NUCLEAR_OVERVIEW_CAMERA,
  CICLO_NUCLEAR_PHASES,
  buildCicloNuclearMechanism,
} from './ciclo-nuclear-quimico/cicloNuclearInkworksMechanism';

interface CicloNuclearProcessAnatomyProps {
  pasos: PasoProceso[];
  prodUo2T: number | null;
  prodCombustibleUT: number | null;
  importacion2844UsdM: number | null;
}

export function CicloNuclearProcessAnatomy({
  pasos,
  prodUo2T,
  prodCombustibleUT,
  importacion2844UsdM,
}: CicloNuclearProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Ciclo Nuclear Químico: Purificación UO2 (Córdoba) y Combustibles PHWR (Ezeiza)"
      exportPrefix="ciclo-nuclear-uo2-combustibles"
      canvasAriaLabel="Simulación 3D interactiva del proceso químico nuclear: disolución nítrica y purificación TBP, precipitación AUC, reducción térmica a UO2, sinterización de pastillas, tubos Zircaloy-4 y ensamble de elementos combustibles"
      phases={CICLO_NUCLEAR_PHASES}
      overviewCamera={CICLO_NUCLEAR_OVERVIEW_CAMERA}
      calloutsMeta={CICLO_NUCLEAR_CALLOUT_META}
      buildMechanism={buildCicloNuclearMechanism}
      pasos={pasos}
      cycleDeg={CICLO_NUCLEAR_CYCLE_DEG}
      kpis={[
        {
          label: 'Dioxitek UO2 (2025)',
          value: prodUo2T !== null ? `${prodUo2T.toLocaleString('es-AR')} t UO2` : 's/d',
          accentClass: 'text-cobalt',
        },
        {
          label: 'CONUAR U proc. (2025)',
          value: prodCombustibleUT !== null ? `${prodCombustibleUT.toLocaleString('es-AR')} t U` : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Imp. HS 2844 (2025)',
          value:
            importacion2844UsdM !== null
              ? `USD ${importacion2844UsdM.toLocaleString('es-AR', { maximumFractionDigits: 2 })} M`
              : 's/d',
          accentClass: 'text-signal-red',
        },
      ]}
    />
  );
}
