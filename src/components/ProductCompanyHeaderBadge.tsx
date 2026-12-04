import { memo, useEffect, useState } from 'react';
import { ArrowUpRight } from './AtlasIcons';
import { CompanyLogo } from './CompanyLogo';

export interface ProductOperadoraRef {
  empresa_id: string;
  razon_social: string;
}

interface ProductCompanyHeaderBadgeProps {
  operadoras: ProductOperadoraRef[];
}

export const ProductCompanyHeaderBadge = memo(function ProductCompanyHeaderBadge({
  operadoras,
}: ProductCompanyHeaderBadgeProps) {
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const requested = new URLSearchParams(window.location.search).get('empresa');
    if (requested && operadoras.some((op) => op.empresa_id === requested)) {
      setSelectedEmpresaId(requested);
    }
  }, [operadoras]);

  if (operadoras.length === 0) return null;

  const focusedOp =
    operadoras.length === 1
      ? operadoras[0]!
      : selectedEmpresaId
        ? (operadoras.find((op) => op.empresa_id === selectedEmpresaId) ?? null)
        : null;

  if (focusedOp) {
    return (
      <div key="focused-badge" className="flex h-[38px] w-full flex-nowrap items-center gap-2 overflow-x-auto atlas-no-scrollbar">
        <a
          href={`/empresas/${focusedOp.empresa_id}`}
          title={`Ver ficha corporativa de ${focusedOp.razon_social}`}
          className="bencho-press inline-flex h-[34px] shrink-0 items-center gap-2 rounded-md border border-rule bg-white px-3 shadow-2xs transition-colors duration-150 hover:border-cobalt/60 hover:text-cobalt"
        >
          <CompanyLogo
            empresaId={focusedOp.empresa_id}
            empresaNombre={focusedOp.razon_social}
            size="xs"
          />
          <span className="text-[13px] font-medium whitespace-nowrap text-ink">{focusedOp.razon_social}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-cobalt" />
        </a>
        {operadoras.length > 1 && (
          <a
            href="#empresas"
            className="shrink-0 whitespace-nowrap text-[12px] font-medium text-ink-muted transition-colors hover:text-cobalt tabular-nums"
          >
            +{operadoras.length - 1} {operadoras.length - 1 === 1 ? 'operadora más' : 'operadoras más'}
          </a>
        )}
      </div>
    );
  }

  const visibleOps = operadoras.slice(0, 3);
  const extraCount = operadoras.length - visibleOps.length;

  return (
    <div key="summary-badges" className="flex h-[38px] w-full flex-nowrap items-center gap-2 overflow-x-auto atlas-no-scrollbar">
      {visibleOps.map((op) => (
        <a
          key={op.empresa_id}
          href={`/empresas/${op.empresa_id}`}
          title={`Ver ficha corporativa de ${op.razon_social}`}
          className="bencho-press inline-flex h-[34px] shrink-0 items-center gap-2 rounded-md border border-rule bg-white px-2.5 shadow-2xs transition-colors duration-150 hover:border-cobalt/60 hover:text-cobalt"
        >
          <CompanyLogo empresaId={op.empresa_id} empresaNombre={op.razon_social} size="xs" />
          <span className="max-w-[160px] truncate text-[12.5px] font-medium whitespace-nowrap text-ink">
            {op.razon_social}
          </span>
        </a>
      ))}
      {extraCount > 0 && (
        <a
          href="#empresas"
          className="inline-flex h-[34px] shrink-0 items-center whitespace-nowrap rounded-md border border-rule bg-stone-bg px-2.5 text-[12px] font-medium text-cobalt hover:border-cobalt tabular-nums"
        >
          +{extraCount} más
        </a>
      )}
    </div>
  );
});
