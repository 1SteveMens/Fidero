import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, space } from '@tenmina/tokens';
import { T, usePalette } from '@tenmina/ui';
import { initials, money, when } from '@tenmina/mobile';
import type { AccountActivity } from '../lib';

/**
 * One line of the running statement (the prototype's activity row): a round avatar (an arrow for money in, a swap for
 * a move inside the account, the payee's initials for money out), who or what, and the amount. Money in is cobalt with
 * a plus; a move is grey. Every line is one the bank has confirmed (FR-ESC-014).
 */
export function ActivityRow({ a, last }: { a: AccountActivity; last?: boolean }) {
  const p = usePalette();
  const sign = a.direction === 'in' ? '+' : a.direction === 'out' ? '−' : '';
  const label = `${a.title}. ${a.detail}. ${a.direction === 'in' ? 'Money in' : a.direction === 'out' ? 'Money out' : 'Moved'} ${money(a.amount)}, ${when(a.occurred_at)}. Confirmed by the bank, reference ${a.bank_reference}.`;
  const body = (
    <>
      <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: a.direction === 'in' ? brand.cobaltTint : p.surface }}>
        {a.direction === 'in' ? <Ionicons name="arrow-down" size={18} color={brand.cobaltText} />
          : a.direction === 'move' ? <Ionicons name="swap-horizontal" size={18} color={p.text} />
            : <T v="headline" style={{ fontSize: 13, fontFamily: font.heavy }}>{initials(a.title)}</T>}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="headline" style={{ fontSize: 14.5 }} numberOfLines={1}>{a.title}</T>
        <T v="footnote" muted numberOfLines={1}>{a.detail}</T>
      </View>
      <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
        <T v="headline" color={a.direction === 'in' ? brand.cobaltText : a.direction === 'move' ? p.textMuted : brand.ink} style={{ fontSize: 14.5, fontVariant: ['tabular-nums'] }}>{`${sign}${money(a.amount)}`}</T>
        <T v="footnote" muted>{a.direction === 'move' ? 'Moved' : when(a.occurred_at)}</T>
      </View>
    </>
  );
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space[3], paddingVertical: space[3], minHeight: 60, borderBottomWidth: last ? 0 : 1, borderBottomColor: p.line };
  return a.commitment ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => router.push(`/escrow/${a.commitment}`)} style={({ pressed }) => ({ ...style, opacity: pressed ? 0.75 : 1 })}>{body}</Pressable>
  ) : (
    <View accessible accessibilityLabel={label} style={style}>{body}</View>
  );
}

export function ActivityList({ items, empty }: { items: AccountActivity[]; empty: string }) {
  if (!items.length) return <T v="callout" muted style={{ paddingVertical: space[3] }}>{empty}</T>;
  return <View>{items.map((a, i) => <ActivityRow key={a.id} a={a} last={i === items.length - 1} />)}</View>;
}
