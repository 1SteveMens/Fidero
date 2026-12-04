'use client';
/* Approvals (prototype o-approvals; 03, 6.1f). Money releases as a table: the client first, then two different
 * Tenmina staff, then the bank. The selected release sits beside the table with its payee, its steps and where to
 * act. Approving happens on the release screen, where the gates and the code run (SCR-BO-12). Every other kind of
 * approval (payee checks, settings, reports and the rest) is under "Other approvals". */
import Link from 'next/link';
import { useState } from 'react';
import { Empty, Field, Icon, ProblemBox, Select, Skeleton, Steps, useGet, useSession } from '@tenmina/web-ui';
import { dayTime, money } from '@/components/core/kit';
import { dedicatedHref, SUBJECT_LABEL } from '@/components/core/approvalLinks';
import type { Approval, Instruction, Page } from '@/components/core/types';

type Tab = 'me' | 'others' | 'client' | 'released' | 'other';
type Mark = 'ok' | 'standing' | 'you' | 'wait' | 'no' | 'none';

/** Moves inside a client's account pay nobody and have no staff step (FR-ESC-027); they are not shown here. */
const isPayment = (i: Instruction) => !!i.payee_name && i.kind !== 'commitment_fund' && i.kind !== 'commitment_return';

function MarkCell({ m }: { m: Mark }) {
  if (m === 'ok') return <span className="okt" aria-label="Done"><Icon name="tick" size={14} stroke={3} /></span>;
  if (m === 'you') return <span className="chip chip-cobalt" style={{ minHeight: 20, fontSize: 11, padding: '0 7px' }}>You</span>;
  if (m === 'no') return <span style={{ color: 'var(--red)' }} aria-label="Returned"><Icon name="close" size={14} stroke={2.6} /></span>;
  if (m === 'standing') return <span className="okt" aria-label="Standing approval"><Icon name="tick" size={14} stroke={3} /></span>;
  if (m === 'none') return <span className="muted" aria-label="No client approval on record">—</span>;
  return <span className="muted" aria-label="Waiting"><Icon name="circle" size={14} stroke={2.6} /></span>;
}

