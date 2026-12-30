import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  buildJugosAltoValleMechanism,
  JUGOS_CALLOUT_META,
  JUGOS_CYCLE_DEG,
  JUGOS_OVERVIEW_CAMERA,
  JUGOS_PHASES,
} from './jugos-alto-valle-aromas/jugosAltoValleInkworksMechanism';

interface JugosAltoValleProcessAnatomyProps {
  pasos: PasoProceso[];
  moliendaCapacidadDiaT?: number | null;
  exportacionJugosT?: number | null;
}

export function JugosAltoValleProcessAnatomy({
  pasos,
  moliendaCapacidadDiaT = null,
  exportacionJugosT = null,
}: JugosAltoValleProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Planta de jugos concentrados 70 °Brix y aromas (Alto Valle)"
      exportPrefix="jugos-alto-valle"
      canvasAriaLabel="Simulación 3D interactiva de la elaboración de jugo concentrado de manzana y pera y recuperación de aromas en el Alto Valle"
      phases={JUGOS_PHASES}
      overviewCamera={JUGOS_OVERVIEW_CAMERA}
      calloutsMeta={JUGOS_CALLOUT_META}
      buildMechanism={buildJugosAltoValleMechanism}
      pasos={pasos}
      cycleDeg={JUGOS_CYCLE_DEG}
      kpis={[
        {
          label: 'Molienda Jugos S.A.',
          value:
            moliendaCapacidadDiaT !== null
              ? `${moliendaCapacidadDiaT.toLocaleString('es-AR')} t/día`
              : 's/d',
        },
        {
          label: 'Concentrado estándar',
          value: '70 °Brix',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Exp. jugos (Comtrade)',
          value:
            exportacionJugosT !== null
              ? `${Math.round(exportacionJugosT / 1000).toLocaleString('es-AR')} kt`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
