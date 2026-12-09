import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  RefreshControl,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { blockBackground, blocks, brand, font, ink, minTouch, radius, space, type, verdict as verdictColours, type Ground, type Palette } from '@tenmina/tokens';
import type { CaseStep, Verdict } from '@tenmina/shared';
import { GroundContext, PaletteContext, useGround, usePalette, useReducedMotion } from './theme';

// Cobalt and lime components (document 03 section 6.1f). Flat: panels are told apart by a light grey fill or a 1 px
// line, never a shadow. Motion only when the person acts: nothing moves when a screen opens.

export type IconName = keyof typeof Ionicons.glyphMap;
const nativeDriver = Platform.OS !== 'web';

/** A form field's outline: 3.2:1 on white, so the field can be found (WCAG 1.4.11). Focus turns it cobalt. */
const fieldLine = '#8B8EA0';

export function haptic(kind: 'success' | 'warning' | 'tap' | 'heavy') {
  if (Platform.OS === 'web') return;
  if (kind === 'tap') void Haptics.selectionAsync();
  else if (kind === 'heavy') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  else
    void Haptics.notificationAsync(
      kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
    );
}

/* ---------- Text ---------- */

type Variant = keyof typeof type;

/** The font the cedi sign is drawn in: the phone's own, which has it. */
const signFont = Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif' });

/** The weight of one of our font files, read from its name ("DMSans_800ExtraBold" is 800). */
function weightOf(family: unknown): TextStyle['fontWeight'] {
  const m = typeof family === 'string' ? /_(\d00)/.exec(family) : null;
  return (m?.[1] ?? '400') as TextStyle['fontWeight'];
}

/**
 * DM Sans and DM Mono have no cedi sign (₵). Left alone, the phone borrows it from another font at regular weight,
 * so "GH₵ 1,935" shows a thin, odd sign beside a heavy amount. This draws the sign in the phone's own font at the
 * weight of the text around it, as the design shows it.
 */
export function withCedi(children: ReactNode, family: unknown): ReactNode {
  const w = weightOf(family);
  const split = (s: string, k: number): ReactNode =>
    s.includes('₵')
      ? s.split('₵').flatMap((part, i) => (i ? [<Text key={`c${k}-${i}`} style={{ fontFamily: signFont, fontWeight: w }}>₵</Text>, part] : [part]))
      : s;
  if (typeof children === 'string') return split(children, 0);
  if (Array.isArray(children)) return children.map((c, k) => (typeof c === 'string' ? split(c, k) : c));
  return children;
}

export function T({
  v = 'body',
  color,
  muted,
  style,
  children,
  header,
  numberOfLines,
}: {
  v?: Variant;
  color?: string;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  header?: boolean;
  numberOfLines?: number;
}) {
  const p = usePalette();
  return (
    <Text
      accessibilityRole={header ? 'header' : undefined}
      numberOfLines={numberOfLines}
      style={[type[v], { color: color ?? (muted ? p.textMuted : p.text), fontVariant: v === 'amount' || v === 'mono' ? ['tabular-nums'] : undefined }, style]}
    >
      {withCedi(children, StyleSheet.flatten([type[v], style])?.fontFamily)}
    </Text>
  );
}

/** A section label: sentence case, muted, heavy (".label" in the prototype). */
export function Label({ children, color, style }: { children: ReactNode; color?: string; style?: StyleProp<TextStyle> }) {
  const p = usePalette();
  return <Text style={[type.label, { color: color ?? p.textMuted }, style]}>{withCedi(children, StyleSheet.flatten([type.label, style])?.fontFamily)}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <T v="footnote" muted>{children}</T>;
}

/* ---------- Motion ---------- */

/**
 * Kept for the screens that wrap content in it. Version 4 does not animate a screen opening (rule 5), so this only
 * lays its children out.
 */
