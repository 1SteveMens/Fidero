import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius } from '@tenmina/tokens';
import { Screen, T, haptic, usePalette } from '@tenmina/ui';
import { LoadState, initials, words, usePullToRefresh } from '@tenmina/mobile';
import { Group, TabTitle, WidePill, useHome } from '../../components/rows';
import { shortName, type FamilyMember, type HomeItem } from '../../lib';

/** One person as a round chip with their initials and short name. Tapping shows only their things; again shows all. */
function PersonChip({ m, i, on, onPress }: { m: FamilyMember; i: number; on: boolean; onPress: () => void }) {
  const p = usePalette();
  const lime = i % 2 === 0;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${m.full_name}, ${words(m.relationship)}. ${on ? 'Showing only theirs. Tap to show everyone.' : 'Show only theirs.'}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 5, paddingRight: 14, height: 48, borderRadius: 24, borderWidth: on ? 2 : 1, borderColor: on ? brand.cobalt : p.lineStrong, backgroundColor: on ? brand.cobaltTint : brand.paper, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: lime ? brand.lime : brand.cobaltTint, alignItems: 'center', justifyContent: 'center' }}>
        <T v="headline" color={lime ? brand.ink : brand.cobaltText} style={{ fontFamily: font.heavy, fontSize: 13 }}>{initials(m.full_name)}</T>
      </View>
      <T v="headline" style={{ fontSize: 15 }}>{shortName(m)}</T>
    </Pressable>
  );
}

/** "3 to pay" when everything that needs them asks the same, else "3 to do"; or how many things there are. */
function countLine(items: HomeItem[]): string {
  const needs = items.filter((i) => i.needs_action);
  if (!needs.length) return `${items.length} ${items.length === 1 ? 'thing' : 'things'}`;
  const verbs = [...new Set(needs.map((i) => i.action).filter((a) => a && a !== 'Open'))];
  return `${needs.length} to ${verbs.length === 1 ? verbs[0]!.toLowerCase() : 'do'}`;
}

/**
 * Family (03 2.3a; prototype c-family): the family as cards, then payments to schools and hospitals, bills and cover,
 * and visits. We pay institutions, carers and vendors directly. Never cash to a person (RUL-22).
 */
export default function Family() {
  const pull = usePullToRefresh();
  const p = usePalette();
  const home = useHome();
  const [who, setWho] = useState<string | null>(null);
  const d = home.data;
  const items = (d?.items ?? []).filter((i) => ['fee', 'care', 'ins', 'family'].includes(i.line) || (!!i.family_member_id && i.line !== 'errands'));
  const of = (lines: string[], kinds?: string[]) => items.filter((i) => lines.includes(i.line) && (!kinds || kinds.includes(i.kind)));
  const money = items.filter((i) => i.line === 'escrow');
  const person = d?.family_members.find((m) => m.id === who) ?? null;
  const theirs = person ? (d?.items ?? []).filter((i) => i.family_member_id === person.id) : [];

  return (
    <Screen ground="paper" tabs refresh={pull}>
      <TabTitle title="Family" sub="Bills and fees paid straight to the school or hospital. Never as cash." />
      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!d} />
      {d ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }} style={{ marginHorizontal: -18 }}>
            {d.family_members.map((m, i) => <PersonChip key={m.id} m={m} i={i} on={who === m.id} onPress={() => setWho(who === m.id ? null : m.id)} />)}
            <Pressable
              onPress={() => router.push('/member/new')}
              accessibilityRole="button"
              accessibilityLabel="Add a family member"
              style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderStyle: 'dashed', borderColor: p.lineStrong, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
            >
              <Ionicons name="add" size={22} color={brand.cobaltText} />
            </Pressable>
          </ScrollView>
          <WidePill title={person ? `Add a bill for ${shortName(person)}` : 'Add a school or hospital bill'} onPress={() => router.push(person ? `/bill/new?member=${person.id}` : '/bill/new')} />
          {person ? (
            <>
              <Group label={`${shortName(person)} · ${countLine(theirs)}`} items={theirs} limit={8} empty={`Nothing for ${shortName(person)} yet.`} />
              <Pressable
                onPress={() => router.push(`/member/${person.id}`)}
                accessibilityRole="button"
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 16, borderRadius: radius.lg, backgroundColor: p.surface, opacity: pressed ? 0.8 : 1 })}
              >
                <T v="headline" style={{ fontSize: 15 }}>{`Everything paid for ${shortName(person)}`}</T>
                <Ionicons name="chevron-forward" size={18} color={p.textMuted} />
              </Pressable>
            </>
          ) : (
            <>
              <Group label="Payments" items={[...of(['fee'], ['fee_invoice', 'fee_payment', 'fee_schedule']), ...money]} empty="No bills yet." />
              <Group label="Bills and cover" items={of(['ins'])} />
              <Group label="Visits" items={of(['care'])} />
              <Group label="Schools and hospitals we checked" items={[...of(['fee'], ['institution']), ...of(['family'])]} />
            </>
          )}
        </>
      ) : null}
    </Screen>
  );
}
