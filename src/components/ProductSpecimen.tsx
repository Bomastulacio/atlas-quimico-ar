import { memo } from 'react';
import { getProductSpecimen } from '@/lib/productSpecimens';
import { ProductIcon } from './ProductIcon';

export type ProductSpecimenSize = 'xs' | 'sm' | 'md' | 'lg';

interface ProductSpecimenProps {
  productoId: string;
  size?: ProductSpecimenSize;
  fallbackIconId?: string;
  accentColor?: string;
  priority?: boolean;
  decorative?: boolean;
  className?: string;
}

const SIZE_MAP: Record<ProductSpecimenSize, { px: number; cls: string; iconPx: number }> = {
  xs: { px: 24, cls: 'h-6 w-6 rounded-[7px]', iconPx: 13 },
  sm: { px: 36, cls: 'h-9 w-9', iconPx: 17 },
  md: { px: 44, cls: 'h-11 w-11', iconPx: 19 },
  lg: { px: 64, cls: 'h-16 w-16', iconPx: 26 },
};

export const ProductSpecimen = memo(function ProductSpecimen({
  productoId,
  size = 'md',
  fallbackIconId,
  accentColor = '#0E6BA8',
  priority = false,
  decorative = false,
  className = '',
}: ProductSpecimenProps) {
  const entry = getProductSpecimen(productoId);
  const dims = SIZE_MAP[size];

  if (!entry) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md text-white ${dims.cls} ${className}`}
        style={{ backgroundColor: accentColor }}
      >
        <ProductIcon iconId={fallbackIconId ?? productoId} size={dims.iconPx} />
      </span>
    );
  }

  const imgClass =
    entry.framing === 'cutout'
      ? 'h-full w-full object-contain p-0.5 mix-blend-multiply'
      : 'h-full w-full object-cover object-center';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-rule/90 bg-white shadow-[0_1px_3px_rgba(12,29,51,0.06)] ${dims.cls} ${className}`}
    >
      <picture className="block h-full w-full">
        <source srcSet={entry.webp} type="image/webp" />
        <img
          src={entry.png}
          alt={decorative ? '' : entry.alt}
          aria-hidden={decorative || undefined}
          width={dims.px}
          height={dims.px}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={imgClass}
        />
      </picture>
    </span>
  );
});
