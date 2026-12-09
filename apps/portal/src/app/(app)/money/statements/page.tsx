'use client';
import { useState } from 'react';
import { Money, ProblemBox, Skeleton, call, useGet, useSession } from '@tenmina/web-ui';
import { PageHead, type Any } from '@/components/kit';

/** One month of GET /v1/account/statements. */
type Month = {
  month: string;
  label: string;
  complete: boolean;
  currencies: { currency: string; opening: Any; money_in: Any; money_out: Any; closing: Any }[];
  lines: number;
  pdf: { evidence_id: string } | null;
};

/**
 * SCR-PTL-59 · FR-ESC-014 (founder, 9 December 2026): the statement is one PDF a month, newest first, never the full
 * list of lines. A closed month's PDF is made once and kept; the month in progress is made fresh to today. Only what
 * the bank has confirmed is on it, with a fingerprint anyone can check.
 */
export default function Statements() {
  const { client } = useSession();
  const q = useGet<{ account: Any; months: Month[] }>('/v1/account/statements');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const missing = (q.error as Any)?.status === 404;

  async function open(m: Month) {
    // Open the tab now, while the click still counts, so the browser does not block it once the file is ready.
    const tab = window.open('', '_blank');
    setBusy(m.month); setError(null);
    try {
      const id = m.pdf?.evidence_id ?? (await call<Any>(client, 'POST', `/v1/account/statements/${m.month}/pdf`)).evidence_id;
      const l = await call<Any>(client, 'GET', `/v1/evidence/${id}/link`, undefined, { variant: 'original' });
      if (tab) tab.location.href = l.url; else window.open(l.url, '_blank', 'noopener');
      if (!m.pdf && m.complete) q.mutate();
    } catch (e) {
      tab?.close();
      setError(e);
    } finally {
      setBusy(null);
    }
  }

  const months = q.data?.months ?? [];
  return (
    <div className="stack" style={{ gap: 18 }}>
      <PageHead back={{ href: '/', label: 'Home' }} label="Your Tenmina account" title="Statement"
        sub="One PDF for each month, with only what the bank has confirmed. Open a month to read or save it." />
      {q.isLoading ? <Skeleton /> : null}
      {missing ? <div className="card"><strong>No account yet</strong><p className="muted" style={{ margin: '4px 0 0' }}>Your statement starts when the bank opens your Tenmina account.</p></div> : <ProblemBox error={q.error} />}
      {q.data && !months.length ? <p className="muted">Nothing yet. Your first statement shows here once the bank confirms money in.</p> : null}
      <ProblemBox error={error} />
      {months.length ? (
        <div className="card stmt-list">
          {months.map((m) => {
            const main = m.currencies[0];
            return (
              <button key={m.month} type="button" className="stmt-row" onClick={() => open(m)} disabled={busy === m.month}
                aria-label={`Open the statement for ${m.label} as a PDF`}>
                <span className={`stmt-ic${m.complete ? '' : ' now'}`} aria-hidden>PDF</span>
                <span className="stmt-main">
                  <strong>{m.label}</strong>
                  <span className="muted">
                    {m.complete ? '' : 'So far this month · '}
                    {main ? <>In <Money value={main.money_in} /> · out <Money value={main.money_out} /></> : 'No money moved'}
                    {` · ${m.lines} ${m.lines === 1 ? 'line' : 'lines'}`}
                  </span>
                  {m.currencies.slice(1).map((c) => <span key={c.currency} className="muted">Also <Money value={c.closing} /></span>)}
                </span>
                <span className="stmt-end">{busy === m.month ? 'Opening…' : main ? <Money value={main.closing} /> : '–'}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      {q.data ? (
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {q.data.account.holder} · {q.data.account.reference} · held at {q.data.account.bank.replace(/\s*\[TO VERIFY\]/, '')}. Each PDF carries a fingerprint so anyone can check it has not been changed.
        </p>
      ) : null}
    </div>
  );
}
