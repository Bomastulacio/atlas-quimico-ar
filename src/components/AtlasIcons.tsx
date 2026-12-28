import type { ReactNode, SVGProps } from 'react';

export interface AtlasIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
}

function createAtlasIcon(renderPaths: () => ReactNode) {
  return function AtlasIcon({
    size,
    strokeWidth = 1.55,
    className = '',
    ...props
  }: AtlasIconProps) {
    return (
      <svg
        width={size ?? '1em'}
        height={size ?? '1em'}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
        aria-hidden="true"
        className={className ? `atlas-icon shrink-0 ${className}` : 'atlas-icon shrink-0'}
        {...props}
      >
        {renderPaths()}
      </svg>
    );
  };
}

export const AlertCircle = createAtlasIcon(() => (
  <>
    <polygon points="12,3 21,12 12,21 3,12" />
    <path d="M12 8.2v4.6M12 15.8v.4" />
  </>
));

export const ArrowDown = createAtlasIcon(() => (
  <>
    <path d="M12 5v13.5M7 13.5l5 5 5-5" />
  </>
));

export const ArrowUp = createAtlasIcon(() => (
  <>
    <path d="M12 19V5.5M7 10.5l5-5 5 5" />
  </>
));

export const ArrowDownToLine = createAtlasIcon(() => (
  <>
    <path d="M12 4v11M8 11.5L12 15.5l4-4M5 19.5h14" />
  </>
));

export const ArrowLeft = createAtlasIcon(() => (
  <>
    <path d="M19 12H5.5M10.5 7L5.5 12l5 5" />
  </>
));

export const ArrowRight = createAtlasIcon(() => (
  <>
    <path d="M5 12h13.5M13.5 7l5 5-5 5" />
  </>
));

export const ArrowUpFromLine = createAtlasIcon(() => (
  <>
    <path d="M12 16V5M8 8.5L12 4.5l4 4M5 19.5h14" />
  </>
));

export const ArrowUpRight = createAtlasIcon(() => (
  <>
    <path d="M6.5 17.5L17.5 6.5M9.5 6.5h8v8" />
  </>
));

export const Box = createAtlasIcon(() => (
  <>
    <polygon points="12,3 20.5,7.5 20.5,16.5 12,21 3.5,16.5 3.5,7.5" />
    <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" />
  </>
));

export const Building2 = createAtlasIcon(() => (
  <>
    <path d="M3.5 20.5h17M5.5 20.5V4.5h9v16M14.5 9.5h4v11" />
    <path d="M8.5 8h3M8.5 11.5h3M8.5 15h3" />
  </>
));

export const Camera = createAtlasIcon(() => (
  <>
    <path d="M3.5 7.5h4l1.5-2.5h6l1.5 2.5h4v12h-17z" />
    <rect x="9" y="10.5" width="6" height="6" />
  </>
));

export const Check = createAtlasIcon(() => <path d="M4.5 12.5l5 5 10-10.5" />);

export const CheckCircle2 = createAtlasIcon(() => (
  <>
    <rect x="3.5" y="3.5" width="17" height="17" />
    <path d="M8 12.2l2.8 2.8 5.4-5.8" />
  </>
));

export const ChevronDown = createAtlasIcon(() => <path d="M6.5 9.5L12 15l5.5-5.5" />);

export const ChevronLeft = createAtlasIcon(() => <path d="M14.5 6.5L9 12l5.5 5.5" />);

export const ChevronRight = createAtlasIcon(() => <path d="M9.5 6.5L15 12l-5.5 5.5" />);

export const Compass = createAtlasIcon(() => (
  <>
    <circle cx="12" cy="12" r="8.5" />
    <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" />
  </>
));

export const CornerDownLeft = createAtlasIcon(() => (
  <>
    <path d="M18.5 5.5V14H6.5M10 10.5L6.5 14l3.5 3.5" />
  </>
));

export const Crosshair = createAtlasIcon(() => (
  <>
    <circle cx="12" cy="12" r="6" />
    <path d="M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5" />
    <rect x="11.2" y="11.2" width="1.6" height="1.6" fill="currentColor" stroke="none" />
  </>
));