export function Rise({ children, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={style}>{children}</View>;
}

/** A still marker for the one thing that needs the person: gold by default. Nothing pulses (rule 5). */
export function Pulse({ children, size, radius: r, color = brand.gold }: { children?: ReactNode; size: number; radius: number; color?: string }) {
  return <View style={{ width: size, height: size, borderRadius: r, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>{children}</View>;
}

/* ---------- Screen ---------- */

/** A screen: white, a title, an optional round back button and a fixed footer. */
export function Screen({
  ground = 'paper',
  title,
  eyebrow,
  trailing,
  back,
  tabs,
  footer,
  background,
  refresh,
  children,
}: {
  ground?: Ground;
  /** Pull down to load again (UX proposal 13). */
  refresh?: { refreshing: boolean; onRefresh: () => void };
  /** A page colour other than the ground's, such as the light grey under the Money home's white tiles. */
  background?: string;
  title?: string;
  eyebrow?: string;
  trailing?: ReactNode;
  back?: boolean;
  tabs?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const g = useGround(ground);
  const p = usePalette(g);
  const insets = useSafeAreaInsets();
  return (
    <GroundContext.Provider value={g}>
      <PaletteContext.Provider value={null}>
        <View style={{ flex: 1, backgroundColor: background ?? p.ground }}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingTop: insets.top + space[3],
              paddingBottom: (tabs ? 96 : space[6]) + (footer ? 0 : insets.bottom),
              paddingHorizontal: 18,
              gap: space[4],
            }}
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
            refreshControl={refresh ? <RefreshControl refreshing={refresh.refreshing} onRefresh={refresh.onRefresh} tintColor={brand.cobalt} colors={[brand.cobalt]} /> : undefined}
          >
            {back || title || eyebrow || trailing ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: minTouch }}>
                {back ? <IconButton icon="chevron-back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /> : null}
                <View style={{ flex: 1, minWidth: 0 }}>
                  {eyebrow && !title ? <T v="footnote" muted>{eyebrow}</T> : null}
                  {title ? (
                    <T v={back ? 'title' : 'largeTitle'} header numberOfLines={2} style={back ? { fontSize: 19, lineHeight: 24 } : undefined}>
                      {title}
                    </T>
                  ) : null}
                  {eyebrow && title ? <T v="footnote" muted numberOfLines={2}>{eyebrow}</T> : null}
                </View>
                {trailing}
              </View>
            ) : null}
            {children}
          </ScrollView>
          {footer ? (
            <View style={{ paddingHorizontal: 18, paddingTop: space[3], paddingBottom: insets.bottom + space[3], gap: space[2], backgroundColor: p.ground }}>{footer}</View>
          ) : null}
        </View>
      </PaletteContext.Provider>
    </GroundContext.Provider>
  );
}

/** A round 44 point button: grey with an ink icon, or lime for the main money action. */
export function IconButton({ icon, label, onPress, tone = 'surface', dot }: { icon: IconName; label: string; onPress: () => void; tone?: 'surface' | 'paper' | 'lime' | 'cobalt'; dot?: boolean }) {
  const p = usePalette();
  const c = { surface: { bg: p.surface, fg: p.text }, paper: { bg: brand.paper, fg: brand.ink }, lime: { bg: brand.lime, fg: brand.ink }, cobalt: { bg: brand.cobalt, fg: brand.paper } }[tone];
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => ({ width: minTouch, height: minTouch, borderRadius: minTouch / 2, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.75 : 1 })}
    >
      <Ionicons name={icon} size={20} color={c.fg} />
      {/* A gold dot: something needs the person. The label says so too. */}
      {dot ? <View style={{ position: 'absolute', top: 9, right: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: brand.gold, borderWidth: 2, borderColor: c.bg }} /> : null}
    </Pressable>
  );
}

/** A round-ended action (".pill" in the prototype): lime for the main money action, grey for the others. */
export function Pill({ title, icon, tone = 'surface', onPress }: { title: string; icon?: IconName; tone?: 'surface' | 'lime'; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({ flex: 1, height: 46, borderRadius: 23, paddingHorizontal: space[3], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: tone === 'lime' ? brand.lime : p.surface, opacity: pressed ? 0.8 : 1 })}
    >
      {icon ? <Ionicons name={icon} size={16} color={brand.ink} /> : null}
      <Text numberOfLines={1} style={[type.headline, { fontSize: 14, lineHeight: 18, fontFamily: tone === 'lime' ? font.heavy : font.bold, color: brand.ink }]}>{title}</Text>
    </Pressable>
  );
}

