'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Button, Chip, Empty, NeedsYou, ProblemBox, Skeleton, When, useGet } from '@tenmina/web-ui';
import { PageHead, Section, useAction, type Any } from '@/components/kit';

const KIND: Record<string, string> = { search: 'Search at the registry', visit: 'Visit to the plot', satellite: 'Satellite comparison', start: 'Starting point' };
const months = (d: number) => `about every ${Math.max(1, Math.round(d / 30))} months`;

/** J-13, FR-WCH-005, FR-WCH-006: the next checks, changes found and the timeline of a watched plot. */
export default function LandWatchPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const q = useGet<Any>(`/v1/land-watches/${id}`);
  const terms = useGet<Any>('/v1/catalogue/terms');
  const a = useAction();
  if (q.isLoading) return <Skeleton lines={6} />;
  if (!q.data) return <ProblemBox error={q.error} />;
  const w = q.data;
  const open = (w.alerts ?? []).filter((x: Any) => x.status !== 'closed');
  const label = w.status === 'active' ? 'On watch' : w.status === 'awaiting_payment' ? 'Waiting for payment' : w.status === 'lapsed' ? 'Not watched' : 'Ended';
  return (
    <div className="stack" style={{ gap: 20 }}>
      {a.toast}
      <PageHead back={{ href: '/property?tab=owned', label: 'Property' }} label={`Land watch · ${w.reference}`} title={`Watching ${w.place}`} />
      <span><Chip tone={w.status === 'active' ? 'lime' : w.status === 'lapsed' ? 'gold' : undefined}>{label}</Chip></span>
      {open.map((x: Any) => (
        <NeedsYou key={x.id} title={x.summary} detail={x.client_choice ? `You chose: ${x.client_choice_text}.` : 'Choose what to do. Nothing is done on the land without your instruction and a lawyer\'s advice.'} href={`/property/watch-alerts/${x.id}`} />
      ))}
      {w.status === 'awaiting_payment' && w.order_id ? (
        <div className="card stack"><span>The watch starts when the fee is paid.</span><Link className="btn btn-primary" href={`/property/orders/${w.order_id}`}>Pay the fee</Link></div>
      ) : null}
      {w.status === 'active' && w.renewal_due ? (
        <div className="card stack">
          {w.plan === 'monthly'
            ? <span>Watched until <When value={w.paid_until} />. Pay next month by then or the watch stops that day. The new month starts on that date, so there is no gap.</span>
            : <span>Watched until <When value={w.paid_until} />. Renew now and the new period starts on that date, so there is no gap.</span>}
          {w.order_id && (w.order_status === 'draft' || w.order_status === 'awaiting_payment') ? (
            <Link className="btn btn-primary" href={`/property/orders/${w.order_id}`}>{w.plan === 'monthly' ? 'Pay next month' : 'Pay the renewal fee'}</Link>
          ) : (
            <Button variant="primary" busy={a.busy === 'renew'} onClick={() => a.run('renew', () => a.post<Any>(`/v1/land-watches/${id}/renew`, { terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version }), undefined, (r) => router.push(`/property/orders/${r.order_id}`))}>{w.plan === 'monthly' ? 'Pay next month' : 'Renew for a year'}</Button>
          )}
          {w.plan === 'monthly' ? <Button variant="ghost" busy={a.busy === 'yearly'} onClick={() => a.run('yearly', () => a.post<Any>(`/v1/land-watches/${id}/renew`, { plan: 'yearly', terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version }), undefined, (r) => router.push(`/property/orders/${r.order_id}`))}>Pay a year instead</Button> : null}
          <ProblemBox error={a.error} />
        </div>
      ) : null}
      {w.status === 'lapsed' ? (
        <div className="card stack">
          <span>This plot is no longer watched. Renew to restart the searches and visits.</span>
          <Button variant="primary" busy={a.busy === 'renew'} onClick={() => a.run('renew', () => a.post<Any>(`/v1/land-watches/${id}/renew`, { terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version }), undefined, (r) => router.push(`/property/orders/${r.order_id}`))}>Renew land watch</Button>
          <ProblemBox error={a.error} />
        </div>
      ) : null}
      {w.status === 'active' ? (
        <Section title="Next checks">
          <dl className="kv">
            <dt>Next search</dt><dd><When value={w.next_search_on} /> · {months(w.search_every_days)}</dd>
            <dt>Next visit</dt><dd><When value={w.next_visit_on} /> · {months(w.visit_every_days)}</dd>
            <dt>Satellite</dt><dd>Each month where images allow</dd>
            <dt>Plan</dt><dd>{w.plan === 'monthly' ? 'Monthly' : 'Yearly'}</dd>
            <dt>Watched until</dt><dd><When value={w.paid_until} /></dd>
          </dl>
        </Section>
      ) : null}
      <Section title="Timeline" count={(w.timeline ?? []).length}>
        {(w.timeline ?? []).length ? (w.timeline as Any[]).map((t) => (
          <div key={t.id} className="card spread" style={{ alignItems: 'flex-start' }}>
            <div className="stack" style={{ gap: 2 }}>
              <strong>{t.extra && t.kind !== 'start' ? `Extra ${t.kind === 'search' ? 'search' : 'visit'} after the change` : KIND[t.kind] ?? t.kind}</strong>
              <span className="muted" style={{ fontSize: 14 }}>{[t.finding, t.photo_ids?.length ? `${t.photo_ids.length} photos` : '', t.search_date ? `Last search ${new Date(t.search_date).toLocaleDateString('en-GB')}` : ''].filter(Boolean).join(' · ')}</span>
              <span className="mono muted" style={{ fontSize: 13 }}><When value={t.date} /></span>
            </div>
            <Chip tone={t.status === 'change_found' ? 'gold' : t.status === 'no_change' ? 'lime' : undefined}>{t.status_text}</Chip>
          </div>
        )) : <Empty>The first search and visit are booked once the fee is paid.</Empty>}
      </Section>
      <Section title="Protect your plot">
        <Link className="card card-link" href="/family/errands"><strong>Pillars, a signboard or a wall</strong><div className="muted">Ask for protective work, paid against photos to a verified professional.</div></Link>
      </Section>
    </div>
  );
}
