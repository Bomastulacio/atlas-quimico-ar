import { memo, useState } from 'react';
import { getCompanyLogo } from '@/lib/companyLogos';
import { ProductIcon } from './ProductIcon';

type LogoSize = 'xs' | 'sm' | 'md' | 'lg';

interface CompanyLogoProps {
  empresaId?: string | null;
  empresaNombre?: string | null;
  size?: LogoSize;
  accentColor?: string;
  fallbackIconId?: string;
  className?: string;
  eager?: boolean;
}

const SIZE_CLASSES: Record<LogoSize, { box: string; icon: number }> = {
  xs: { box: 'h-5 w-5 rounded-[4px] p-[2px]', icon: 11 },
  sm: { box: 'h-7 w-7 rounded-md p-[3px]', icon: 14 },
  md: { box: 'h-10 w-10 rounded-md p-1', icon: 18 },
  lg: { box: 'h-14 w-14 rounded-lg p-1.5', icon: 24 },
};

function companyMonogram(nombre?: string | null): string {
  if (!nombre) return 'IND';
  const words = nombre
    .replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['SA', 'SAIC', 'SAICA', 'SRL', 'DE', 'LA', 'Y'].includes(w.toUpperCase()));
  if (words.length === 0) return nombre.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0]!.slice(0, 3).toUpperCase();
  return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
}

export const CompanyLogo = memo(function CompanyLogo({
  empresaId,
  empresaNombre,
  size = 'sm',
  accentColor = '#111214',
  fallbackIconId,
  className = '',
  eager = false,
}: CompanyLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const logo = getCompanyLogo(empresaId);
  const cfg = SIZE_CLASSES[size];
  const imgFailed = Boolean(logo && failedSrc === logo.src);

  if (!logo || imgFailed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center text-white shadow-2xs ring-1 ring-inset ring-white/25 ${cfg.box} ${className}`}
        style={{ backgroundColor: accentColor }}
        title={empresaNombre ?? undefined}
      >
        {fallbackIconId ? (
          <ProductIcon iconId={fallbackIconId} size={cfg.icon} strokeWidth={1.9} />
        ) : (
          <span className="font-display text-[10px] font-normal tracking-tight">
            {companyMonogram(empresaNombre)}
          </span>
        )}
      </span>
    );
  }

  const surfaceCls =
    logo.surface === 'dark'
      ? 'border-white/20 bg-[#111214]'
      : 'border-ink/15 bg-white';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border shadow-2xs ${surfaceCls} ${cfg.box} ${className}`}
      title={empresaNombre ?? undefined}
    >
      <img
        src={logo.src}
        alt={`Logo de ${empresaNombre ?? logo.empresaId}`}
        width={logo.width}
        height={logo.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => setFailedSrc(logo.src)}
        className="h-full w-full object-contain select-none"
      />
    </span>
  );
});