/** Two or three choices in a grey track (".seg" in the prototype); the chosen one is white. */
export function Segmented<K extends string>({ options, value, onChange, label }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void; label: string }) {
  const p = usePalette();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={{ flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: p.surface }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) {
                haptic('tap');
                onChange(o.key);
              }
            }}
            style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? brand.paper : 'transparent' }}
          >
            <Text style={[type.headline, { fontSize: 14.5, lineHeight: 18, fontFamily: on ? font.heavy : font.semibold, color: on ? brand.ink : p.textMuted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Surfaces ---------- */

/**
 * surface: light grey fill. ground: white with a 1 px line. raised: cobalt tint (Bloc's black strip). lime: proof.
 * gold (orange is the Bloc name): needs you. amber, red: their tints.
 */
export type PanelTone = 'surface' | 'raised' | 'lime' | 'gold' | 'orange' | 'amber' | 'red' | 'ground';

/** Colours of a panel, and the palette its contents draw with (tokens `blocks`). */
export function usePanelColors(tone: PanelTone): { bg: string; fg: string; muted: string; palette: Palette | null; border?: string; borderWidth?: number } {
  const p = usePalette();
  const onInk = p.ground === ink.ground;
  switch (tone) {
    case 'raised':
      // A note (prototype ".panel.fill"): grey, no edge. On the camera's dark ground it keeps its raised tone.
      if (onInk) return { bg: blockBackground('raised', true), fg: blocks.raisedOnInk.text, muted: blocks.raisedOnInk.textMuted, palette: blocks.raisedOnInk };
      return { bg: p.surface, fg: p.text, muted: p.textMuted, palette: null };
    case 'lime':
    case 'amber':
    case 'red':
      return { bg: blockBackground(tone, onInk), fg: blocks[tone].text, muted: blocks[tone].textMuted, palette: blocks[tone] };
    case 'gold':
    case 'orange':
      // Needs you (prototype: a white card with a 1.5 point gold edge).
      return { bg: p.ground, fg: p.text, muted: p.textMuted, palette: null, border: brand.gold, borderWidth: 1.5 };
    default:
      // A card (prototype ".panel"): white with a thin edge. 'surface' and 'ground' are the same card.
      return { bg: p.ground, fg: p.text, muted: p.textMuted, palette: null, border: p.lineStrong };
  }
}

export function Panel({
  tone = 'surface',
  onPress,
  children,
  style,
  accessibilityLabel,
}: {
  tone?: PanelTone;
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const c = usePanelColors(tone);
  const base: ViewStyle = { backgroundColor: c.bg, borderRadius: radius.lg, padding: space[4], gap: space[3], borderWidth: c.border ? (c.borderWidth ?? 1) : 0, borderColor: c.border };
  const inner = c.palette ? <PaletteContext.Provider value={c.palette}>{children}</PaletteContext.Provider> : children;
  if (!onPress) return <View style={[base, style]}>{inner}</View>;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}
    >
      {inner}
    </Pressable>
  );
}

export type IconTone = 'ink' | 'cobalt' | 'lime' | 'gold' | 'orange' | 'surface' | 'paper';

/** A 42 point icon box (radius 14). Cobalt tint is the default Tenmina mark; ink is the Bloc name for it. */
export function IconTile({ name, tone = 'cobalt', size = 42 }: { name: IconName; tone?: IconTone; size?: number }) {
  const p = usePalette();
  const map = {
    ink: { bg: brand.cobaltTint, fg: brand.cobaltText },
    cobalt: { bg: brand.cobaltTint, fg: brand.cobaltText },
    lime: { bg: brand.lime, fg: brand.ink },
    gold: { bg: brand.goldTint, fg: brand.goldText },
    orange: { bg: brand.goldTint, fg: brand.goldText },
    surface: { bg: p.surface, fg: p.text },
    paper: { bg: brand.paper, fg: brand.ink },
  }[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 3, backgroundColor: map.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={size * 0.48} color={map.fg} />
    </View>
  );
}

/** A round cobalt button face with an arrow, at the end of anything that opens. */
export function ArrowBox({ color = brand.cobalt, arrow = brand.paper }: { color?: string; arrow?: string }) {
  return (
    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="arrow-forward" size={18} color={arrow} />
    </View>
  );
}

/**
 * cobalt: Tenmina's state ("With Tenmina staff"). gold (orange is the Bloc name): needs you. ok: done or proof.
 * lime: sealed, held. ink: Bloc name for cobalt. amber, red: their tints.
 */
export type ChipTone = 'cobalt' | 'gold' | 'ok' | 'lime' | 'orange' | 'amber' | 'red' | 'ink' | 'paper' | 'surface';

export function Chip({ label, tone = 'surface', icon }: { label: string; tone?: ChipTone; icon?: IconName }) {
  const p = usePalette();
  const map = {
    cobalt: { bg: brand.cobaltTint, fg: brand.cobaltText },
    ink: { bg: brand.cobaltTint, fg: brand.cobaltText },
    gold: { bg: brand.goldTint, fg: brand.goldText },
    orange: { bg: brand.goldTint, fg: brand.goldText },
    ok: { bg: brand.limeTrack, fg: brand.limeDeep },
    lime: { bg: brand.lime, fg: brand.ink },
    amber: { bg: verdictColours.amber.bg, fg: verdictColours.amber.text },
    red: { bg: brand.redTint, fg: brand.red },
    paper: { bg: brand.paper, fg: brand.ink },
    surface: { bg: p.surface, fg: p.text },
  }[tone];
  // A white chip can sit on white, so it keeps a thin outline.
  const outline = tone === 'paper';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 5, backgroundColor: map.bg, borderRadius: 13, minHeight: 26, paddingHorizontal: 10, borderWidth: outline ? 1 : 0, borderColor: p.lineStrong }}>
      {icon ? <Ionicons name={icon} size={13} color={map.fg} /> : null}
      <Text style={[type.footnote, { fontFamily: type.label.fontFamily, fontSize: 12, lineHeight: 16, color: map.fg }]}>{label}</Text>
    </View>
  );
}

