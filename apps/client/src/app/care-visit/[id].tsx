import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, space } from '@tenmina/tokens';
import { Button, Chip, Label, Panel, Screen, T, usePalette } from '@tenmina/ui';
import { KV, LoadState, Section, clock, day, money, useGet, words, type ApiMoney } from '@tenmina/mobile';

interface CareVisit {
  id: string;
  plan: string;
  plan_reference: string;
  family_member: { full_name: string };
  carer: { name: string };
  window_start: string;
  window_end: string;
  status: string;
  check_in: { at: string; within_radius: boolean; distance_m: string } | null;
  check_out: { at: string; within_radius: boolean; distance_m: string } | null;
  late_minutes: number | null;
  items: { key: string; label: string; outcome: string; reason: string; reading: Record<string, number | string> | null; evidence: string | null }[];
  confirmation: { sent_to: string; channel: string; family_confirmed_at: string | null; confirmed_at: string | null } | null;
  needs_review_reason: string;
  fee: ApiMoney | null;
  paid_at: string | null;
}

function reading(r: Record<string, number | string> | null): string {
  if (!r) return '';
  if (r.systolic !== undefined) return `${r.systolic}/${r.diastolic} ${r.unit ?? ''}`.trim();
  return `${r.value ?? ''} ${r.unit ?? ''}`.trim();
}

/** One care visit as the client sees it (SCR-PTL-44): check-in at the address, the plan, readings, and the family's confirmation. */
export default function CareVisitScreen() {
  const pal = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = useGet<CareVisit>(`/v1/care-visits/${id}`);
  const d = v.data;
  return (
    <Screen ground="paper" back eyebrow={d ? `${day(d.window_start)} · ${d.carer.name}, carer · ${d.plan_reference}` : undefined} title={d ? `Care visit · ${d.family_member.full_name}` : 'Care visit'}>
      <LoadState loading={v.loading} problem={v.problem} onRetry={v.reload} hasData={!!d} />
      {d ? (
        <>
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <Chip label={words(d.status)} tone={d.status === 'confirmed' || d.status === 'paid' ? 'ok' : 'surface'} />
          </View>
          <KV
            rows={[
              ['Carer', d.carer.name],
              ['Planned', `${day(d.window_start)}, ${clock(d.window_start)} to ${clock(d.window_end)}`],
              ['Checked in', d.check_in ? `${clock(d.check_in.at)} · ${d.check_in.within_radius ? 'at the address' : `${Math.round(Number(d.check_in.distance_m))} m away, flagged`}` : 'Not yet'],
              ['Checked out', d.check_out ? `${clock(d.check_out.at)}` : 'Not yet'],
              ['Paid', d.paid_at ? `${money(d.fee)} on ${day(d.paid_at)}` : d.fee ? `${money(d.fee)} after the family confirms` : '—'],
            ]}
          />
          <Section title={d.items.some((i) => i.outcome === 'done') ? 'Checked' : 'The plan'}>
            <View>
              {d.items.map((i, n) => (
                <View key={i.key} style={{ flexDirection: 'row', gap: space[3], alignItems: 'center', paddingVertical: space[3], borderTopWidth: n ? 1 : 0, borderTopColor: pal.line }}>
                  {i.outcome === 'done' ? (
                    <Ionicons name="checkmark" size={18} color={brand.limeDeep} />
                  ) : (
                    <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: pal.lineStrong }} />
                  )}
                  <View style={{ flex: 1 }}>
                    <T v="callout">{i.label}</T>
                    <T v="footnote" muted>{[words(i.outcome), reading(i.reading), i.reason, i.evidence ? 'sealed photo' : ''].filter(Boolean).join(' · ')}</T>
                  </View>
                </View>
              ))}
            </View>
          </Section>
          {d.confirmation ? (
            <Panel tone="raised">
              <Label>Family confirmation</Label>
              <T v="callout">{d.confirmation.family_confirmed_at ? `Confirmed ${day(d.confirmation.family_confirmed_at)}.` : `A code went to ${d.confirmation.sent_to} by ${words(d.confirmation.channel)}. The carer never sees it.`}</T>
            </Panel>
          ) : null}
          {d.needs_review_reason ? (
            <Panel>
              <Label>Being checked by Tenmina</Label>
              <T v="callout">{d.needs_review_reason}</T>
            </Panel>
          ) : null}
          <Button title="Open the care plan" variant="quiet" onPress={() => router.push(`/care-plan/${d.plan}`)} />
        </>
      ) : null}
    </Screen>
  );
}
