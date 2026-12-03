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

/** The fine circle-line pattern of the account card: circles from beyond its bottom right corner, white at 7%. */
function CardLines({ dense }: { dense?: boolean }) {
  const step = dense ? 6 : 15;
  const rings = Array.from({ length: dense ? 12 : 28 }, (_, i) => (i + 1) * step);
  return (
    <Svg style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} width="100%" height="100%" viewBox={dense ? '0 0 44 30' : '0 0 340 210'} preserveAspectRatio="xMaxYMax slice" pointerEvents="none">
      {rings.map((r) => (
        <Circle key={r} cx={dense ? 50 : 390} cy={dense ? 36 : 252} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={dense ? 0.12 : 0.07} strokeWidth={1} />
      ))}
    </Svg>
  );
}

/** A small account card, 44 by 30, for "From" in Where the money goes. Decoration. */
export function MiniCard() {
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 44, height: 30, borderRadius: 6, backgroundColor: brand.cobalt, overflow: 'hidden' }}>
      <CardLines dense />
      <T v="footnote" color={brand.paper} style={{ position: 'absolute', left: 5, top: 3, fontSize: 7, lineHeight: 9, fontFamily: font.heavy }}>tenmina</T>
    </View>
  );
}

/** A progress ring: deep lime on its track (".ring" in the prototype). */
export function ProgressRing({ progress, label, size = 44 }: { progress: number; label: string; size?: number }) {
  const p = Math.max(0, Math.min(1, progress));
  const c = 2 * Math.PI * 18;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(p * 100) }} style={{ width: size, height: size }}>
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

/**
 * The client's one Tenmina account (rule 2, decision 2026-11-17). The only thing shaped like a bank card: flat cobalt,
 * radius 24, a fine circle-line pattern, the balance, free to use and set aside. Never a wallet or a payment card:
 * the bank holds the money and releases it only on proof (RUL-01). Every text on it is white (5.2:1): lighter tints
 * of white fall below 4.5:1 on cobalt. Its commitments follow under it as rows with progress rings, not on the card.
 */
export function TenminaAccountCard({ account, holder, max = 4 }: { account: TenminaAccountCardData; holder: string; max?: number }) {
  const p = usePalette();
  const shown = account.commitments.slice(0, max);
  const main = account.balances[0];
  const open = (href: string) => {
    haptic('tap');
    router.push(href as never);
  };
  const w = brand.paper;
  return (
    <View style={{ gap: space[2] }}>
      <Pressable
        onPress={() => open(account.href)}
        accessibilityRole="button"
        accessibilityLabel={`Your Tenmina account, ${holder}, reference ${account.reference}. ${account.balances.map((b) => `${formatMoney(b.held)} held by ${account.heldAt}, ${formatMoney(b.free)} free to use, ${formatMoney(b.setAside)} set aside`).join('. ')}.`}
        style={({ pressed }) => ({ borderRadius: radius.xl, backgroundColor: brand.cobalt, overflow: 'hidden', paddingHorizontal: 22, paddingVertical: space[5], minHeight: 200, opacity: pressed ? 0.92 : 1 })}
      >
        <CardLines />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] }}>
          <T v="headline" color={w} style={{ fontFamily: font.heavy, fontSize: 17, letterSpacing: -0.3 }}>tenmina</T>
          <Chip tone="lime" icon="shield-checkmark" label={`Held at ${account.heldAt}`} />
        </View>
        <T v="footnote" color={w} style={{ marginTop: space[4] }}>Balance</T>
        {account.balances.map((b) => (
          <T key={b.held.currency} v="amount" color={w} style={{ fontSize: 38, lineHeight: 42, letterSpacing: -1.2 }}>{formatMoney(b.held)}</T>
        ))}
        {main ? (
          <View style={{ flexDirection: 'row', gap: space[3], marginTop: space[4] }}>
            <View style={{ flex: 1 }}>
              <T v="footnote" color={w}>Free to use</T>
              {account.balances.map((b) => <T key={b.free.currency} v="headline" color={w} style={{ fontVariant: ['tabular-nums'] }}>{formatMoney(b.free)}</T>)}
            </View>
            <View style={{ flex: 1 }}>
              <T v="footnote" color={w}>Set aside</T>
              {account.balances.map((b) => <T key={b.setAside.currency} v="headline" color={w} style={{ fontVariant: ['tabular-nums'] }}>{formatMoney(b.setAside)}</T>)}
            </View>
          </View>
        ) : null}
        <T v="footnote" color={w} numberOfLines={1} style={{ marginTop: space[3], fontSize: 11.5 }}>{`${holder} · ${account.reference}`}</T>
      </Pressable>
      {shown.length ? (
        <View>
          {shown.map((c, i) => (
            <Pressable
              key={c.id}
              onPress={() => open(c.href)}
              accessibilityRole="button"
              accessibilityLabel={`${c.kind}: ${c.label}. ${formatMoney(c.amount)} ${c.amountNote}. ${c.state}${c.needsYou ? ' Needs you.' : ''}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], minHeight: 56, borderTopWidth: i ? 1 : 0, borderTopColor: p.line, opacity: pressed ? 0.75 : 1 })}
            >
              {c.progress !== undefined ? (
                <ProgressRing progress={c.progress} label={`${c.label}: ${Math.round(c.progress * 100)}%`} />
              ) : (
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: p.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="wallet-outline" size={20} color={p.text} />
                </View>
              )}
              {/* minWidth 0 lets a long name shrink and end in "…" instead of running under the amount */}
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <T v="headline" style={{ fontSize: 15 }} numberOfLines={1}>{c.label}</T>
                <T v="footnote" muted numberOfLines={1}>{`${c.kind} · ${c.state}`}</T>
                {c.needsYou ? <Chip tone="gold" label="Needs you" /> : null}
              </View>
              <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
                <T v="headline" style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>{formatMoney(c.amount)}</T>
                <T v="footnote" muted>{c.amountNote}</T>
              </View>
            </Pressable>
          ))}
          {account.commitments.length > shown.length ? (
            <Pressable onPress={() => open(account.href)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
              <T v="footnote" color={brand.cobaltText} style={{ fontFamily: font.bold, textDecorationLine: 'underline' }}>{`See all ${account.commitments.length} commitments`}</T>
            </Pressable>
          ) : null}
        </View>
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
  nameMatched?: boolean;
}) {
  const p = usePalette();
  const initials = to.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  return (
    <View accessible accessibilityLabel={`Where the money goes. From ${from}. Sent by ${bank}, not Tenmina. To ${to}, ${toDetail}${nameMatched ? ', name matched' : ', name not matched'}.`} style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: p.lineStrong, padding: 18, gap: 6 }}>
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
            <T v="footnote" muted>{`${toDetail} ·`}</T>
            <Ionicons name={nameMatched ? 'checkmark' : 'close'} size={13} color={nameMatched ? brand.limeDeep : brand.red} />
            <T v="footnote" color={nameMatched ? brand.limeDeep : brand.red} style={{ fontFamily: font.bold }}>{nameMatched ? 'name matched' : 'name not matched'}</T>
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
