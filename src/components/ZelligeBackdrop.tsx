import type { ZelligeSettings } from '../types/darizina';

interface ZelligeBackdropProps {
  settings: ZelligeSettings;
  enabledForSection: boolean;
  dark?: boolean;
}

const PATTERN_SVGS: Record<string, string> = {
  tlemcen_star:
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><g fill='none' stroke='#B08D57' stroke-width='1.1'><polygon points='40,4 50,24 72,24 54,38 62,60 40,46 18,60 26,38 8,24 30,24'/><rect x='22' y='22' width='36' height='36' transform='rotate(45 40 40)'/><circle cx='40' cy='40' r='8'/></g></svg>",
  maghrebi_diamond:
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><g fill='none' stroke='#B08D57' stroke-width='1.1'><path d='M32 0 L64 32 L32 64 L0 32 Z'/><path d='M32 10 L54 32 L32 54 L10 32 Z'/><path d='M32 20 L44 32 L32 44 L20 32 Z'/></g></svg>",
  andalus_scallop:
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><g fill='none' stroke='#B08D57' stroke-width='1.1'><path d='M0 40 Q40 0 80 40 Q40 80 0 40 Z'/><path d='M40 0 Q80 40 40 80 Q0 40 40 0 Z'/><circle cx='40' cy='40' r='6'/></g></svg>",
  zellige_cross:
    "<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='#B08D57' stroke-width='1.1'><path d='M20 0 H40 V20 H60 V40 H40 V60 H20 V40 H0 V20 H20 Z'/><rect x='20' y='20' width='20' height='20' transform='rotate(45 30 30)'/></g></svg>",
};

export function ZelligeBackdrop({ settings, enabledForSection, dark }: ZelligeBackdropProps) {
  if (!settings.enabled || !enabledForSection || settings.pattern === 'none') {
    return null;
  }

  let bgImage = '';
  if (settings.pattern === 'custom' && settings.customDataUrl) {
    bgImage = `url("${settings.customDataUrl}")`;
  } else {
    const svg = PATTERN_SVGS[settings.pattern] ?? PATTERN_SVGS.tlemcen_star;
    bgImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        backgroundImage: bgImage,
        backgroundRepeat: 'repeat',
        backgroundSize: `${settings.scale}px ${settings.scale}px`,
        opacity: dark ? Math.min(0.24, settings.opacity * 1.15) : settings.opacity,
      }}
    />
  );
}