/** A verdict is a badge with its word and a shield icon, in its own fixed colours, and appears only on a verdict (rule 6). */
export function VerdictChip({ verdict, suffix }: { verdict: Verdict; suffix?: string }) {
  const map = {
    green: { icon: 'shield-checkmark' as IconName, word: 'Green' },
    amber: { icon: 'shield-half' as IconName, word: 'Amber' },
    red: { icon: 'shield' as IconName, word: 'Red' },
  }[verdict];
  const c = verdictColours[verdict];
  const label = suffix ? `${map.word} ${suffix}` : map.word;
  return (
    <View accessible accessibilityLabel={`Verdict: ${label}`} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, backgroundColor: c.bg, borderRadius: 15, minHeight: 30, paddingHorizontal: 12 }}>
      <Ionicons name={map.icon} size={15} color={c.text} />
      <Text style={[type.footnote, { fontFamily: type.label.fontFamily, fontSize: 13, lineHeight: 17, color: c.text }]}>{label}</Text>
    </View>
  );
}

/** A deep lime tick on its track, or a red cross on its tint. */
export function Tick({ ok = true, size = 22 }: { ok?: boolean; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: ok ? brand.limeTrack : brand.redTint, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={ok ? 'checkmark' : 'close'} size={size * 0.66} color={ok ? brand.limeDeep : brand.red} />
    </View>
  );
}

