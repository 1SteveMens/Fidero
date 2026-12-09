import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Defs, Path, Text as SvgText, TextPath } from 'react-native-svg';
import { formatMoney, type Money } from '@tenmina/shared';
import { blocks, brand, font, radius, space } from '@tenmina/tokens';
import { PaletteContext, usePalette } from './theme';
import { Chip, T, haptic } from './ui';

/**
 * The round seal ("Held at the bank · released on proof"). Still: version 4 moves nothing on its own (rule 5).
 * Kept for the screens that show it; it is not drawn on the account card any more.
 */
export function Seal({ id, ring, text, check, size = 132, words = 'HELD AT THE BANK · RELEASED ON PROOF · ' }: { id: string; ring: string; text: string; check: string; size?: number; words?: string }) {
  return (
    // Decoration: the words are said elsewhere on the screen, so screen readers skip the seal.
    <View style={{ width: size, height: size }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Defs>
          <Path id={id} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </Defs>
        <Circle cx={60} cy={60} r={56} fill="none" stroke={ring} strokeWidth={1.5} />
        <Circle cx={60} cy={60} r={31} fill="none" stroke={ring} strokeWidth={1.5} />
        <SvgText fill={text} fontSize={8.5} letterSpacing={1.6} fontFamily={font.bold}>
          <TextPath href={`#${id}`}>{words}</TextPath>
        </SvgText>
        <Path d="M49 61l7 7 15-16" fill="none" stroke={check} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

/**
 * The soft ring pattern of the account card: fine circles spreading from beyond its bottom right corner. Drawn in the
 * card's own space (350 by 221) and shifted up by `top` so the pattern runs on across both halves of the card.
 */
function CardRings({ color, opacity, top, height }: { color: string; opacity: number; top: number; height: number }) {
  return (
    <Svg style={{ position: 'absolute', left: 0, right: 0, top }} width="100%" height={height} viewBox="0 0 350 221" preserveAspectRatio="xMaxYMax slice" pointerEvents="none">
      {Array.from({ length: 34 }, (_, i) => (
        <Circle key={i} cx={372} cy={250} r={(i + 1) * 13} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={1} />
      ))}
    </Svg>
  );
}

/** A small account card, 44 by 30, lime over ink like the big one, for "From" in Where the money goes. Decoration. */
export function MiniCard() {
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 44, height: 30, borderRadius: 6, overflow: 'hidden' }}>
      <View style={{ flex: 16, backgroundColor: brand.lime, paddingLeft: 5, paddingTop: 2 }}>
        <T v="footnote" color={brand.ink} style={{ fontSize: 7, lineHeight: 9, fontFamily: font.heavyItalic }}>tenmina</T>
      </View>
      <View style={{ flex: 14, backgroundColor: brand.ink }} />
    </View>
  );
}

/** A progress ring: deep lime on its track (".ring" in the prototype). */
export function ProgressRing({ progress, label, size = 44 }: { progress: number; label: string; size?: number }) {
  const p = Math.max(0, Math.min(1, progress));
  const c = 2 * Math.PI * 18;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(p * 100) }} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 44 44">
        <Circle cx={22} cy={22} r={18} fill="none" stroke={brand.limeTrack} strokeWidth={5} />
        {p > 0 ? <Circle cx={22} cy={22} r={18} fill="none" stroke={brand.limeDeep} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform="rotate(-90 22 22)" /> : null}
      </Svg>
    </View>
  );
}

/** One commitment inside the account (decision 2026-11-17): money set aside for one deal. */
export interface AccountCommitmentRow {
  id: string;
  /** What the money is for, for example "Plot at Kasoa". */
  label: string;
  /** Purchase, Building, Event, Repair, ... */
  kind: string;
  /** One plain sentence on its state. */
  state: string;
  amount: Money;
  /** "set aside" or "agreed". */
  amountNote: string;
  href: string;
  needsYou?: boolean;
  /** How far along it is, 0 to 1, for its progress ring. Without it the row shows an icon box. */
  progress?: number;
}

