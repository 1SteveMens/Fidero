'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Chip, ProblemBox, Skeleton, Steps, When, useGet } from '@tenmina/web-ui';
import { PageHead, Section, type Any } from '@/components/kit';

const WORDS: Record<string, string> = {
  originals_held: 'Your signed documents are with Tenmina\'s lawyer',
  lodged: 'Lodged at the registry for stamping and registration',
  acknowledged: 'The registry acknowledged your documents',
  certificate: 'Certificate issued in your name',
  handover: 'Certificate handed to you',
};

/** J-02 step 7, RUL-39, FR-CASE-017: the purchase is complete only when the registry has the buyer's documents. */
export default function RegistrationPage() {
  const { id } = useParams<{ id: string }>();
  const q = useGet<Any>(`/v1/registrations/${id}`);
  if (q.isLoading) return <Skeleton lines={6} />;
  if (!q.data) return <ProblemBox error={q.error} />;
  const r = q.data;
  const live = (r.steps ?? []).filter((s: Any) => s.status !== 'cancelled');
  const first = live.findIndex((s: Any) => s.status !== 'done');
  const refused = r.status === 'refused';
  return (
    <div className="stack" style={{ gap: 20 }}>
      <PageHead back={{ href: '/property?tab=owned', label: 'Property' }} label={`Registration · ${r.reference}`} title={`Registering ${r.place}`} />
      <div className="stack" style={{ gap: 6 }}>
        <span><Chip tone={refused ? 'orange' : r.status === 'handed_over' ? 'lime' : 'cobalt'}>{refused ? 'Refused' : r.status === 'handed_over' ? 'Complete' : 'In progress'}</Chip></span>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{r.status_text}</div>
      </div>
      {r.status === 'query' ? (
        <div className="needs-you" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
          <strong>The registry asked a question</strong>
          <div>{r.query_text}</div>
          <div className="muted">Tenmina&apos;s lawyer is answering it. You do not need to do anything unless we ask you.</div>
        </div>
      ) : null}
      {refused ? (
        <div className="needs-you" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
          <strong>What the registry said</strong>
          <div>{r.refused_reason}</div>
          <div className="muted">Your case manager and Tenmina&apos;s lawyer will call you about what happens next.</div>
        </div>
      ) : null}
      <Steps items={live.map((s: Any, i: number) => ({ label: WORDS[s.key] ?? s.title, state: s.status === 'done' ? 'done' : i === first ? 'now' : 'next', detail: s.completed_at ? new Date(s.completed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : undefined }))} />
      <Section title="Details">
        <dl className="kv">
          <dt>Registry reference</dt><dd className="mono">{r.registry_reference || 'After lodgement'}</dd>
          <dt>Lodge by</dt><dd><When value={r.lodge_by} /></dd>
          <dt>Lodged</dt><dd><When value={r.lodged_at} /></dd>
          <dt>Acknowledged</dt><dd><When value={r.acknowledged_at} /></dd>
          <dt>Certificate</dt><dd>{r.certificate_number || <When value={r.registered_at} />}</dd>
          {r.handed_over_at ? <><dt>Handed to</dt><dd>{r.handed_to} · <When value={r.handed_over_at} /></dd></> : null}
        </dl>
        {r.held_back_open ? <p className="muted" style={{ margin: 0 }}>Part of the price stays at the bank until the registry acknowledges your documents. Then it is paid to the seller.</p> : null}
      </Section>
      <Section title="Why this matters">
        <p className="muted" style={{ margin: 0 }}>Until the registry has your documents, someone could try to register a sale of the same plot. Tenmina&apos;s lawyer holds your originals and lodges them, and we follow the registration until your certificate is in your hands.</p>
      </Section>
      {r.status === 'handed_over' && r.asset ? <Link className="btn btn-primary" href={`/property/land-watch/new?asset=${r.asset}`}>Put this plot on watch</Link> : null}
    </div>
  );
}
