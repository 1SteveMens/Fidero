import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useGet } from './hooks';
import { useSession } from './session';
import { useCountry } from './country';
import { secureGet, secureSet } from './storage';
import { moneyOf, type ApiMoney } from './format';

/**
 * Your currency, one tap away (UX proposal 7, 8 December 2026). The account holds the home country's currency; a
 * client abroad thinks in theirs. A switch on the card shows every amount as "≈ £116", from the published guide
 * rate (`GET /v1/fx-guides`, US-ADM-002): never a quote, never a conversion, and Tenmina moves no money across
 * borders. On an approval the home currency stays large (the school is paid in cedis) and the guide is small
 * beneath it. Pay in turns what you send into what arrives, "about". Your bank or transfer service sets the rate.
 */

interface Guide { base_currency: string; quote_currency: string; rate: string; rate_date: string }

/**
 * Where the client lives to the currency they think in. Only used to pick which guide to offer first; a currency
 * with no published guide is never offered, so the list can be short and nothing about a work country is here.
 */
const RESIDENCE_CURRENCY: Record<string, string> = {
  GB: 'GBP', US: 'USD', CA: 'CAD', AU: 'AUD', CH: 'CHF', ZA: 'ZAR', AE: 'AED', NG: 'NGN',
  IE: 'EUR', DE: 'EUR', FR: 'EUR', NL: 'EUR', BE: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', AT: 'EUR', FI: 'EUR', LU: 'EUR',
};

export interface GuideState {
  /** The currency the account holds (the home country's). */
  home: string | null;
  /** The client's own currency, when a guide rate for it is published; else null and no switch is shown. */
  away: string | null;
  /** Which one the client chose to see amounts in. Approvals always lead with `home`. */
  show: 'home' | 'away';
  setShow: (s: 'home' | 'away') => void;
  /** "3 Dec 2026": the date of the guide rate. */
  rateDate: string | null;
  /** "≈ £116" for an amount in the home currency, or null when there is no guide for it. */
  approx: (m: ApiMoney | null | undefined) => string | null;
  /** About how much arrives in the home currency for an amount sent in `away`; null without a guide. */
  arrives: (amount: number) => ApiMoney | null;
}

const KEY = 'tenmina.show-currency';
const GuideContext = createContext<GuideState | null>(null);

export function GuideProvider({ children }: { children: ReactNode }) {
  const { me } = useSession();
  const home = useCountry().currency || null;
  const country = me?.home_country ?? null;
  const guides = useGet<Guide[]>(country ? '/v1/fx-guides' : null, country ? { country } : undefined);
  const [show, setShowState] = useState<'home' | 'away'>('home');
  useEffect(() => {
    void secureGet(KEY).then((v) => { if (v === 'away') setShowState('away'); }).catch(() => undefined);
  }, []);
  const setShow = useCallback((s: 'home' | 'away') => {
    setShowState(s);
    void secureSet(KEY, s).catch(() => undefined);
  }, []);
  const value = useMemo<GuideState>(() => {
    const list = (guides.data ?? []).filter((g) => !home || g.quote_currency === home);
    const want = me?.residence_country ? RESIDENCE_CURRENCY[me.residence_country.toUpperCase()] : undefined;
    const g = list.find((x) => x.base_currency === want) ?? null;
    const rate = g ? Number(g.rate) : 0;
    const ok = !!g && rate > 0 && Number.isFinite(rate);
    return {
      home,
      away: ok ? g!.base_currency : null,
      show: ok ? show : 'home',
      setShow,
      rateDate: ok ? new Date(g!.rate_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
      approx: (m) => {
        if (!ok || !m || m.currency !== g!.quote_currency) return null;
        const n = Number(m.amount);
        if (!Number.isFinite(n)) return null;
        return `≈ ${moneyOf(Math.round(n / rate), g!.base_currency)}`;
      },
      arrives: (amount) => (ok && amount > 0 ? { amount: String(Math.round((amount * rate) / 10) * 10), currency: g!.quote_currency } : null),
    };
  }, [guides.data, home, me?.residence_country, show, setShow]);
  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}

/** The guide rate state; outside a GuideProvider there is no switch and no "≈" line. */
export function useGuide(): GuideState {
  return useContext(GuideContext) ?? { home: null, away: null, show: 'home', setShow: () => undefined, rateDate: null, approx: () => null, arrives: () => null };
}