/** A row in a list: icon box, title, detail and something on the right, with a 1 px line under it. */
export function ListRow({
  icon,
  iconTone,
  title,
  detail,
  trailing,
  onPress,
  last,
  lines,
  end,
}: {
  icon?: IconName;
  iconTone?: IconTone;
  title: string;
  detail?: string;
  /** Cap the title and the detail at this many lines each (the full text is still read out). */
  lines?: number;
  /** Short text after the detail that is never cut, such as an amount ("GH₵ 1,850"): the detail shortens instead. */
  end?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const p = usePalette();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[3], borderBottomWidth: last ? 0 : 1, borderBottomColor: p.line }}>
      {icon ? <IconTile name={icon} tone={iconTone ?? 'surface'} /> : null}
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <T v="headline" style={{ fontSize: 15 }} numberOfLines={lines ? lines + 1 : undefined}>{title}</T>
        {detail && end ? (
          <View style={{ flexDirection: 'row', minWidth: 0 }}>
            <T v="footnote" muted numberOfLines={lines} style={{ flexShrink: 1 }}>{detail}</T>
            <T v="footnote" muted numberOfLines={1} style={{ flexShrink: 0 }}>{` · ${end}`}</T>
          </View>
        ) : detail || end ? (
          <T v="footnote" muted numberOfLines={lines}>{detail || end}</T>
        ) : null}
      </View>
      {trailing}
      {onPress && !trailing ? <Ionicons name="chevron-forward" size={18} color={p.textMuted} /> : null}
    </View>
  );
  const said = [detail, end].filter(Boolean).join(' · ');
  if (!onPress) return <View accessible accessibilityLabel={said ? `${title}. ${said}` : title}>{body}</View>;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={said ? `${title}. ${said}` : title}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {body}
    </Pressable>
  );
}

/**
 * A setting that is on or off. The whole row toggles it, so the touch target is the row and not a small switch.
 * The track is cobalt when on (ink for a test setting that takes the phone offline) and muted grey when off.
 */
export function SwitchRow({
  title,
  detail,
  value,
  onChange,
  icon,
  iconTone,
  onTone = 'cobalt',
  last,
  disabled,
}: {
  title: string;
  detail?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  icon?: IconName;
  iconTone?: IconTone;
  onTone?: 'cobalt' | 'lime' | 'orange';
  last?: boolean;
  disabled?: boolean;
}) {
  const p = usePalette();
  const on = onTone === 'orange' ? brand.ink : brand.cobalt;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onChange(!value);
      }}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2], borderBottomWidth: last ? 0 : 1, borderBottomColor: p.line, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}
    >
      {icon ? <IconTile name={icon} tone={iconTone ?? 'surface'} /> : null}
      <View style={{ flex: 1, gap: 1 }}>
        <T v="headline" style={{ fontSize: 15 }}>{title}</T>
        {detail ? <T v="footnote" muted>{detail}</T> : null}
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: value ? on : p.textMuted, alignItems: value ? 'flex-end' : 'flex-start', justifyContent: 'center' }}>
        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: brand.paper }} />
      </View>
    </Pressable>
  );
}

/** Something only this person can do: a white panel with a gold border, a gold "Needs you" badge and an arrow (rule 7). */
/** `chip` names the action ("Approve", "Pay"); without it the chip says "Needs you". `count` adds "· N" either way. */
export function NeedsYou({ title, detail, count, chip, onPress }: { title: string; detail?: string; count?: number; chip?: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${chip ?? 'Needs you'}. ${title}. ${detail ?? ''}${count && count > 1 ? `. ${count} things need you` : ''}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], borderRadius: radius.lg, borderWidth: 1.5, borderColor: brand.gold, backgroundColor: brand.paper, opacity: pressed ? 0.85 : 1 })}
    >
      <PaletteContext.Provider value={blocks.ticket}>
        <IconTile name="notifications" tone="gold" />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Chip tone="gold" label={count && count > 1 ? `${chip ?? 'Needs you'} · 1 of ${count}` : chip ?? 'Needs you'} />
          <T v="headline">{title}</T>
          {detail ? <T v="footnote" muted>{detail}</T> : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={blocks.ticket.textMuted} />
      </PaletteContext.Provider>
    </Pressable>
  );
}