export const Expand = createAtlasIcon(() => (
  <>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    <path d="M4.5 4.5l4.5 4.5M19.5 4.5L15 9M4.5 19.5L9 15M19.5 19.5L15 15" />
  </>
));

export const ExternalLink = createAtlasIcon(() => (
  <>
    <path d="M14 4.5h5.5V10M11 13l8.5-8.5" />
    <path d="M18.5 13.5v6h-14v-14h6" />
  </>
));

export const Eye = createAtlasIcon(() => (
  <>
    <path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6-9.5-6-9.5-6z" />
    <rect x="10" y="10" width="4" height="4" />
  </>
));

export const Flame = createAtlasIcon(() => (
  <>
    <path d="M12 3c2.5 3.5 5.5 6.2 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.1.8-3.8 2-5.2.3 1.4 1.1 2.2 2 2.5C10.2 8.2 10.8 5.2 12 3z" />
  </>
));

export const FlaskConical = createAtlasIcon(() => (
  <>
    <path d="M9.5 3.5h5M10.5 3.5v5.3L5 19.5h14L13.5 8.8V3.5" />
    <path d="M7.6 15h8.8" />
  </>
));

export const Focus = createAtlasIcon(() => (
  <>
    <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" />
    <rect x="10" y="10" width="4" height="4" />
  </>
));

export const Gauge = createAtlasIcon(() => (
  <>
    <path d="M4 17.5a8.5 8.5 0 1 1 16 0" />
    <path d="M12 14l4.2-4.8" />
    <rect x="11" y="13" width="2" height="2" fill="currentColor" stroke="none" />
  </>
));

export const GitBranch = createAtlasIcon(() => (
  <>
    <rect x="5" y="4" width="4" height="4" />
    <rect x="15" y="6" width="4" height="4" />
    <rect x="5" y="16" width="4" height="4" />
    <path d="M7 8v8M17 10v2.5L7 15.5" />
  </>
));

export const Globe = createAtlasIcon(() => (
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.6 2.3 4 5.3 4 8.5s-1.4 6.2-4 8.5c-2.6-2.3-4-5.3-4-8.5s1.4-6.2 4-8.5z" />
  </>
));

export const Grid2X2 = createAtlasIcon(() => (
  <>
    <rect x="4" y="4" width="6.5" height="6.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" />
  </>
));

export const Info = createAtlasIcon(() => (
  <>
    <rect x="3.5" y="3.5" width="17" height="17" />
    <path d="M12 11v5M12 8v.5" />
  </>
));

export const Layers = createAtlasIcon(() => (
  <>
    <polygon points="12,3.5 21,8.5 12,13.5 3,8.5" />
    <path d="M3 13l9 5 9-5M3 17l9 5 9-5" />
  </>
));

export const LayoutGrid = Grid2X2;

export const Lock = createAtlasIcon(() => (
  <>
    <rect x="5" y="10.5" width="14" height="9.5" />
    <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
  </>
));

export const Map = createAtlasIcon(() => (
  <>
    <polygon points="3.5,5.5 9,3.5 15,6 20.5,4 20.5,18.5 15,20.5 9,18 3.5,20" />
    <path d="M9 3.5V18M15 6v14.5" />
  </>
));

export const MapPin = createAtlasIcon(() => (
  <>
    <path d="M12 21L6 13.2a6.5 6.5 0 1 1 12 0L12 21z" />
    <rect x="10.4" y="8.4" width="3.2" height="3.2" />
  </>
));

export const Maximize2 = createAtlasIcon(() => (
  <>
    <path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5L13.5 10.5M4.5 19.5l6-6" />
  </>
));

export const Menu = createAtlasIcon(() => (
  <>
    <path d="M4 6.5h16M4 12h16M4 17.5h16" />
  </>
));

export const Minimize2 = createAtlasIcon(() => (
  <>
    <path d="M4.5 14.5h5v5M19.5 9.5h-5v-5M9.5 14.5l-5 5M14.5 9.5l5-5" />
  </>
));