const shortDay = (v?: string | null) => (v ? new Date(v.length === 10 ? v + 'T12:00:00Z' : v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—');

function clockText(i: Instruction): string {
  const c = i.clock;
  if (i.status === 'awaiting_client') return 'Waiting for the client';
  if (c?.state === 'send_overdue') return 'Send overdue';
  if (c?.state === 'bank_overdue') return 'Bank overdue';
  if (c?.state === 'frozen') return 'Frozen';
  if (i.status === 'confirmed') return `Paid ${shortDay(i.sent_at)}`;
  if (i.status === 'sent' || i.status === 'approved') return `Sent ${shortDay(i.sent_at)}`;
  return c?.staff_approval_due_on ? `By ${shortDay(c.staff_approval_due_on)}` : '—';
}

export default function Approvals() {
  const { me, hasRole } = useSession();
  const [tab, setTab] = useState<Tab>('me');
  const [sel, setSel] = useState<string | null>(null);
  const pending = useGet<Page<Instruction>>('/v1/release-instructions', { status: 'pending_approval' }, { refreshInterval: 30000 });
  const client = useGet<Page<Instruction>>('/v1/release-instructions', { status: 'awaiting_client' });
  const sent = useGet<Page<Instruction>>('/v1/release-instructions', { status: 'sent' });
  const paid = useGet<Page<Instruction>>('/v1/release-instructions', { status: 'confirmed' });
  const name = me?.full_name;
  const mine = (i: Instruction) => i.prepared_by === me?.id || i.approvals.some((a) => a.approver === name);
  const canRelease = hasRole('RR');
  const lists: Record<Exclude<Tab, 'other'>, Instruction[]> = {
    me: (pending.data?.items ?? []).filter((i) => isPayment(i) && !mine(i)),
    others: (pending.data?.items ?? []).filter((i) => isPayment(i) && mine(i)),
    client: (client.data?.items ?? []).filter(isPayment),
    released: [...(sent.data?.items ?? []), ...(paid.data?.items ?? [])].filter(isPayment).slice(0, 25),
  };
  const loading = pending.isLoading || client.isLoading;
  const tabs: [Tab, string][] = [['me', 'For me'], ['others', 'For others'], ['client', 'For the client'], ['released', 'Sent to the bank'], ['other', 'Other approvals']];
  const shown = tab === 'other' ? [] : lists[tab];
  const selected = shown.find((i) => i.id === sel) ?? shown[0];

  const marks = (i: Instruction): [Mark, Mark, Mark] => {
    const client: Mark = i.client_approved_at ? 'ok' : i.client_approval_method === 'standing' ? 'standing' : i.status === 'awaiting_client' ? 'wait' : 'none';
    const slot = (n: number): Mark => {
      const a = i.approvals[n];
      if (a) return a.decision === 'reject' ? 'no' : 'ok';
      if (i.status === 'pending_approval' && n === i.approvals.length && !mine(i) && canRelease) return 'you';
      return 'wait';
    };
    return [client, slot(0), slot(1)];
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <h1 style={{ margin: 0, fontSize: 26 }}>Approvals</h1>
      <div className="segtabs" role="tablist" aria-label="Which approvals" style={{ alignSelf: 'flex-start' }}>
        {tabs.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setSel(null); }}>
            {l}{k !== 'other' ? ` · ${lists[k].length}` : ''}
          </button>
        ))}
      </div>
      <ProblemBox error={pending.error ?? client.error} />
      {tab === 'other' ? <OtherApprovals /> : loading ? <Skeleton lines={6} /> : shown.length ? (
        <div className="ap">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="box" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-wrap">
                <table className="table responsive ap-table" style={{ fontSize: 13.5 }}>
                  <thead><tr><th style={{ paddingLeft: 14 }}>Release</th><th>Payee</th><th style={{ textAlign: 'right' }}>Amount</th><th style={{ textAlign: 'center' }}>Client</th><th style={{ textAlign: 'center' }}>Staff 1</th><th style={{ textAlign: 'center' }}>Staff 2</th><th>Clock</th></tr></thead>
                  <tbody>
                    {shown.map((i) => {
                      const [c, a1, a2] = marks(i);
                      return (
                        <tr key={i.id} className={`clickable ${selected?.id === i.id ? 'sel' : ''}`} tabIndex={0} aria-selected={selected?.id === i.id}
                          onClick={() => setSel(i.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(i.id); } }}>
                          <td data-label="Release" style={{ paddingLeft: 14 }}><div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{i.subject_label || i.escrow_title}</div><div className="muted" style={{ fontSize: 12 }}>{i.escrow_reference}</div></td>
                          <td data-label="Payee">{i.payee_name}</td>
                          <td data-label="Amount" className="num" style={{ textAlign: 'right', fontWeight: 700, whiteSpace: 'nowrap' }}>{money(i.amount, i.currency)}</td>
                          <td data-label="Client" style={{ textAlign: 'center' }}><MarkCell m={c} /></td>
                          <td data-label="Staff 1" style={{ textAlign: 'center' }}><MarkCell m={a1} /></td>
                          <td data-label="Staff 2" style={{ textAlign: 'center' }}><MarkCell m={a2} /></td>
                          <td data-label="Clock" className="muted" style={{ whiteSpace: 'nowrap' }}>{clockText(i)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 12.5, margin: '10px 0 0' }}>Order: the client first, then two different Tenmina staff. Whoever prepared a release cannot approve it, and one person cannot fill both places. Silence is never approval.</p>
          </div>
          {selected ? <Selected i={selected} mine={mine(selected)} canRelease={canRelease} /> : null}
        </div>
      ) : <Empty>{tab === 'me' ? 'No releases are waiting for you.' : tab === 'client' ? 'No releases are waiting for a client.' : 'None in this list.'}</Empty>}
    </div>
  );
}