/* ---------- Progress ---------- */

/** Steps as short bars: deep lime when done, cobalt for the current one, grey to come (".steps" in the prototype). */
export function SegBar({ done, total, current = true, onDark }: { done: number; total: number; current?: boolean; onDark?: boolean }) {
  const p = usePalette();
  return (
    // aria-value* as well: React Native Web drops accessibilityValue, and a progress bar with no value reads as "busy".
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: done, text: `${done} of ${total}` }} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={`${done} of ${total}`} style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < done ? (onDark ? brand.lime : brand.limeDeep) : i === done && current ? brand.cobalt : onDark ? ink.lineStrong : p.lineStrong }}
        />
      ))}
    </View>
  );
}


/**
 * The steps of a case as a plain list (prototype c-check): a round 28 point marker, deep lime tick on its track when
 * done, a cobalt dot on its tint for now, grey for later; the title and its detail beside it.
 */
export function StepTrail({ steps, onStep }: { steps: CaseStep[]; onStep?: (s: CaseStep) => (() => void) | undefined }) {
  const p = usePalette();
  return (
    <View>
      {steps.map((s, i) => {
        const press = onStep?.(s);
        const marker = (
          <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: s.state === 'done' ? brand.limeTrack : s.state === 'current' ? brand.cobaltTint : p.surface }}>
            {s.state === 'done' ? <Ionicons name="checkmark" size={15} color={brand.limeDeep} /> : s.state === 'current' ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: brand.cobalt }} /> : null}
          </View>
        );
        const text = (
          <View style={{ flex: 1, gap: 1 }}>
            <T v="headline" style={{ fontSize: 15, textDecorationLine: press ? 'underline' : 'none' }}>{s.title}</T>
            {s.detail ? <T v="footnote" muted>{s.detail}</T> : null}
          </View>
        );
        const row = { flexDirection: 'row' as const, gap: space[3], paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: p.line };
        const label = `${s.title}. ${s.state === 'done' ? 'Done' : s.state === 'current' ? 'Now' : 'Later'}. ${s.detail ?? ''}`;
        return press ? (
          <Pressable key={s.id} onPress={press} accessibilityRole="link" accessibilityLabel={label} style={row}>
            {marker}
            {text}
          </Pressable>
        ) : (
          <View key={s.id} style={row} accessible accessibilityLabel={label}>
            {marker}
            {text}
          </View>
        );
      })}
    </View>
  );
}

/** Horizontal dot stepper for errands: ticks, a cobalt "now", empty circles. */
export function DotStepper({ labels, done }: { labels: string[]; done: number }) {
  const p = usePalette();
  const n = labels.length;
  const text = `Step ${Math.min(done + 1, n)} of ${n}: ${labels[Math.min(done, n - 1)] ?? ''}`;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: n, now: done, text }}
      aria-valuemin={0}
      aria-valuemax={n}
      aria-valuenow={done}
      aria-valuetext={text}
      style={{ flexDirection: 'row', gap: 6 }}
    >
      {labels.map((l, i) => {
        const state = i < done ? 'done' : i === done ? 'now' : 'later';
        return (
          <View key={l} style={{ flex: 1, gap: 5 }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: state === 'done' ? brand.limeDeep : state === 'now' ? brand.cobalt : p.lineStrong }} />
            <T
              v="footnote"
              color={state === 'done' ? brand.limeDeep : state === 'now' ? p.text : p.textMuted}
              style={{ fontSize: 12, fontFamily: state === 'later' ? undefined : font.bold }}
            >
              {state === 'done' ? `\u2713 ${l}` : l}
            </T>
          </View>
        );
      })}
    </View>
  );
}

/* ---------- Buttons ---------- */

