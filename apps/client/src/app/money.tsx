import { router } from 'expo-router';
import { Button, Chip, Panel, Screen, T, TenminaAccountCard } from '@tenmina/ui';
import { KV, LoadState, Section, money, toMinor, useGet } from '@tenmina/mobile';
import { type TenminaAccount } from '../lib';

/**
 * The client's one Tenmina account (SCR-PTL-57, W-45, decision 2026-11-17, FR-ESC-025 to 028): one card with the
 * balance, the free balance and the commitments inside it, then the one set of pay-in details. The bank holds the
 * money and releases it only on proof (RUL-01).
 */
export default function MoneyScreen() {
  const q = useGet<TenminaAccount>('/v1/account');
  const acc = q.data;
  const fundable = acc?.commitments.filter((c) => c.can_fund) ?? [];
  const pi = acc?.pay_in;
  return (
    <Screen ground="paper" back title="Pay in" eyebrow="Pay the bank, never Tenmina">
      <LoadState loading={q.loading} problem={q.problem?.status === 404 ? undefined : q.problem} onRetry={q.reload} hasData={!!acc} />
      {q.problem?.status === 404 ? (
        <Panel>
          <T v="headline">No account yet</T>
          <T v="callout" muted>Your Tenmina account is opened at the partner bank. Open it from the portal or ask your case manager.</T>
        </Panel>
      ) : null}
      {acc ? (
        <>
          {pi?.available ? (
            <>
              <Section title="Bank details">
                <KV
                  rows={[
                    ['Bank', pi.bank_name],
                    ...pi.lines.flatMap((l): [string, string][] => [
                      [`${l.currency} account name`, l.account_name],
                      [`${l.currency} account number`, l.account_number],
                    ]),
                    ['Your reference', pi.reference],
                  ]}
                />
              </Section>
              <Panel tone="raised">
                <T v="footnote" style={{ lineHeight: 18 }}>{`Always add your reference, so the bank knows the money is yours. ${pi.note}`}</T>
              </Panel>
            </>
          ) : (
            <Panel tone="raised">
              <T v="callout">{pi?.message ?? 'The bank is opening your account.'}</T>
            </Panel>
          )}
          {fundable.map((c) => (
            <Panel key={c.id} tone="gold">
              <Chip label="Needs you" tone="gold" />
              <T v="headline">{`Set aside money for ${c.title}`}</T>
              <T v="footnote" muted>{`Still to set aside: ${money(c.still_to_set_aside)}.`}</T>
              <Button title="Set aside from my balance" variant="money" onPress={() => router.push(`/set-aside/${c.id}`)} />
            </Panel>
          ))}
          <Section title="Your account">
            <TenminaAccountCard
              rows={false}
              holder={acc.client_name.toUpperCase()}
              account={{
                reference: pi?.reference ?? acc.reference,
                heldAt: (pi?.bank_name ?? acc.bank_name).replace(/\s*\[TO VERIFY\]/, ''),
                balances: acc.balances.map((b) => ({ held: toMinor(b.held_at_bank), free: toMinor(b.free_balance), setAside: toMinor(b.set_aside) })),
                href: '/statement',
                commitments: [],
              }}
            />
          </Section>
        </>
      ) : null}
    </Screen>
  );
}
