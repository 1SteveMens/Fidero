'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, Empty, Icon, Money, ProblemBox, Ring, Skeleton, useGet, useSession, type IconName } from '@tenmina/web-ui';
import { money, ProofChip, type Any } from '@/components/kit';
import { AccountCard, commitmentState, kindWord, useAccount, type Commitment } from '@/components/account-card';
import { ReleaseApproval } from '@/components/release-approval';
import { useGuide } from '@/components/guide';
import { type HomeItem } from '@/components/needs';

type Activity = { id: string; direction: 'in' | 'out' | 'move'; title: string; detail: string; amount: Any; occurred_at: string; bank_reference: string; commitment: string | null; proof?: { kind: string; label: string; evidence_id: string | null } | null };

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
const PROPERTY_LINES = ['property', 'escrow', 'listings', 'pmg'];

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

/** Adds up amounts in one currency (the account's). Other currencies are left out rather than mixed. */
function total(amounts: (Any | null | undefined)[], currency: string | null): Any | null {
  const same = amounts.filter((m) => !!m && (!currency || m.currency === currency) && Number(m.amount) > 0);
  if (!same.length) return null;
  const cur = currency ?? same[0].currency;
  const sum = same.filter((m) => m.currency === cur).reduce((t, m) => t + Math.round(Number(m.amount) * 100), 0);
  return money((sum / 100).toFixed(2), cur);
}

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
}

type Tile = { key: string; label: string; icon: IconName; href: string; items: HomeItem[]; rest: Any | null; count: string | null };

/**
 * One part of the client's life, as a white tile on the grey page (decision 2026-12-08): an icon, a quiet count, a
 * name and an amount. One tile at most is gold: the one holding the most urgent thing that needs the client, with its
 * verb ("2 to approve") and the amount that waits. A single payment to approve opens straight away.
 */
function HomeTile({ t, top, currency, onApprove }: { t: Tile; top: HomeItem | null; currency: string | null; onApprove: (id: string) => void }) {
  const gold = top && t.items.includes(top) ? t.items.filter((i) => i.needs_action && i.action === top.action) : [];
  const amount = (gold.length ? total(gold.map((i) => i.amount), currency) : null) ?? t.rest;
  const guide = useGuide();
  const approx = amount && guide.show === 'away' ? guide.approx(amount) : null;
  const pill = gold.length ? (top!.action && top!.action !== 'Open' ? `${gold.length} to ${top!.action.toLowerCase()}` : `${gold.length} need${gold.length === 1 ? 's' : ''} you`) : t.count;
  const body = (
    <>
      <span className="mh-tile-top">
        <span className="mh-tile-icon"><Icon name={t.icon} size={18} /></span>
        {pill ? <span className={`mh-tile-pill${gold.length ? ' gold' : ''}`}>{pill}</span> : null}
      </span>
      <span>
        <span className="mh-tile-label">{t.label}</span>
        <span className={`mh-tile-amount${amount ? '' : ' none'}`}>{approx ?? (amount ? <Money value={amount} /> : 'Nothing due')}</span>
      </span>
    </>
  );
  if (gold.length === 1 && gold[0].kind === 'release_approval') {
    return <button type="button" className="mh-tile" onClick={() => onApprove(gold[0].id)}>{body}</button>;
  }
  return <Link className="mh-tile" href={t.href}>{body}</Link>;
}

/**
 * Money, the portal's home (W-25 · SCR-PTL-36; decision 2026-12-08): the greeting with the client's name, the account
 * card with Pay in, Statement and Set aside under it, one tile for each part of their life (one gold at most, for the
 * most urgent thing), the build or deal furthest along, then the commitments and the bank-confirmed activity.
 * Everything that needs the client is also on its tab and in the inbox.
 */