/**
 * primary: cobalt, the main action. money: lime with ink text, the main money action (Pay in, Set aside).
 * dark (the Bloc name) and soft: grey, a second action. ink: dark. quiet: cobalt text. danger: red on its tint.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'money' | 'dark' | 'soft' | 'ink' | 'quiet' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
}) {
  const p = usePalette();
  const onInk = p.ground === ink.ground;
  const s = {
    primary: { bg: brand.cobalt, fg: brand.paper },
    money: { bg: brand.lime, fg: brand.ink },
    dark: { bg: p.surface, fg: p.text },
    soft: { bg: p.surface, fg: p.text },
    ink: { bg: onInk ? brand.paper : brand.ink, fg: onInk ? brand.ink : brand.paper },
    quiet: { bg: 'transparent', fg: onInk ? brand.lime : brand.cobaltText },
    danger: { bg: brand.redTint, fg: brand.red },
  }[variant];
  const slim = variant === 'quiet';
  const off = disabled || loading;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => ({
        minHeight: slim ? 46 : 54,
        borderRadius: radius.button,
        backgroundColor: s.bg,
        opacity: off ? 0.45 : pressed ? 0.85 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space[2],
        paddingHorizontal: space[5],
      })}
    >
      {loading ? <ActivityIndicator color={s.fg} /> : icon ? <Ionicons name={icon} size={19} color={s.fg} /> : null}
      <T v="headline" color={s.fg} style={{ fontSize: slim ? 15 : 16, fontFamily: type.largeTitle.fontFamily }}>{title}</T>
    </Pressable>
  );
}

/**
 * Hold to approve (rule 4): a dark bar that fills cobalt while it is pressed, about 1.5 seconds; letting go empties
 * it. Money never moves by a stray tap. With a screen reader on, a double tap approves, since holding is hard there.
 * With Reduce Motion on, the bar does not fill: it approves after the same hold.
 */
export function HoldButton({
  label,
  onConfirm,
  disabled,
  loading,
  holdMs,
  screenReader,
}: {
  label: string;
  onConfirm: () => void;
  disabled?: boolean;
  loading?: boolean;
  holdMs: number;
  screenReader: boolean;
}) {
  const reduced = useReducedMotion();
  const fill = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const off = disabled || loading;

  function done() {
    haptic('heavy');
    onConfirm();
    fill.setValue(0);
  }
  function start() {
    if (off || screenReader) return;
    haptic('tap');
    if (reduced) {
      timer.current = setTimeout(done, holdMs);
      return;
    }
    Animated.timing(fill, { toValue: 1, duration: holdMs, easing: Easing.linear, useNativeDriver: nativeDriver }).start(({ finished }) => {
      if (finished) done();
    });
  }
  function cancel() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    fill.stopAnimation();
    if (reduced) fill.setValue(0);
    else Animated.timing(fill, { toValue: 0, duration: 250, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver }).start();
  }

  return (
    <Pressable
      onPressIn={start}
      onPressOut={cancel}
      onPress={screenReader && !off ? onConfirm : undefined}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={screenReader ? 'Double tap to approve.' : 'Press and hold to approve.'}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={{ height: 60, borderRadius: radius.button, backgroundColor: brand.ink, overflow: 'hidden', opacity: off ? 0.45 : 1, justifyContent: 'center' }}
    >
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: brand.cobalt, transformOrigin: 'left', transform: [{ scaleX: fill }] }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        {loading ? <ActivityIndicator color={brand.paper} /> : <Ionicons name="finger-print" size={20} color={brand.paper} />}
        <T v="headline" color={brand.paper} style={{ fontFamily: type.largeTitle.fontFamily }}>{screenReader ? label : `Hold to ${label.charAt(0).toLowerCase()}${label.slice(1)}`}</T>
      </View>
    </Pressable>
  );
}

