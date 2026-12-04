'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, Empty, Icon, Money, ProblemBox, Ring, Skeleton, useGet, useSession } from '@tenmina/web-ui';
import { money, words, type Any } from '@/components/kit';
import { AccountCard, commitmentState, kindWord, useAccount, type Commitment } from '@/components/account-card';
import { ReleaseApproval } from '@/components/release-approval';
import { toPortal } from '@/lib/links';

type HomeItem = { kind: string; id: string; title: string; status: string; status_text: string; next_date: string | null; needs_action: boolean; link: string; line: string; amount: Any; family_member_id: string | null };
type Activity = { id: string; direction: 'in' | 'out' | 'move'; title: string; detail: string; amount: Any; occurred_at: string; bank_reference: string; commitment: string | null };

const ADD = [
  { href: '/property/order', label: 'A check on land or a building' },
  { href: '/family/members/new', label: 'A family member' },
  { href: '/family/institutions/new', label: 'A school or hospital' },
  { href: '/family/invoices/new', label: 'A bill to pay' },
  { href: '/projects/properties/new', label: 'A property to manage' },
  { href: '/family/errands/new', label: 'An errand' },
  { href: '/family/care/new', label: 'Care visits' },
  { href: '/family/events/new', label: 'An event' },
  { href: '/projects/new', label: 'A project' },
];

/** Money comes first: a payment waiting for the client's approval, then a bill to approve, then anything else. */
const RANK: Record<string, number> = { release_approval: 0, fee_invoice: 1, event: 2, project: 3 };
const rank = (i: HomeItem) => RANK[i.kind] ?? (i.amount ? 4 : 5);
const size = (i: HomeItem) => Number(i.amount?.amount ?? 0);

function progress(c: Commitment) {
  const agreed = Number(c.agreed.amount);
  if (!agreed) return Number(c.set_aside.amount) > 0 ? 1 : 0;
  return (Number(c.set_aside.amount) + Number(c.paid_out.amount)) / agreed;
}

function StatusChip({ c }: { c: Commitment }) {
  if (c.needs_you) return <span className="chip chip-gold">Needs you</span>;
  if (c.frozen) return <span className="chip chip-red">On hold</span>;
  if (c.status === 'released') return <span className="okt" style={{ fontSize: 13 }}><Icon name="tick" size={13} stroke={3} />Paid out</span>;
  return <span className="muted" style={{ fontSize: 13 }}>{commitmentState(c)}</span>;
}

/** The release behind a "needs you" payment: who is paid and from where, for the summary beside it. */
function NeedsPayment({ item, onOpen }: { item: HomeItem; onOpen: () => void }) {
  const ins = useGet<Any>(`/v1/release-instructions/${item.id}`);
  const d = ins.data;
  const blocked = (d?.blocking_reasons ?? []).length > 0;
  return (
    <section className="box mh-needs" aria-label="Needs you">
      <div style={{ flex: 1, minWidth: 0 }}>
        <span className="chip chip-gold">Needs you</span>
        <h2 className="muted" style={{ margin: '12px 0 0', fontSize: 15, fontWeight: 600 }}>{d?.subject_label || item.title}</h2>
        <div className="num" style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-1.2px', lineHeight: 1.15, overflowWrap: 'anywhere' }}><Money value={item.amount} /></div>
        {d ? <div className="muted" style={{ fontSize: 14 }}>To {d.payee_name}, account ending {d.payee_account_last4}</div> : null}
        <div className="row" style={{ gap: 10, marginTop: 18 }}>
          <button type="button" className="btn btn-primary" style={{ borderRadius: 16, minHeight: 46 }} onClick={onOpen}>Review and approve</button>
          <Link className="pill soft" style={{ borderRadius: 16 }} href={d ? `/property/escrows/${d.escrow}` : '/money'}>Open the deal</Link>
        </div>
      </div>
      <ul className="plain-list mh-proof">
        <li style={{ border: 0, display: 'flex', gap: 8 }}>
          {blocked ? <span className="muted"><Icon name="circle" size={15} stroke={2.4} /></span> : <span className="okt"><Icon name="tick" size={15} stroke={3} /></span>}
          <span><strong>{blocked ? 'Not ready yet' : 'Conditions met'}</strong><br /><span className="muted" style={{ fontSize: 13 }}>{blocked ? d.blocking_reasons[0]?.message : 'Checked by Tenmina before it reached you'}</span></span>
        </li>
        <li style={{ border: 0, display: 'flex', gap: 8 }}>
          <span className="okt"><Icon name="tick" size={15} stroke={3} /></span>
          <span><strong>Verified payee</strong><br /><span className="muted" style={{ fontSize: 13 }}>{d?.payee_name ?? ' '}</span></span>
        </li>
        <li style={{ border: 0, display: 'flex', gap: 8 }}>
          <span className="muted"><Icon name="circle" size={15} stroke={2.4} /></span>
          <span><strong>You, then 2 Tenmina staff</strong><br /><span className="muted" style={{ fontSize: 13 }}>Nothing moves until all three approve</span></span>
        </li>
      </ul>
    </section>
  );
}

