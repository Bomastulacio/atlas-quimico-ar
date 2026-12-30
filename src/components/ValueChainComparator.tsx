import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ChevronDown,
  Globe,
  Lock,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from './AtlasIcons';
import type {
  CadenaValorTransversalData,
  ComparadorEmpresaResumen,
  ComparadorProductoItem,
  ComparadorProvinciaItem,
} from '@/data';
import type {
  DolarSelector,
  MercadoSnapshot,
  TipoCambioRegistro,
} from '@/schemas';
import { computeValuationArsUsd, formatMarketCap } from '@/lib/marketValuation';
import { useLiveMarket } from '@/lib/useLiveMarket';
import { buildProductPlantUrl } from '@/lib/productLinks';
import { CompanyLogo } from './CompanyLogo';
import { ProductIcon } from './ProductIcon';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag } from './ProvinceFlag';
import { ValueChainFlowMap } from './ValueChainFlowMap';

interface ValueChainComparatorProps {
  productos: ComparadorProductoItem[];
  provincias: ComparadorProvinciaItem[];
  cadenaValor: CadenaValorTransversalData;
  mercadoSnapshot: MercadoSnapshot;
}

type CompareMode = 'productos' | 'provincias';
type ComparatorView = 'comparador' | 'encadenamientos';

const SPRING_TAB = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.28,
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SLOT_THEMES = [
  {
    letter: 'A',
    hex: '#0E6BA8',
    softBg: 'bg-[#EEF6FD]',
    border: 'border-cobalt/35',
    text: 'text-cobalt',
    badge: 'bg-cobalt text-white',
    bar: 'bg-cobalt',
  },
  {
    letter: 'B',
    hex: '#0D8A6A',
    softBg: 'bg-[#EDF8F4]',
    border: 'border-emerald-react/35',
    text: 'text-emerald-react',
    badge: 'bg-emerald-react text-white',
    bar: 'bg-emerald-react',
  },
  {
    letter: 'C',
    hex: '#D95D24',
    softBg: 'bg-[#FDF2EC]',
    border: 'border-ochre-metal/35',
    text: 'text-ochre-metal',
    badge: 'bg-ochre-metal text-white',
    bar: 'bg-ochre-metal',
  },
] as const;

const CATEGORIA_LABEL: Record<string, string> = {
  metalurgia: 'Metalurgia',
  mineria_quimica: 'Minería química',
  fertilizantes: 'Fertilizantes',
  agroindustria: 'Agroindustria',
  petroquimica: 'Petroquímica',
  bioenergia: 'Bioenergía',
};

const REGION_ORDER = ['Todas', 'Pampeana', 'Patagonia', 'NOA', 'Centro', 'NEA', 'Cuyo'] as const;

const DOLAR_LABELS: Record<DolarSelector, string> = {
  contadoconliqui: 'CCL',
  bolsa: 'MEP',
  oficial: 'Oficial',
};

const PRODUCT_PRESETS: Array<{ label: string; ids: string[] }> = [
  { label: 'Aluminio · Litio · Soja', ids: ['aluminio', 'litio', 'soja'] },
  { label: 'Gas: Urea · Petroquímica · Metanol', ids: ['urea', 'petroquimica', 'metanol'] },
  { label: 'Up-River: Soja · Biodiésel', ids: ['soja', 'biodiesel'] },
  { label: 'Acero · Galvanizado · Aluminio', ids: ['siderurgia-acero', 'galvanizado-caliente', 'aluminio'] },
  { label: 'Salares: Sal · Soda Solvay · Litio', ids: ['sal-industrial', 'soda-solvay', 'litio'] },
  { label: 'Alimentos: Lácteos · Azúcar · Yerba y té', ids: ['lacteos-leche-polvo', 'azucar-cana-cogeneracion', 'yerba-mate-te'] },
];

const PROVINCE_PRESETS: Array<{ label: string; ids: string[] }> = [
  { label: 'Buenos Aires · Santa Fe · Neuquén', ids: ['06', '82', '58'] },
  { label: 'Triángulo del Litio (Jujuy · Catamarca · Salta)', ids: ['38', '10', '66'] },
  { label: 'Patagonia (Chubut · Santa Cruz · Río Negro)', ids: ['26', '78', '62'] },
  { label: 'NEA (Misiones · Chaco · Corrientes)', ids: ['54', '22', '18'] },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatProduccionValue(item: ComparadorProductoItem): {
  principal: string;
  detalle: string;
} {
  const reg = item.ultimoProduccion;
  if (!reg) return { principal: 'Sin datos', detalle: 'Sin serie cargada' };
  if (reg.medicion.estado === 'sin_datos') {
    return {
      principal: 'Sin datos',
      detalle: `Declarado sin cifra pública (${reg.anio})`,
    };
  }
  const v = reg.medicion.valor;
  const cleanUnit = reg.medicion.unidad.trim();
  const displayUnit = cleanUnit.replace(/\bm3\b/gi, 'm³');
  const isTonnes = /^t(\b|\/|\s|$)|^tonelada/i.test(cleanUnit);
  const formatted =
    isTonnes && v >= 1_000_000
      ? `${(v / 1_000_000).toLocaleString('es-AR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} Mt`
      : `${Math.round(v).toLocaleString('es-AR')} ${displayUnit}`;

  return {
    principal: formatted,
    detalle: `${reg.anio} · ${reg.procedencia.fuente.slice(0, 52)}${
      reg.procedencia.fuente.length > 52 ? '…' : ''
    }`,
  };
}

function formatUsdMillion(val: number): string {
  return `USD ${val.toLocaleString('es-AR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} M`;
}

function renderMarketList(
  empresas: ComparadorEmpresaResumen[],
  tiposCambio: TipoCambioRegistro[],
  dolarCasa: DolarSelector
) {
  if (empresas.length === 0) {
    return <p className="text-[13px] text-ink-muted">Sin empresas registradas</p>;
  }

  return (
    <div className="space-y-2.5">
      {empresas.slice(0, 5).map((emp) => {
        const m = emp.mercado;
        if (!m || m.tipo_cotizacion === 'no_cotiza') {
          return (
            <div
              key={emp.empresa_id}
              className="flex items-start gap-2.5 border-t border-rule/80 pt-2 first:border-t-0 first:pt-0"
            >
              <CompanyLogo
                empresaId={emp.empresa_id}
                empresaNombre={emp.razon_social}
                size="xs"
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <a
                  href={`/empresas/${emp.empresa_id}`}
                  className="block truncate text-[13px] font-medium text-ink hover:text-cobalt hover:underline"
                >
                  {emp.razon_social}
                </a>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-ink-muted">
                  <Lock className="h-3 w-3 shrink-0" />
                  <span>No cotiza en bolsa</span>
                </p>
              </div>
            </div>
          );
        }

        const val = computeValuationArsUsd(m, tiposCambio, dolarCasa);
        const isGlobal = m.tipo_cotizacion === 'matriz_global';

        return (
          <div
            key={emp.empresa_id}
            className="flex items-start gap-2.5 border-t border-rule/80 pt-2 first:border-t-0 first:pt-0"
          >
            <CompanyLogo
              empresaId={emp.empresa_id}
              empresaNombre={emp.razon_social}
              size="xs"
              className="mt-0.5"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <a
                  href={`/empresas/${emp.empresa_id}`}
                  className="truncate text-[13px] font-medium text-ink hover:text-cobalt hover:underline"
                >
                  {emp.razon_social}
                </a>
                {m.bolsa && m.ticker && (
                  <span className="shrink-0 text-[11px] font-medium text-ink-muted tabular-nums">
                    {m.bolsa} · {m.ticker}
                  </span>
                )}
              </div>
              {isGlobal && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  <Globe className="h-3 w-3 shrink-0" />
                  <span>Matriz global ({m.entidad_cotizante})</span>
                </p>
              )}
              {val ? (
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[12px] tabular-nums">
                  <span className="font-medium text-cobalt">
                    {formatMarketCap(val.marketCapUsd, 'USD')} ({DOLAR_LABELS[dolarCasa]})
                  </span>
                  <span className="text-[11.5px] text-ink-muted">
                    {formatMarketCap(val.marketCapArs, 'ARS')}
                  </span>
                </div>
              ) : (
                <p className="mt-0.5 text-[12px] text-ink-muted">Sin datos de capitalización</p>
              )}
            </div>
          </div>
        );
      })}
      {empresas.length > 5 && (
        <p className="border-t border-rule/80 pt-2 text-[11.5px] text-ink-muted tabular-nums">
          +{empresas.length - 5} operadoras adicionales en las fichas provinciales
        </p>
      )}
    </div>
  );
}

