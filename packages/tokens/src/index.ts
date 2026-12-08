// Tenmina design tokens, version 4: "cobalt and lime" (decision docs/decisions/2026-12-03-cobalt-and-lime.md,
// document 03 section 6.1f). Used by the client app and Tenmina Field; the portal and back office use the same
// values as CSS custom properties (packages/web-ui/src/tenmina.css).
//
// Light and flat: a white page with light grey panels, no gradients and no drop shadows. One exception (decision
// docs/decisions/2026-12-08-account-card-and-home.md): the account card is two-tone, lime over ink, with a soft ring
// pattern, still flat with no shadow, so it reads as a card. Cobalt for Tenmina and its
// actions; lime for proof and the main money action, always as a fill with ink text (lime on cobalt is 3.8:1, so
// never text). Gold means "needs you" and is only ever a dot, a badge or a border: gold on white is 1.8:1. Red is a
// real problem. The verdict colours appear only on a land check verdict.
//
// Contrast (WCAG 2.x, computed): white on cobalt 5.2; cobalt text on white 6.9; ink on lime 13.3; deep lime on white
// 5.5 and on its track 4.7; muted on white 6.0 and on surface 5.4; gold text on its badge 6.9; red on its tint 5.6;
// verdict texts 5.6 to 6.4. Secondary text on the cobalt card is white too: lighter tints of white fall below 4.5.

/** Design version, for the colour audits and the apps' about screens. */
export const designVersion = 4;

export const brand = {
  /** Tenmina and its actions: the account card, main buttons, selected states, the hold fill. */
  cobalt: '#2A62E8',
  /** Cobalt as text and links, and money in. */
  cobaltText: '#1E4FCC',
  /** Cobalt chips and icon circles. */
  cobaltTint: '#E8EEFD',
  /** Proof and the main money action. A fill only, always with ink text. */
  lime: '#C6EA4B',
  /** Ticks and progress rings. */
  limeDeep: '#557300',
  /** The track under a progress ring, and the "done" chip. */
  limeTrack: '#EAF2CF',
  ink: '#13141F',
  paper: '#FFFFFF',
  /** Needs you: a dot, a badge fill or a border. Never text. */
  gold: '#E9B949',
  goldTint: '#FBF1D6',
  goldText: '#6B4E06',
  /** A real problem: a failed payment, a blocked release, an error. */
  red: '#B4232A',
  redTint: '#FBE9E9',
  /** @deprecated Bloc's orange "needs you". Version 4 draws it gold; screens move to `gold` as they are rebuilt. */
  orange: '#E9B949',
  /** @deprecated Bloc's yellow. Use `verdict.amber`. */
  amber: '#FFF0C2',
} as const;

/** Verdict badges only, always with the word and a shield icon (rule 6). */
export const verdict = {
  green: { text: '#1D6B35', bg: '#E2F1E6' },
  amber: { text: '#7A5200', bg: '#FFF0C2' },
  red: { text: '#A3191F', bg: '#FCE4E4' },
} as const;

/**
 * A ground is the background a screen sits on. Version 4 is light: every screen is paper. `ink` is kept only for
 * the camera, where a dark ground is part of taking the photo. A dark mode is not designed yet, so the system's
 * dark setting does not change the apps.
 */
export type Ground = 'paper' | 'ink';

export const paper = {
  ground: '#FFFFFF',
  surface: '#F2F2F7',
  surfaceAlt: '#E2E3EA',
  /** A dark strip: only the toast and the hold bar's base. */
  raised: '#13141F',
  onRaised: '#FFFFFF',
  text: '#13141F',
  textMuted: '#5F6274',
  line: '#EDEDF3',
  lineStrong: '#E2E3EA',
  accent: '#2A62E8',
  onAccent: '#FFFFFF',
  /** Red as text: a payee name the bank did not match, an error. */
  redText: '#B4232A',
} as const;

export type Palette = { [K in keyof typeof paper]: string };

/** The camera's dark ground. Not a dark mode. */
export const ink: Palette = {
  ground: '#13141F',
  surface: '#1E2030',
  surfaceAlt: '#2A2C3D',
  raised: '#FFFFFF',
  onRaised: '#13141F',
  text: '#FFFFFF',
  textMuted: '#A2A4B5',
  line: '#2A2C3D',
  lineStrong: '#3A3D52',
  accent: '#C6EA4B',
  onAccent: '#13141F',
  redText: '#FF8A85',
};

