'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Chip, ProblemBox, Skeleton, Textarea, When, useGet } from '@tenmina/web-ui';
import { PageHead, RadioCard, Section, useAction, type Any } from '@/components/kit';

const SOURCE: Record<string, string> = { search: 'the registry search', visit: 'the visit to your plot', satellite: 'satellite images', staff: 'your case manager', client: 'you' };

/** RUL-40, FR-WCH-005: what was found on a watched plot and the client's choice among the options. */
export default function WatchAlertPage() {
  const { id } = useParams<{ id: string }>();
  const q = useGet<Any>(`/v1/watch-alerts/${id}`);
  const [choice, setChoice] = useState('');
  const [note, setNote] = useState('');
  const a = useAction();
  if (q.isLoading) return <Skeleton lines={6} />;
  if (!q.data) return <ProblemBox error={q.error} />;
  const x = q.data;
  const canChoose = ['open', 'incident_opened'].includes(x.status);
  return (
    <div className="stack" style={{ gap: 20 }}>
      {a.toast}
      <PageHead back={{ href: `/property/land-watch/${x.watch}`, label: 'Land watch' }} label={`Found by ${SOURCE[x.source] ?? x.source}`} title={`Change found on ${x.place}`} />
      <span><Chip tone={x.status === 'closed' ? 'lime' : x.status === 'instructed' ? 'cobalt' : 'gold'}>{x.status === 'closed' ? 'Resolved' : x.status === 'instructed' ? 'Acting on your choice' : 'Needs your choice'}</Chip></span>
      <div className="needs-you" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
        <span className="label"><When value={x.created_at} /></span>
        <strong style={{ fontSize: 18 }}>{x.summary}</strong>
      </div>
      {x.incident_note ? <Section title="Your case manager"><p style={{ margin: 0 }}>{x.incident_note}</p></Section> : <p className="muted" style={{ margin: 0 }}>Your case manager will call you by <When value={x.incident_due_at} withTime /> and explain what was found.</p>}
      {x.client_choice ? <Section title="You chose"><strong>{x.client_choice_text}</strong>{x.client_instruction ? <p className="muted" style={{ margin: 0 }}>{x.client_instruction}</p> : null}</Section> : null}
      {x.closed_note ? <Section title="How it was resolved"><p style={{ margin: 0 }}>{x.closed_note}</p></Section> : null}
      {canChoose ? (
        <Section title={x.client_choice ? 'Change your choice' : 'What do you want to do?'}>
          {(x.options as Any[]).map((o) => (
            <RadioCard key={o.key} name="choice" checked={choice === o.key} onChange={() => setChoice(o.key)}>
              <strong>{o.label}</strong>
              {o.needs_lawyer ? <div className="muted" style={{ fontSize: 14 }}>Only with a lawyer&apos;s advice first. Tenmina puts you in touch.</div> : null}
            </RadioCard>
          ))}
          <label className="stack" style={{ gap: 4 }}><span className="label">Anything we should know (optional)</span><Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} /></label>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Nothing is done on the land without your instruction and a lawyer&apos;s advice. Any visit after a change follows Tenmina&apos;s safety rules.</p>
          <Button variant="primary" disabled={!choice} busy={a.busy === 'send'} onClick={() => a.run('send', () => a.post(`/v1/watch-alerts/${id}/instruction`, { choice, instruction: note }), 'Your choice is sent to your case manager.', () => q.mutate())}>Send my choice</Button>
          <ProblemBox error={a.error} />
        </Section>
      ) : null}
      <Link className="btn btn-ghost" href={`/property/land-watch/${x.watch}`}>See the plot&apos;s timeline</Link>
    </div>
  );
}