export interface TenminaAccountCardData {
  /** The client's one pay-in reference at the bank. */
  reference: string;
  heldAt: string;
  /** One line per currency the client pays in. */
  balances: { held: Money; free: Money; setAside: Money }[];
  commitments: AccountCommitmentRow[];
  href: string;
}

/** The card's shape: a bank card's proportions (85.6 by 54 mm), lime on top, ink below. */
const CARD_RATIO = 1.586;
const TOP_SHARE = 118 / 221;

/** Balance size on the card: 23 in DM Mono, smaller for a long figure so it stays on one line at 375 wide. */
function balanceSize(text: string) {
  return text.length > 16 ? 18 : text.length > 13 ? 21 : 23;
}

/**
 * The client's one Tenmina account (rule 2, decisions 2026-11-17 and 2026-12-08). The only thing shaped like a card:
 * a bank card's proportions, lime over ink, a soft ring pattern across both halves, flat with no shadow. On top,
 * the wordmark and the bank that holds the money; below, the balance in DM Mono, the holder, the pay-in reference and
 * a check seal. Never a payment card: no card number, expiry, chip or contactless mark, because the bank holds the
 * money and releases it only on proof (RUL-01). Pay in and Statement are buttons under the card, never on it.
 * Contrast: ink on lime 13.3:1, white on ink 17:1. Pass `rows` to show the commitments under the card.
 */
export function TenminaAccountCard({ account, holder, max = 4, rows = true, display, switcher }: {
  account: TenminaAccountCardData; holder: string; max?: number; rows?: boolean;
  /** The balance in the client's own currency (UX proposal 7): "≈ £1,250" large, "GH₵ 20,000 held at the bank" small. */
  display?: { headline: string; note: string } | null;
  /**
   * The GH₵ | £ switch, in the lime band where the shield sits (founder, 9 December 2026: the one thing on the card
   * that is pressed besides the card itself). It is laid over the card as a sibling, not inside the card's button,
   * so a screen reader reaches both.
   */
  switcher?: ReactNode;
}) {
  const [w, setW] = useState(350);
  const h = w / CARD_RATIO;
  const topH = Math.round(h * TOP_SHARE);
  return (
    <View style={{ gap: space[2] }}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width || 350)} style={{ height: h }}>
      <Pressable
        onPress={() => {
          haptic('tap');
          router.push(account.href as never);
        }}
        accessibilityRole="button"
        accessibilityLabel={`Your Tenmina account, ${holder}, reference ${account.reference}. ${account.balances.map((b) => `${formatMoney(b.held)} held by ${account.heldAt}, ${formatMoney(b.free)} free to use, ${formatMoney(b.setAside)} set aside`).join('. ')}.${display ? ` About ${display.headline.replace('≈ ', '')} at the guide rate.` : ''}`}
        style={({ pressed }) => ({ height: h, borderRadius: radius.lg, opacity: pressed ? 0.94 : 1 })}
      >
        <View style={{ flex: 1, borderRadius: radius.lg, overflow: 'hidden' }}>
          <View style={{ height: topH, backgroundColor: brand.lime, overflow: 'hidden', paddingHorizontal: 22, paddingTop: 18 }}>
            <CardRings color={brand.ink} opacity={0.1} top={0} height={h} />
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space[2] }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="title" color={brand.ink} style={{ fontFamily: font.heavyItalic, fontSize: 24, lineHeight: 29, letterSpacing: -0.6 }}>tenmina</T>
                <T v="footnote" color={brand.ink} numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 12, opacity: 0.72 }}>{`Held at ${account.heldAt}`}</T>
              </View>
              {switcher ? <View style={{ height: 30 }} /> : <Ionicons name="shield-checkmark-outline" size={24} color={brand.ink} />}
            </View>
          </View>
          <View style={{ flex: 1, backgroundColor: brand.ink, overflow: 'hidden', paddingHorizontal: 22, paddingTop: 10, justifyContent: 'space-between', paddingBottom: 14 }}>
            <CardRings color={brand.paper} opacity={0.07} top={-topH} height={h} />
            <View>
              {display ? (
                <>
                  <T v="headline" color={brand.paper} numberOfLines={1} style={{ fontFamily: font.cardDigits, fontSize: balanceSize(display.headline), lineHeight: balanceSize(display.headline) + 5, letterSpacing: 0.6 }}>{display.headline}</T>
                  <T v="footnote" color={brand.paper} numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 12, opacity: 0.75 }}>{display.note}</T>
                </>
              ) : account.balances.map((b) => {
                const t = formatMoney(b.held);
                const z = account.balances.length > 1 ? 17 : balanceSize(t);
                return <T key={b.held.currency} v="headline" color={brand.paper} numberOfLines={1} style={{ fontFamily: font.cardDigits, fontSize: z, lineHeight: z + 5, letterSpacing: 0.6 }}>{t}</T>;
              })}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <T v="footnote" color={brand.paper} numberOfLines={1} style={{ flex: 1, fontFamily: font.bold, fontSize: 12.5, letterSpacing: 0.8 }}>
                {holder}
                <T v="footnote" color={brand.paper} style={{ fontFamily: font.bold, fontSize: 12.5, letterSpacing: 0.8, opacity: 0.75 }}>{`   ${account.reference}`}</T>
              </T>
              <View aria-hidden style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: brand.cobalt, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="checkmark" size={17} color={brand.paper} />
              </View>
            </View>
          </View>
        </View>
      </Pressable>
      {switcher ? <View style={{ position: 'absolute', top: 14, right: 16 }}>{switcher}</View> : null}
      </View>
      {rows ? <CommitmentList commitments={account.commitments} max={max} moreHref={account.href} /> : null}
    </View>
  );
}

