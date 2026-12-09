'use client';
/* Client portal building blocks on top of @tenmina/web-ui (03, 6.1f). */
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { ApiError, type Money as MoneyT } from '@tenmina/api-client';
import {
  Button, Dialog, HoldButton, Icon, Money, ProblemBox, Skeleton, Status, call, useGet, useSession, useToast,
} from '@tenmina/web-ui';
import { toPortal } from '@/lib/links';
import { FactorField, useWebFactor } from './secondfactor';
import './client.css';
import { useGuide } from './guide';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;

/** Lists come back as `{items, next_cursor}` or as a plain array. */
export function list<T = Any>(d: unknown): T[] {
  if (!d) return [];
  if (Array.isArray(d)) return d as T[];
  const o = d as { items?: T[]; results?: T[] };
  return o.items ?? o.results ?? [];
}

export function words(s?: string | null): string {
  if (!s) return '';
  const t = s.replace(/[_-]+/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function money(amount?: string | number | null, currency?: string | null): MoneyT | null {
  if (amount === null || amount === undefined || amount === '' || !currency) return null;
  return { amount: String(amount), currency };
}

export function PageHead({ back, label, title, sub, right }: {
  back?: { href: string; label: string }; label?: string; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode;
}) {
  return (
    <header className="stack" style={{ gap: 6 }}>
      {back ? <Link href={back.href} className="pt-back">← {back.label}</Link> : null}
      {label ? <p className="label" style={{ margin: 0 }}>{label}</p> : null}
      <div className="spread" style={{ alignItems: 'flex-start' }}>
        <h1 style={{ margin: 0, minWidth: 0, overflowWrap: 'anywhere' }}>{title}</h1>
        {right}
      </div>
      {sub ? <div className="muted">{sub}</div> : null}
    </header>
  );
}

/** Was the black ground of Bloc (6.1f). Cobalt and lime has no dark ground: it is now a plain stack, kept so the
 * pages that use it need no change. */
export function Ink({ children }: { children: React.ReactNode }) {
  return <div className="stack" style={{ gap: 16 }}>{children}</div>;
}

export function Section({ title, count, action, children }: { title: string; count?: number; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="stack" style={{ gap: 10 }}>
      <div className="spread">
        <h2 style={{ margin: 0 }}>{title}{count !== undefined ? <span className="muted" style={{ fontWeight: 600 }}> ({count})</span> : null}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One thing at home: its name and one status sentence (CMP-06). */
export function Item({ href, title, sentence, meta, chip, amount, needs }: {
  href?: string; title: React.ReactNode; sentence?: React.ReactNode; meta?: React.ReactNode; chip?: React.ReactNode; amount?: MoneyT | null; needs?: boolean;
}) {
  const body = (
    <div className="spread" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
      <div style={{ minWidth: 0 }}>
        {meta ? <div className="label">{meta}</div> : null}
        <div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{title}</div>
        {sentence ? <div className={needs ? '' : 'muted'} style={{ fontSize: 14 }}>{needs ? <strong>! </strong> : null}{sentence}</div> : null}
      </div>
      <div className="stack" style={{ gap: 4, alignItems: 'flex-end', flex: 'none' }}>
        {chip}
        {amount ? <Money value={amount} /> : null}
      </div>
    </div>
  );
  const h = href && !/^\/(property|family|projects|account|inbox)(\/|$|\?)/.test(href) ? toPortal(href) : href;
  return h ? <Link href={h} className="card card-link">{body}</Link> : <div className="card">{body}</div>;
}

export function Loading({ q, children }: { q: { isLoading: boolean; error?: unknown }; children: React.ReactNode }) {
  if (q.isLoading) return <Skeleton lines={4} />;
  if (q.error) return <ProblemBox error={q.error} />;
  return <>{children}</>;
}

/** Run an API action: busy state, problem box and a toast; refresh data afterwards. */
export function useAction() {
  const { client } = useSession();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(async <T,>(key: string, fn: () => Promise<T>, ok?: string, after?: (r: T) => void) => {
    setBusy(key);
    setError(null);
    try {
      const r = await fn();
      if (ok) toast.show(ok);
      after?.(r);
      return r;
    } catch (e) {
      setError(e);
      return undefined;
    } finally {
      setBusy(null);
    }
  }, [toast]);
  const post = useCallback(<T = Any,>(path: string, body?: unknown, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST') => call<T>(client, method, path, body), [client]);
  return { run, busy, error, setError, post, toast: toast.node, show: toast.show, client };
}

function readCookie(name: string) {
  return typeof document === 'undefined' ? undefined : document.cookie.split('; ').find((c) => c.startsWith(name + '='))?.split('=')[1];
}

async function sha256(buf: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** FR-EVD-001: ask for an upload slot with the file's SHA-256, then send the bytes. Returns the evidence record. */
export async function uploadEvidence(client: Any, f: File, subject: { type: string; id: string; role?: string; country?: string; description?: string }): Promise<Any> {
  const buf = await f.arrayBuffer();
  const slot = await call<Any>(client, 'POST', '/v1/uploads', {
    subject_type: subject.type, subject_id: subject.id, role: subject.role ?? 'supporting', content_type: f.type || 'application/octet-stream',
    size_bytes: f.size, sha256: await sha256(buf), original_name: f.name, description: subject.description ?? '', country: subject.country,
  });
  const res = await fetch(`/v1/uploads/${slot.id}/content`, {
    method: 'PUT', body: buf, credentials: 'include',
    headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-CSRFToken': readCookie('csrftoken') ?? '', 'Idempotency-Key': crypto.randomUUID() },
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError({ type: j.type ?? '', title: j.title ?? 'The upload failed', status: res.status, detail: j.detail ?? '', code: j.code ?? 'error', blocking_reasons: j.blocking_reasons, errors: j.errors });
  return j;
}

/** A file picker that stores the file as tamper-evident evidence, then hands back the evidence id. */
export function Upload({ subject, label = 'Upload a file', accept = 'image/*,application/pdf', onDone, variant = 'ghost' }: {
  subject: { type: string; id: string; role?: string; country?: string; description?: string };
  label?: string; accept?: string; onDone: (evidence: Any) => void | Promise<void>; variant?: 'ghost' | 'primary' | 'dark' | 'action';
}) {
  const { client } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [name, setName] = useState('');
  const id = React.useId();
  return (
    <div className="stack" style={{ gap: 6 }}>
      <label htmlFor={id} className={`btn btn-${variant}`} aria-busy={busy || undefined} style={{ cursor: 'pointer' }}>
        {busy ? 'Uploading…' : label}
      </label>
      <input id={id} type="file" accept={accept} className="sr-only" disabled={busy} onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        setBusy(true); setError(null); setName(f.name);
        try { await onDone(await uploadEvidence(client, f, subject)); } catch (err) { setError(err); } finally { setBusy(false); }
      }} />
      {name && !busy && !error ? <small className="muted">Stored with its fingerprint: {name}</small> : null}
      <ProblemBox error={error} />
    </div>
  );
}

/** Where the money goes (prototype moneyBox): from the client's account at the bank, sent by the bank, to the verified
 * payee. The bank pays, never Tenmina (RUL-01). */
export function WhereMoneyGoes({ from = 'Your Tenmina account', bank, to, sub }: { from?: React.ReactNode; bank?: string | null; to: React.ReactNode; sub?: React.ReactNode }) {
  const name = typeof to === 'string' ? to : '';
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const bankName = (bank ?? '').replace(/\s*\[TO VERIFY\]/, '').trim();
  return (
    <section className="panel" aria-label="Where the money goes" style={{ padding: 18 }}>
      <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}>
        <span className="mcard" aria-hidden>tenmina</span>
        <span style={{ minWidth: 0 }}><span className="label" style={{ display: 'block' }}>From</span><strong style={{ display: 'block' }}>{from}</strong></span>
      </div>
      <div className="row" style={{ gap: 14, padding: '6px 0', flexWrap: 'nowrap' }}>
        <span style={{ width: 44, display: 'flex', justifyContent: 'center', flex: 'none' }}><span className="flow-v" aria-hidden /></span>
        <span className="chip" style={{ fontWeight: 600, color: 'var(--color-text-muted)', background: 'var(--color-surface)' }}>Sent by {bankName || 'the bank'}, not Tenmina</span>
      </div>
      <div className="row" style={{ gap: 14, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
        <span className="ico round lime" style={{ width: 44, height: 44, fontSize: 14, fontWeight: 800 }} aria-hidden>{ini || <Icon name="user" size={18} />}</span>
        <span style={{ minWidth: 0 }}><span className="label" style={{ display: 'block' }}>To</span><strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{to}</strong>{sub ? <span className="muted" style={{ fontSize: 13.5, display: 'block' }}>{sub}</span> : null}</span>
      </div>
    </section>
  );
}

/**
 * The client's money approval (03, 5.4, 6.1f and W-15; prototype p-approve): the amount, where the money goes, the
 * proof and the approvals, then press and hold, then a code. The code is a 6-digit code sent by SMS, or the
 * authenticator's for a client who set one up (FR-ACC-003, FR-ACC-015). The code steps up first, then calls
 * `onApprove("")`: the approval rests on that fresh step-up. Silence is never approval: nothing happens until the
 * client holds and enters the code.
 */
export function ApproveMoney({ amount, payee, payeeLines, above, holdLabel = 'Hold to approve', onApprove, onDecline, declineLabel = 'Decline', disabled, note, from, bank, proof }: {
  amount: MoneyT | null; payee: React.ReactNode; payeeLines?: React.ReactNode; above?: React.ReactNode; holdLabel?: string;
  onApprove: (code: string) => Promise<unknown>; onDecline?: (reason: string) => Promise<unknown>; declineLabel?: string; disabled?: boolean; note?: React.ReactNode;
  from?: React.ReactNode; bank?: string | null; proof?: React.ReactNode;
}) {
  const f = useWebFactor();
  const guide = useGuide();
  // Cedis stay large; your currency is a small guide beneath when you chose it (UX proposal 7).
  const approx = guide.show === 'away' ? guide.approx(amount) : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [held, setHeld] = useState(false);
  const [decline, setDecline] = useState(false);
  const [reason, setReason] = useState('');
  async function go() {
    setBusy(true); setError(null);
    try { await f.stepUp(); await onApprove(''); f.reset(); setHeld(false); } catch (e) { setError(e); } finally { setBusy(false); }
  }
  const canCode = f.method === 'totp' || f.method === 'sms';
  // UX proposal 2: the approval goes as soon as the six digits are in, typed or filled in from the text message.
  useEffect(() => {
    if (held && f.ready && !busy) void go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [held, f.ready]);
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div>
        <div className="amount"><Money value={amount} /></div>
        {approx ? <div className="muted" style={{ fontSize: 15, fontWeight: 600 }}>{approx}</div> : null}
        {above ? <div className="muted" style={{ fontSize: 14 }}>{above}</div> : null}
      </div>
      <WhereMoneyGoes from={from} bank={bank} to={payee} sub={payeeLines} />
      <dl className="kv">
        {proof ? <><dt>Proof</dt><dd>{proof}</dd></> : null}
        <dt>Approvals</dt><dd>You, then 2 staff, then the bank</dd>
      </dl>
      {note}
      {!disabled && !canCode ? <FactorField f={f} /> : null}
      {canCode && !held ? (
        <>
          <HoldButton label={holdLabel} disabled={disabled || busy} onConfirm={() => { setError(null); f.reset(); setHeld(true); if (f.method === 'sms') void f.send(); }} />
          <p className="muted" style={{ margin: 0, fontSize: 12.5, textAlign: 'center' }}>Then {f.method === 'sms' ? 'we text you a code. Your phone fills it in.' : 'the code from your authenticator app.'}</p>
        </>
      ) : null}
      {canCode && held ? (
        <section className="panel stack" aria-label="Confirm it is you" style={{ gap: 12 }}>
          <strong>Confirm it is you</strong>
          <FactorField f={f} autoFocus />
          <Button variant="primary" busy={busy} disabled={!f.ready} onClick={() => void go()} block>Approve the payment</Button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => { setHeld(false); f.reset(); }}>Not now</button>
        </section>
      ) : null}
      {busy ? <p className="muted" role="status" style={{ margin: 0 }}>Approving…</p> : null}
      {onDecline ? <Button variant="ghost" onClick={() => setDecline(true)}>{declineLabel}</Button> : null}
      <ProblemBox error={error} />
      <Dialog open={decline} onClose={() => setDecline(false)} title={declineLabel}>
        <div className="stack">
          <label className="field"><span>Why (optional)</span><textarea className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          <Button variant="danger" busy={busy} onClick={async () => {
            setBusy(true); setError(null);
            try { await onDecline?.(reason); setDecline(false); } catch (e) { setError(e); } finally { setBusy(false); }
          }} block>{declineLabel}</Button>
          <ProblemBox error={error} />
        </div>
      </Dialog>
    </div>
  );
}

export type AcctCardProps = { href?: string; title: string; reference?: string; amount: MoneyT | null; holder: string; bank?: string; note?: string };

/** Money held at the bank as account cards side by side (6.1f). Never a wallet, never a payment card. */
export function AcctRow({ children }: { children: React.ReactNode }) {
  return <div className="acct-row" role="list">{children}</div>;
}

export function AcctCard(c: AcctCardProps) {
  const inner = (
    <>
      <div className="spread" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0 }}>
          <div className="label" style={{ color: 'var(--color-text-muted)' }}>{c.title}</div>
          {c.reference ? <div className="mono" style={{ fontSize: 13 }}>{c.reference}</div> : null}
        </div>
        <Seal />
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, margin: '10px 0 2px', overflowWrap: 'anywhere' }}><Money value={c.amount} /></div>
      {c.note ? <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{c.note}</div> : null}
      <div className="spread" style={{ fontSize: 13, marginTop: 'auto', paddingTop: 8 }}><span>{c.holder}</span><span style={{ color: 'var(--color-text-muted)' }}>{c.bank}</span></div>
    </>
  );
  return c.href ? <Link role="listitem" href={c.href} className="acct-card">{inner}</Link> : <div role="listitem" className="acct-card">{inner}</div>;
}

/** Where the money is: a solid lime chip, as on the prototype's account card. Tenmina never holds it (RUL-01). */
export function Seal({ bank }: { bank?: string | null }) {
  const name = (bank ?? '').replace(/\s*\[TO VERIFY\]/, '').trim();
  return <span className="chip chip-solid" style={{ fontSize: 11.5, flex: 'none' }}><Icon name="shield" size={12} stroke={2.2} />{name ? `Held at ${name}` : 'Held at the bank'}</span>;
}

export function Copy({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1500); return () => clearTimeout(t); }, [done]);
  return <button type="button" className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(value).then(() => setDone(true)).catch(() => undefined); }}>{done ? 'Copied' : 'Copy'}</button>;
}

