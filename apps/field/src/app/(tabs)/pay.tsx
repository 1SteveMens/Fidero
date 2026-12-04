import { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { font, space } from '@tenmina/tokens';
import { Button, Label, ListRow, Panel, Screen, T, usePalette } from '@tenmina/ui';
import { day, itemsOf, money, toProblem, useApi, useCountry, useSession, when, words, type ApiMoney, type Problem } from '@tenmina/mobile';
import { useField } from '../../store';

export interface Payable {
  id: string;
  work_kind: string;
  work_period: string | null;
  case_reference: string | null;
  accepted_at: string | null;
  unit_rate: ApiMoney;
  quantity: string;
  gross: ApiMoney;
  withholding: ApiMoney;
  other_deductions: ApiMoney;
  net: ApiMoney;
  due_by: string | null;
  status: string;
  paid_at?: string | null;
  hold_reason?: string;
}

export interface PayCache {
  at: string;
  payables: Payable[];
  claims: { id: string; kind: string; description: string; amount: ApiMoney; status: string; incurred_on: string }[];
  statements: { id: string; kind: string; line_reference: string | null; tax_year: number | null; net: ApiMoney; issued_at: string }[];
  agreement: { reference: string; destination: { bank_name: string; account_last4: string } | null } | null;
}

/** Loads My pay and keeps it on the phone, so it reads offline, marked with its time (SCR-MOB-19). */
export function usePay(): { pay?: PayCache; problem?: Problem; refresh: () => Promise<void> } {
  const api = useApi();
  const { progress, setProgress, online } = useField();
  const cached = progress('pay') as { data?: PayCache; problem?: Problem };
  const refresh = async () => {
    try {
      const [payables, claims, statements, agreements] = await Promise.all([
        api.get<{ items: Payable[] }>('/v1/me/pro/payables'),
        api.get<{ items: PayCache['claims'] }>('/v1/me/pro/expense-claims'),
        api.get<{ items: PayCache['statements'] }>('/v1/me/pro/statements'),
        api.get<PayCache['agreement'][]>('/v1/me/pro/agreement'),
      ]);
      setProgress('pay', { data: { at: new Date().toISOString(), payables: itemsOf(payables), claims: itemsOf(claims), statements: itemsOf(statements), agreement: agreements[0] ?? null }, problem: undefined });
    } catch (e) {
      const p = toProblem(e);
      if (p.code !== 'offline') setProgress('pay', { problem: p });
    }
  };
  useEffect(() => {
    if (online) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);
  return { pay: cached.data, problem: cached.problem, refresh };
}

function sum(list: ApiMoney[]): ApiMoney | null {
  if (!list.length) return null;
  return { amount: list.reduce((n, m) => n + Number(m.amount), 0).toFixed(2), currency: list[0].currency };
}

/**
 * Pay (W-40; SCR-MOB-19 to 22; FR-PRO-002, FR-PRO-008, RUL-26). No gold or red
 * next to an amount, so nothing hints that pay depends on a verdict or a result.
 */
export default function Pay() {
  const pal = usePalette();
  const { hasRole } = useSession();
  const { pay, problem, refresh } = usePay();
  const country = useCountry();
  // Carers and errand agents (CE) see Pay when Tenmina pays them under an agreement (an errand agent is paid
  // per finished errand, FR-PRO-001); a carer paid from the family's money at the bank sees the note instead.
  const professional = hasRole('RN', 'SV', 'IN', 'QS', 'LW') || (hasRole('CE') && !!pay?.agreement);

  if (!professional || problem?.status === 403) {
    return (
      <Screen ground="paper" tabs title="Pay">
        <Panel tone="raised" style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={22} color={pal.text} />
          <T v="callout" style={{ flex: 1 }}>
            {hasRole('CT')
              ? 'Contractors are paid by the bank for each milestone that passes inspection, after the client and two Tenmina staff approve.'
              : 'Carers are paid from the money the family holds at the bank, for each visit that is confirmed. If Tenmina pays you under an agreement, your pay shows here.'}
          </T>
        </Panel>
      </Screen>
    );
  }

  const month = new Date().toISOString().slice(0, 7);
  const monthName = new Date().toLocaleDateString('en-GB', { month: 'long' });
  const unpaid = (pay?.payables ?? []).filter((p) => p.status !== 'paid' && p.status !== 'cancelled');
  const thisMonth = (pay?.payables ?? []).filter((p) => p.status === 'paid' && (p.paid_at ?? '').slice(0, 7) === month);
  const currency = pay?.payables[0]?.net.currency ?? country.currency;
  const dest = pay?.agreement?.destination;
  return (
    <Screen ground="paper" tabs title="Pay" eyebrow={pay ? `As of ${when(pay.at)}` : undefined}>
      {!pay ? (
        <Panel tone="raised">
          <T v="callout">{problem ? problem.detail : 'Loading your pay. It needs signal the first time.'}</T>
          <Button title="Try again" onPress={() => void refresh()} />
        </Panel>
      ) : (
        <>
          <Panel>
            <T v="footnote" muted>{`Paid in ${monthName}`}</T>
            <T v="amount" numberOfLines={1} style={{ fontSize: 36, lineHeight: 42, letterSpacing: -1 }}>{money(sum(thisMonth.map((p) => p.net)) ?? { amount: '0', currency })}</T>
            <T v="footnote" muted>
              {`${thisMonth.length} ${thisMonth.length === 1 ? 'job' : 'jobs'} · paid by Tenmina from its own account${dest ? ` to ${dest.bank_name.replace(/\s*\[TO VERIFY\]/, '')} ••${dest.account_last4}` : ''}`}
            </T>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space[2], paddingTop: space[2], borderTopWidth: 1, borderTopColor: pal.line }}>
              <T v="footnote" muted>Accepted, not yet paid</T>
              <T v="footnote" style={{ fontFamily: font.bold }}>{money(sum(unpaid.map((p) => p.net)) ?? { amount: '0', currency })}</T>
            </View>
          </Panel>
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <View style={{ flex: 1 }}>
              <Button title="Expenses" variant="money" icon="car-outline" onPress={() => router.push('/pay/claim')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Statements" variant="soft" onPress={() => router.push('/pay/statements')} />
            </View>
          </View>
          <View>
            <Label>Recent</Label>
            {pay.payables.length ? (
              pay.payables.map((p, i) => (
                <ListRow
                  key={p.id}
                  icon="briefcase-outline"
                  title={`${words(p.work_kind)}${p.case_reference ? ` · ${p.case_reference}` : ''}`}
                  detail={[p.paid_at ? `Paid ${day(p.paid_at)}` : p.accepted_at ? `Accepted ${day(p.accepted_at)}` : 'Not accepted yet', p.status !== 'paid' ? words(p.status) : '', p.due_by && p.status !== 'paid' ? `due by ${day(p.due_by)}` : ''].filter(Boolean).join(' · ')}
                  trailing={<T v="headline" style={{ fontSize: 15 }}>{money(p.net)}</T>}
                  onPress={() => router.push({ pathname: '/pay/[id]', params: { id: p.id } })}
                  last={i === pay.payables.length - 1}
                />
              ))
            ) : (
              <T v="callout" muted>No pay yet. Accepted work shows here.</T>
            )}
          </View>
          <T v="footnote" muted>Your pay is the same whatever a report or an inspection finds.</T>
        </>
      )}
    </Screen>
  );
}
