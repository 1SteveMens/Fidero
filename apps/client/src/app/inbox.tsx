import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { brand, space } from '@tenmina/tokens';
import { Button, Chip, Label, ListRow, Screen, Segmented, T, type IconName } from '@tenmina/ui';
import { Empty, LoadState, clock, itemsOf, useAction, useGet, when } from '@tenmina/mobile';
import { routeFor } from '../lib';

interface Note {
  id: string;
  template: string;
  category: string;
  subject: string;
  body: string;
  link: string;
  needs_action: boolean;
  action_open: boolean;
  unread: boolean;
  created_at: string;
}

/** An icon for what the message is about, from its template ("watch_alert", "escrow_deposit"), else its category. */
const BY_TEMPLATE: [RegExp, IconName][] = [
  [/^watch_/, 'eye-outline'],
  [/^registration_/, 'ribbon-outline'],
  [/^payee_change/, 'swap-horizontal-outline'],
  [/receipt/, 'receipt-outline'],
  [/^(escrow|commitment|money|release|deposit)/, 'cash-outline'],
  [/^evt_/, 'calendar-outline'],
  [/^(care|visit)/, 'heart-outline'],
  [/^(errand|tsk)/, 'briefcase-outline'],
  [/^(fee|invoice|school|hospital)/, 'school-outline'],
  [/^(pmg|property|tenancy|repair|rent)/, 'home-outline'],
  [/^(bld|project|construction|milestone)/, 'construct-outline'],
  [/^(ins|premium|claim|policy)/, 'umbrella-outline'],
  [/^case_/, 'document-text-outline'],
];
const BY_CATEGORY: Record<string, IconName> = {
  status: 'document-text-outline',
  task: 'checkbox-outline',
  request: 'chatbubble-outline',
  approval: 'hand-left-outline',
  reminder: 'time-outline',
  money: 'cash-outline',
  safety: 'shield-checkmark-outline',
  account: 'person-outline',
  marketing: 'megaphone-outline',
};
function iconOf(n: Note): IconName {
  if (n.needs_action && n.action_open) return 'hand-left-outline';
  return BY_TEMPLATE.find(([re]) => re.test(n.template ?? ''))?.[1] ?? BY_CATEGORY[n.category] ?? 'notifications-outline';
}

/** A title even when the message has none: its first sentence, and the rest as the detail. */
function split(n: Note): { title: string; rest: string } {
  if (n.subject) return { title: n.subject, rest: n.body };
  const m = n.body.match(/^(.{8,90}?[.!?])\s+(.*)$/s);
  return m ? { title: m[1], rest: m[2] } : { title: n.body.slice(0, 90), rest: n.body.length > 90 ? n.body.slice(90) : '' };
}

/** Today, Yesterday, This week, Earlier: the day a message arrived, in the phone's own time zone. */
function dayGroup(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(now) - start(d)) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return 'This week';
  return 'Earlier';
}

/**
 * Notifications (FR-NTF-001): what Tenmina told you, newest first, grouped by day. Each has an icon for what it is
 * about; one that still needs you is gold with a "Needs you" chip; an unread one carries a cobalt dot.
 * Opening one never approves anything. "All" or "Needs you · N" at the top (UX proposal 14, 8 December 2026): the
 * second shows only what still waits for you, counted by the server.
 */
export default function Inbox() {
  const [only, setOnly] = useState<'all' | 'needs'>('all');
  // The server filters and counts, so the number is right however many messages there are (not just the first page).
  const list = useGet<{ items: Note[] }>('/v1/me/notifications', only === 'needs' ? { needs_action: true } : undefined);
  const counts = useGet<{ unread: number; needs_action: number }>('/v1/me/notifications/unread-count');
  const needCount = counts.data?.needs_action ?? 0;
  const act = useAction();
  const notes = itemsOf(list.data);
  const groups: { label: string; items: Note[] }[] = [];
  for (const n of notes) {
    const label = dayGroup(n.created_at);
    const g = groups[groups.length - 1];
    if (g && g.label === label) g.items.push(n);
    else groups.push({ label, items: [n] });
  }
  return (
    <Screen
      ground="paper"
      back
      title="Notifications"
      trailing={(counts.data?.unread ?? 0) > 0 || notes.some((n) => n.unread) ? <Button title="Mark all read" variant="quiet" loading={act.busy} onPress={() => void act.run('POST', '/v1/me/notifications/read-all').then(() => { list.reload(); counts.reload(); })} /> : undefined}
    >
      <LoadState loading={list.loading} problem={list.problem} onRetry={list.reload} hasData={!!list.data} />
      {list.data && (notes.length || only === 'needs') ? (
        <Segmented
          label="Which notifications"
          value={only}
          onChange={setOnly}
          options={[{ key: 'all' as const, label: 'All' }, { key: 'needs' as const, label: needCount ? `Needs you · ${needCount}` : 'Needs you' }]}
        />
      ) : null}
      {list.data && only === 'needs' && notes.length ? <T v="footnote" muted>Only what still waits for you. Every other update needs nothing from you.</T> : null}
      {list.data && only === 'needs' && !notes.length ? <Empty title="Nothing needs you" detail="Every update here is for your information only." /> : null}
      {list.data && only === 'all' && !notes.length ? <Empty title="No notifications yet" detail="Updates on your checks, payments and family show here." /> : null}
      {groups.map((g) => (
        <View key={g.label}>
          <Label style={{ marginBottom: space[1] }}>{g.label}</Label>
          {g.items.map((n, i) => {
            const { title, rest } = split(n);
            const time = g.label === 'Today' || g.label === 'Yesterday' ? clock(n.created_at) : when(n.created_at);
            const open = n.needs_action && n.action_open;
            return (
              <ListRow
                key={n.id}
                icon={iconOf(n)}
                iconTone={open ? 'gold' : n.unread ? 'cobalt' : 'surface'}
                title={title}
                detail={[time, rest].filter(Boolean).join(' · ')}
                lines={1}
                trailing={open ? <Chip tone="gold" label="Needs you" /> : n.unread ? <View accessibilityLabel="Unread" style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: brand.cobalt }} /> : undefined}
                onPress={() => {
                  if (n.unread) void act.run('POST', `/v1/me/notifications/${n.id}/read`).then(list.reload);
                  if (n.link) router.push(routeFor(n.link, title, n.body));
                }}
                last={i === g.items.length - 1}
              />
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
