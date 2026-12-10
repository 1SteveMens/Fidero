import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { brand, paper, space } from '@tenmina/tokens';
import { Button, Chip, Label, ListRow, Panel, Screen, T } from '@tenmina/ui';
import { KV, LoadState, ProblemBox, Section, day, useAction, useLoad } from '@tenmina/mobile';

export interface WatchAlert {
  id: string;
  watch: string;
  place: string;
  source: string;
  summary: string;
  status: string;
  incident_due_at: string;
  incident_note: string;
  client_choice: string;
  client_choice_text: string;
  client_instruction: string;
  closed_note: string;
  options: { key: string; label: string; needs_lawyer: boolean }[];
  created_at: string;
}

interface Watch {
  id: string;
  reference: string;
  place: string;
  status: string;
  order_id: string | null;
  order_status: string;
  paid_until: string | null;
  renewal_due: boolean;
  plan: 'monthly' | 'yearly';
  next_search_on: string | null;
  next_visit_on: string | null;
  search_every_days: number;
  visit_every_days: number;
  timeline: { id: string; kind: string; extra?: boolean; status: string; status_text: string; date: string; finding: string; photo_ids: string[]; search_date?: string | null }[];
  alerts: WatchAlert[];
}

const KIND: Record<string, string> = { search: 'Search at the registry', visit: 'Visit to the plot', satellite: 'Satellite comparison', start: 'Starting point' };
const every = (d: number) => `about every ${Math.max(1, Math.round(d / 30))} months`;

/**
 * Land watch (J-13, FR-WCH-005, FR-WCH-006): the next search and visit, any change found with what the client can do,
 * and the timeline of checks with "No change found" or "Change found".
 */