export function ValueChainComparator({
  productos,
  provincias,
  cadenaValor,
  mercadoSnapshot,
}: ValueChainComparatorProps) {
  const [activeView, setActiveView] = useState<ComparatorView>('comparador');
  const [mode, setMode] = useState<CompareMode>('productos');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([
    'aluminio',
    'litio',
    'soja',
  ]);
  const [selectedProvinceIds, setSelectedProvinceIds] = useState<string[]>(['06', '82', '58']);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerCategory, setPickerCategory] = useState<string>('todas');
  const [pickerRegion, setPickerRegion] = useState<string>('Todas');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncHash = () => {
      if (window.location.hash === '#cadena-de-valor') {
        setActiveView('encadenamientos');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const comparatorSectionRef = useRef<HTMLDivElement | null>(null);
  const {
    dolarCasa,
    setDolarCasa,
    tiposCambio,
    empresasMercado,
    mode: marketMode,
    isRefreshing,
    lastUpdatedIso,
    refreshNow,
  } = useLiveMarket(mercadoSnapshot);
  const activeTc = tiposCambio.find((tc) => tc.casa === dolarCasa) ?? tiposCambio[0];

  const liveMercadoByEmp = useMemo(
    () => new Map(empresasMercado.map((m) => [m.empresa_id, m])),
    [empresasMercado]
  );

  const productosWithLiveMarket = useMemo(
    () =>
      productos.map((item) => ({
        ...item,
        empresas: item.empresas.map((e) => ({
          ...e,
          mercado: liveMercadoByEmp.get(e.empresa_id) ?? e.mercado,
        })),
      })),
    [productos, liveMercadoByEmp]
  );

  const provinciasWithLiveMarket = useMemo(
    () =>
      provincias.map((item) => ({
        ...item,
        empresas: item.empresas.map((e) => ({
          ...e,
          mercado: liveMercadoByEmp.get(e.empresa_id) ?? e.mercado,
        })),
      })),
    [provincias, liveMercadoByEmp]
  );

  const selectedProducts = useMemo(
    () =>
      selectedProductIds
        .map((id) => productosWithLiveMarket.find((p) => p.producto.producto_id === id))
        .filter((p): p is ComparadorProductoItem => Boolean(p)),
    [selectedProductIds, productosWithLiveMarket]
  );

  const selectedProvinces = useMemo(
    () =>
      selectedProvinceIds
        .map((id) => provinciasWithLiveMarket.find((p) => p.provincia.provincia_id === id))
        .filter((p): p is ComparadorProvinciaItem => Boolean(p)),
    [selectedProvinceIds, provinciasWithLiveMarket]
  );

  const maxComexScaleUsd = useMemo(() => {
    let maxVal = 1;
    for (const p of selectedProducts) {
      const c = p.ultimoComexUsd;
      if (!c) continue;
      if (c.exportacion.estado === 'dato') maxVal = Math.max(maxVal, Math.abs(c.exportacion.valor));
      if (c.importacion.estado === 'dato') maxVal = Math.max(maxVal, Math.abs(c.importacion.valor));
      if (c.saldo_comercial.estado === 'dato')
        maxVal = Math.max(maxVal, Math.abs(c.saldo_comercial.valor));
    }
    return maxVal;
  }, [selectedProducts]);

  // Síntesis automática del cruce: MODO PRODUCTOS
  const productCrossInsights = useMemo(() => {
    // 1. Líder de balanza / exportación
    const withSaldo = selectedProducts
      .map((item, idx) => ({
        item,
        idx,
        saldo:
          item.ultimoComexUsd?.saldo_comercial.estado === 'dato'
            ? item.ultimoComexUsd.saldo_comercial.valor
            : null,
        exp:
          item.ultimoComexUsd?.exportacion.estado === 'dato'
            ? item.ultimoComexUsd.exportacion.valor
            : null,
        anio: item.ultimoComexUsd?.anio ?? null,
      }))
      .filter((x) => x.saldo !== null || x.exp !== null);

    let comexTitle = 'Sin series de comercio exterior';
    let comexDetail = 'Las cadenas seleccionadas no declaran saldo USD en el mismo corte.';
    let comexPositive: boolean | null = null;
    if (withSaldo.length > 0) {
      const sorted = [...withSaldo].sort(
        (a, b) => (b.saldo ?? b.exp ?? -Infinity) - (a.saldo ?? a.exp ?? -Infinity)
      );
      const leader = sorted[0];
      const runner = sorted[1];
      if (leader.saldo !== null) {
        comexTitle =
          leader.saldo >= 0
            ? `${leader.item.producto.nombre} lidera el saldo (+${formatUsdMillion(leader.saldo)})`
            : `${leader.item.producto.nombre} registra el menor déficit (${formatUsdMillion(leader.saldo)})`;
        comexPositive = leader.saldo >= 0;
        if (runner && runner.saldo !== null) {
          const diff = leader.saldo - runner.saldo;
          comexDetail = `Supera por ${formatUsdMillion(Math.abs(diff))} a ${runner.item.producto.nombre} (${leader.anio ?? ''}).`;
        } else {
          comexDetail = `Dato comercial oficial ${leader.anio ?? ''} (NCM ${leader.item.ultimoComexUsd?.ncm_codigo ?? ''}).`;
        }
      } else if (leader.exp !== null) {
        comexTitle = `${leader.item.producto.nombre} lidera exportación (${formatUsdMillion(leader.exp)})`;
        comexPositive = true;
        comexDetail = `Registro comercial oficial ${leader.anio ?? ''}.`;
      }
    }

    // 2. Coincidencia territorial (provincias en común)
    const provCount = new Map<string, { nombre: string; provincia_id: string; count: number }>();
    for (const p of selectedProducts) {
      for (const pr of p.provincias) {
        const curr = provCount.get(pr.provincia_id);
        if (curr) curr.count += 1;
        else provCount.set(pr.provincia_id, { nombre: pr.nombre, provincia_id: pr.provincia_id, count: 1 });
      }
    }
    const sharedProvs = [...provCount.values()].filter((v) => v.count >= 2);
    const totalPlantas = selectedProducts.reduce((acc, p) => acc + p.plantasCount, 0);

    // 3. Relación en cadena de valor transversal
    const selectedSet = new Set(selectedProducts.map((p) => p.producto.producto_id));
    let directLink: { fromName: string; toName: string; troncoTitulo: string } | null = null;
    let sharedTronco: { troncoTitulo: string; count: number } | null = null;

    for (const tronco of cadenaValor.troncos) {
      const inTronco = tronco.productoIds.filter((id) => selectedSet.has(id));
      if (inTronco.length >= 2) {
        sharedTronco = { troncoTitulo: tronco.titulo, count: inTronco.length };
      }
      for (const v of tronco.vinculos) {
        if (
          v.tipo === 'encadenamiento_aguas_abajo' &&
          v.desdeProductoId &&
          selectedSet.has(v.desdeProductoId) &&
          selectedSet.has(v.haciaProductoId)
        ) {
          const fromP = productos.find((p) => p.producto.producto_id === v.desdeProductoId);
          const toP = productos.find((p) => p.producto.producto_id === v.haciaProductoId);
          directLink = {
            fromName: fromP?.producto.nombre ?? v.desdeProductoId,
            toName: toP?.producto.nombre ?? v.haciaProductoId,
            troncoTitulo: tronco.titulo,
          };
          break;
        }
      }
      if (directLink) break;
    }

    return {
      comexTitle,
      comexDetail,
      comexPositive,
      sharedProvs,
      totalPlantas,
      uniqueProvsCount: provCount.size,
      directLink,
      sharedTronco,
    };
  }, [selectedProducts, cadenaValor.troncos, productos]);

  // Síntesis automática + matriz de intersección: MODO PROVINCIAS
  const provinceCrossInsights = useMemo(() => {
    const chainMap = new Map<
      string,
      {
        producto_id: string;
        nombre: string;
        icono_id: string;
        slotIndices: number[];
      }
    >();

    selectedProvinces.forEach((prov, slotIdx) => {
      const chains = prov.dominante ? [prov.dominante, ...prov.secundarios] : [];
      for (const c of chains) {
        const curr = chainMap.get(c.producto_id);
        if (curr) {
          if (!curr.slotIndices.includes(slotIdx)) curr.slotIndices.push(slotIdx);
        } else {
          chainMap.set(c.producto_id, {
            producto_id: c.producto_id,
            nombre: c.nombre,
            icono_id: c.icono_id,
            slotIndices: [slotIdx],
          });
        }
      }
    });

    const allChainsMatrix = [...chainMap.values()].sort((a, b) => {
      if (b.slotIndices.length !== a.slotIndices.length) {
        return b.slotIndices.length - a.slotIndices.length;
      }
      return a.nombre.localeCompare(b.nombre, 'es');
    });

    const sharedChains = allChainsMatrix.filter((c) => c.slotIndices.length >= 2);
    const maxPlants = Math.max(1, ...selectedProvinces.map((p) => p.plantas.length));
    const maxDepts = Math.max(1, ...selectedProvinces.map((p) => p.departamentosConfiables.length));
    const maxChains = Math.max(
      1,
      ...selectedProvinces.map((p) => (p.dominante ? 1 + p.secundarios.length : 0))
    );

    const plantsLeader = [...selectedProvinces].sort((a, b) => b.plantas.length - a.plantas.length)[0];

    return {
      allChainsMatrix,
      sharedChains,
      maxPlants,
      maxDepts,
      maxChains,
      plantsLeader,
    };
  }, [selectedProvinces]);

  // Catálogo pre-normalizado una sola vez para filtrar sin recomputar NFD en cada tecla
  const normalizedPickerProducts = useMemo(
    () =>
      productosWithLiveMarket.map((item) => ({
        item,
        haystack: normalizeText(
          `${item.producto.nombre} ${item.producto.formula_quimica ?? ''} ${item.provincias
            .map((p) => p.nombre)
            .join(' ')}`
        ),
      })),
    [productosWithLiveMarket]
  );

  const normalizedPickerProvinces = useMemo(
    () =>
      provinciasWithLiveMarket.map((item) => {
        const chains = item.dominante ? [item.dominante, ...item.secundarios] : [];
        return {
          item,
          haystack: normalizeText(
            `${item.provincia.nombre} ${item.provincia.region} ${chains.map((c) => c.nombre).join(' ')}`
          ),
        };
      }),
    [provinciasWithLiveMarket]
  );

  const filteredPickerProducts = useMemo(() => {
    const q = normalizeText(pickerQuery.trim());
    return normalizedPickerProducts
      .filter(({ item, haystack }) => {
        if (pickerCategory !== 'todas' && item.producto.categoria !== pickerCategory) return false;
        if (!q) return true;
        return haystack.includes(q);
      })
      .map(({ item }) => item);
  }, [normalizedPickerProducts, pickerCategory, pickerQuery]);

  const filteredPickerProvinces = useMemo(() => {
    const q = normalizeText(pickerQuery.trim());
    return normalizedPickerProvinces
      .filter(({ item, haystack }) => {
        if (pickerRegion !== 'Todas' && item.provincia.region !== pickerRegion) return false;
        if (!q) return true;
        return haystack.includes(q);
      })
      .map(({ item }) => item);
  }, [normalizedPickerProvinces, pickerRegion, pickerQuery]);

  const toggleProduct = (id: string) => {
    setSelectedProductIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const toggleProvince = (id: string) => {
    setSelectedProvinceIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleCompareTronco = (ids: string[]) => {
    if (ids.length >= 2) {
      setActiveView('comparador');
      setMode('productos');
      setSelectedProductIds(ids.slice(0, 3));
      setPickerOpen(false);
      requestAnimationFrame(() => {
        comparatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const activeCount = mode === 'productos' ? selectedProducts.length : selectedProvinces.length;
  const matrixColsClass =
    activeCount === 2 ? 'md:grid-cols-[190px_1fr_1fr]' : 'md:grid-cols-[180px_1fr_1fr_1fr]';

  return (
    <MotionConfig reducedMotion="user">
      <div ref={comparatorSectionRef} className="scroll-mt-24 space-y-6">
        {/* Selector principal estilo glass: una sola herramienta enfocada por vez */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Secciones del comparador"
            className="atlas-glass-track grid w-full grid-cols-2 gap-1 rounded-[13px] p-1 sm:inline-flex sm:w-auto"
          >
            {(
              [
                { id: 'comparador', label: 'Comparador lado a lado', mobileLabel: 'Comparador' },
                {
                  id: 'encadenamientos',
                  label: 'Mapa de encadenamientos',
                  mobileLabel: 'Encadenamientos',
                  count: cadenaValor.troncos.length,
                },
              ] as const
            ).map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveView(tab.id)}
                  className={`relative flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-2 text-[13px] font-medium transition-colors duration-150 tabular-nums sm:px-4 sm:text-[13.5px] ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="comparar-workspace-tab"
                      transition={SPRING_TAB}
                      className="absolute inset-0 rounded-[10px] bg-white shadow-[0_2px_10px_-3px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
                    />
                  )}
                  <span className="relative z-10 sm:hidden">{tab.mobileLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                  {'count' in tab && (
                    <span
                      className={`relative z-10 text-[12px] ${
                        active ? 'text-cobalt' : 'text-ink-muted/80'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeView === 'comparador' && (
            <div
              role="tablist"
              aria-label="Modo de comparación"
              className="atlas-glass-track inline-flex rounded-[11px] p-0.5 text-[12.5px]"
            >
              {(
                [
                  { id: 'productos', label: 'Productos' },
                  { id: 'provincias', label: 'Provincias' },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(tab.id);
                      setPickerQuery('');
                    }}
                    className={`relative cursor-pointer rounded-[9px] px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                      active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="compare-mode-pill"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-[9px] bg-white shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* BLOQUE 1: Comparador lado a lado */}
        {activeView === 'comparador' && (
        <section id="comparador" className="space-y-6">
          {/* Mesa de comparación glass: Slots A / B / C + Presets + Selector desplegable */}
          <div className="atlas-map-glass-pill overflow-hidden rounded-[18px]">
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-medium text-ink-muted">En comparación:</span>
                  {mode === 'productos'
                    ? selectedProducts.map((item, idx) => {
                        const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                        return (
                          <span
                            key={item.producto.producto_id}
                            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[13px] font-medium text-ink ${slot.softBg} ${slot.border}`}
                          >
                            <span
                              className={`inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10.5px] font-semibold ${slot.badge}`}
                            >
                              {slot.letter}
                            </span>
                            <ProductSpecimen
                              productoId={item.producto.producto_id}
                              size="sm"
                              fallbackIconId={item.producto.icono_id}
                              className="!h-5 !w-5 !rounded-xs"
                            />
                            <span>{item.producto.nombre}</span>
                            {selectedProducts.length > 2 && (
                              <button
                                type="button"
                                onClick={() => toggleProduct(item.producto.producto_id)}
                                aria-label={`Quitar ${item.producto.nombre} del comparador`}
                                className="-mr-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-white/70 hover:text-ink sm:h-7 sm:w-7"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </span>
                        );
                      })
                    : selectedProvinces.map((item, idx) => {
                        const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                        return (
                          <span
                            key={item.provincia.provincia_id}
                            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[13px] font-medium text-ink ${slot.softBg} ${slot.border}`}
                          >
                            <span
                              className={`inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10.5px] font-semibold ${slot.badge}`}
                            >
                              {slot.letter}
                            </span>
                            <ProvinceFlag
                              provinciaId={item.provincia.provincia_id}
                              size="xs"
                              decorative
                            />
                            <span>{item.provincia.nombre}</span>
                            {selectedProvinces.length > 2 && (
                              <button
                                type="button"
                                onClick={() => toggleProvince(item.provincia.provincia_id)}
                                aria-label={`Quitar ${item.provincia.nombre} del comparador`}
                                className="-mr-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-white/70 hover:text-ink sm:h-7 sm:w-7"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </span>
                        );
                      })}
                </div>

                <button
                  type="button"
                  onClick={() => setPickerOpen((v) => !v)}
                  aria-expanded={pickerOpen}
                  className={`bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-150 ${
                    pickerOpen
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-rule bg-[#F6FAFE] text-ink hover:border-cobalt hover:text-cobalt'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>
                    {pickerOpen
                      ? 'Ocultar catálogo'
                      : mode === 'productos'
                        ? `Elegir cadenas (${productos.length})`
                        : `Elegir provincias (${provincias.length})`}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      pickerOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Presets rápidos en 1 click (fila deslizable en móvil para mostrar la tabla sin apilar 4 filas) */}
              <div className="atlas-no-scrollbar mt-3.5 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-rule/75 pb-0.5 pt-3 text-[12px] sm:flex-wrap sm:overflow-visible sm:pb-0">
                <span className="mr-1 shrink-0 text-ink-muted">Cruces sugeridos:</span>
                {(mode === 'productos' ? PRODUCT_PRESETS : PROVINCE_PRESETS).map((preset) => {
                  const currentIds =
                    mode === 'productos' ? selectedProductIds : selectedProvinceIds;
                  const isActivePreset =
                    preset.ids.length === currentIds.length &&
                    preset.ids.every((id, i) => currentIds[i] === id);
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        if (mode === 'productos') setSelectedProductIds(preset.ids);
                        else setSelectedProvinceIds(preset.ids);
                      }}
                      className={`bencho-press inline-flex min-h-[34px] shrink-0 cursor-pointer items-center rounded-full border px-3 py-1 transition-colors duration-150 sm:min-h-0 sm:px-2.5 sm:py-0.5 ${
                        isActivePreset
                          ? 'border-cobalt/45 bg-[#EBF4FC] font-medium text-cobalt'
                          : 'border-rule bg-[#FAFBFD] text-ink-muted hover:border-cobalt/50 hover:text-ink'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector desplegable con búsqueda y filtros de rubro/región */}
            <AnimatePresence initial={false}>
              {pickerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="border-t border-rule bg-[#FAFBFD] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-[240px] flex-1 max-w-sm">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cobalt/70" />
                      <input
                        type="search"
                        value={pickerQuery}
                        onChange={(e) => setPickerQuery(e.target.value)}
                        placeholder={
                          mode === 'productos'
                            ? 'Filtrar por cadena, fórmula o provincia...'
                            : 'Filtrar por provincia, región o cadena...'
                        }
                        className="w-full rounded-md border border-rule bg-white py-1.5 pl-8 pr-8 text-[13px] text-ink placeholder:text-ink-muted focus:border-cobalt focus:outline-none"
                      />
                      {pickerQuery && (
                        <button
                          type="button"
                          onClick={() => setPickerQuery('')}
                          aria-label="Limpiar filtro"
                          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {mode === 'productos' ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['todas', ...Object.keys(CATEGORIA_LABEL)] as string[]).map((cat) => {
                          const active = pickerCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setPickerCategory(cat)}
                              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
                                active
                                  ? 'border-cobalt bg-cobalt text-white'
                                  : 'border-rule bg-white text-ink-muted hover:border-cobalt/50 hover:text-ink'
                              }`}
                            >
                              {cat === 'todas' ? 'Todos los rubros' : CATEGORIA_LABEL[cat]}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {REGION_ORDER.map((reg) => {
                          const active = pickerRegion === reg;
                          return (
                            <button
                              key={reg}
                              type="button"
                              onClick={() => setPickerRegion(reg)}
                              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
                                active
                                  ? 'border-cobalt bg-cobalt text-white'
                                  : 'border-rule bg-white text-ink-muted hover:border-cobalt/50 hover:text-ink'
                              }`}
                            >
                              {reg}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-[12px] text-ink-muted">
                    Seleccioná entre 2 y 3 elementos. Si ya hay 3 activos, el nuevo reemplaza al
                    primero.
                  </p>

                  {mode === 'productos' ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {filteredPickerProducts.map((item) => {
                        const slotIdx = selectedProductIds.indexOf(item.producto.producto_id);
                        const active = slotIdx >= 0;
                        const slot = active ? SLOT_THEMES[slotIdx] : null;
                        return (
                          <button
                            key={item.producto.producto_id}
                            type="button"
                            onClick={() => toggleProduct(item.producto.producto_id)}
                            aria-pressed={active}
                            className={`bencho-press inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-150 ${
                              active && slot
                                ? `${slot.border} ${slot.softBg} text-ink`
                                : 'border-rule bg-white text-ink hover:border-cobalt/55'
                            }`}
                          >
                            {active && slot ? (
                              <span
                                className={`inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10px] font-semibold ${slot.badge}`}
                              >
                                {slot.letter}
                              </span>
                            ) : (
                              <ProductIcon iconId={item.producto.icono_id} size={14} />
                            )}
                            <span>{item.producto.nombre}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {filteredPickerProvinces.map((item) => {
                        const slotIdx = selectedProvinceIds.indexOf(item.provincia.provincia_id);
                        const active = slotIdx >= 0;
                        const slot = active ? SLOT_THEMES[slotIdx] : null;
                        return (
                          <button
                            key={item.provincia.provincia_id}
                            type="button"
                            onClick={() => toggleProvince(item.provincia.provincia_id)}
                            aria-pressed={active}
                            className={`bencho-press inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-150 ${
                              active && slot
                                ? `${slot.border} ${slot.softBg} text-ink`
                                : 'border-rule bg-white text-ink hover:border-cobalt/55'
                            }`}
                          >
                            {active && slot && (
                              <span
                                className={`inline-flex h-4 w-4 items-center justify-center rounded-sm text-[10px] font-semibold ${slot.badge}`}
                              >
                                {slot.letter}
                              </span>
                            )}
                            <ProvinceFlag
                              provinciaId={item.provincia.provincia_id}
                              size="xs"
                              decorative
                            />
                            <span>{item.provincia.nombre}</span>
                            <span className="text-[11px] font-normal text-ink-muted tabular-nums">
                              ({item.plantas.length})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* CONTENIDO SEGÚN MODO con transición suave */}
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'productos' ? (
              <motion.div
                key={`mode-productos-${selectedProductIds.join('-')}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="space-y-6"
              >
                {/* 1. Síntesis editorial unificada del cruce (sin 3 cajas con eyebrows en mayúsculas) */}
                <div className="grid divide-y divide-rule/75 rounded-[18px] border border-white/85 bg-white/85 shadow-[0_0_0_1px_rgba(12,29,51,0.07)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  <div className="p-4 sm:px-5">
                    <p className="text-[12px] font-medium text-ink-muted">Balanza exterior</p>
                    <p
                      className={`mt-1 text-[14px] font-medium leading-snug tabular-nums ${
                        productCrossInsights.comexPositive === false
                          ? 'text-signal-red'
                          : 'text-ink'
                      }`}
                    >
                      {productCrossInsights.comexTitle}
                    </p>
                    <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
                      {productCrossInsights.comexDetail}
                    </p>
                  </div>

                  <div className="p-4 sm:px-5">
                    <p className="text-[12px] font-medium text-ink-muted">Cruce territorial</p>
                    {productCrossInsights.sharedProvs.length > 0 ? (
                      <>
                        <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
                          Coinciden en{' '}
                          {productCrossInsights.sharedProvs.map((p) => p.nombre).join(' y ')}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-muted tabular-nums">
                          {productCrossInsights.sharedProvs.slice(0, 3).map((p) => (
                            <span key={p.provincia_id} className="inline-flex items-center gap-1">
                              <ProvinceFlag provinciaId={p.provincia_id} size="xs" decorative />
                              <span>{p.nombre}</span>
                            </span>
                          ))}
                          <span>· {productCrossInsights.totalPlantas} plantas en total</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
                          Operan en jurisdicciones distintas
                        </p>
                        <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
                          {productCrossInsights.uniqueProvsCount} provincias involucradas ·{' '}
                          {productCrossInsights.totalPlantas} plantas relevadas
                        </p>
                      </>
                    )}
                  </div>

                  <div className="p-4 sm:px-5">
                    <p className="text-[12px] font-medium text-ink-muted">Relación productiva</p>
                    {productCrossInsights.directLink ? (
                      <>
                        <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
                          {productCrossInsights.directLink.fromName} abastece a{' '}
                          {productCrossInsights.directLink.toName}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveView('encadenamientos')}
                          className="mt-1 cursor-pointer text-[12.5px] font-medium text-cobalt hover:underline"
                        >
                          Ver en {productCrossInsights.directLink.troncoTitulo}
                        </button>
                      </>
                    ) : productCrossInsights.sharedTronco ? (
                      <>
                        <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
                          Comparten insumo en {productCrossInsights.sharedTronco.troncoTitulo}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveView('encadenamientos')}
                          className="mt-1 cursor-pointer text-[12.5px] font-medium text-cobalt hover:underline"
                        >
                          Explorar tronco común
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-[14px] font-medium leading-snug text-ink">
                          Cadenas de troncos independientes
                        </p>
                        <p className="mt-1 text-[12.5px] text-ink-muted">
                          Contraste directo de balanza comercial, energía y escala.
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Gráfico comparado directo de Balanza Comercial en USD */}
                <div className="rounded-[18px] border border-white/85 bg-white/85 p-5 shadow-[0_0_0_1px_rgba(12,29,51,0.07)]">
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule/80 pb-3">
                    <div>
                      <h3 className="font-display text-[17px] font-normal text-ink">
                        Comercio exterior en una misma escala
                      </h3>
                      <p className="mt-0.5 text-[12.5px] text-ink-muted">
                        Exportación e importación anual en millones de USD según partida NCM.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-[12px] text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-4 rounded-full bg-emerald-react" />
                        Exportación
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-4 rounded-full bg-signal-red/85" />
                        Importación
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-4 tabular-nums">
                    {selectedProducts.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      const comex = item.ultimoComexUsd;
                      const expVal =
                        comex && comex.exportacion.estado === 'dato'
                          ? comex.exportacion.valor
                          : null;
                      const impVal =
                        comex && comex.importacion.estado === 'dato'
                          ? comex.importacion.valor
                          : null;
                      const saldoVal =
                        comex && comex.saldo_comercial.estado === 'dato'
                          ? comex.saldo_comercial.valor
                          : null;
                      const expPct =
                        expVal !== null
                          ? Math.max(2, Math.round((Math.abs(expVal) / maxComexScaleUsd) * 100))
                          : 0;
                      const impPct =
                        impVal !== null
                          ? Math.max(2, Math.round((Math.abs(impVal) / maxComexScaleUsd) * 100))
                          : 0;

                      return (
                        <div
                          key={item.producto.producto_id}
                          className="grid gap-3 md:grid-cols-[220px_1fr_150px] md:items-center"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[11px] font-semibold ${slot.badge}`}
                            >
                              {slot.letter}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-medium text-ink">
                                {item.producto.nombre}
                              </p>
                              <p className="text-[11.5px] text-ink-muted">
                                {comex ? `${comex.anio} · NCM ${comex.ncm_codigo}` : 'Sin partida'}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ECF3F9]">
                                {expVal !== null && (
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${expPct}%` }}
                                    transition={{ duration: 0.4, ease: EASE_OUT }}
                                    className="h-full rounded-full bg-emerald-react"
                                  />
                                )}
                              </div>
                              <span className="w-[104px] text-right text-[12px] font-medium text-ink">
                                {expVal !== null ? formatUsdMillion(expVal) : 'Sin datos'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5EFEF]">
                                {impVal !== null && (
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${impPct}%` }}
                                    transition={{ duration: 0.4, delay: 0.04, ease: EASE_OUT }}
                                    className="h-full rounded-full bg-signal-red/85"
                                  />
                                )}
                              </div>
                              <span className="w-[104px] text-right text-[12px] text-ink-muted">
                                {impVal !== null ? formatUsdMillion(impVal) : 'Sin datos'}
                              </span>
                            </div>
                          </div>

                          <div className="text-left md:border-l md:border-rule/80 md:pl-4 md:text-right">
                            <p className="text-[11px] text-ink-muted">Saldo neto</p>
                            <p
                              className={`text-[14px] font-semibold ${
                                saldoVal === null
                                  ? 'text-ink-muted'
                                  : saldoVal >= 0
                                    ? 'text-emerald-react'
                                    : 'text-signal-red'
                              }`}
                            >
                              {saldoVal !== null
                                ? `${saldoVal >= 0 ? '+' : ''}${formatUsdMillion(saldoVal)}`
                                : 'Sin datos'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Matriz comparativa alineada fila por fila (MODO PRODUCTOS) con tipo de cambio integrado */}
                <div className="overflow-hidden rounded-[18px] border border-white/85 bg-white/88 shadow-[0_0_0_1px_rgba(12,29,51,0.07),0_16px_40px_-24px_rgba(12,29,51,0.16)]">
                  {/* Cabecera de columnas */}
                  <div
                    className={`hidden border-b border-rule/80 bg-[#F4F9FD]/90 md:grid md:divide-x md:divide-rule/80 ${matrixColsClass}`}
                  >
                    <div className="flex items-end p-4 text-[12px] font-medium text-ink-muted">
                      Dimensión
                    </div>
                    {selectedProducts.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div key={item.producto.producto_id} className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <ProductSpecimen
                                productoId={item.producto.producto_id}
                                size="sm"
                                fallbackIconId={item.producto.icono_id}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold ${slot.badge}`}
                                  >
                                    {slot.letter}
                                  </span>
                                  <h3 className="truncate font-display text-[16px] font-normal leading-tight text-ink">
                                    {item.producto.nombre}
                                  </h3>
                                </div>
                                <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                                  {CATEGORIA_LABEL[item.producto.categoria] ?? item.producto.categoria}
                                  {item.producto.formula_quimica
                                    ? ` · ${item.producto.formula_quimica}`
                                    : ''}
                                </p>
                              </div>
                            </div>
                            <a
                              href={`/productos/${item.producto.producto_id}`}
                              className="shrink-0 text-[12px] font-medium text-cobalt hover:underline"
                            >
                              Ficha
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 1: Producción */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Producción física
                    </div>
                    {selectedProducts.map((item, idx) => {
                      const prod = formatProduccionValue(item);
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.producto.producto_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0 tabular-nums"
                        >
                          <p className={`mb-1 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.producto.nombre}
                          </p>
                          <p className="font-display text-[20px] font-normal leading-tight tracking-[-0.02em] text-ink">
                            {prod.principal}
                          </p>
                          <p className="mt-1 text-[12px] text-ink-muted">{prod.detalle}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 2: Energía específica y reacción */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Energía y reacción
                    </div>
                    {selectedProducts.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.producto.producto_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-1 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.producto.nombre}
                          </p>
                          <p className="text-[14px] font-medium text-ink tabular-nums">
                            {item.proceso?.energia_especifica.estado === 'dato'
                              ? `${item.proceso.energia_especifica.valor.toLocaleString('es-AR', {
                                  maximumFractionDigits: 2,
                                })} ${item.proceso.energia_especifica.unidad}`
                              : 'Sin datos'}
                          </p>
                          {item.proceso?.reaccion_global && (
                            <p className="mt-2 border-l-2 border-cobalt/40 pl-2.5 text-[12px] leading-relaxed text-ink tabular-nums">
                              {item.proceso.reaccion_global}
                            </p>
                          )}
                          {item.proceso && (
                            <p className="mt-1.5 text-[12px] text-ink-muted tabular-nums">
                              {item.proceso.pasosCount} etapas modeladas en PFD
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 3: Territorio y plantas */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Territorio y polos
                    </div>
                    {selectedProducts.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.producto.producto_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-1 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.producto.nombre}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-ink">
                            {item.provincias.map((p) => (
                              <span key={p.provincia_id} className="inline-flex items-center gap-1.5">
                                <ProvinceFlag provinciaId={p.provincia_id} size="xs" decorative />
                                <span>{p.nombre}</span>
                              </span>
                            ))}
                          </div>
                          <p className="mt-1.5 text-[12px] text-ink-muted tabular-nums">
                            {item.plantasCount}{' '}
                            {item.plantasCount === 1 ? 'planta relevada' : 'plantas relevadas'} (
                            {item.plantasConCapacidad} con capacidad pública)
                          </p>
                          {item.departamentos.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {item.departamentos.map((d) => (
                                <a
                                  key={d.departamento_id}
                                  href={`/?provincia=${d.provincia_id}&departamento=${d.departamento_id}#mapa`}
                                  className="rounded-sm border border-rule bg-[#FAFBFD] px-2 py-0.5 text-[11.5px] text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                                >
                                  {d.nombre}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 4: Empresas y valuación bursátil con selector compacto de dólar */}
                  <div className={`grid md:divide-x md:divide-rule ${matrixColsClass}`}>
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] text-ink-muted md:border-b-0 md:p-4">
                      <p className="font-medium">Empresas y bolsa</p>
                      <div className="mt-2.5 flex flex-wrap gap-1 tabular-nums">
                        {(['contadoconliqui', 'bolsa', 'oficial'] as DolarSelector[]).map((casa) => {
                          const tc = tiposCambio.find((item) => item.casa === casa);
                          const active = dolarCasa === casa;
                          return (
                            <button
                              key={casa}
                              type="button"
                              onClick={() => setDolarCasa(casa)}
                              className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 ${
                                active
                                  ? 'bg-cobalt text-white'
                                  : 'border border-rule bg-white text-ink-muted hover:text-ink'
                              }`}
                            >
                              {DOLAR_LABELS[casa]}
                              {tc ? ` $${Math.round(tc.venta).toLocaleString('es-AR')}` : ''}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => void refreshNow()}
                        disabled={isRefreshing}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-cobalt hover:underline disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                        <span>
                          {marketMode === 'live_edge'
                            ? 'En vivo · actualizar'
                            : `Cierre ${(activeTc?.fecha_actualizacion ?? lastUpdatedIso).slice(0, 10)}`}
                        </span>
                      </button>
                    </div>
                    {selectedProducts.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.producto.producto_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-2 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.producto.nombre}
                          </p>
                          {renderMarketList(item.empresas, tiposCambio, dolarCasa)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`mode-provincias-${selectedProvinceIds.join('-')}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="space-y-6"
              >
                {/* 1. Perfil industrial comparado + Matriz de intersección de cadenas */}
                <div className="grid gap-5 lg:grid-cols-12">
                  {/* Escala territorial comparada */}
                  <div className="rounded-lg border border-rule bg-white p-5 lg:col-span-6">
                    <h3 className="font-display text-[17px] font-normal text-ink">
                      Escala industrial comparada
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted">
                      Comparación directa de plantas instaladas, departamentos relevados y cadenas
                      activas.
                    </p>

                    <div className="mt-4 space-y-4 tabular-nums">
                      {(
                        [
                          {
                            label: 'Plantas relevadas',
                            getVal: (p: ComparadorProvinciaItem) => p.plantas.length,
                            max: provinceCrossInsights.maxPlants,
                          },
                          {
                            label: 'Departamentos con planta',
                            getVal: (p: ComparadorProvinciaItem) => p.departamentosConfiables.length,
                            max: provinceCrossInsights.maxDepts,
                          },
                          {
                            label: 'Cadenas productivas',
                            getVal: (p: ComparadorProvinciaItem) =>
                              p.dominante ? 1 + p.secundarios.length : 0,
                            max: provinceCrossInsights.maxChains,
                          },
                        ] as const
                      ).map((metric) => (
                        <div key={metric.label} className="space-y-1.5">
                          <p className="text-[12px] font-medium text-ink-muted">{metric.label}</p>
                          <div className="space-y-1.5">
                            {selectedProvinces.map((prov, idx) => {
                              const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                              const val = metric.getVal(prov);
                              const pct = Math.max(4, Math.round((val / metric.max) * 100));
                              return (
                                <div
                                  key={prov.provincia.provincia_id}
                                  className="grid grid-cols-[120px_1fr_32px] items-center gap-2.5 text-[12.5px]"
                                >
                                  <span className="inline-flex items-center gap-1.5 truncate text-ink">
                                    <span
                                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold ${slot.badge}`}
                                    >
                                      {slot.letter}
                                    </span>
                                    <span className="truncate">{prov.provincia.nombre}</span>
                                  </span>
                                  <div className="h-2 overflow-hidden rounded-full bg-[#ECF3F9]">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${pct}%` }}
                                      transition={{ duration: 0.35, ease: EASE_OUT }}
                                      className={`h-full rounded-full ${slot.bar}`}
                                    />
                                  </div>
                                  <span className="text-right font-medium text-ink">{val}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Matriz de intersección de cadenas: qué comparten vs qué es exclusivo */}
                  <div className="rounded-lg border border-rule bg-white p-5 lg:col-span-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-display text-[17px] font-normal text-ink">
                          Cruce de cadenas productivas
                        </h3>
                        <p className="mt-0.5 text-[12.5px] text-ink-muted">
                          {provinceCrossInsights.sharedChains.length > 0
                            ? `${provinceCrossInsights.sharedChains.length} ${
                                provinceCrossInsights.sharedChains.length === 1
                                  ? 'cadena compartida'
                                  : 'cadenas compartidas'
                              } entre las provincias seleccionadas.`
                            : 'Perfiles complementarios: no repiten ninguna cadena entre sí.'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 max-h-[250px] overflow-x-hidden overflow-y-auto overscroll-contain pr-1">
                      <ul className="divide-y divide-rule/75 text-[13px]">
                        {provinceCrossInsights.allChainsMatrix.map((row) => {
                          const isShared = row.slotIndices.length >= 2;
                          return (
                            <li
                              key={row.producto_id}
                              className={`flex items-center justify-between gap-3 px-2 py-2 ${
                                isShared ? 'rounded-sm bg-[#F3F8FD]/75' : ''
                              }`}
                            >
                              <a
                                href={`/productos/${row.producto_id}`}
                                className="inline-flex min-w-0 items-center gap-2 font-medium text-ink hover:text-cobalt"
                              >
                                <ProductIcon iconId={row.icono_id} size={15} />
                                <span className="truncate">{row.nombre}</span>
                              </a>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {isShared && (
                                  <span className="mr-1 text-[11px] font-medium text-cobalt">
                                    En común
                                  </span>
                                )}
                                {selectedProvinces.map((prov, slotIdx) => {
                                  const present = row.slotIndices.includes(slotIdx);
                                  const slot = SLOT_THEMES[slotIdx] ?? SLOT_THEMES[0];
                                  return (
                                    <span
                                      key={prov.provincia.provincia_id}
                                      title={
                                        present
                                          ? `${prov.provincia.nombre}: activa`
                                          : `${prov.provincia.nombre}: sin planta registrada`
                                      }
                                      className={`inline-flex h-5 w-5 items-center justify-center rounded-sm text-[10.5px] font-semibold ${
                                        present
                                          ? slot.badge
                                          : 'border border-rule bg-[#FAFBFD] text-ink-muted/40'
                                      }`}
                                    >
                                      {present ? slot.letter : '·'}
                                    </span>
                                  );
                                })}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 2. Matriz detallada alineada fila por fila (MODO PROVINCIAS) */}
                <div className="overflow-hidden rounded-lg border border-rule bg-white shadow-[0_1px_2px_rgba(12,29,51,0.04)]">
                  {/* Cabecera provincial */}
                  <div
                    className={`hidden border-b border-rule bg-[#F6FAFE] md:grid md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="flex items-end p-4 text-[12px] font-medium text-ink-muted">
                      Dimensión
                    </div>
                    {selectedProvinces.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div key={item.provincia.provincia_id} className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <ProvinceFlag
                                provinciaId={item.provincia.provincia_id}
                                size="md"
                                className="mt-0.5"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold ${slot.badge}`}
                                  >
                                    {slot.letter}
                                  </span>
                                  <h3 className="truncate font-display text-[16px] font-normal leading-tight text-ink">
                                    {item.provincia.nombre}
                                  </h3>
                                </div>
                                <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                                  {item.provincia.region} · {item.plantas.length}{' '}
                                  {item.plantas.length === 1 ? 'planta' : 'plantas'}
                                </p>
                              </div>
                            </div>
                            <a
                              href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                              className="shrink-0 text-[12px] font-medium text-cobalt hover:underline"
                            >
                              Mapa
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 1: Departamentos relevados */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Departamentos relevados
                    </div>
                    {selectedProvinces.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.provincia.provincia_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-1.5 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.provincia.nombre}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.departamentosConfiables.map((d) => (
                              <a
                                key={d.departamento_id}
                                href={`/?provincia=${item.provincia.provincia_id}&departamento=${d.departamento_id}#mapa`}
                                className="rounded-sm border border-rule bg-[#FAFBFD] px-2.5 py-1 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                              >
                                {d.nombre}
                              </a>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 2: Plantas instaladas */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Plantas instaladas
                    </div>
                    {selectedProvinces.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.provincia.provincia_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-1.5 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.provincia.nombre}
                          </p>
                          <ul className="space-y-2 text-[13px]">
                            {item.plantas.slice(0, 6).map((pl) => (
                              <li
                                key={pl.planta_id}
                                className="border-t border-rule/75 pt-2 first:border-t-0 first:pt-0"
                              >
                                <a
                                  href={buildProductPlantUrl({
                                    producto_id: pl.producto_id,
                                    planta_id: pl.planta_id,
                                    nombre: pl.nombre,
                                    localidad: pl.localidad,
                                  })}
                                  className="font-medium text-ink hover:text-cobalt hover:underline"
                                >
                                  {pl.nombre}
                                </a>
                                <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                                  {pl.localidad} ·{' '}
                                  {pl.capacidad.estado === 'dato'
                                    ? `${pl.capacidad.valor.toLocaleString('es-AR')} ${pl.capacidad.unidad}`
                                    : pl.productoNombre}
                                </p>
                              </li>
                            ))}
                          </ul>
                          {item.plantas.length > 6 && (
                            <a
                              href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                              className="mt-2.5 inline-block text-[12px] font-medium text-cobalt hover:underline tabular-nums"
                            >
                              Ver las {item.plantas.length} plantas en el mapa
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 3: Empresas y bolsa */}
                  <div
                    className={`grid border-b border-rule md:divide-x md:divide-rule ${matrixColsClass}`}
                  >
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Empresas y bolsa
                    </div>
                    {selectedProvinces.map((item, idx) => {
                      const slot = SLOT_THEMES[idx] ?? SLOT_THEMES[0];
                      return (
                        <div
                          key={item.provincia.provincia_id}
                          className="border-b border-rule/60 p-4 last:border-b-0 md:border-b-0"
                        >
                          <p className={`mb-2 text-[11.5px] font-medium md:hidden ${slot.text}`}>
                            {slot.letter} · {item.provincia.nombre}
                          </p>
                          {renderMarketList(item.empresas, tiposCambio, dolarCasa)}
                        </div>
                      );
                    })}
                  </div>

                  {/* Fila 4: Trazabilidad */}
                  <div className={`grid md:divide-x md:divide-rule ${matrixColsClass}`}>
                    <div className="border-b border-rule/70 bg-[#FAFBFD] px-4 py-3 text-[12px] font-medium text-ink-muted md:border-b-0 md:p-4">
                      Trazabilidad
                    </div>
                    {selectedProvinces.map((item) => (
                      <div
                        key={item.provincia.provincia_id}
                        className="flex items-center justify-between gap-2 p-4 text-[12px] text-ink-muted tabular-nums"
                      >
                        <span>
                          {item.fuentesCount}{' '}
                          {item.fuentesCount === 1 ? 'fuente pública' : 'fuentes públicas'}
                        </span>
                        <span>
                          Último registro: {item.ultimoAnioDato ? item.ultimoAnioDato : 'Sin datos'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        )}

        {/* BLOQUE 2: Mapa interactivo de cadena de valor transversal */}
        {activeView === 'encadenamientos' && (
        <section id="cadena-de-valor" className="scroll-mt-24">
          <ValueChainFlowMap
            data={cadenaValor}
            selectedProductIds={selectedProductIds}
            onCompareProducts={handleCompareTronco}
            onToggleProductInComparator={(id) => {
              setMode('productos');
              toggleProduct(id);
            }}
          />
        </section>
        )}
      </div>
    </MotionConfig>
  );
}
