import { router } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Rise, Screen } from '@tenmina/ui';
import { LoadState, usePullToRefresh } from '@tenmina/mobile';
import { Group, Lead, TabTitle, WidePill, useHome } from '../../components/rows';
import type { HomeItem } from '../../lib';

const CHECKS = ['case', 'report', 'partner_order', 'document_request'];
const OWNED = ['registration', 'land_watch', 'watch_alert'];

/**
 * Property (03 2.3a; prototype c-property): the land or house check in progress, "Order a land check", then what was
 * checked, registration after purchase and land watch (J-13), building, what we manage, money held at the bank for a
 * deal, and listings. A change found on a watched plot leads the tab.
 */
export default function Property() {
  const pull = usePullToRefresh();
  const home = useHome();
  const all = (home.data?.items ?? []).filter((i) => !i.family_member_id);
  const of = (lines: string[], kinds?: string[]) => all.filter((i) => lines.includes(i.line) && (!kinds || kinds.includes(i.kind)));
  const checks = of(['property'], CHECKS);
  const owned = of(['property'], OWNED);
  const alert = owned.find((i) => i.kind === 'watch_alert' && i.needs_action);
  const lead: HomeItem | undefined = alert ?? checks.find((i) => i.needs_action && i.kind === 'case') ?? checks.find((i) => i.kind === 'case' && !/released/i.test(i.status_text) && i.status_text);
  const rest = (xs: HomeItem[]) => xs.filter((i) => i !== lead);

  return (
    <Screen ground="paper" tabs refresh={pull}>
      <TabTitle title="Property" sub="Land checks before you buy, and your building projects." />
      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!home.data} />
      {home.data ? (
        <>
          <Rise style={{ gap: space[3] }}>
            {lead ? <Lead item={lead} /> : null}
            <WidePill title="Order a land check" onPress={() => router.push('/order')} />
            <Button title="Check a house instead" variant="quiet" onPress={() => router.push({ pathname: '/order', params: { line: 'building' } })} />
          </Rise>
          <Group label="Checks and reports" items={rest(checks)} empty="Nothing checked yet. A land check comes back as Green, Amber or Red." />
          <Group label="Registered and watched" items={rest(owned)} />
          <Button title="Watch a plot you own" variant="soft" icon="eye-outline" onPress={() => router.push('/land-watch/new')} />
          <Group label="Building" items={of(['construction'])} />
          <Group label="Managed for you" items={of(['pmg'])} />
          <Group label="Money held at the bank for a deal" items={of(['escrow'], ['escrow', 'release_approval', 'payee_change'])} />
          <Group label="Listings" items={of(['listings'])} />
          <Button title="Browse verified listings" variant="soft" icon="list-outline" onPress={() => router.push('/listings')} />
        </>
      ) : null}
    </Screen>
  );
}
