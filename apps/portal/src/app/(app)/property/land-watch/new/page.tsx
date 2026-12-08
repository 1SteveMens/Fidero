'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Button, Empty, Money, ProblemBox, Skeleton, useGet } from '@tenmina/web-ui';
import { PageHead, RadioCard, Section, useAction, type Any } from '@/components/kit';

/** J-13, FR-WCH-001: watch a plot bought through Tenmina or checked by a recent Tenmina report. */
export default function NewLandWatchPage() {
  return <Suspense fallback={<Skeleton lines={5} />}><NewLandWatch /></Suspense>;
}

function NewLandWatch() {
  const params = useSearchParams();
  const router = useRouter();
  const eligible = useGet<Any[]>('/v1/land-watches/eligible-assets');
  const products = useGet<Any[]>('/v1/catalogue/products');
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
          <li>Regular official searches at the registry, from Tenmina&apos;s own account</li>
          <li>Regular visits with photos of each pillar and of the land</li>
          <li>A satellite comparison each month where images allow</li>
          <li>If anything changes: a call from your case manager and your options, with a lawyer</li>
        </ul>
        {product?.price ? <div style={{ fontWeight: 700 }}><Money value={product.price} /> a year</div> : null}
        {product?.local_price && product?.price && product.local_price.currency !== product.price.currency ? <div className="muted" style={{ fontSize: 14 }}>or <Money value={product.local_price} /> by mobile money</div> : null}
      </Section>
      <Section title="Your plot">
        {rows.length ? rows.map((e: Any) => (
          <RadioCard key={e.asset_id} name="plot" checked={chosen === e.asset_id} onChange={() => setPick(e.asset_id)}>
            <strong>{e.name}</strong>
            <div className="muted" style={{ fontSize: 14 }}>{e.reference} · {e.because === 'registration' ? 'Bought through Tenmina' : 'Checked by Tenmina'}</div>
          </RadioCard>
        )) : <Empty>No plot can be watched yet. A plot needs a purchase through Tenmina or a recent Tenmina land check first.</Empty>}
      </Section>
      {rows.length ? (
        <>
          <p className="muted" style={{ margin: 0 }}>By starting you accept {terms.data?.terms?.title ?? 'Tenmina\'s terms'}.</p>
          <Button variant="primary" block disabled={!chosen || product?.available === false} busy={a.busy === 'start'} onClick={() => a.run('start', () => a.post<Any>('/v1/land-watches', { asset_id: chosen, terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version }), undefined, (r) => router.push(r.order_id ? `/property/orders/${r.order_id}` : `/property/land-watch/${r.id}`))}>Start and pay</Button>
        </>
      ) : <Link className="btn btn-ghost" href="/property/order">Order a land check</Link>}
      <ProblemBox error={a.error} />
    </div>
  );
}
