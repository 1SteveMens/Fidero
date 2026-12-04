import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius } from '@tenmina/tokens';
import { Rise, Screen, T, haptic, usePalette } from '@tenmina/ui';
import { LoadState, initials, words } from '@tenmina/mobile';
import { Group, TabTitle, useHome } from '../../components/rows';
import type { FamilyMember } from '../../lib';

/** One family member as a card (prototype c-family): a round initial, the name, and who they are. */
function MemberCard({ m, i }: { m: FamilyMember; i: number }) {
  const p = usePalette();
  const lime = i % 2 === 0;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        router.push(`/member/${m.id}`);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${m.full_name}, ${m.relationship}. Open their statement.`}
      style={({ pressed }) => ({ width: 160, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: p.lineStrong, gap: 8, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: lime ? brand.lime : brand.cobaltTint, alignItems: 'center', justifyContent: 'center' }}>
        <T v="headline" color={lime ? brand.ink : brand.cobaltText} style={{ fontFamily: font.heavy, fontSize: 14 }}>{initials(m.full_name)}</T>
      </View>
      <View>
        <T v="headline" numberOfLines={1} style={{ fontSize: 15 }}>{m.full_name}</T>
        <T v="footnote" muted numberOfLines={1} style={{ fontSize: 11.5 }}>{[words(m.relationship), m.address].filter(Boolean).join(' · ')}</T>
      </View>
    </Pressable>
  );
}

/**
 * Family (03 2.3a; prototype c-family): the family as cards, then payments to schools and hospitals, bills and cover,
 * and visits. We pay institutions, carers and vendors directly. Never cash to a person (RUL-22).
 */
export default function Family() {
  const p = usePalette();
  const home = useHome();
  const d = home.data;
  const items = (d?.items ?? []).filter((i) => ['fee', 'care', 'ins', 'family'].includes(i.line) || (!!i.family_member_id && i.line !== 'errands'));
  const of = (lines: string[], kinds?: string[]) => items.filter((i) => lines.includes(i.line) && (!kinds || kinds.includes(i.kind)));
  const money = items.filter((i) => i.line === 'escrow');

  return (
    <Screen ground="paper" tabs>
      <TabTitle title="Family" sub="Bills and fees paid straight to the school or hospital. Never as cash." />
      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!d} />
      {d ? (
        <>
          <Rise>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 18 }} style={{ marginHorizontal: -18 }}>
              {d.family_members.map((m, i) => <MemberCard key={m.id} m={m} i={i} />)}
              <Pressable
                onPress={() => router.push('/member/new')}
                accessibilityRole="button"
                accessibilityLabel="Add a family member"
                style={({ pressed }) => ({ width: 120, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: p.lineStrong, alignItems: 'center', justifyContent: 'center', gap: 6, opacity: pressed ? 0.8 : 1 })}
              >
                <Ionicons name="add" size={22} color={brand.cobaltText} />
                <T v="footnote" color={brand.cobaltText} style={{ fontFamily: font.bold }}>Add family</T>
              </Pressable>
            </ScrollView>
          </Rise>
          <Group label="Payments" items={[...of(['fee'], ['fee_invoice', 'fee_payment', 'fee_schedule']), ...money]} empty="No bills yet. Add a school or hospital bill from a family member." />
          <Group label="Bills and cover" items={of(['ins'])} />
          <Group label="Visits" items={of(['care'])} />
          <Group label="Schools and hospitals we checked" items={[...of(['fee'], ['institution']), ...of(['family'])]} />
        </>
      ) : null}
    </Screen>
  );
}