export default function LandWatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useLoad((a) => a.get<Watch>(`/v1/land-watches/${id}`), `land-watch-${id}`);
  const terms = useLoad((a) => a.get<{ terms_version: string; scope_version: string }>('/v1/catalogue/terms'), 'terms');
  const act = useAction();
  const d = w.data;
  const open = (d?.alerts ?? []).filter((a) => a.status !== 'closed');

  async function renew(plan?: 'monthly' | 'yearly') {
    const r = await act.run<Watch>('POST', `/v1/land-watches/${id}/renew`, { plan, terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version });
    if (r?.order_id) router.push(`/pay-fee/${r.order_id}`);
  }

  return (
    <Screen ground="paper" back eyebrow={d?.reference ?? 'Land watch'} title={d ? `Watching ${d.place}` : 'Land watch'}>
      <LoadState loading={w.loading} problem={w.problem} onRetry={w.reload} hasData={!!d} />
      {d ? (
        <>
          <View style={{ flexDirection: 'row', gap: space[2], flexWrap: 'wrap' }}>
            <Chip label={d.status === 'active' ? 'On watch' : d.status === 'awaiting_payment' ? 'Waiting for payment' : d.status === 'lapsed' ? 'Not watched' : 'Ended'} tone={d.status === 'active' ? 'ok' : d.status === 'lapsed' ? 'gold' : 'surface'} />
            {open.length ? <Chip label={`${open.length} change${open.length > 1 ? 's' : ''} found`} tone="gold" icon="alert-circle" /> : null}
          </View>

          {open.map((a) => (
            <Panel key={a.id} tone="gold" style={{ gap: space[2] }}>
              <Label>Change found · {day(a.created_at)}</Label>
              <T v="headline">{a.summary}</T>
              <T v="footnote" muted>
                {a.client_choice ? `You chose: ${a.client_choice_text}.` : 'Your case manager will call you. Nothing is done on the land without your instruction and a lawyer\'s advice.'}
              </T>
              <Button title={a.client_choice ? 'See what happens next' : 'Choose what to do'} variant="primary" onPress={() => router.push(`/watch-alert/${a.id}`)} />
            </Panel>
          ))}

          {d.status === 'awaiting_payment' && d.order_id ? (
            <Panel style={{ gap: space[2] }}>
              <T v="callout">The watch starts when the fee is paid.</T>
              <Button title="Pay the fee" variant="primary" onPress={() => router.push(`/pay-fee/${d.order_id}`)} />
            </Panel>
          ) : null}
          {d.status === 'active' && d.renewal_due ? (
            <Panel tone="gold" style={{ gap: space[2] }}>
              <T v="callout">{d.plan === 'monthly'
                ? `Watched until ${d.paid_until ? day(d.paid_until) : ''}. Pay next month by then or the watch stops that day. The new month starts on that date, so there is no gap.`
                : `Watched until ${d.paid_until ? day(d.paid_until) : ''}. Renew now and the new period starts on that date, so there is no gap.`}</T>
              {d.order_id && (d.order_status === 'draft' || d.order_status === 'awaiting_payment') ? (
                <Button title={d.plan === 'monthly' ? 'Pay next month' : 'Pay the renewal fee'} variant="primary" onPress={() => router.push(`/pay-fee/${d.order_id}`)} />
              ) : (
                <Button title={d.plan === 'monthly' ? 'Pay next month' : 'Renew for a year'} variant="primary" loading={act.busy} onPress={() => void renew()} />
              )}
              {d.plan === 'monthly' ? <Button title="Pay a year instead" variant="soft" loading={act.busy} onPress={() => void renew('yearly')} /> : null}
              <ProblemBox problem={act.problem} />
            </Panel>
          ) : null}
          {d.status === 'lapsed' ? (
            <Panel tone="gold" style={{ gap: space[2] }}>
              <T v="callout">This plot is no longer watched. Renew to restart the searches and visits.</T>
              <Button title="Renew land watch" variant="primary" loading={act.busy} onPress={() => void renew()} />
              <ProblemBox problem={act.problem} />
            </Panel>
          ) : null}

          {d.status === 'active' ? (
            <KV
              rows={[
                ['Next search', d.next_search_on ? `${day(d.next_search_on)} · ${every(d.search_every_days)}` : 'Booked'],
                ['Next visit', d.next_visit_on ? `${day(d.next_visit_on)} · ${every(d.visit_every_days)}` : 'Booked'],
                ['Satellite', 'Compared each month where images allow'],
                ['Plan', d.plan === 'monthly' ? 'Monthly' : 'Yearly'],
                ['Watched until', d.paid_until ? day(d.paid_until) : ''],
              ]}
            />
          ) : null}

          <Section title="Timeline">
            {d.timeline.length ? (
              <View>
                {d.timeline.map((t, i) => (
                  <View key={t.id} style={{ gap: 2, paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: paper.line }}>
                    <View style={{ flexDirection: 'row', gap: space[2], alignItems: 'center' }}>
                      <T v="headline" style={{ flex: 1, fontSize: 15 }}>{t.extra && t.kind === 'visit' ? 'Extra visit after the change' : t.extra && t.kind === 'search' ? 'Extra search after the change' : KIND[t.kind] ?? t.kind}</T>
                      <T v="footnote" muted>{day(t.date)}</T>
                    </View>
                    <T v="footnote" color={t.status === 'change_found' ? brand.goldText : t.status === 'no_change' ? brand.limeDeep : undefined} muted={!['change_found', 'no_change'].includes(t.status)}>
                      {[t.status_text, t.finding, t.photo_ids.length ? `${t.photo_ids.length} photos` : '', t.search_date ? `Last search ${day(t.search_date)}` : ''].filter(Boolean).join(' · ')}
                    </T>
                  </View>
                ))}
              </View>
            ) : (
              <T v="callout" muted>The first search and visit are booked once the fee is paid.</T>
            )}
          </Section>

          <Section title="Protect your plot">
            <View>
              <ListRow icon="briefcase-outline" iconTone="surface" title="Pillars, a signboard or a wall" detail="Ask for protective work, paid against photos to a verified professional." onPress={() => router.push('/errand/new')} last />
            </View>
          </Section>
        </>
      ) : null}
    </Screen>
  );
}