/**
 * The commitments inside the account (".item" rows with a ring in the prototype): a progress ring, the name, its kind
 * and state (or a gold "needs you" chip), and the amount. `max` rows, then "See all".
 */
export function CommitmentList({ commitments, max = 50, moreHref }: { commitments: AccountCommitmentRow[]; max?: number; moreHref?: string }) {
  const p = usePalette();
  const shown = commitments.slice(0, max);
  const open = (href: string) => {
    haptic('tap');
    router.push(href as never);
  };
  if (!shown.length) return null;
  return (
    <View>
      {shown.map((c, i) => (
        <Pressable
          key={c.id}
          onPress={() => open(c.href)}
          accessibilityRole="button"
          accessibilityLabel={`${c.kind}: ${c.label}. ${formatMoney(c.amount)} ${c.amountNote}. ${c.state}${c.needsYou ? ' Needs you.' : ''}`}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], minHeight: 60, borderTopWidth: i ? 1 : 0, borderTopColor: p.line, opacity: pressed ? 0.75 : 1 })}
        >
          <ProgressRing progress={c.progress ?? 0} label={`${c.label}: ${Math.round((c.progress ?? 0) * 100)}% ${c.amountNote}`} />
          {/* minWidth 0 lets a long name shrink and end in "…" instead of running under the amount */}
          <View style={{ flex: 1, minWidth: 0, gap: 3, alignItems: 'flex-start' }}>
            <T v="headline" style={{ fontSize: 15.5 }} numberOfLines={2}>{c.label}</T>
            {c.needsYou ? <Chip tone="gold" label={`${c.kind} · needs you`} /> : <T v="footnote" muted numberOfLines={1}>{`${c.kind} · ${c.state}`}</T>}
          </View>
          <T v="headline" style={{ fontSize: 15, fontVariant: ['tabular-nums'], flexShrink: 0 }}>{formatMoney(c.amount)}</T>
        </Pressable>
      ))}
      {moreHref && commitments.length > shown.length ? (
        <Pressable onPress={() => open(moreHref)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
          <T v="footnote" color={brand.cobaltText} style={{ fontFamily: font.bold, textDecorationLine: 'underline' }}>{`See all ${commitments.length} commitments`}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Where the money goes (rule 3): From (a small account card and the line it is paid from), a dashed line with
 * "Sent by the bank, not Tenmina", and To (the payee with its bank, masked account and "name matched").
 */
export function MoneyBox({
  from,
  to,
  toDetail,
  bank,
  nameMatched = true,
}: {
  /** The line it is paid from, for example "Build at Kasoa · set aside". */
  from: string;
  /** The payee's name. */
  to: string;
  /** The payee's bank and masked account, for example "Ecobank ••• 4471". */
  toDetail: string;
  /** The partner bank that sends it. */
  bank: string;
  /** The bank's account-name check (FR-ESC-015): null while it is pending. */
  nameMatched?: boolean | null;
}) {
  const check = nameMatched === null ? 'name check pending' : nameMatched ? 'name matched' : 'name not matched';
  const p = usePalette();
  const initials = to.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  return (
    <View accessible accessibilityLabel={`Where the money goes. From ${from}. Sent by ${bank}, not Tenmina. To ${to}${toDetail ? `, ${toDetail}` : ''}, ${check}.`} style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: p.lineStrong, padding: 18, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <MiniCard />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="footnote" muted style={{ fontFamily: font.bold, fontSize: 11.5 }}>From</T>
          <T v="headline" style={{ fontSize: 15 }}>{from}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 44, alignItems: 'center' }}>
          <View style={{ width: 0, height: 28, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: brand.limeDeep }} />
        </View>
        <Chip tone="surface" label={`Sent by ${bank}, not Tenmina`} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <T v="footnote" color={brand.ink} style={{ fontFamily: font.heavy, fontSize: 14 }}>{initials}</T>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="footnote" muted style={{ fontFamily: font.bold, fontSize: 11.5 }}>To</T>
          <T v="headline" style={{ fontSize: 15 }}>{to}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            {toDetail ? <T v="footnote" muted>{`${toDetail} ·`}</T> : null}
            {nameMatched === null ? null : <Ionicons name={nameMatched ? 'checkmark' : 'close'} size={13} color={nameMatched ? brand.limeDeep : brand.red} />}
            <T v="footnote" color={nameMatched === null ? p.textMuted : nameMatched ? brand.limeDeep : brand.red} style={{ fontFamily: font.bold }}>{check}</T>
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * A ticket: what is about to happen above a tear line, who it is for below. White with a 1 px line, never a shadow.
 * A field job is a ticket (rule 2); a payment approval also shows MoneyBox.
 */
export function Ticket({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  const p = usePalette();
  const [tear, setTear] = useState<number>();
  // The ticket is white on any ground, so what is printed on it uses the paper palette.
  return (
    <View style={{ backgroundColor: brand.paper, borderRadius: radius.lg, borderWidth: 1, borderColor: p.lineStrong }}>
      <PaletteContext.Provider value={blocks.ticket}>
        <View onLayout={(e) => setTear(e.nativeEvent.layout.height)} style={{ padding: space[5], paddingBottom: space[4], gap: 4 }}>
          {top}
        </View>
        <View style={{ marginHorizontal: space[4], borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: blocks.ticket.lineStrong }} />
        <View style={{ padding: space[5], paddingTop: space[4] }}>{bottom}</View>
      </PaletteContext.Provider>
      {tear !== undefined ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', left: -12, top: tear - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: p.ground, borderWidth: 1, borderColor: p.lineStrong }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: -12, top: tear - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: p.ground, borderWidth: 1, borderColor: p.lineStrong }} />
        </>
      ) : null}
    </View>
  );
}
