import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  TERMO_CALLOUT_META,
  TERMO_CYCLE_DEG,
  TERMO_OVERVIEW_CAMERA,
  TERMO_PHASES,
  buildGeneracionTermoelectricaMechanism,
} from './generacion-termoelectrica/generacionTermoelectricaInkworksMechanism';

interface GeneracionTermoelectricaProcessAnatomyProps {
  pasos: PasoProceso[];
  generacionTermicaArGwh: number | null;
}

export function GeneracionTermoelectricaProcessAnatomy({
  pasos,
  generacionTermicaArGwh,
}: GeneracionTermoelectricaProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Central termoeléctrica en ciclo combinado (Puerto Nuevo y Costanera, CABA)"
      exportPrefix="generacion-termoelectrica"
      canvasAriaLabel="Simulación 3D interactiva de generación termoeléctrica en ciclo combinado Brayton-Rankine a orillas del Río de la Plata: estación de gas natural, turbina de gas Dry Low NOx en corte, caldera recuperadora HRSG, turbina de vapor, condensador y transformadores al SADI"
      phases={TERMO_PHASES}
      overviewCamera={TERMO_OVERVIEW_CAMERA}
      calloutsMeta={TERMO_CALLOUT_META}
      buildMechanism={buildGeneracionTermoelectricaMechanism}
      pasos={pasos}
      cycleDeg={TERMO_CYCLE_DEG}
      kpis={[
        {
          label: 'Potencia CABA (Puerto + Costanera)',
          value: '3.536 MW',
        },
        {
          label: 'Gen. térmica AR (CAMMESA 2025)',
          value:
            generacionTermicaArGwh !== null
              ? `${Math.round(generacionTermicaArGwh).toLocaleString('es-AR')} GWh`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Eficiencia neta CCGT (LCP BREF)',
          value: '57-60,5% LHV',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