function Selected({ i, mine, canRelease }: { i: Instruction; mine: boolean; canRelease: boolean }) {
  const a = i.approvals;
  const turn = i.status === 'pending_approval' && !mine && canRelease;
  const items: { label: string; state: 'done' | 'now' | 'next'; detail?: string }[] = [
    i.client_approved_at ? { label: 'Client', state: 'done', detail: `Approved ${dayTime(i.client_approved_at)}${i.client_approval_method === 'totp_code' ? ' · code checked' : ''}` }
      : i.client_approval_method === 'standing' ? { label: 'Client', state: 'done', detail: `Standing approval for this ${i.subject_type === 'errand_step' ? 'errand' : 'care plan'}, up to a monthly amount (RUL-11)` }
      : i.status === 'awaiting_client' ? { label: 'Client', state: 'now', detail: 'Has not approved yet' }
        : { label: 'Client', state: 'next', detail: 'No client approval on record for this release' },
    ...[0, 1].map((n) => a[n]
      ? { label: `${a[n].approver}, approver ${n + 1}`, state: (a[n].decision === 'reject' ? 'next' : 'done') as 'done' | 'next', detail: `${a[n].decision === 'reject' ? 'Returned' : 'Approved'} ${dayTime(a[n].at)}` }
      : { label: n === a.length && turn ? `You, approver ${n + 1}` : `Approver ${n + 1}`, state: (n === a.length && i.status === 'pending_approval' ? 'now' : 'next') as 'now' | 'next', detail: n === a.length && turn ? (n === 1 ? 'Your approval sends it to the bank' : 'Check the proof and the payee') : n === 1 ? 'A different person' : 'After the client' }),
  ];
  if (i.status === 'sent' || i.status === 'confirmed') items.push({ label: 'Bank', state: i.status === 'confirmed' ? 'done' : 'now', detail: i.status === 'confirmed' ? `Paid · ${i.sent_reference || 'bank confirmed'}` : `Sent ${dayTime(i.sent_at)}` });
  return (
    <aside className="box ap-side" aria-label="Selected release" style={{ padding: 20 }}>
      <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{i.escrow_reference} · {i.escrow_title}</div>
      <h2 className="h2" style={{ marginTop: 4, fontSize: 18, overflowWrap: 'anywhere' }}>{i.subject_label || i.escrow_title}</h2>
      <div className="num" style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1px', marginTop: 4 }}>{money(i.amount, i.currency)}</div>
      {Number(i.holdback_amount) > 0 ? <div className="muted" style={{ fontSize: 13 }}>Held back for defects: {money(i.holdback_amount, i.currency)}</div> : null}
      <dl className="kv" style={{ marginTop: 8, fontSize: 13 }}>
        <dt>Payee</dt><dd>{i.payee_name}</dd>
        <dt>Account</dt><dd>Ending {i.payee_account_last4}</dd>
        <dt>Clock</dt><dd>{clockText(i)}</dd>
      </dl>
      {(i.blocking_reasons ?? []).length ? (
        <div className="banner-blocked" role="status" style={{ marginTop: 10, fontSize: 13 }}><div><strong>Blocked</strong><div>{i.blocking_reasons[0].message}</div></div></div>
      ) : null}
      <div style={{ marginTop: 10, fontSize: 13 }}><Steps items={items} /></div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        {turn ? <Link className="btn btn-primary" style={{ flex: 1, minHeight: 46, borderRadius: 14 }} href={`/escrow/releases/${i.id}`}>Check and approve</Link>
          : <Link className="btn btn-ghost" style={{ flex: 1, minHeight: 46, borderRadius: 14 }} href={`/escrow/releases/${i.id}`}>Open the release</Link>}
      </div>
      <p className="muted" style={{ fontSize: 12.5, margin: '10px 0 0', lineHeight: 1.45 }}>
        {i.status === 'awaiting_client' ? 'Waiting for the client. Silence is never approval, so nothing moves until they approve.'
          : mine && i.status === 'pending_approval' ? 'You prepared or approved this, so a different person must give the next approval.'
            : turn ? 'The release screen shows each gate and asks for your authenticator code.'
              : i.status === 'confirmed' ? 'The bank confirmed the payment.' : ''}
      </p>
    </aside>
  );
}

/** Every other open approval this person could give, oldest first. Each opens its detail or its own screen. */
function OtherApprovals() {
  const [status, setStatus] = useState('open');
  const [type, setType] = useState('');
  const list = useGet<Page<Approval>>('/v1/approvals', { status, ...(type ? { subject_type: type } : {}) });
  const items = (list.data?.items ?? []).filter((a) => a.subject_type !== 'escrow_release');
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="filters">
        <Field label="Status">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Open</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option>
          </Select>
        </Field>
        <Field label="Kind">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All kinds</option>
            {Object.entries(SUBJECT_LABEL).filter(([k]) => k !== 'escrow_release').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
      </div>
      <ProblemBox error={list.error} />
      {list.isLoading ? <Skeleton lines={5} /> : items.length ? (
        <div className="rows">
          {items.map((a) => (
            <Link key={a.id} href={`/approvals/${a.id}`} className="rowlink">
              <div className="main">
                <div className="label">{SUBJECT_LABEL[a.subject_type] ?? a.subject_type}{dedicatedHref(a.subject_type, a.subject_id) ? ' · own screen' : ''}</div>
                <div className="title">{a.summary || a.subject_id}</div>
                <div className="meta">Asked {dayTime(a.created_at)}{a.approvals.length ? ` · ${a.approvals.map((x) => x.approver_name).join(', ')}` : ''}</div>
              </div>
              <span className="chip">{a.approvals.filter((x) => x.decision === 'approve').length} of {a.required}</span>
            </Link>
          ))}
        </div>
      ) : <Empty>{status === 'open' ? 'No other approvals are waiting.' : 'None in this list.'}</Empty>}
    </div>
  );
}
