'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Button, Empty, Money, ProblemBox, Skeleton, useGet } from '@tenmina/web-ui';
import { PageHead, RadioCard, Section, useAction, type Any } from '@/components/kit';

/** J-13, FR-WCH-001: watch a plot bought through Haily or checked by a recent Haily report. */
export default function NewLandWatchPage() {
  return <Suspense fallback={<Skeleton lines={5} />}><NewLandWatch /></Suspense>;
}

function NewLandWatch() {
  const params = useSearchParams();
  const router = useRouter();
  const eligible = useGet<Any[]>('/v1/land-watches/eligible-assets');
  const products = useGet<Any[]>('/v1/catalogue/products');
  const plans = useGet<Any>('/v1/land-watches/plans');
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');
  const terms = useGet<Any>('/v1/catalogue/terms');
  const [pick, setPick] = useState<string | null>(params.get('asset'));
  const a = useAction();
  if (eligible.isLoading) return <Skeleton lines={5} />;
  const rows = eligible.data ?? [];
  const product = (products.data ?? []).find((p: Any) => p.kind === 'land_watch');
  const chosen = pick ?? (rows.length === 1 ? rows[0].asset_id : null);
  return (
    <div className="stack" style={{ gap: 20 }}>
      <PageHead back={{ href: '/property?tab=owned', label: 'Property' }} label="Land watch" title="Watch a plot you own" sub="Plots are sold twice, granted again by a family or stool, or built on while nobody visits. Land watch searches your plot at the registry and visits it on a schedule, and tells you the same day if anything changes." />
      <Section title="What is included">
        <ul style={{ margin: 0, paddingLeft: 18 }} className="stack">
          <li>Regular official searches at the registry, from Haily&apos;s own account</li>
          <li>Regular visits with photos of each pillar and of the land</li>
          <li>Satellite images compared each month where images allow; you see them when something changes</li>
          <li>If anything changes: a call from your case manager and your options, with a lawyer</li>
        </ul>
      </Section>
      <Section title="Your plan">
        {(plans.data?.plans ?? []).map((p: Any) => (
          <RadioCard key={p.plan} name="plan" checked={plan === p.plan} onChange={() => setPlan(p.plan)}>
            <strong><Money value={p.price} /> {p.plan === 'monthly' ? 'a month' : 'a year'}</strong>
            <div className="muted" style={{ fontSize: 14 }}>{p.plan === 'monthly' ? 'Pay each month. Stop when you like.' : '12 months at once, for less than paying monthly'}</div>
          </RadioCard>
        ))}
        {plans.data ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>The first payment adds a one-off setup fee of <Money value={plans.data.setup_fee} /> for the starting point: the search, boundary and photos the watch compares against. If a month is not paid by its date, the watch stops that day.</p> : null}
      </Section>
      <Section title="Your plot">
        {rows.length ? rows.map((e: Any) => (
          <RadioCard key={e.asset_id} name="plot" checked={chosen === e.asset_id} onChange={() => setPick(e.asset_id)}>
            <strong>{e.name}</strong>
            <div className="muted" style={{ fontSize: 14 }}>{e.reference} · {e.because === 'registration' ? 'Bought through Haily' : 'Checked by Haily'}</div>
          </RadioCard>
        )) : <Empty>No plot can be watched yet. A plot needs a purchase through Haily or a recent Haily land check first.</Empty>}
      </Section>
      {rows.length ? (
        <>
          {(() => {
            const p = (plans.data?.plans ?? []).find((x: Any) => x.plan === plan);
            return p ? <div style={{ fontWeight: 700 }}>First payment <Money value={p.first_payment} />{p.first_local && p.first_local.currency !== p.first_payment.currency ? <span className="muted" style={{ fontWeight: 400 }}>, or <Money value={p.first_local} /> by mobile money</span> : null}</div> : null;
          })()}
          <p className="muted" style={{ margin: 0 }}>By starting you accept {terms.data?.terms?.title ?? 'Haily\'s terms'}.</p>
          <Button variant="primary" block disabled={!chosen || product?.available === false} busy={a.busy === 'start'} onClick={() => a.run('start', () => a.post<Any>('/v1/land-watches', { asset_id: chosen, plan, terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version }), undefined, (r) => router.push(r.order_id ? `/property/orders/${r.order_id}` : `/property/land-watch/${r.id}`))}>Start and pay</Button>
        </>
      ) : <Link className="btn btn-ghost" href="/property/order">Order a land check</Link>}
      <ProblemBox error={a.error} />
    </div>
  );
}
