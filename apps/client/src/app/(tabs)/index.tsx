import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, CommitmentList, IconButton, Pill, Rise, Screen, Segmented, T, TenminaAccountCard, type TenminaAccountCardData } from '@tenmina/ui';
import { LoadState, toMinor, useGet, useLoad } from '@tenmina/mobile';
import { ActivityList } from '../../components/activity';
import { NeedsYouList } from '../../components/rows';
import { COMMITMENT_KIND, commitmentProgress, commitmentState, type AccountActivity, type Home as HomeData, type TenminaAccount } from '../../lib';

type Money = TenminaAccountCardData & { fundable: string | null };

/** The client's one Tenmina account and the commitments inside it (decision 2026-11-17). The bank holds it, never
 * Tenmina (RUL-01). No account yet: no card. */
async function loadAccount(api: Parameters<Parameters<typeof useLoad>[0]>[0]): Promise<Money | null> {
  const acc = await api.get<TenminaAccount>('/v1/account').catch(() => null);
  if (!acc) return null;
  const open = acc.commitments.filter((c) => !['released', 'cancelled'].includes(c.status) || Number(c.set_aside.amount) > 0);
  return {
    reference: acc.pay_in?.reference ?? acc.reference,
    heldAt: (acc.pay_in?.bank_name ?? acc.bank_name).replace(/\s*\[TO VERIFY\]/, '') || 'Partner bank',
    href: '/money',
    fundable: acc.commitments.find((c) => c.can_fund)?.id ?? null,
    balances: acc.balances.map((b) => ({ held: toMinor(b.held_at_bank), free: toMinor(b.free_balance), setAside: toMinor(b.set_aside) })),
    commitments: open.map((c) => {
      const setAside = Number(c.set_aside.amount) > 0;
      return {
        id: c.id, label: c.title, kind: COMMITMENT_KIND[c.kind] ?? c.kind, state: commitmentState(c), href: `/escrow/${c.id}`,
        amount: toMinor(setAside ? c.set_aside : c.agreed), amountNote: setAside ? 'set aside' : 'agreed', needsYou: c.needs_you,
        progress: commitmentProgress(c),
      };
    }),
  };
}

/**
 * Money, the home tab (SCR-PTL-36, F-35; prototype c-home): who is signed in and the bell, the account card, Pay in,
 * Set aside and Statements, what needs the client, then the commitments or the latest bank-confirmed activity.
 */
export default function Home() {
  const home = useGet<HomeData>('/v1/home');
  const acct = useLoad(loadAccount, 'account');
  const activity = useGet<AccountActivity[]>('/v1/account/activity?limit=6');
  const unread = useGet<{ count: number }>('/v1/me/notifications/unread-count');
  const [tab, setTab] = useState<'commit' | 'activity'>('commit');
  const d = home.data;
  const a = acct.data;
  const needs = d?.items.filter((i) => i.needs_action) ?? [];
  const unreadCount = unread.data?.count ?? 0;
  const bell = unreadCount > 0 || needs.length > 0;

  return (
    <Screen ground="paper" tabs>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="footnote" muted>Welcome back</T>
          <T v="largeTitle" header numberOfLines={1} style={{ fontSize: 24, lineHeight: 30 }}>{d?.person.full_name ?? ' '}</T>
        </View>
        <IconButton icon="notifications-outline" dot={bell} label={`Notifications${unreadCount ? `, ${unreadCount} new` : ''}${needs.length ? `, ${needs.length} need you` : ''}`} onPress={() => router.push('/inbox')} />
      </View>

      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!d} />

      {a ? (
        <Rise>
          <TenminaAccountCard account={a} rows={false} holder={d?.person.full_name.toUpperCase() ?? ''} />
          <View style={{ flexDirection: 'row', gap: space[2], marginTop: space[3] }}>
            <Pill title="Pay in" icon="add" tone="lime" onPress={() => router.push('/money')} />
            <Pill title="Set aside" onPress={() => router.push(a.fundable ? `/set-aside/${a.fundable}` : '/money')} />
            <Pill title="Statements" onPress={() => router.push('/statement')} />
          </View>
        </Rise>
      ) : null}

      {needs.length ? <NeedsYouList items={needs} limit={0} /> : null}

      {a ? (
        <View style={{ gap: space[1] }}>
          <Segmented label="Show" value={tab} onChange={setTab} options={[{ key: 'commit', label: 'Commitments' }, { key: 'activity', label: 'Activity' }]} />
          {tab === 'commit' ? (
            a.commitments.length ? <CommitmentList commitments={a.commitments} max={5} moreHref="/money" />
              : <T v="callout" muted style={{ paddingVertical: space[3] }}>Nothing set aside yet. Money for a plot, a build or an event is kept apart here.</T>
          ) : (
            <>
              <LoadState loading={activity.loading} problem={activity.problem} onRetry={activity.reload} hasData={!!activity.data} />
              {activity.data ? <ActivityList items={activity.data} empty="Nothing yet. Money in and out shows here once the bank confirms it." /> : null}
              <Button title="Full statement" variant="quiet" onPress={() => router.push('/statement')} />
            </>
          )}
        </View>
      ) : null}
    </Screen>
  );
}