/** Six boxes over one hidden input, so paste and one-time-code autofill still work. */
export function CodeField({ value, onChange, label, autoFocus }: { value: string; onChange: (v: string) => void; label: string; autoFocus?: boolean }) {
  const p = usePalette();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  return (
    <Pressable onPress={() => input.current?.focus()} accessibilityLabel={label} style={{ gap: space[2] }}>
      <T v="footnote" muted style={{ fontFamily: type.headline.fontFamily }}>{label}</T>
      <View style={{ flexDirection: 'row', gap: space[2] }}>
        {digits.map((d, i) => {
          const active = i === Math.min(value.length, 5) && value.length < 6;
          return (
            <View
              key={i}
              style={{ flex: 1, height: 56, borderRadius: radius.md, backgroundColor: p.ground, borderWidth: active ? 2 : 1.5, borderColor: active ? brand.cobalt : fieldLine, alignItems: 'center', justifyContent: 'center' }}
            >
              <T v="title" style={{ fontVariant: ['tabular-nums'] }}>{d.trim()}</T>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        maxLength={6}
        accessibilityLabel={label}
        style={{ position: 'absolute', opacity: 0.01, height: 56, width: '100%', top: 26 }}
      />
    </Pressable>
  );
}

/** A labelled text input: white, a grey outline that turns cobalt while typing. */
export function Input({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  keyboardType,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad';
  hint?: string;
}) {
  const p = usePalette();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T v="footnote" muted style={{ fontFamily: type.headline.fontFamily }}>{label}</T>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholder={placeholder}
        placeholderTextColor={p.textMuted}
        multiline={multiline}
        keyboardType={keyboardType}
        accessibilityLabel={label}
        style={[
          type.body,
          {
            color: p.text,
            backgroundColor: p.ground === ink.ground ? p.surface : brand.paper,
            borderWidth: 1.5,
            borderColor: focus ? brand.cobalt : fieldLine,
            borderRadius: radius.md,
            paddingHorizontal: 14,
            paddingVertical: space[3],
            minHeight: multiline ? 88 : 50,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
      />
      {hint ? <T v="footnote" muted>{hint}</T> : null}
    </View>
  );
}

/** Two big answer buttons, sized for outdoor use. The chosen one is cobalt. */
export function YesNo({ value, onChange, label }: { value?: 'yes' | 'no'; onChange: (v: 'yes' | 'no') => void; label: string }) {
  const p = usePalette();
  const opt = (v: 'yes' | 'no', text: string) => {
    const on = value === v;
    return (
      <Pressable
        key={v}
        onPress={() => {
          haptic('tap');
          onChange(v);
        }}
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${label}: ${text}`}
        style={({ pressed }) => ({
          width: 58,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? brand.cobalt : p.surface,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <T v="headline" color={on ? brand.paper : p.text} style={{ fontSize: 15 }}>{text}</T>
      </Pressable>
    );
  };
  return <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 6 }}>{[opt('yes', 'Yes'), opt('no', 'No')]}</View>;
}

/** One choice in a group of options, as a full-width row with a cobalt radio. */
export function Choice({ selected, onPress, title, detail }: { selected: boolean; onPress: () => void; title: string; detail?: string }) {
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={detail ? `${title}. ${detail}` : title}
      style={({ pressed }) => ({ flexDirection: 'row', gap: space[3], alignItems: 'center', paddingVertical: space[2], minHeight: minTouch, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: selected ? brand.cobalt : fieldLine, alignItems: 'center', justifyContent: 'center' }}>
        {selected ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: brand.cobalt }} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <T v="headline" style={{ fontSize: 15, fontFamily: selected ? type.headline.fontFamily : type.callout.fontFamily }}>{title}</T>
        {detail ? <T v="footnote" muted>{detail}</T> : null}
      </View>
    </Pressable>
  );
}

/* ---------- States ---------- */

export function Loading() {
  const p = usePalette();
  return (
    <View style={{ gap: space[3] }} accessibilityLabel="Loading">
      {[180, 64, 64].map((h, i) => (
        <View key={i} style={{ height: h, borderRadius: i ? radius.lg : radius.xl, backgroundColor: p.surface }} />
      ))}
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Panel tone="red">
      <T v="headline">We could not load this</T>
      <T v="callout" muted>{message}</T>
      <Button title="Try again" variant="ink" onPress={onRetry} />
    </Panel>
  );
}
