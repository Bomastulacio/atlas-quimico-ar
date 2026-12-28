import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  PINTURAS_CALLOUT_META,
  PINTURAS_CYCLE_DEG,
  PINTURAS_OVERVIEW_CAMERA,
  PINTURAS_PHASES,
  buildPinturasRecubrimientosMechanism,
} from './pinturas-recubrimientos/pinturasRecubrimientosInkworksMechanism';

interface PinturasRecubrimientosProcessAnatomyProps {
  pasos: PasoProceso[];
  impPinturas2025UsdM: number | null;
  impTio22025Ton: number | null;
}

export function PinturasRecubrimientosProcessAnatomy({
  pasos,
  impPinturas2025UsdM,
  impTio22025Ton,
}: PinturasRecubrimientosProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Planta batch de pinturas arquitectónicas e industriales (dispersión Cowles y control COV)"
      exportPrefix="pinturas-recubrimientos"
      canvasAriaLabel="Simulación 3D interactiva de planta de pinturas y recubrimientos: tolva de pigmentos TiO2 con filtro de mangas, dispersor de alto cizallamiento Cowles y molino de perlas, tanque cerrado let-down con condensador de COV, ajuste tintométrico IRAM 1109 y línea de filtración y envasado"
      phases={PINTURAS_PHASES}
      overviewCamera={PINTURAS_OVERVIEW_CAMERA}
      calloutsMeta={PINTURAS_CALLOUT_META}
      buildMechanism={buildPinturasRecubrimientosMechanism}
      pasos={pasos}
      cycleDeg={PINTURAS_CYCLE_DEG}
      kpis={[
        {
          label: 'Capacidad Alba Garín',
          value: '5,0 M L/mes',
          accentClass: 'text-cobalt',
        },
        {
          label: 'Imp. pinturas AR (2025)',
          value:
            impPinturas2025UsdM !== null
              ? `USD ${Math.round(impPinturas2025UsdM).toLocaleString('es-AR')} M`
              : 's/d',
        },
        {
          label: 'Imp. TiO2 HS 3206.11 (2025)',
          value:
            impTio22025Ton !== null
              ? `${Math.round(impTio22025Ton).toLocaleString('es-AR')} t`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
