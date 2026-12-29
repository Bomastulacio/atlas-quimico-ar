import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  ARROZ_CALLOUT_META,
  ARROZ_CYCLE_DEG,
  ARROZ_OVERVIEW_CAMERA,
  ARROZ_PHASES,
  buildArrozCogeneracionMechanism,
} from './arroz-cogeneracion/arrozCogeneracionInkworksMechanism';

interface ArrozCogeneracionProcessAnatomyProps {
  pasos: PasoProceso[];
  produccionNacionalT: number | null;
  exportacionArrozUsdM: number | null;
}

export function ArrozCogeneracionProcessAnatomy({
  pasos,
  produccionNacionalT,
  exportacionArrozUsdM,
}: ArrozCogeneracionProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Molino arrocero, parboilizado y caldera de cáscara (Litoral / NEA)"
      exportPrefix="arroz-cogeneracion-litoral"
      canvasAriaLabel="Simulación 3D interactiva del secado, descascarado, parboilizado, pulido óptico y caldera de cáscara de arroz"
      phases={ARROZ_PHASES}
      overviewCamera={ARROZ_OVERVIEW_CAMERA}
      calloutsMeta={ARROZ_CALLOUT_META}
      buildMechanism={buildArrozCogeneracionMechanism}
      pasos={pasos}
      cycleDeg={ARROZ_CYCLE_DEG}
      kpis={[
        {
          label: 'Cosecha (2024/25)',
          value:
            produccionNacionalT !== null
              ? `${(produccionNacionalT / 1_000_000).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mt`
              : 's/d',
        },
        {
          label: 'Cáscara biomasa',
          value: '20,0% peso',
          accentClass: 'text-ochre-metal',
        },
        {
          label: 'Exp. blanco (2025)',
          value:
            exportacionArrozUsdM !== null
              ? `USD ${exportacionArrozUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
      ]}
    />
  );
}