export default function Home() {
  const { me } = useSession();
  const home = useGet<{ items: HomeItem[]; family_members: Any[]; needs_action_count: number }>('/v1/home');
  const acc = useAccount();
  const activity = useGet<Activity[]>(acc.data ? '/v1/account/activity' : null, { limit: 5 });
  const [adding, setAdding] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);
  const items = home.data?.items ?? [];
  // Urgent first (a change found on the land, a new payee, anything due within three days), then money first.
  const needs = items.filter((i) => i.needs_action).sort((a, b) => Number(a.urgency !== 0) - Number(b.urgency !== 0) || rank(a) - rank(b) || size(b) - size(a));
  const commitments = (acc.data?.commitments ?? []).filter((c) => !['released', 'cancelled'].includes(c.status) || Number(c.set_aside.amount) > 0);
  const fundable = acc.data?.commitments.find((c) => c.can_fund);
  const currency = acc.data?.balances[0]?.currency ?? null;
  const name = me?.full_name ?? '';

  const property = commitments.filter((c) => ['purchase', 'offplan', 'repair'].includes(c.kind));
  const family = items.filter((i) => ['fee', 'care', 'ins', 'family'].includes(i.line) || (!!i.family_member_id && i.line !== 'errands' && i.line !== 'evt'));
  const tiles: Tile[] = [
    { key: 'family', label: 'Family bills', icon: 'school', href: '/family', items: family, rest: null, count: null },
    { key: 'property', label: 'Property', icon: 'home', href: '/property', items: items.filter((i) => PROPERTY_LINES.includes(i.line)), rest: total(property.map((c) => c.set_aside), currency), count: property.length ? `${property.length} deal${property.length === 1 ? '' : 's'}` : null },
    // Everything on the Errands tab except events: errands, builds, project funds and disputes.
    { key: 'errands', label: 'Errands', icon: 'pen', href: '/projects', items: items.filter((i) => i.kind === 'errand' || ['construction', 'funds', 'disputes'].includes(i.line)), rest: null, count: null },
    { key: 'events', label: 'Events', icon: 'calendar', href: '/projects', items: items.filter((i) => i.line === 'evt'), rest: null, count: null },
  ];
  for (const t of tiles) {
    if (t.count === null && t.items.length) t.count = `${t.items.length} ${t.key === 'events' ? 'planned' : 'open'}`;
    if (t.rest === null && t.key !== 'property') t.rest = total(t.items.map((i) => i.amount), currency);
  }
  // The most urgent thing that needs the client and sits in a tile: that tile alone turns gold.
  const top = needs.find((i) => tiles.some((t) => t.items.includes(i))) ?? null;
  // The build or deal furthest along that is not finished.
  const going = [...commitments].filter((c) => progress(c) > 0 && progress(c) < 1).sort((x, y) => progress(y) - progress(x))[0];
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  return (
    <div className="mh-home">
      <div className="mh-head">
        <div className="row" style={{ gap: 12, flexWrap: 'nowrap', minWidth: 0 }}>
          <span className="mh-avatar" aria-hidden>{initials}</span>
          <div style={{ minWidth: 0 }}>
            <div className="muted" style={{ fontSize: 14 }}>{greeting()}</div>
            <h1>{name}</h1>
          </div>
        </div>
        <button type="button" className="pill mh-add" onClick={() => setAdding(true)}><Icon name="plus" size={16} stroke={2.4} />Add</button>
      </div>

      <div className="mh-top">
        <div className="stack" style={{ gap: 12, minWidth: 0 }}>
          {me ? <AccountCard holder={name.toUpperCase()} max={0} openIfMissing /> : null}
          {acc.data ? (
            <div className="mh-actions">
              <Link className="mh-act lime" href="/money/pay-in"><Icon name="plus" size={16} stroke={2.6} />Pay in</Link>
              <Link className="mh-act" href="/money/statements"><Icon name="doc" size={16} />Statement</Link>
              <Link className="mh-act" href={fundable ? `/money/commitments/${fundable.id}` : '/money'}><Icon name="lock" size={16} />Set aside</Link>
            </div>
          ) : null}
        </div>
        {home.isLoading ? <div className="box"><Skeleton lines={4} /></div> : home.data ? (
          <div className="stack" style={{ gap: 12, minWidth: 0 }}>
            <div className="mh-tiles">{tiles.map((t) => <HomeTile key={t.key} t={t} top={top} currency={currency} onApprove={setApproving} />)}</div>
            {going ? (
              <Link className="mh-going" href={`/money/commitments/${going.id}`}>
                <span className="spread" style={{ flexWrap: 'nowrap' }}><strong className="mh-going-title">{going.title}</strong><Icon name="arrow" size={18} /></span>
                <span className="mh-bar"><span style={{ width: `${Math.round(progress(going) * 100)}%` }} /></span>
                <span className="muted" style={{ fontSize: 13 }}>{kindWord(going.kind)} · {commitmentState(going)}</span>
              </Link>
            ) : null}
          </div>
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
          <div className="spread"><h2 className="h2">Activity</h2><Link className="btn btn-quiet btn-sm" href="/money/statements">Statement</Link></div>
          {activity.isLoading ? <Skeleton lines={4} /> : (activity.data ?? []).length ? (
            <ul className="plain-list" style={{ marginTop: 4 }}>
              {(activity.data ?? []).map((a) => (
                <li key={a.id}>
                  <div className="spread" style={{ padding: '10px 0', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                    <span style={{ minWidth: 0 }}><strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{a.title}</strong><span className="muted" style={{ fontSize: 13 }}>{a.direction === 'move' ? 'Moved inside your account' : new Date(a.occurred_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>{a.proof ? <span style={{ display: 'block', marginTop: 4 }}><ProofChip proof={a.proof} title={a.title} /></span> : null}</span>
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
