import type { PasoProceso } from '@/schemas';
import { ProcessAnatomy3DPlayer } from './ProcessAnatomy3DPlayer';
import {
  BEBIDAS_CALLOUT_META,
  BEBIDAS_CYCLE_DEG,
  BEBIDAS_OVERVIEW_CAMERA,
  BEBIDAS_PHASES,
  buildBebidasAnalcoholicasMechanism,
} from './bebidas-analcoholicas/bebidasAnalcoholicasInkworksMechanism';

interface BebidasAnalcoholicasProcessAnatomyProps {
  pasos: PasoProceso[];
  expBebidasUsdM: number | null;
}

export function BebidasAnalcoholicasProcessAnatomy({
  pasos,
  expBebidasUsdM,
}: BebidasAnalcoholicasProcessAnatomyProps) {
  return (
    <ProcessAnatomy3DPlayer
      plantTitle="Planta embotelladora de bebidas carbonatadas (Planta Alcorta, CABA)"
      exportPrefix="bebidas-analcoholicas"
      canvasAriaLabel="Simulación 3D interactiva de elaboración y embotellado industrial de bebidas analcohólicas: purificación de agua, jarabería pasteurizada, carbonatador isobárico con CO2, soplado PET, llenadora rotativa y estación CIP con efluentes"
      phases={BEBIDAS_PHASES}
      overviewCamera={BEBIDAS_OVERVIEW_CAMERA}
      calloutsMeta={BEBIDAS_CALLOUT_META}
      buildMechanism={buildBebidasAnalcoholicasMechanism}
      pasos={pasos}
      cycleDeg={BEBIDAS_CYCLE_DEG}
      kpis={[
        {
          label: 'Ventas KOF Argentina (2025)',
          value: '178,8 M cajas',
        },
        {
          label: 'Exp. bebidas HS 2202 (2025)',
          value:
            expBebidasUsdM !== null
              ? `USD ${expBebidasUsdM.toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`
              : 's/d',
          accentClass: 'text-emerald-react',
        },
        {
          label: 'Efluente BAT-AEPL (FDM BREF)',
          value: '0,08-0,20 m³/hL',
          accentClass: 'text-cobalt',
        },
      ]}
    />
  );
}
