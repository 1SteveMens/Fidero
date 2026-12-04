import { describe, expect, it } from 'vitest';
import { day, initials, money, moneyOf, shortHash, toMinor, words } from '../src/format';

describe('money as the API sends it', () => {
  it('formats decimal strings without rounding', () => {
    expect(money({ amount: '1850.00', currency: 'GHS' })).toBe('GH₵ 1,850');
    expect(money({ amount: '180000', currency: 'GHS' })).toBe('GH₵ 180,000');
    expect(money({ amount: '0.5', currency: 'USD' })).toBe('US$ 0.50');
    expect(money({ amount: '12.345', currency: 'GHS' })).toBe('GH₵ 12.345');
    expect(money({ amount: '-25.00', currency: 'GHS' })).toBe('−GH₵ 25');
    expect(money(null)).toBe('—');
    expect(moneyOf('300', 'GHS')).toBe('GH₵ 300')
    expect(money({ amount: '118.50', currency: 'GBP' })).toBe('£118.50');
    expect(money({ amount: '7500', currency: 'XOF' })).toBe('XOF 7,500');;
  });

  it('converts to minor units for the shared Bloc cards', () => {
    expect(toMinor({ amount: '21500.00', currency: 'GHS' })).toEqual({ amountMinor: 2150000, currency: 'GHS' });
  });
});

describe('words', () => {
  it('turns codes into plain words', () => {
    expect(words('awaiting_client')).toBe('Awaiting client');
    expect(initials('Ama Mensah')).toBe('AM');
    expect(day('2026-11-13')).toBe('13 Nov 2026');
    expect(shortHash('8eb00a2782b5ac4657b9be3310345bcc')).toBe('8eb0 … 5bcc');
  });
});
