import { memo } from 'react';
import { getProvinceFlag, PROVINCE_FLAGS } from '@/lib/provinceFlags';

export type ProvinceFlagSize = 'xs' | 'sm' | 'md' | 'lg';

interface ProvinceFlagProps {
  provinciaId: string;
  size?: ProvinceFlagSize;
  decorative?: boolean;
  className?: string;
}

const SIZE_MAP: Record<ProvinceFlagSize, { w: number; h: number; cls: string }> = {
  xs: { w: 18, h: 12, cls: 'h-[12px] w-[18px]' },
  sm: { w: 24, h: 16, cls: 'h-4 w-6' },
  md: { w: 32, h: 21, cls: 'h-[21px] w-8' },
  lg: { w: 42, h: 28, cls: 'h-7 w-[42px]' },
};

const NAME_TO_ID_CACHE: Array<{ norm: string; id: string }> = Object.values(PROVINCE_FLAGS)
  .flatMap((entry) => {
    const aliases = [entry.nombre];
    if (entry.provinciaId === '02') aliases.push('CABA', 'Capital Federal');
    if (entry.provinciaId === '94') aliases.push('Tierra del Fuego');
    return aliases.map((alias) => ({
      norm: alias
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, ''),
      id: entry.provinciaId,
    }));
  })
  .sort((a, b) => b.norm.length - a.norm.length);

export function resolveProvinceIdsFromText(text: string): string[] {
  const norm = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const parts = norm.split(/[,·/|]+/).map((s) => s.trim()).filter(Boolean);
  const found: string[] = [];
  for (const part of parts) {
    const match = NAME_TO_ID_CACHE.find((entry) => part === entry.norm || part.includes(entry.norm));
    if (match && !found.includes(match.id)) {
      found.push(match.id);
    }
  }
  return found;
}

export const ProvinceFlag = memo(function ProvinceFlag({
  provinciaId,
  size = 'sm',
  decorative = false,
  className = '',
}: ProvinceFlagProps) {
  const entry = getProvinceFlag(provinciaId);
  if (!entry) return null;

  const dims = SIZE_MAP[size];

  return (
    <img
      src={entry.src}
      alt={decorative ? '' : `Bandera oficial de ${entry.nombre}`}
      aria-hidden={decorative || undefined}
      width={dims.w}
      height={dims.h}
      loading="lazy"
      decoding="async"
      className={`inline-block shrink-0 rounded-[2px] border border-ink/15 bg-white object-cover shadow-[0_1px_2px_rgba(12,29,51,0.08)] ${dims.cls} ${className}`}
    />
  );
});
