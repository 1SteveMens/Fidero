import type { Money, Payee } from './types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function groupThousands(whole: string): string {
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * How each currency is written before an amount (docs/specs/03 DA-03, amended 4 December 2026). Keyed by ISO code,
 * never by country: a Ghana screen can show dollars and pounds too. Dollars keep their country, so a client in the
 * US or Canada is never unsure which dollar. A currency not listed is written with its ISO code.
 */
export const CURRENCY_SIGN: Readonly<Record<string, string>> = {
  GHS: 'GH₵',
  NGN: '₦',
  KES: 'KSh',
  USD: 'US$',
  CAD: 'C$',
  GBP: '£',
  EUR: '€',
};

/** "Pounds sterling" for "GBP" from the device's own language data; the code itself where the device has none. */
export function currencyName(code: string): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const D = (Intl as any).DisplayNames;
    const n = D ? new D(['en-GB'], { type: 'currency' }).of(code) : undefined;
    return n && n !== code ? n.charAt(0).toUpperCase() + n.slice(1) : code;
  } catch {
    return code;
  }
}

/** "United Kingdom" for "GB" from the device's own language data; the code itself where the device has none. */
export function regionName(code: string): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const D = (Intl as any).DisplayNames;
    return (D ? new D(['en-GB'], { type: 'region' }).of(code.toUpperCase()) : undefined) ?? code;
  } catch {
    return code;
  }
}

/** "GH₵ 85,000", "£118.50", "US$ 180": the sign, then the amount. A sign of more than one character is followed by a space. */
export function moneyText(currency: string, whole: string, cents: string, negative = false): string {
  const sign = CURRENCY_SIGN[currency] ?? currency;
  const gap = [...sign].length > 1 ? ' ' : '';
  const amount = `${groupThousands(whole)}${/^0*$/.test(cents) ? '' : `.${cents}`}`;
  return `${negative ? '−' : ''}${sign}${gap}${amount}`;
}

/** "GH₵ 85,000" or "GH₵ 1,860.05". Written by hand so it renders the same on every engine. Never rounded: pesewas show when there are any. */
export function formatMoney(money: Money): string {
  const negative = money.amountMinor < 0;
  const abs = Math.abs(Math.round(money.amountMinor));
  const whole = Math.floor(abs / 100).toString();
  const cents = (abs % 100).toString().padStart(2, '0');
  return moneyText(money.currency, whole, cents, negative);
}

/** "14 March" from "2027-03-14". Reads the string, never the device clock or time zone. */
export function formatDay(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  const name = MONTHS[month - 1];
  if (!name || !day) throw new Error(`Not an ISO date: ${iso}`);
  return `${day} ${name}`;
}

/** The payee line used on every payment (RUL-22): "Paid to X, account ending 4471". */
export function payeeLine(payee: Payee, paid = false): string {
  return `${paid ? 'Paid' : 'To be paid'} to ${payee.name}, account ending ${payee.accountLast4}`;
}

export function verdictWord(verdict: 'green' | 'amber' | 'red'): string {
  return verdict === 'green' ? 'Green' : verdict === 'amber' ? 'Amber' : 'Red';
}

/** An internal reference such as "TSK-GH-2612-D2452A" or "ESC-GH-2612-98A562", with any brackets round it. */
const INTERNAL_REF = /\s*\(?\b[A-Z]{2,5}(?:-[A-Z0-9]+){1,4}\b\)?/g;

/**
 * A long payment or task name split for a list or a heading (UX proposals 1 and 3, 8 December 2026): a short title
 * and one grey line. Internal references go (they live under "Details"); "Ward bill: Komfo Anokye Teaching Hospital"
 * becomes "Ward bill" over the hospital; "Birth certificate copy, step 1: Lodge the application" becomes
 * "Birth certificate copy · step 1" over "Lodge the application".
 */
export function splitTitle(label: string): { title: string; sub: string } {
  const plain = label.replace(INTERNAL_REF, '').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim();
  let title = plain;
  let sub = '';
  const colon = plain.indexOf(': ');
  if (colon > 0) {
    title = plain.slice(0, colon);
    sub = plain.slice(colon + 2);
  } else {
    const comma = plain.indexOf(', ');
    if (comma > 0 && !/^step \d/i.test(plain.slice(comma + 2))) {
      title = plain.slice(0, comma);
      sub = plain.slice(comma + 2);
    }
  }
  title = title.replace(/,\s*(step \d+)$/i, ' · $1');
  return { title: title.trim() || plain, sub: sub.trim() };
}
