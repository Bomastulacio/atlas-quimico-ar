import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  buildTextilTintoreriaMechanism,
  TEXTIL_TINTORERIA_CALLOUT_META,
  TEXTIL_TINTORERIA_CYCLE_DEG,
  TEXTIL_TINTORERIA_OVERVIEW_CAMERA,
  TEXTIL_TINTORERIA_PHASES,
} from './textil-tintoreria-acabado/textilTintoreriaInkworksMechanism';

interface TextilTintoreriaProcessAnatomyProps {
  pasos: PasoProceso[];
  plantasCount: number;
  capacidadTintoreriaLaRiojaT: number | null;
  importacionComexUsdM: number | null;
}

export function TextilTintoreriaProcessAnatomy({
  pasos,
  plantasCount,
  capacidadTintoreriaLaRiojaT,
  importacionComexUsdM,
}: TextilTintoreriaProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Tintorería textil continua, mercerizado y PTAR"
      exportPrefix="textil-tintoreria-acabado"
      canvasAriaLabel="Simulación 3D interactiva de hilatura, blanqueo H2O2, mercerizado NaOH, teñido índigo/reactivo y acabado textil"
      phases={TEXTIL_TINTORERIA_PHASES}
      overviewCamera={TEXTIL_TINTORERIA_OVERVIEW_CAMERA}
      calloutsMeta={TEXTIL_TINTORERIA_CALLOUT_META}
      buildMechanism={buildTextilTintoreriaMechanism}
      pasos={pasos}
      cycleDeg={TEXTIL_TINTORERIA_CYCLE_DEG}
      kpis={[
        {
          label: 'Plantas verificadas',
          value: `${plantasCount} plantas`,
        },
        {
          label: 'Tintorería La Rioja (Ritex + Enod)',
          value:
            capacidadTintoreriaLaRiojaT !== null
              ? `${(capacidadTintoreriaLaRiojaT / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} kt/año`
              : 's/d',
          accentClass: 'text-cobalt',
        },
        {
          label: 'Imp. HS 6006 (2025)',
          value:
            importacionComexUsdM !== null
              ? `USD ${importacionComexUsdM.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-ochre-metal',
        },
      ]}
    />
  );
}
