'use client';
import { useEffect, useState } from 'react';
import { useGet, useSession } from '@tenmina/web-ui';
import { CURRENCY_SIGN, moneyText } from '@tenmina/api-client';
import { useCountry, type Any } from './kit';

/**
 * Your currency, one tap away (UX proposal 7, 8 December 2026), as in the app: a GH₵ | £ switch by the card, and
 * "≈ £1,250" from the published guide rate (`GET /v1/fx-guides`, US-ADM-002). A guide, never a quote or a
 * conversion; Tenmina moves no money across borders. Approvals keep the home currency large.
 */
const RESIDENCE_CURRENCY: Record<string, string> = {
  GB: 'GBP', US: 'USD', CA: 'CAD', AU: 'AUD', CH: 'CHF', ZA: 'ZAR', AE: 'AED', NG: 'NGN',
  IE: 'EUR', DE: 'EUR', FR: 'EUR', NL: 'EUR', BE: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', AT: 'EUR', FI: 'EUR', LU: 'EUR',
};
const KEY = 'tenmina.show-currency';

export interface WebGuide {
  home: string | null;
  away: string | null;
  show: 'home' | 'away';
  setShow: (s: 'home' | 'away') => void;
  rateDate: string | null;
  approx: (m: { amount: string; currency: string } | null | undefined) => string | null;
  arrives: (amount: number) => { amount: string; currency: string } | null;
}

export function useGuide(): WebGuide {
  const { me } = useSession();
  const country = useCountry();
  const home = country.currency || null;
  const guides = useGet<Any[]>(country.code ? '/v1/fx-guides' : null, { country: country.code });
  const [show, setShowState] = useState<'home' | 'away'>('home');
  useEffect(() => {
    try { if (window.localStorage.getItem(KEY) === 'away') setShowState('away'); } catch { /* private window */ }
    const on = (e: Event) => setShowState((e as CustomEvent).detail);
    window.addEventListener(KEY, on);
    return () => window.removeEventListener(KEY, on);
  }, []);
  const setShow = (s: 'home' | 'away') => {
    setShowState(s);
    try { window.localStorage.setItem(KEY, s); } catch { /* private window */ }
    window.dispatchEvent(new CustomEvent(KEY, { detail: s }));
  };
  const want = (me as Any)?.residence_country ? RESIDENCE_CURRENCY[String((me as Any).residence_country).toUpperCase()] : undefined;
  const g = (guides.data ?? []).find((x) => x.quote_currency === home && x.base_currency === want);
  const rate = g ? Number(g.rate) : 0;
  const ok = !!g && rate > 0 && Number.isFinite(rate);
  return {
    home, away: ok ? g.base_currency : null, show: ok ? show : 'home', setShow,
    rateDate: ok ? new Date(g.rate_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
    approx: (m) => {
      if (!ok || !m || m.currency !== home) return null;
      const n = Number(m.amount);
      return Number.isFinite(n) ? `≈ ${moneyText(g.base_currency, String(Math.round(n / rate)), '00')}` : null;
    },
    arrives: (amount) => (ok && amount > 0 ? { amount: String(Math.round((amount * rate) / 10) * 10), currency: home! } : null),
  };
}

/** GH₵ | £: which currency amounts are shown in. Only when a guide for the client's own currency is published. */
export function CurrencySwitch({ guide }: { guide: WebGuide }) {
  if (!guide.home || !guide.away) return null;
  const opts = [{ key: 'home' as const, code: guide.home }, { key: 'away' as const, code: guide.away }];
  return (
    <div className="cur-switch" role="group" aria-label="Show amounts in">
      {opts.map((o) => (
        <button key={o.key} type="button" aria-pressed={guide.show === o.key} onClick={() => guide.setShow(o.key)}>{CURRENCY_SIGN[o.code] ?? o.code}</button>
      ))}
    </div>
  );
}