export const Minus = createAtlasIcon(() => <path d="M5 12h14" />);

export const MousePointerClick = createAtlasIcon(() => (
  <>
    <polygon points="8,8 20,12 14.5,14.5 12,20" />
    <path d="M5 5l2 2M11 3v2M3 11h2" />
  </>
));

export const Move = createAtlasIcon(() => (
  <>
    <path d="M12 3.5v17M3.5 12h17" />
    <path d="M9.5 6L12 3.5 14.5 6M9.5 18L12 20.5 14.5 18M6 9.5L3.5 12 6 14.5M18 9.5L20.5 12 18 14.5" />
  </>
));

export const Pause = createAtlasIcon(() => (
  <>
    <rect x="6" y="4.5" width="4" height="15" />
    <rect x="14" y="4.5" width="4" height="15" />
  </>
));

export const Play = createAtlasIcon(() => <polygon points="7,4.5 19.5,12 7,19.5" />);

export const Plus = createAtlasIcon(() => <path d="M12 5v14M5 12h14" />);

export const RefreshCw = createAtlasIcon(() => (
  <>
    <path d="M19.5 4.5v5h-5M4.5 19.5v-5h5" />
    <path d="M19 9.5A7.5 7.5 0 0 0 6.2 7.2M5 14.5a7.5 7.5 0 0 0 12.8 2.3" />
  </>
));

export const RotateCcw = createAtlasIcon(() => (
  <>
    <path d="M4.5 5v5h5" />
    <path d="M5 10a7.5 7.5 0 1 1 2.2 6.8" />
  </>
));

export const Satellite = createAtlasIcon(() => (
  <>
    <rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)" />
    <path d="M4.5 4.5l4 4M15.5 15.5l4 4M14.5 6.5l3-3 3 3-3 3M3.5 17.5l3-3 3 3-3 3" />
  </>
));

export const Scale = createAtlasIcon(() => (
  <>
    <path d="M12 4v16M7 20h10M4.5 7.5h15" />
    <path d="M4.5 7.5L2.5 13h4L4.5 7.5zM19.5 7.5L17.5 13h4l-2-5.5z" />
  </>
));

export const Search = createAtlasIcon(() => (
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20.5 20.5" />
  </>
));

export const ShieldCheck = createAtlasIcon(() => (
  <>
    <path d="M12 3L4.5 6v6c0 4.8 3.2 7.8 7.5 9 4.3-1.2 7.5-4.2 7.5-9V6L12 3z" />
    <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
  </>
));

export const SlidersHorizontal = createAtlasIcon(() => (
  <>
    <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />
    <rect x="7" y="5" width="3" height="4" fill="var(--color-stone-surface, #ffffff)" />
    <rect x="14" y="10" width="3" height="4" fill="var(--color-stone-surface, #ffffff)" />
    <rect x="9" y="15" width="3" height="4" fill="var(--color-stone-surface, #ffffff)" />
  </>
));

export const TrendingDown = createAtlasIcon(() => (
  <>
    <path d="M3.5 7.5l6 6 4-4 7 7M15.5 16.5h5v-5" />
  </>
));

export const TrendingUp = createAtlasIcon(() => (
  <>
    <path d="M3.5 16.5l6-6 4 4 7-7M15.5 7.5h5v5" />
  </>
));

export const Video = createAtlasIcon(() => (
  <>
    <rect x="3" y="6.5" width="13" height="11" />
    <polygon points="16,10.5 21,7.5 21,16.5 16,13.5" />
  </>
));

export const X = createAtlasIcon(() => <path d="M6 6l12 12M18 6L6 18" />);

export const Zap = createAtlasIcon(() => <polygon points="13,3 5,13.5 11.5,13.5 10.5,21 19,10.5 12.5,10.5" />);

export const ZoomIn = createAtlasIcon(() => (
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20.5 20.5M10.5 7.8v5.4M7.8 10.5h5.4" />
  </>
));

export const ZoomOut = createAtlasIcon(() => (
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20.5 20.5M7.8 10.5h5.4" />
  </>
));
