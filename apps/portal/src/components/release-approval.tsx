'use client';
import Link from 'next/link';
import { Blocked, Icon, Money, ProblemBox, Skeleton, When, useGet } from '@tenmina/web-ui';
import { ApproveMoney, Ink, PageHead, Proof, Section, money, useAction, words, type Any } from '@/components/kit';
import { ApprovalChain, RELEASE_SENTENCE } from '@/components/escrow-bits';
import { splitTitle } from '@tenmina/api-client';

/** The client's release approval (W-09 "Your approval", 5.4; prototype p-approve): the amount, where the money goes,
 * the proof and the approvals, press and hold, then the code. */
export function ReleaseApproval({ id, inDialog, onDone }: { id: string; inDialog?: boolean; onDone?: () => void }) {
  const q = useGet<Any>(`/v1/release-instructions/${id}`);
  const esc = useGet<Any>(q.data ? `/v1/escrows/${q.data.escrow}` : null);
  const a = useAction();
  if (q.isLoading) return <Ink><Skeleton lines={6} /></Ink>;
  if (!q.data) return <Ink><ProblemBox error={q.error} /></Ink>;
  const ins = q.data;
  const e = esc.data;
  const f = e?.funds?.find((x: Any) => x.currency === ins.currency) ?? e?.funds?.[0];
  const blocked = (ins.blocking_reasons ?? []).length > 0;
  const mine = ins.status === 'awaiting_client';
  // UX proposal 1: a plain name and one line; the references sit under Details.
  const name = splitTitle(ins.subject_label || ins.reason || ins.escrow_title || '');
  const approve = (code: string) => a.post(`/v1/release-instructions/${id}/client-approval`, { approve: true, code, gesture: 'press_and_hold' }).then(() => { q.mutate(); onDone?.(); a.show('Approved. Two Tenmina staff now check and approve.'); });
  const decline = (reason: string) => a.post(`/v1/release-instructions/${id}/client-approval`, { approve: false, reason }).then(() => { q.mutate(); a.show('Declined. Nothing is paid.'); });
  return (
    <Ink>
      {inDialog ? null : <PageHead back={{ href: `/property/escrows/${ins.escrow}`, label: ins.escrow_title || `Escrow ${ins.escrow_reference}` }} label={mine ? undefined : `${words(ins.kind)} · ${words(ins.release_part)}`}
        right={mine ? <span className="chip chip-gold">Approve</span> : undefined}
        title={mine ? name.title : RELEASE_SENTENCE[ins.status] ?? words(ins.status)} sub={mine ? name.sub || undefined : name.title} />}
      {inDialog ? <div><span className="chip chip-gold">{mine ? 'Approve' : words(ins.status)}</span><h2 className="muted" style={{ margin: '12px 0 0', fontSize: 15, fontWeight: 600 }}>{name.title}</h2>{name.sub ? <div className="muted" style={{ fontSize: 14 }}>{name.sub}</div> : null}</div> : null}
      <details className="muted" style={{ fontSize: 13 }}><summary style={{ cursor: 'pointer', color: 'var(--cobalt-text)', fontWeight: 700, minHeight: 32 }}>Details</summary>{ins.escrow_reference} · {words(ins.kind)} · {words(ins.release_part)}{ins.created_at ? <> · asked <When value={ins.created_at} /></> : null}</details>
      {blocked ? (
        <Blocked title={mine ? 'You cannot approve yet' : 'Release blocked'}>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{ins.blocking_reasons.map((b: Any, i: number) => <li key={i}>{b.message}{b.rule ? <span className="mono"> ({b.rule})</span> : null}</li>)}</ul>
        </Blocked>
      ) : null}
      {mine ? (
        <ApproveMoney
          amount={ins.money}
          above={Number(ins.holdback_amount) > 0 ? <>Held back for defects: <Money value={money(ins.holdback_amount, ins.currency)} /></> : null}
          payee={ins.payee_name}
          payeeLines={<>Account ending {ins.payee_account_last4} · <span className="okt">verified payee</span></>}
          from={<>Your account · {splitTitle(ins.escrow_title || ins.escrow_reference).title}</>}
          bank={e?.payment_instructions?.bank_name}
          proof={blocked ? null : <span className="okt"><Icon name="tick" size={14} stroke={3} />{ins.subject_type === 'milestone' ? 'Stage checked' : 'Payee checked'}</span>}
          note={f ? <div className="panel fill" style={{ fontSize: 14 }}>Held now for this deal: <Money value={money(f.held_at_bank, f.currency)} />. Two Tenmina staff approve after you. No waiting period after the last approval.</div> : null}
          disabled={blocked}
          onApprove={approve}
          onDecline={decline}
          declineLabel="Do not pay this"
        />
      ) : (
        <section className="panel stack">
          <div className="spread"><span>{ins.payee_name} · account ending {ins.payee_account_last4}</span><Money value={ins.money} /></div>
          {ins.sent_at ? <div className="mono muted" style={{ fontSize: 13 }}>Sent to the bank <When value={ins.sent_at} withTime /></div> : null}
          {ins.clock?.bank_pay_due_on ? <div className="mono muted" style={{ fontSize: 13 }}>Expected paid by <When value={ins.clock.bank_pay_due_on} /></div> : null}
          {ins.status === 'confirmed' ? <Proof>The bank confirmed the payment</Proof> : null}
        </section>
      )}
      {inDialog ? null : (
        <Section title="Approvals">
          <div className="panel" style={{ paddingTop: 6, paddingBottom: 6 }}><ApprovalChain ins={ins} /></div>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>You approve first. Then two different Tenmina staff approve. Silence is never approval: if you do nothing, nothing is paid.</p>
        </Section>
      )}
      <ProblemBox error={a.error} />
      {ins.document_sha256 && !inDialog ? <div className="mono muted" style={{ fontSize: 12, overflowWrap: 'anywhere' }}>Instruction fingerprint {ins.document_sha256}</div> : null}
      {inDialog ? <Link href={`/property/releases/${id}`} className="btn btn-quiet">Open the full page</Link> : <Link href={`/property/escrows/${ins.escrow}`} className="btn btn-ghost">Open the escrow</Link>}
      {a.toast}
    </Ink>
  );
}
