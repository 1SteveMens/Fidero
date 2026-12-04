import { View } from 'react-native';
import { space } from '@tenmina/tokens';
import { Label, Panel, Rise, Screen, T } from '@tenmina/ui';
import { LoadState, useGet } from '@tenmina/mobile';
import { ActivityList } from '../components/activity';
import type { AccountActivity } from '../lib';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * Statements (SCR-PTL-59, FR-ESC-014; prototype c-statement): every line the bank has confirmed, newest first, by month.
 * Nothing on it comes from Tenmina's own records. The monthly PDFs follow when the API makes them.
 */
export default function Statement() {
  const q = useGet<AccountActivity[]>('/v1/account/activity?limit=200');
  const months: { key: string; items: AccountActivity[] }[] = [];
  for (const a of q.data ?? []) {
    const d = new Date(a.occurred_at);
    const key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const last = months[months.length - 1];
    if (last?.key === key) last.items.push(a);
    else months.push({ key, items: [a] });
  }
  return (
    <Screen ground="paper" back eyebrow="Your Tenmina account">
      <T v="title" header>Statement</T>
      <T v="callout" muted>Only what the bank has confirmed. Money in is shown with a plus.</T>
      <LoadState loading={q.loading} problem={q.problem?.status === 404 ? undefined : q.problem} onRetry={q.reload} hasData={!!q.data} />
      {q.problem?.status === 404 ? (
        <Panel>
          <T v="headline">No account yet</T>
          <T v="callout" muted>Your statement starts when the bank opens your Tenmina account.</T>
        </Panel>
      ) : null}
      {q.data && !q.data.length ? <T v="callout" muted>Nothing yet. Money in and out shows here once the bank confirms it.</T> : null}
      {months.map((m, i) => (
        <Rise key={m.key} delay={i * 60}>
          <View style={{ gap: space[1] }}>
            <Label>{m.key}</Label>
            <ActivityList items={m.items} empty="" />
          </View>
        </Rise>
      ))}
    </Screen>
  );
}
