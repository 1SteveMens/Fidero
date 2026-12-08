'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, Money, NeedsYou } from '@tenmina/web-ui';
import type { Any } from '@/components/kit';
import { toPortal } from '@/lib/links';

/** One item from GET /v1/home. `action`, `due_label` and `urgency` come from the API (accounts/home.py). */
export type HomeItem = {
  kind: string; id: string; title: string; status: string; status_text: string; next_date: string | null; needs_action: boolean;
  link: string; line: string; amount: Any; family_member_id: string | null; action?: string; due_label?: string; urgency?: number;
};

/** The verb for something that needs the client ("Approve", "Pay"); "Needs you" when the API names none. */
export const verbOf = (n: HomeItem) => (n.action && n.action !== 'Open' ? n.action : 'Needs you');
const hasMoney = (n: HomeItem) => !!n.amount && Number(n.amount.amount) > 0;

/** A compact row for something that needs the client: icon, title, when it is due and its status, the verb. */
export function NeedsLine({ n }: { n: HomeItem }) {
  return (
    <>
      <span className="ico gold" aria-hidden><Icon name={n.amount ? 'money' : 'doc'} size={19} /></span>
      <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{n.title}</strong>
        <span className="muted" style={{ fontSize: 13, display: 'block' }}>{[n.due_label, n.status_text].filter(Boolean).join(' · ')}</span>
        {hasMoney(n) ? <strong className="num mh-phone" style={{ fontSize: 14 }}><Money value={n.amount} /></strong> : null}
      </span>
      {hasMoney(n) ? <strong className="num mh-desk" style={{ whiteSpace: 'nowrap' }}><Money value={n.amount} /></strong> : null}
      <span className="chip chip-gold" style={{ flex: 'none' }}>{verbOf(n)}</span>
    </>
  );
}

/**
 * What needs the client on one tab, as one block instead of a card each: the most urgent as the gold card, then
 * the rest as compact rows (four, then "Show all"). The API already ranks them by urgency.
 */
export function NeedsSummary({ items }: { items: HomeItem[] }) {
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  const [first, ...rest] = items;
  const urgent = rest.filter((n) => n.urgency === 0).length;
  return (
    <div className="stack" style={{ gap: 10 }}>
      <NeedsYou
        chip={items.length > 1 ? `${verbOf(first)} · 1 of ${items.length}` : verbOf(first)}
        title={first.title}
        detail={[first.due_label, first.status_text].filter(Boolean).join(' · ')}
        href={toPortal(first.link) ?? '/inbox'}
      />
      {rest.length ? (
        <section className="box" aria-label="Also needs you">
          <div className="spread">
            <h2 className="h2" style={{ fontSize: 16 }}>Also needs you · {rest.length}{urgent ? <span className="muted" style={{ fontWeight: 600 }}> ({urgent} urgent)</span> : null}</h2>
            {rest.length > 4 ? <button type="button" className="btn btn-quiet btn-sm" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rest.length}`}</button> : null}
          </div>
          <ul className="plain-list" style={{ marginTop: 4 }}>
            {(all ? rest : rest.slice(0, 4)).map((n) => (
              <li key={`${n.kind}-${n.id}`}><Link className="mh-row" href={toPortal(n.link) ?? '/inbox'}><NeedsLine n={n} /></Link></li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
