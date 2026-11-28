export interface Rgb {
  r: number;
  g: number;
  b: number;
}

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_RE.test(value.trim());
}

export function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  if (!HEX_COLOR_RE.test(trimmed)) return null;
  if (trimmed.length === 4) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

function hexToRgb(hex: string): Rgb {
  const normalized = normalizeHex(hex) || '#d9525a';
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixRgb(a: Rgb, b: Rgb, weightB: number): Rgb {
  const wA = 1 - weightB;
  return {
    r: a.r * wA + b.r * weightB,
    g: a.g * wA + b.g * weightB,
    b: a.b * wA + b.b * weightB,
  };
}

function getRelativeLuminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function applyThemeColors(primaryHex: string): void {
  if (typeof document === 'undefined') return;
  const normalized = normalizeHex(primaryHex);
  if (!normalized) return;

  const base = hexToRgb(normalized);
  const black: Rgb = { r: 16, g: 4, b: 6 };
  const white: Rgb = { r: 255, g: 255, b: 255 };

  // Derived shades matching original red palette proportions when primary is #d9525a
  const deep = rgbToHex(mixRgb(base, black, 0.58));
  const dark = rgbToHex(mixRgb(base, black, 0.68));
  const mid = rgbToHex(mixRgb(base, black, 0.30));
  const rich = rgbToHex(mixRgb(base, black, 0.16));
  const light = rgbToHex(mixRgb(base, white, 0.18));
  const softPink = rgbToHex(mixRgb(base, white, 0.54));
  const pale = rgbToHex(mixRgb(base, white, 0.85));
  const paleTint = rgbToHex(mixRgb(base, white, 0.90));
  const paleBorder = rgbToHex(mixRgb(base, white, 0.78));

  const onPrimary = getRelativeLuminance(base) > 0.179 ? '#141414' : '#ffffff';

  const root = document.documentElement.style;
  root.setProperty('--oh-primary', normalized);
  root.setProperty('--oh-on-primary', onPrimary);
  root.setProperty('--oh-primary-deep', deep);
  root.setProperty('--oh-primary-dark', dark);
  root.setProperty('--oh-primary-mid', mid);
  root.setProperty('--oh-primary-rich', rich);
  root.setProperty('--oh-primary-light', light);
  root.setProperty('--oh-primary-soft-pink', softPink);
  root.setProperty('--oh-primary-pale', pale);
  root.setProperty('--oh-primary-pale-tint', paleTint);
  root.setProperty('--oh-primary-pale-border', paleBorder);

  const rgba = (a: number) => `rgba(${base.r}, ${base.g}, ${base.b}, ${a})`;
  const deepRgb = hexToRgb(deep);
  const deepRgba = (a: number) => `rgba(${deepRgb.r}, ${deepRgb.g}, ${deepRgb.b}, ${a})`;

  root.setProperty('--oh-primary-soft', rgba(0.11));
  root.setProperty('--oh-primary-a08', rgba(0.085));
  root.setProperty('--oh-primary-a10', rgba(0.1));
  root.setProperty('--oh-primary-a14', rgba(0.14));
  root.setProperty('--oh-primary-a22', rgba(0.22));
  root.setProperty('--oh-primary-a24', rgba(0.24));
  root.setProperty('--oh-primary-a34', rgba(0.34));
  root.setProperty('--oh-primary-a45', rgba(0.45));
  root.setProperty('--oh-primary-a48', rgba(0.48));
  root.setProperty('--oh-primary-a52', rgba(0.52));
  root.setProperty('--oh-primary-a58', rgba(0.58));
  root.setProperty('--oh-primary-deep-a18', deepRgba(0.18));
  root.setProperty('--oh-primary-deep-a78', deepRgba(0.78));
}
