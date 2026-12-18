import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  FRIGORIFICOS_CALLOUT_META,
  FRIGORIFICOS_CYCLE_DEG,
  FRIGORIFICOS_OVERVIEW_CAMERA,
  FRIGORIFICOS_PHASES,
  buildFrigorificosCarnesMechanism,
} from './frigorificos-carnes/frigorificosCarnesInkworksMechanism';

interface FrigorificosCarnesProcessAnatomyProps {
  pasos: PasoProceso[];
  faenaBovina2025Cab: number | null;
  expBovina2025UsdM: number | null;
}

export function FrigorificosCarnesProcessAnatomy({
  pasos,
  faenaBovina2025Cab,
  expBovina2025UsdM,
}: FrigorificosCarnesProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Frigorífico bovino Ciclo I-II, central de frío NH3 y biodigestor anaerobio"
      exportPrefix="frigorificos-carnes"
      canvasAriaLabel="Simulación 3D interactiva de frigorífico bovino Ciclo I-II: playa de faena higiénica con riel aéreo, cámaras de oreo con amoníaco NH3, sala de desposte al vacío, túnel de congelación rápida a menos 35 grados y planta DAF con biodigestor de biogás"
      phases={FRIGORIFICOS_PHASES}
      overviewCamera={FRIGORIFICOS_OVERVIEW_CAMERA}
      calloutsMeta={FRIGORIFICOS_CALLOUT_META}
      buildMechanism={buildFrigorificosCarnesMechanism}
      pasos={pasos}
      cycleDeg={FRIGORIFICOS_CYCLE_DEG}
      kpis={[
        {
          label: 'Faena bovina AR (2025)',
          value:
            faenaBovina2025Cab !== null
              ? `${(faenaBovina2025Cab / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} M cab.`
              : 's/d',
        },
        {
          label: 'Exp. bovina deshuesada (2025)',
          value:
            expBovina2025UsdM !== null
              ? `USD ${Math.round(expBovina2025UsdM).toLocaleString('es-AR')} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Energía BAT-AEPL (SA BREF)',
          value: '116-240 kWh/t',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