/** Anything else that needs the client: a bill, a document, terms to accept. */
function NeedsOther({ item }: { item: HomeItem }) {
  return (
    <section className="box mh-needs" aria-label="Needs you">
      <div style={{ flex: 1, minWidth: 0 }}>
        <span className="chip chip-gold">Needs you</span>
        <h2 className="muted" style={{ margin: '12px 0 0', fontSize: 15, fontWeight: 600 }}>{words(item.kind)}</h2>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{item.title}</div>
        {item.amount && Number(item.amount.amount) > 0 ? <div className="num" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}><Money value={item.amount} /></div> : null}
        <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{item.status_text}</div>
        <div className="row" style={{ gap: 10, marginTop: 18 }}>
          <Link className="btn btn-primary" style={{ borderRadius: 16, minHeight: 46 }} href={toPortal(item.link) ?? '/inbox'}>Open it</Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Money, the portal's home (W-25 · SCR-PTL-36; prototype p-home): the greeting and the money actions, the account
 * card and what needs the client, then the commitments inside the account and the bank-confirmed activity.
 */
export default function Home() {
  const { me } = useSession();
  const home = useGet<{ items: HomeItem[]; family_members: Any[]; needs_action_count: number }>('/v1/home');
  const acc = useAccount();
  const activity = useGet<Activity[]>(acc.data ? '/v1/account/activity' : null, { limit: 5 });
  const [adding, setAdding] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);
  const [allNeeds, setAllNeeds] = useState(false);
  const items = home.data?.items ?? [];
  const needs = items.filter((i) => i.needs_action).sort((a, b) => rank(a) - rank(b) || size(b) - size(a));
  const first = needs[0];
  const others = needs.slice(1);
  const commitments = (acc.data?.commitments ?? []).filter((c) => !['released', 'cancelled'].includes(c.status) || Number(c.set_aside.amount) > 0);
  const fundable = acc.data?.commitments.find((c) => c.can_fund);
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div>
      <div className="mh-head">
        <div>
          <div className="muted">{today}</div>
          <h1>Welcome back, {me?.full_name.split(' ')[0]}</h1>
        </div>
        <div className="row mh-pills" style={{ gap: 8 }}>
          <Link className="pill lime" href="/money/pay-in"><Icon name="plus" size={16} stroke={2.4} />Pay in</Link>
          <Link className="pill" href={fundable ? `/money/commitments/${fundable.id}` : '/money'}>Set aside</Link>
          <Link className="pill" href="/money">Statement</Link>
          <button type="button" className="pill" onClick={() => setAdding(true)}>Add</button>
        </div>
      </div>

      <div className="mh-top">
        {me ? <AccountCard holder={me.full_name} max={0} openIfMissing /> : null}
        {home.isLoading ? <div className="box"><Skeleton lines={4} /></div>
          : first ? (first.kind === 'release_approval' ? <NeedsPayment item={first} onOpen={() => setApproving(first.id)} /> : <NeedsOther item={first} />)
            : home.data ? (
              <section className="box" style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 24px' }}>
                <span style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--lime)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="tick" size={26} stroke={3} /></span>
                <div><div className="h2">Nothing needs you right now</div><div className="muted" style={{ marginTop: 4 }}>We tell you when a payment, a bill or a document needs you. Silence is never approval: nothing moves without you.</div></div>
              </section>
            ) : <ProblemBox error={home.error} />}
      </div>

      <div className="mh-bottom">
        <section className="box">
          <h2 className="h2">Commitments</h2>
          {acc.isLoading ? <Skeleton lines={4} /> : commitments.length ? (
            <div className="table-wrap">
              <table className="table mh-table" style={{ marginTop: 6 }}>
                <thead><tr><th style={{ paddingLeft: 0 }}>Commitment</th><th className="mh-desk">Status</th><th style={{ textAlign: 'right' }}>Set aside</th><th className="mh-desk" style={{ textAlign: 'right', paddingRight: 0 }}>Paid out</th></tr></thead>
                <tbody>
                  {commitments.slice(0, 6).map((c) => (
                    <tr key={c.id}>
                      <td data-label="Commitment" style={{ paddingLeft: 0 }}>
                        <Link href={`/money/commitments/${c.id}`} className="row" style={{ gap: 12, flexWrap: 'nowrap', textDecoration: 'none', minHeight: 44 }}>
                          <Ring value={progress(c)} label={`${Math.round(progress(c) * 100)} per cent set aside or paid`} />
                          <span style={{ minWidth: 0 }}><strong style={{ display: 'block' }}>{c.title}</strong><span className="muted" style={{ fontSize: 13 }}>{kindWord(c.kind)}</span><span className="mh-phone-status"><StatusChip c={c} /></span></span>
                        </Link>
                      </td>
                      <td data-label="Status" className="mh-desk"><StatusChip c={c} /></td>
                      <td data-label="Set aside" className="num" style={{ textAlign: 'right', fontWeight: 700 }}><Money value={c.set_aside} /></td>
                      <td data-label="Paid out" className="num muted mh-desk" style={{ textAlign: 'right', paddingRight: 0 }}><Money value={c.paid_out} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {commitments.length > 6 ? <Link className="btn btn-quiet btn-sm" href="/money">See all {commitments.length} in your account</Link> : null}
            </div>
          ) : <p className="muted" style={{ margin: '8px 0 0' }}>Nothing set aside yet. Money for a plot, a build or an event is kept apart here.</p>}
        </section>
        <section className="box">
          <div className="spread"><h2 className="h2">Activity</h2><Link className="btn btn-quiet btn-sm" href="/money">Statement</Link></div>
          {activity.isLoading ? <Skeleton lines={4} /> : (activity.data ?? []).length ? (
            <ul className="plain-list" style={{ marginTop: 4 }}>
              {(activity.data ?? []).map((a) => (
                <li key={a.id}>
                  <div className="spread" style={{ padding: '10px 0', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                    <span style={{ minWidth: 0 }}><strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{a.title}</strong><span className="muted" style={{ fontSize: 13 }}>{a.direction === 'move' ? 'Moved inside your account' : new Date(a.occurred_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></span>
                    <strong className="num" style={{ whiteSpace: 'nowrap', color: a.direction === 'in' ? 'var(--cobalt-text)' : a.direction === 'move' ? 'var(--color-text-muted)' : undefined }}>
                      {a.direction === 'in' ? '+' : a.direction === 'out' ? '−' : ''}<Money value={money(a.amount.amount, a.amount.currency)} />
                    </strong>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="muted" style={{ margin: '8px 0 0' }}>Nothing yet. Money in and out shows here once the bank confirms it.</p>}
        </section>
      </div>

      {others.length ? (
        <section className="box" style={{ marginTop: 20 }} aria-label="Also needs you">
          <div className="spread"><h2 className="h2">Also needs you · {others.length}</h2>{others.length > 4 ? <button type="button" className="btn btn-quiet btn-sm" onClick={() => setAllNeeds(!allNeeds)}>{allNeeds ? 'Show fewer' : `Show all ${others.length}`}</button> : null}</div>
          <ul className="plain-list" style={{ marginTop: 4 }}>
            {(allNeeds ? others : others.slice(0, 4)).map((n) => (
              <li key={`${n.kind}-${n.id}`}>
                {n.kind === 'release_approval' ? (
                  <button type="button" className="mh-row" onClick={() => setApproving(n.id)}><NeedsLine n={n} /></button>
                ) : (
                  <Link className="mh-row" href={toPortal(n.link) ?? '/inbox'}><NeedsLine n={n} /></Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {home.data && !items.length ? <div style={{ marginTop: 20 }}><Empty>Nothing running yet. Start with a check on a plot, or add a family member to pay a school or hospital directly.</Empty></div> : null}

      <Dialog open={!!approving} onClose={() => setApproving(null)} title="Approve this payment">
        {approving ? <ReleaseApproval id={approving} inDialog onDone={() => { home.mutate(); acc.mutate(); }} /> : null}
      </Dialog>
      <Dialog open={adding} onClose={() => setAdding(false)} title="Add something at home">
        <div className="pt-chooser">
          {ADD.map((a) => <Link key={a.href} href={a.href} className="btn btn-ghost" onClick={() => setAdding(false)}>{a.label}</Link>)}
        </div>
      </Dialog>
    </div>
  );
}

function NeedsLine({ n }: { n: HomeItem }) {
  return (
    <>
      <span className="ico gold" aria-hidden><Icon name={n.amount ? 'money' : 'doc'} size={19} /></span>
      <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{n.title}</strong>
        <span className="muted" style={{ fontSize: 13, display: 'block' }}>{n.status_text}</span>
        {n.amount && Number(n.amount.amount) > 0 ? <strong className="num mh-phone" style={{ fontSize: 14 }}><Money value={n.amount} /></strong> : null}
      </span>
      {n.amount && Number(n.amount.amount) > 0 ? <strong className="num mh-desk" style={{ whiteSpace: 'nowrap' }}><Money value={n.amount} /></strong> : null}
      <Icon name="chev" size={18} color="var(--color-text-muted)" />
    </>
  );
}
