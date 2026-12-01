import { useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Building2,
  ExternalLink,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { DolarSelector, Empresa, MercadoSnapshot, Planta, Producto } from '@/schemas';
import type { EmpresaConPlantas } from '@/data';
import { useLiveMarket } from '@/lib/useLiveMarket';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { CompanyLogo } from './CompanyLogo';
import { CompanyMarketCard } from './CompanyMarketCard';
import { ProductIcon } from './ProductIcon';

interface EmpresasExplorerProps {
  empresas: EmpresaConPlantas[];
  productos: Producto[];
  mercadoSnapshot: MercadoSnapshot;
}

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const CAPITAL_LABEL: Record<Empresa['tipo_capital'], string> = {
  nacional: 'Capital nacional',
  extranjero: 'Capital extranjero',
  mixto: 'Capital mixto',
  estatal: 'Capital estatal',
  sin_datos: 'Sin datos de capital',
};

const ROL_SOCIETARIO_LABEL: Record<Empresa['rol_societario'], string> = {
  operadora_industrial: 'Operadora industrial',
  logistica_puerto: 'Logística y puertos',
  energia_utilidades: 'Energía y utilidades',
  comercializadora: 'Comercialización y red minorista',
  ingenieria_servicios: 'Ingeniería y montajes',
  vpu_rigi: 'VPU RIGI',
  holding: 'Grupo / holding',
  agrupamiento: 'Agrupamiento sectorial',
};

const ESTADO_PLANTA_META: Record<
  Planta['estado_operativo'],
  { label: string; dotClass: string }
> = {
  operativa: { label: 'Operativa', dotClass: 'bg-emerald-react' },
  ampliacion: { label: 'En ampliación', dotClass: 'bg-cobalt' },
  en_construccion: { label: 'En construcción', dotClass: 'bg-ochre-metal' },
  inactiva: { label: 'Inactiva', dotClass: 'bg-signal-red' },
  sin_datos: { label: 'Sin datos', dotClass: 'bg-ink-muted' },
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function EmpresasExplorer({
  empresas,
  productos,
  mercadoSnapshot,
}: EmpresasExplorerProps) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCapital, setSelectedCapital] = useState<Empresa['tipo_capital'] | 'todos'>('todos');
  const [scopeFilter, setScopeFilter] = useState<'operadoras' | 'todas'>('operadoras');
  const [query, setQuery] = useState('');

  const {
    dolarCasa,
    setDolarCasa,
    tiposCambio,
    empresasMercado,
    mode,
    isRefreshing,
    refreshNow,
  } = useLiveMarket(mercadoSnapshot);

  const liveMercadoById = useMemo(
    () => new Map(empresasMercado.map((m) => [m.empresa_id, m])),
    [empresasMercado]
  );

  const dolarOptions: Array<{ casa: DolarSelector; label: string }> = [
    { casa: 'contadoconliqui', label: 'Dólar CCL' },
    { casa: 'bolsa', label: 'Dólar MEP' },
    { casa: 'oficial', label: 'Dólar Oficial' },
  ];

  const availableCapitals = useMemo(() => {
    const set = new Set(empresas.map((e) => e.empresa.tipo_capital));
    return (['nacional', 'mixto', 'extranjero', 'estatal'] as const).filter((c) => set.has(c));
  }, [empresas]);

  const operadorasCount = useMemo(
    () => empresas.filter((e) => e.plantas.length > 0).length,
    [empresas]
  );

  const indexedEmpresas = useMemo(
    () =>
      empresas.map((item) => ({
        item,
        productIds: new Set(item.productos.map((p) => p.producto_id)),
        haystack: normalizeText(
          [
            item.empresa.razon_social,
            item.empresa.cuit ?? '',
            item.empresa.rol_societario,
            ROL_SOCIETARIO_LABEL[item.empresa.rol_societario],
            item.empresaMatrizNombre ?? '',
            item.empresa.hechos_verificables,
            ...item.plantas.map(
              (pl) =>
                `${pl.nombre} ${pl.localidad} ${pl.provincia.nombre} ${pl.departamento?.nombre ?? ''} ${pl.producto.nombre}`
            ),
          ].join(' ')
        ),
      })),
    [empresas]
  );

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    const out: EmpresaConPlantas[] = [];
    for (const entry of indexedEmpresas) {
      if (scopeFilter === 'operadoras' && entry.item.plantas.length === 0) {
        continue;
      }
      if (selectedProductId !== null && !entry.productIds.has(selectedProductId)) {
        continue;
      }
      if (selectedCapital !== 'todos' && entry.item.empresa.tipo_capital !== selectedCapital) {
        continue;
      }
      if (q && !entry.haystack.includes(q)) {
        continue;
      }
      out.push(entry.item);
    }
    return out;
  }, [indexedEmpresas, scopeFilter, selectedProductId, selectedCapital, query]);

  const totalPlantasFiltradas = useMemo(
    () => filtered.reduce((acc, item) => acc + item.plantas.length, 0),
    [filtered]
  );

  const hasFilters =
    scopeFilter !== 'operadoras' ||
    selectedProductId !== null ||
    selectedCapital !== 'todos' ||
    query.trim() !== '';

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Barra de tipo de cambio (CCL por defecto / MEP / Oficial) para valuación en ARS y USD */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rule bg-white px-5 py-4 shadow-[0_12px_30px_-22px_rgba(12,29,51,0.14)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] font-medium text-ink">
              Conversión bursátil ARS / USD:
            </span>
            <div
              role="tablist"
              aria-label="Seleccionar tipo de cambio argentino"
              className="inline-flex flex-wrap rounded-full border border-rule bg-stone-subtle p-1 text-[13px]"
            >
              {dolarOptions.map((opt) => {
                const fx = tiposCambio.find((t) => t.casa === opt.casa);
                const isActive = dolarCasa === opt.casa;
                return (
                  <button
                    key={opt.casa}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDolarCasa(opt.casa)}
                    className={`relative cursor-pointer rounded-full px-3 py-1.5 font-medium transition-colors duration-150 tabular-nums ${
                      isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="dolar-casa-tab"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-full bg-cobalt shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {opt.label}{' '}
                      {fx
                        ? `· $${fx.venta.toLocaleString('es-AR', {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}`
                        : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-muted">
            <span>
              {mode === 'live_edge'
                ? 'Bolsa y dólar actualizados (Supabase Edge)'
                : mode === 'live_dolarapi'
                  ? 'Dólar en vivo (DolarApi) · último cierre bursátil'
                  : 'Último cierre verificado'}
            </span>
            <button
              type="button"
              onClick={() => void refreshNow()}
              disabled={isRefreshing}
              className="bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-stone-bg px-3.5 py-1.5 font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Barra editorial de filtros por cadena, capital y búsqueda */}
        <div className="space-y-4 rounded-2xl border border-rule bg-white p-5 shadow-[0_12px_30px_-22px_rgba(12,29,51,0.14)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl border border-rule/80 bg-stone-subtle/80">
              <div
                role="tablist"
                aria-label="Filtrar empresas por cadena productiva"
                className="atlas-no-scrollbar flex max-w-full items-center overflow-x-auto p-1 pr-8"
              >
              <button
                type="button"
                role="tab"
                aria-selected={selectedProductId === null}
                onClick={() => setSelectedProductId(null)}
                className={`relative shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  selectedProductId === null ? 'text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {selectedProductId === null && (
                  <motion.span
                    layoutId="emp-chain-filter"
                    transition={SPRING_TAB}
                    className="absolute inset-0 rounded-lg bg-cobalt shadow-xs"
                  />
                )}
                <span className="relative z-10">Todas las cadenas</span>
              </button>

              {productos.map((prod) => {
                const isActive = selectedProductId === prod.producto_id;
                const accent = getCategoryAccent(prod.categoria);
                return (
                  <button
                    key={prod.producto_id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() =>
                      setSelectedProductId((curr) =>
                        curr === prod.producto_id ? null : prod.producto_id
                      )
                    }
                    className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="emp-chain-filter"
                        transition={SPRING_TAB}
                        style={{ backgroundColor: accent }}
                        className="absolute inset-0 rounded-lg shadow-xs"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <ProductIcon iconId={prod.icono_id} size={14} />
                      <span>{prod.nombre.split(' ')[0]}</span>
                    </span>
                  </button>
                );
              })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 top-0 w-10 bg-gradient-to-l from-stone-subtle to-transparent"
              />
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt/75" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar empresa, CUIT, planta o localidad..."
                aria-label="Buscar empresa, planta o localidad"
                className="w-full rounded-xl border border-rule bg-stone-bg py-2 pl-9 pr-3 text-[14px] text-ink placeholder:text-ink-muted focus:border-cobalt focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-ink-muted">Alcance:</span>
                <button
                  type="button"
                  onClick={() => setScopeFilter('operadoras')}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-medium transition-colors duration-150 tabular-nums ${
                    scopeFilter === 'operadoras'
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-rule bg-stone-bg text-ink hover:border-cobalt'
                  }`}
                >
                  Operadoras con planta ({operadorasCount})
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter('todas')}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-medium transition-colors duration-150 tabular-nums ${
                    scopeFilter === 'todas'
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-rule bg-stone-bg text-ink hover:border-cobalt'
                  }`}
                >
                  Todas + filiales multi-CUIT ({empresas.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-ink-muted">Capital:</span>
                <button
                  type="button"
                  onClick={() => setSelectedCapital('todos')}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-medium transition-colors duration-150 ${
                    selectedCapital === 'todos'
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-rule bg-stone-bg text-ink hover:border-cobalt'
                  }`}
                >
                  Todos
                </button>
                {availableCapitals.map((cap) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setSelectedCapital((curr) => (curr === cap ? 'todos' : cap))}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 font-medium transition-colors duration-150 ${
                      selectedCapital === cap
                        ? 'border-cobalt bg-cobalt text-white'
                        : 'border-rule bg-stone-bg text-ink hover:border-cobalt'
                    }`}
                  >
                    {CAPITAL_LABEL[cap].replace('Capital ', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 tabular-nums text-ink-muted">
              <span>
                Mostrando <strong className="font-medium text-ink">{filtered.length}</strong> de{' '}
                {empresas.length} sociedades ·{' '}
                <strong className="font-medium text-ink">{totalPlantasFiltradas}</strong> plantas
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setScopeFilter('operadoras');
                    setSelectedProductId(null);
                    setSelectedCapital('todos');
                    setQuery('');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-cobalt hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lista de empresas con fichas auditables y sus plantas georreferenciadas */}
        {filtered.length > 0 ? (
          <div className="space-y-5">
            {filtered.map((item) => {
              const { empresa, plantas, productos: empProds, provincias: empProvs } = item;
              const primaryAccent = empProds[0]
                ? getCategoryAccent(empProds[0].categoria)
                : '#111214';

              return (
                <article
                  key={empresa.empresa_id}
                  id={empresa.empresa_id}
                  className="scroll-mt-24 overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_14px_34px_-22px_rgba(12,29,51,0.14)]"
                >
                  <div className="h-1 w-full" style={{ backgroundColor: primaryAccent }} />

                  <div className="grid lg:grid-cols-12">
                    {/* Columna izquierda: identidad, hechos verificables y procedencia */}
                    <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:border-r lg:border-rule">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <CompanyLogo
                              empresaId={empresa.empresa_id}
                              empresaNombre={empresa.razon_social}
                              size="md"
                              accentColor={primaryAccent}
                              fallbackIconId={empProds[0]?.icono_id}
                              className="mt-0.5"
                            />
                            <div>
                              <h2 className="font-display text-[19px] font-medium leading-[1.2] tracking-[-0.018em] text-ink">
                                <a
                                  href={`/empresas/${empresa.empresa_id}`}
                                  className="transition-colors duration-150 hover:text-cobalt"
                                >
                                  {empresa.razon_social}
                                </a>
                              </h2>
                              <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
                                {CAPITAL_LABEL[empresa.tipo_capital]}
                                {empresa.cuit ? ` · CUIT ${empresa.cuit}` : ''} ·{' '}
                                {empProvs.map((p) => p.nombre).join(', ') || 'Sin planta fabril asignada'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`/empresas/${empresa.empresa_id}`}
                              className="bencho-press inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cobalt px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
                            >
                              <span>Ficha nacional</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                            {empresa.sitio_web_oficial && (
                              <a
                                href={empresa.sitio_web_oficial}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rule bg-stone-bg px-3 py-1.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                              >
                                <span>Sitio oficial</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Rol societario, estructura multi-CUIT y cadenas operadas */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          {empresa.rol_societario !== 'operadora_industrial' && (
                            <span className="border border-rule bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-ink">
                              {ROL_SOCIETARIO_LABEL[empresa.rol_societario]}
                            </span>
                          )}
                          {item.empresaMatrizNombre && (
                            <a
                              href={`/empresas/${empresa.empresa_matriz_id}`}
                              className="border border-cobalt/40 bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-cobalt hover:underline"
                            >
                              Vinculada a {item.empresaMatrizNombre}
                              {empresa.participacion_matriz_pct !== null
                                ? ` (${empresa.participacion_matriz_pct.toLocaleString('es-AR')}%)`
                                : ''}
                            </a>
                          )}
                          {item.sociedadesVinculadasCount > 0 && (
                            <span className="border border-ink/20 bg-stone-subtle/70 px-2.5 py-1 text-[12px] font-medium text-ink tabular-nums">
                              {item.sociedadesVinculadasCount} CUITs vinculados
                            </span>
                          )}
                          {item.vinculosB2BCount > 0 && (
                            <span className="border border-emerald-react/40 bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-emerald-react tabular-nums">
                              {item.vinculosB2BCount} {item.vinculosB2BCount === 1 ? 'vínculo B2B' : 'vínculos B2B'}
                            </span>
                          )}
                          {empProds.map((prod) => {
                            const accent = getCategoryAccent(prod.categoria);
                            return (
                              <a
                                key={prod.producto_id}
                                href={`/productos/${prod.producto_id}`}
                                className="inline-flex items-center gap-2 border border-rule bg-stone-bg px-2.5 py-1 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink hover:text-cobalt"
                              >
                                <span
                                  className="flex h-5 w-5 items-center justify-center text-white"
                                  style={{ backgroundColor: accent }}
                                >
                                  <ProductIcon iconId={prod.icono_id} size={12} />
                                </span>
                                <span>{prod.nombre}</span>
                              </a>
                            );
                          })}
                        </div>

                        {/* Hechos verificables (sin facturación ni cuotas inventadas) */}
                        <div className="mt-5 border-t border-rule pt-4">
                          <p className="text-[12px] font-medium text-ink-muted">
                            Hechos verificables registrados
                          </p>
                          <p className="mt-1.5 text-[14px] font-normal leading-relaxed text-ink">
                            {empresa.hechos_verificables}
                          </p>
                        </div>

                        {/* Valuación bursátil (BYMA directa / Grupo matriz global / No cotiza) */}
                        {(liveMercadoById.get(empresa.empresa_id) ?? item.mercado) && (
                          <CompanyMarketCard
                            mercado={(liveMercadoById.get(empresa.empresa_id) ?? item.mercado)!}
                            tiposCambio={tiposCambio}
                            dolarCasa={dolarCasa}
                          />
                        )}
                      </div>

                      {/* Pie de procedencia auditable */}
                      <div className="mt-6 border-t border-rule pt-4 text-[13px] text-ink-muted">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-react">
                            <ShieldCheck className="h-4 w-4" />
                            <span>Confianza {empresa.procedencia.confianza}</span>
                          </span>
                          <span className="tabular-nums">
                            Año {empresa.procedencia.anio} · Descarga{' '}
                            {empresa.procedencia.fecha_descarga}
                          </span>
                        </div>
                        <p className="mt-1.5">
                          Fuente:{' '}
                          <a
                            href={empresa.procedencia.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-cobalt hover:underline"
                          >
                            {empresa.procedencia.fuente} ↗
                          </a>
                        </p>
                        <p className="mt-1">Cita: {empresa.procedencia.cita_ubicacion}</p>
                        <p className="mt-1 tabular-nums" title={empresa.procedencia.hash}>
                          Hash: <code className="bg-stone-subtle px-1 py-0.5 text-ink">{empresa.procedencia.hash.slice(0, 23)}...</code>
                        </p>
                      </div>
                    </div>

                    {/* Columna derecha: tabla/lista de plantas georreferenciadas o rol societario multi-CUIT */}
                    <div className="p-6 lg:col-span-7">
                      {plantas.length > 0 ? (
                        <>
                          <div className="flex items-center justify-between gap-2 border-b border-rule pb-3">
                            <div className="flex items-center gap-2 text-[14px] font-medium text-ink">
                              <Building2 className="h-4 w-4 text-ink-muted" />
                              <span>Plantas e instalaciones verificadas ({plantas.length})</span>
                            </div>
                            <span className="text-[13px] text-ink-muted">
                              Click en ubicación para ver modelo 3D en mapa
                            </span>
                          </div>

                          <div className="mt-4 divide-y divide-rule">
                            {plantas.map((pl) => {
                              const estadoMeta = ESTADO_PLANTA_META[pl.estado_operativo];
                              const mapHref = pl.departamento
                                ? `/?provincia=${pl.provincia.provincia_id}&departamento=${pl.departamento.departamento_id}#mapa`
                                : `/?provincia=${pl.provincia.provincia_id}#mapa`;

                              return (
                                <div key={pl.planta_id} className="py-4 first:pt-0 last:pb-0">
                                  <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                      <h3 className="font-display text-[15px] font-medium leading-snug tracking-[-0.01em] text-ink">{pl.nombre}</h3>
                                      <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
                                        {pl.localidad}
                                        {pl.departamento ? `, Depto. ${pl.departamento.nombre}` : ''},{' '}
                                        {pl.provincia.nombre} ({pl.lat.toFixed(3)}, {pl.lon.toFixed(3)})
                                      </p>
                                    </div>

                                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
                                      <span className={`h-2 w-2 rounded-full ${estadoMeta.dotClass}`} />
                                      <span>{estadoMeta.label}</span>
                                    </span>
                                  </div>

                                  <dl className="mt-3 grid gap-3 bg-stone-bg p-3.5 text-[13px] sm:grid-cols-3 tabular-nums">
                                    <div>
                                      <dt className="text-ink-muted">Cadena / producto</dt>
                                      <dd className="mt-0.5 font-medium text-ink">
                                        {pl.producto.nombre}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-ink-muted">Capacidad declarada</dt>
                                      <dd
                                        className={`mt-0.5 font-medium ${
                                          pl.capacidad.estado === 'dato'
                                            ? 'text-cobalt'
                                            : 'text-ink-muted'
                                        }`}
                                      >
                                        {pl.capacidad.estado === 'dato'
                                          ? `${pl.capacidad.valor.toLocaleString('es-AR')} ${pl.capacidad.unidad}`
                                          : 'Sin datos'}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-ink-muted">Año y verificación</dt>
                                      <dd className="mt-0.5 font-medium text-ink">
                                        {pl.procedencia.anio} · Confianza {pl.procedencia.confianza}
                                      </dd>
                                    </div>
                                  </dl>

                                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                                    <span className="text-ink-muted">
                                      Cita: {pl.procedencia.cita_ubicacion}
                                    </span>
                                    <div className="flex items-center gap-4">
                                      <a
                                        href={mapHref}
                                        className="inline-flex items-center gap-1 font-medium text-ink transition-colors duration-150 hover:text-cobalt"
                                      >
                                        <MapPin className="h-3.5 w-3.5" />
                                        <span>Ver en mapa</span>
                                      </a>
                                      <a
                                        href={`/productos/${pl.producto.producto_id}#diagrama`}
                                        className="inline-flex items-center gap-1 font-medium text-cobalt hover:underline"
                                      >
                                        <span>Proceso</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="flex h-full flex-col justify-between border border-rule bg-stone-bg p-5">
                          <div>
                            <p className="text-[12.5px] font-medium text-ink-muted">
                              Sociedad vinculada / multi-CUIT sin planta química asignada en mapa
                            </p>
                            <h3 className="mt-1 font-display text-[16px] font-medium text-ink">
                              {ROL_SOCIETARIO_LABEL[empresa.rol_societario]}
                            </h3>
                            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                              Registra{' '}
                              <strong className="font-medium text-ink tabular-nums">
                                {item.vinculosB2BCount}
                              </strong>{' '}
                              {item.vinculosB2BCount === 1
                                ? 'vínculo B2B público auditado'
                                : 'vínculos B2B públicos auditados'}
                              {item.empresaMatrizNombre
                                ? ` bajo participación vinculada a ${item.empresaMatrizNombre}.`
                                : '.'}
                            </p>
                          </div>
                          <div className="mt-4 border-t border-rule pt-3">
                            <a
                              href={`/empresas/${empresa.empresa_id}`}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt hover:underline"
                            >
                              <span>Ver red societaria y vínculos B2B</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="border border-rule bg-stone-surface px-6 py-12 text-center">
            <p className="text-[16px] font-medium text-ink">
              No hay empresas que coincidan con los filtros seleccionados.
            </p>
            <p className="mt-1.5 text-[14px] text-ink-muted">
              Solo mostramos empresas con plantas verificadas en fuentes oficiales o memorias
              auditadas.
            </p>
            <button
              type="button"
              onClick={() => {
                setScopeFilter('todas');
                setSelectedProductId(null);
                setSelectedCapital('todos');
                setQuery('');
              }}
              className="mt-4 cursor-pointer bg-ink px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-cobalt"
            >
              Ver todas las sociedades ({empresas.length})
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