/** Proof is lime: a tick and words. */
export function Proof({ children }: { children: React.ReactNode }) {
  return <span className="proof"><span aria-hidden>✓</span> {children}</span>;
}

export function StatusChip({ value, needs }: { value?: string | null; needs?: boolean }) {
  return <Status value={words(value)} needsYou={needs} />;
}

/** A small form inside a dialog for actions with a few fields. */
export function ActionDialog({ open, onClose, title, children, submit, busy, error, ink, onSubmit, disabled }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; submit: string; busy?: boolean; error?: unknown; ink?: boolean; onSubmit: () => void; disabled?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} ink={ink}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        {children}
        <ProblemBox error={error} />
        <Button variant="primary" type="submit" busy={busy} disabled={disabled} block>{submit}</Button>
      </form>
    </Dialog>
  );
}

export function Bar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="stack" style={{ gap: 4 }}>
      <div className="segbar" role="img" aria-label={label ?? `${pct} percent`}><span style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

/** An action that needs a fresh MFA step-up first (6.3): the code (by SMS or the authenticator), step up, then run it. */
export function StepUpButton({ label, onRun, variant = 'action', block, title = 'Confirm it is you', children }: {
  label: string; onRun: () => Promise<unknown>; variant?: 'primary' | 'dark' | 'action' | 'ghost'; block?: boolean; title?: string; children?: React.ReactNode;
}) {
  const f = useWebFactor();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <>
      <Button variant={variant} block={block} onClick={() => { setOpen(true); f.reset(); setError(null); }}>{label}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} ink>
        <div className="stack">
          {children}
          <FactorField f={f} autoFocus />
          <ProblemBox error={error} />
          {f.method === 'totp' || f.method === 'sms' ? (
            <Button variant="action" block busy={busy} disabled={!f.ready} onClick={async () => {
              setBusy(true); setError(null);
              try { await f.stepUp(); await onRun(); setOpen(false); } catch (e) { setError(e); } finally { setBusy(false); }
            }}>{label}</Button>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}

/** For endpoints that take the document inline (`document_base64`, `file_name`, `content_type`). */
export async function fileFields(f: File, prefix = 'document') {
  const buf = new Uint8Array(await f.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { [`${prefix}_base64`]: btoa(bin), file_name: f.name, content_type: f.type || 'application/pdf' };
}

/** Open a stored file through a short-lived signed link (FR-EVD-003). */
export function EvidenceLink({ id, label = 'Open the file', variant = 'original' }: { id?: string | null; label?: string; variant?: 'original' | 'preview' }) {
  const { client } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  if (!id) return null;
  return (
    <span className="stack" style={{ gap: 4, display: 'inline-flex' }}>
      <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={async () => {
        setBusy(true); setError(null);
        try { const l = await call<Any>(client, 'GET', `/v1/evidence/${id}/link`, undefined, { variant }); window.open(l.url, '_blank', 'noopener'); } catch (e) { setError(e); } finally { setBusy(false); }
      }}>{busy ? 'Opening…' : label}</button>
      <ProblemBox error={error} />
    </span>
  );
}

/** A paid line's proof as a lime chip (UX proposal 9): "Receipt", "6 photos" or "Visit note"; a click opens it. */
export function ProofChip({ proof, title }: { proof: { kind: string; label: string; evidence_id: string | null }; title: string }) {
  const { client } = useSession();
  const [busy, setBusy] = useState(false);
  if (!proof.evidence_id) return <span className="proof-chip">{proof.label}</span>;
  const id = proof.evidence_id;
  return (
    <button type="button" className="proof-chip" disabled={busy} aria-label={`Open the ${proof.label.toLowerCase()} for ${title}`} onClick={async () => {
      setBusy(true);
      try { const l = await call<Any>(client, 'GET', `/v1/evidence/${id}/link`, undefined, { variant: 'preview' }); window.open(l.url, '_blank', 'noopener'); } catch { /* the full screen shows the problem */ } finally { setBusy(false); }
    }}>{busy ? 'Opening…' : proof.label}</button>
  );
}

export type CountryInfo = {
  code: string; name: string; currency: string; phone_prefix: string;
  /** What the country's digital address is called ("Ghana Post GPS address"), and an example; null if none. */
  digital_address: { name: string; example: string } | null;
  national_id_name: string; land_registry_name: string;
};

/** A country from configuration (DA-09) by code: name, currency and wording. Never hard-coded. */
export function useCountryOf(code?: string | null): CountryInfo {
  const q = useGet<Any>('/v1/countries');
  const c = list(q.data).find((x: Any) => x.code === code);
  return {
    code: code ?? '', name: c?.name ?? code ?? '', currency: c?.currency ?? '', phone_prefix: c?.phone_prefix ?? '',
    digital_address: c?.digital_address ?? null, national_id_name: c?.national_id_name ?? '', land_registry_name: c?.land_registry_name ?? '',
  };
}

/** The signed-in person's home country from configuration (DA-09). With no home country on record, the only
 * open country when there is just one; otherwise empty until the person chooses. */
export function useCountry(): CountryInfo {
  const { me } = useSession();
  const q = useGet<Any>('/v1/countries');
  const open = list(q.data);
  const code = me?.home_country || (open.length === 1 ? open[0].code : '');
  return useCountryOf(code);
}

/** The object's own country (as the API gives it, a code) once it has loaded; the person's home country before. */
export function useCountryFor(objectCountry?: string | null): CountryInfo {
  const home = useCountry();
  const c = useCountryOf(objectCountry || home.code);
  return objectCountry ? c : home;
}

/** The label for a country's digital address field, from its configuration. */
export function addressLabel(c: CountryInfo): string {
  return c.digital_address?.name || 'Digital address';
}

/** Multipart POST (for endpoints that take a file directly). */
export async function postForm<T = Any>(path: string, form: FormData): Promise<T> {
  const res = await fetch(path, { method: 'POST', body: form, credentials: 'include', headers: { 'X-CSRFToken': readCookie('csrftoken') ?? '', 'Idempotency-Key': crypto.randomUUID() } });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError({ type: j.type ?? '', title: j.title ?? 'That did not work', status: res.status, detail: j.detail ?? '', code: j.code ?? 'error', blocking_reasons: j.blocking_reasons, errors: j.errors });
  return j as T;
}

export function FilePick({ label, accept = 'image/*,application/pdf', onFile, busy }: { label: string; accept?: string; onFile: (f: File) => void; busy?: boolean }) {
  const id = React.useId();
  return (
    <>
      <label htmlFor={id} className="btn btn-ghost" style={{ cursor: 'pointer' }} aria-busy={busy || undefined}>{busy ? 'Uploading…' : label}</label>
      <input id={id} type="file" accept={accept} className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
    </>
  );
}

/** Choose one option as a large card (tiers, routes, choices). */
export function RadioCard({ name, checked, onChange, children }: { name: string; checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="radio-card" data-on={checked}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </label>
  );
}
