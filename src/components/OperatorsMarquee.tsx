import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from './AtlasIcons';
import type { EmpresaConPlantas } from '@/data';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { CompanyLogo } from './CompanyLogo';

interface OperatorsMarqueeProps {
  empresas: EmpresaConPlantas[];
  totalEmpresas: number;
}

function cleanCompanyName(razonSocial: string): string {
  return shortCompanyLabel(razonSocial)
    .replace(/\s*\((?:VPU\s+)?RIGI\)\s*/gi, '')
    .trim();
}

const SHORT_PRODUCT_LABEL: Record<string, string> = {
  petroquimica: 'Refinación y petroquímica',
  'glp-gas-natural': 'Gas natural y GLP',
  'lacteos-leche-polvo': 'Lácteos industriales',
  'malteria-cerveceria': 'Maltería y cervecería',
  'azucar-cana-cogeneracion': 'Azúcar y cogeneración',
  'yerba-mate-te': 'Yerba mate y té',
  'bebidas-analcoholicas': 'Bebidas analcohólicas',
  'generacion-termoelectrica': 'Generación térmica',
  'frigorificos-carnes': 'Frigoríficos y carnes',
  'rendering-sebo-oleoquimica': 'Rendering y sebo',
  'vidrio-industrial': 'Vidrio industrial',
  'acido-sulfurico-fosfatados': 'Ácido sulfúrico y fosfatados',
  'siderurgia-acero': 'Siderurgia y acero',
  'galvanizado-caliente': 'Galvanizado industrial',
  'farmoquimica-ifa': 'Farmoquímica (IFAs)',
  'tanino-quebracho': 'Extracto de quebracho',
  'resina-colofonia': 'Resina y colofonia',
  'citricos-limoneno': 'Cítricos y limoneno',
  'cemento-clinker': 'Cemento Portland',
  'celulosa-kraft': 'Celulosa Kraft',
  'bioetanol-cana': 'Bioetanol de caña',
  'soja': 'Soja y oleaginosas',
  'urea': 'Urea y fertilizantes',
};

function shortProductLabel(productoId: string | undefined, nombre: string | undefined): string {
  if (productoId && SHORT_PRODUCT_LABEL[productoId]) {
    return SHORT_PRODUCT_LABEL[productoId];
  }
  if (!nombre) return 'Industria nacional';
  return nombre
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .split(',')[0]!
    .trim();
}

export function OperatorsMarquee({ empresas, totalEmpresas }: OperatorsMarqueeProps) {
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Selección determinista de operadoras activas con plantas georreferenciadas en el mapa
  const featuredOperators = useMemo(() => {
    const withPlants = empresas.filter((entry) => entry.plantas.length > 0);
    withPlants.sort(
      (a, b) =>
        b.plantas.length - a.plantas.length ||
        b.provincias.length - a.provincias.length ||
        b.vinculosB2BCount - a.vinculosB2BCount ||
        a.empresa.razon_social.localeCompare(b.empresa.razon_social, 'es')
    );
    return withPlants.slice(0, 24);
  }, [empresas]);

  if (featuredOperators.length === 0) return null;

  const renderCard = (entry: EmpresaConPlantas, isDuplicate: boolean) => {
    const name = cleanCompanyName(entry.empresa.razon_social);
    const primaryProduct = shortProductLabel(
      entry.productos[0]?.producto_id,
      entry.productos[0]?.nombre
    );
    const primaryProvince = entry.provincias[0]?.nombre;
    const secondary =
      entry.plantas.length > 1
        ? `${entry.plantas.length} plantas · ${primaryProduct}`
        : primaryProvince
          ? `${primaryProduct} · ${primaryProvince}`
          : primaryProduct;

    return (
      <a
        key={`${isDuplicate ? 'dup-' : ''}${entry.empresa.empresa_id}`}
        href={`/empresas/${entry.empresa.empresa_id}`}
        tabIndex={isDuplicate ? -1 : undefined}
        className="atlas-operator-card bencho-press group flex h-[68px] w-[272px] shrink-0 items-center gap-3 rounded-[8px] border border-ink/12 bg-white/85 px-3.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
      >
        <CompanyLogo
          empresaId={entry.empresa.empresa_id}
          empresaNombre={entry.empresa.razon_social}
          size="sm"
          fallbackIconId={entry.productos[0]?.icono_id}
          eager
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-medium leading-tight text-ink transition-colors duration-150 group-hover:text-cobalt">
            {name}
          </p>
          <p className="mt-1 truncate text-[12px] leading-tight text-ink-muted tabular-nums">
            {secondary}
          </p>
        </div>
      </a>
    );
  };

  return (
    <div className="border-t border-ink/12 pt-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14.5px] font-medium text-ink">
            Otras empresas en el mapa
          </p>
          <p className="mt-0.5 text-[13.5px] text-ink-muted">
            Operadoras con plantas industriales ubicadas por provincia.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!reducedMotion && (
            <button
              type="button"
              aria-pressed={paused}
              aria-label={
                paused ? 'Reanudar recorrido de empresas' : 'Pausar recorrido de empresas'
              }
              onClick={() => setPaused((p) => !p)}
              className="bencho-press inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-ink/15 bg-white/88 px-3 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{paused ? 'Reanudar' : 'Pausar'}</span>
            </button>
          )}

          <a
            href="/empresas"
            className="bencho-press inline-flex min-h-[44px] items-center rounded-sm border border-ink/15 bg-white/88 px-3.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            Ver las {totalEmpresas}
          </a>
        </div>
      </div>

      <div
        className="atlas-operators-marquee"
        data-paused={paused || reducedMotion ? 'true' : undefined}
        role="region"
        aria-label="Empresas operadoras con plantas en Argentina"
      >
        <div className="atlas-operators-track">
          <div className="flex shrink-0 items-center gap-3 pr-3">
            {featuredOperators.map((entry) => renderCard(entry, false))}
          </div>
          <div
            aria-hidden="true"
            className="atlas-operators-duplicate flex shrink-0 items-center gap-3 pr-3"
          >
            {featuredOperators.map((entry) => renderCard(entry, true))}
          </div>
        </div>
      </div>
    </div>
  );
}