function tinted(muted: string, line: string): Palette {
  return { ...paper, textMuted: muted, line, lineStrong: line, surface: 'rgba(255,255,255,0.6)', surfaceAlt: 'rgba(255,255,255,0.8)' };
}

/**
 * Palettes for panels of another colour inside a screen. Text, labels, buttons and rows inside a panel draw with the
 * panel's palette, never the screen's. Every muted text here is at least 4.5:1 on its panel.
 */
export const blocks = {
  /** A cobalt-tint panel (Bloc's black strip becomes this). Muted 5.2:1. */
  raisedOnPaper: tinted('#5F6274', '#D3DDFA'),
  /** On the camera's dark ground. */
  raisedOnInk: { ...ink, surface: '#2A2C3D', surfaceAlt: '#33364A', line: '#3A3D52', lineStrong: '#4A4D63' } as Palette,
  /** Ink on lime; muted 5.7:1. */
  lime: tinted('#3F5A1F', 'rgba(19,20,31,0.16)'),
  /** Needs you: gold tint, muted 5.4:1. */
  gold: tinted('#5F6274', '#F2DFA8'),
  /** @deprecated Bloc name for the gold panel. */
  orange: tinted('#5F6274', '#F2DFA8'),
  /** Amber verdict tint. */
  amber: tinted('#7A5200', '#F2DC94'),
  /** Red tint, muted 5.1:1. */
  red: tinted('#5F6274', '#F3CFCF'),
  /** The white ticket, on any ground. */
  ticket: { ...paper } as Palette,
} as const;

/** Background of each panel kind. */
export function blockBackground(kind: 'raised' | 'lime' | 'gold' | 'orange' | 'amber' | 'red', onInk: boolean): string {
  switch (kind) {
    case 'raised':
      return onInk ? ink.surfaceAlt : brand.cobaltTint;
    case 'lime':
      return brand.lime;
    case 'gold':
    case 'orange':
      return brand.goldTint;
    case 'amber':
      return verdict.amber.bg;
    case 'red':
      return brand.redTint;
  }
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 32, 8: 40 } as const;

/** Shape: icon boxes 14; panels 18 to 22; buttons 16 to 18; the account card 24; chips fully round. */
export const radius = { sm: 10, md: 14, lg: 20, xl: 24, button: 18, pill: 999 } as const;

/** DM Sans, registered with expo-font in each app's root layout (packages/ui/src/fonts.ts). */
export const font = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  heavy: 'DMSans_800ExtraBold',
  /** The wordmark on the account card. */
  heavyItalic: 'DMSans_800ExtraBold_Italic',
  /** The balance on the account card only: DM Mono, a digital look (decision 2026-12-08). */
  cardDigits: 'DMMono_500Medium',
  /** Codes and references: DM Sans with tabular figures. */
  mono: 'DMSans_500Medium',
  monoBold: 'DMSans_700Bold',
} as const;

/** Type scale. 800 for amounts and titles, 600 to 700 for labels, 400 for body text. */
export const type = {
  display: { fontFamily: font.heavy, fontSize: 38, lineHeight: 42, letterSpacing: -1.2 },
  largeTitle: { fontFamily: font.heavy, fontSize: 26, lineHeight: 31, letterSpacing: -0.6 },
  title: { fontFamily: font.heavy, fontSize: 19, lineHeight: 24, letterSpacing: -0.3 },
  headline: { fontFamily: font.bold, fontSize: 16, lineHeight: 21 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  callout: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  footnote: { fontFamily: font.regular, fontSize: 12.5, lineHeight: 17 },
  amount: { fontFamily: font.heavy, fontSize: 44, lineHeight: 48, letterSpacing: -1.5 },
  /** Section labels: sentence case, muted, heavy. */
  label: { fontFamily: font.heavy, fontSize: 12.5, lineHeight: 16, letterSpacing: 0 },
  mono: { fontFamily: font.mono, fontSize: 12.5, lineHeight: 17 },
} as const;

/** Minimum touch target in points. */
export const minTouch = 44;

/** How long the person holds the approve bar, in milliseconds (rule 4: about 1.5 seconds). */
export const holdToApproveMs = 1500;
