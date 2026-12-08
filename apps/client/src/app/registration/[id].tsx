import { router, useLocalSearchParams } from 'expo-router';
import type { CaseStep } from '@tenmina/shared';
import { space } from '@tenmina/tokens';
import { Button, Chip, Panel, Screen, StepTrail, T } from '@tenmina/ui';
import { KV, LoadState, Section, day, useLoad } from '@tenmina/mobile';

interface Registration {
  id: string;
  reference: string;
  place: string;
  asset: string | null;
  status: string;
  status_text: string;
  lodge_by: string;
  registry_reference: string;
  lodged_at: string | null;
  acknowledged_at: string | null;
  query_text: string;
  registered_at: string | null;
  certificate_number: string;
  handed_over_at: string | null;
  handed_to: string;
  refused_reason: string;
  held_back_open: boolean;
  steps: { key: string; title: string; status: string; due_at: string | null; completed_at: string | null }[];
}

/** Plain words for each step the client sees (RUL-39); the staff titles stay in the back office. */
const WORDS: Record<string, string> = {
  originals_held: 'Your signed documents are with Tenmina\'s lawyer',
  lodged: 'Lodged at the registry for stamping and registration',
  acknowledged: 'The registry acknowledged your documents',
  certificate: 'Certificate issued in your name',
  handover: 'Certificate handed to you',
};

/**
 * Registration after purchase (J-02 step 7, RUL-39, FR-CASE-017): the purchase is complete only when the registry has
 * the buyer's documents. Each step with its date; a registry query or a delay in plain words.
 */
export default function RegistrationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const reg = useLoad((a) => a.get<Registration>(`/v1/registrations/${id}`), `registration-${id}`);
  const d = reg.data;
  const live = (d?.steps ?? []).filter((s) => s.status !== 'cancelled');
  const firstOpen = live.findIndex((s) => s.status !== 'done');
  const steps: CaseStep[] = live.map((s, i) => ({
    id: s.key,
    title: WORDS[s.key] ?? s.title,
    state: s.status === 'done' ? 'done' : i === firstOpen ? 'current' : 'upcoming',
    detail: s.completed_at ? day(s.completed_at) : s.key === 'lodged' && d ? `By ${day(d.lodge_by)}` : undefined,
  }));
  const refused = d?.status === 'refused';

  return (
    <Screen ground="paper" back eyebrow={d?.reference ?? 'Registration'} title={d ? `Registering ${d.place}` : 'Registration'}>
      <LoadState loading={reg.loading} problem={reg.problem} onRetry={reg.reload} hasData={!!d} />
      {d ? (
        <>
          <Chip label={refused ? 'Refused' : d.status === 'handed_over' ? 'Complete' : 'In progress'} tone={refused ? 'red' : d.status === 'handed_over' ? 'ok' : 'cobalt'} />
          <T v="callout">{d.status_text}</T>
          {d.status === 'query' ? (
            <Panel tone="gold" style={{ gap: space[1] }}>
              <T v="headline">The registry asked a question</T>
              <T v="callout">{d.query_text}</T>
              <T v="footnote" muted>Tenmina&apos;s lawyer is answering it. You do not need to do anything unless we ask you.</T>
            </Panel>
          ) : null}
          {refused ? (
            <Panel tone="gold" style={{ gap: space[1] }}>
              <T v="headline">What the registry said</T>
              <T v="callout">{d.refused_reason}</T>
              <T v="footnote" muted>Your case manager and Tenmina&apos;s lawyer will call you about what happens next.</T>
            </Panel>
          ) : null}
          <StepTrail steps={steps} />
          <KV
            rows={[
              ['Registry reference', d.registry_reference || 'After lodgement'],
              ['Lodged', d.lodged_at ? day(d.lodged_at) : `By ${day(d.lodge_by)}`],
              ['Acknowledged', d.acknowledged_at ? day(d.acknowledged_at) : 'Not yet'],
              ['Certificate', d.certificate_number || (d.registered_at ? day(d.registered_at) : 'Not yet')],
              ...(d.handed_over_at ? [['Handed to', `${d.handed_to} · ${day(d.handed_over_at)}`] as [string, string]] : []),
            ]}
          />
          {d.held_back_open ? (
            <T v="footnote" muted>Part of the price stays at the bank until the registry acknowledges your documents. Then it is paid to the seller.</T>
          ) : null}
          <Section title="Why this matters">
            <T v="callout" muted>
              Until the registry has your documents, someone could try to register a sale of the same plot. Tenmina&apos;s lawyer holds your originals and lodges them, and we follow the registration until your certificate is in your hands.
            </T>
          </Section>
          {d.status === 'handed_over' && d.asset ? (
            <Button title="Put this plot on watch" icon="eye-outline" variant="primary" onPress={() => router.push({ pathname: '/land-watch/new', params: { asset: d.asset! } })} />
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
