import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, ListRow, Screen, type IconName } from '@tenmina/ui';
import { Empty, LoadState, itemsOf, useAction, useGet, when } from '@tenmina/mobile';
import { routeFor } from '../lib';

interface Note {
  id: string;
  category: string;
  subject: string;
  body: string;
  link: string;
  needs_action: boolean;
  action_open: boolean;
  unread: boolean;
  created_at: string;
}

const ICON: Record<string, IconName> = {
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

/** Notifications (FR-NTF-001): what Tenmina told you, newest first. Opening one never approves anything. */
export default function Inbox() {
  const list = useGet<{ items: Note[] }>('/v1/me/notifications');
  const act = useAction();
  const notes = itemsOf(list.data);
  return (
    <Screen
      ground="paper"
      back
      title="Notifications"
      trailing={notes.some((n) => n.unread) ? <Button title="Mark all read" variant="quiet" loading={act.busy} onPress={() => void act.run('POST', '/v1/me/notifications/read-all').then(list.reload)} /> : undefined}
    >
      <LoadState loading={list.loading} problem={list.problem} onRetry={list.reload} hasData={!!list.data} />
      {list.data && !notes.length ? <Empty title="No notifications" /> : null}
      {notes.length ? (
        <View>
          {notes.map((n, i) => (
            <ListRow
              key={n.id}
              icon={n.needs_action && n.action_open ? 'hand-left-outline' : ICON[n.category] ?? 'notifications-outline'}
              iconTone={n.needs_action && n.action_open ? 'gold' : 'surface'}
              title={n.subject || n.body.slice(0, 60)}
              detail={`${n.body.length > 70 ? `${n.body.slice(0, 68).trimEnd()}…` : n.body} · ${when(n.created_at)}`}
              onPress={() => {
                if (n.unread) void act.run('POST', `/v1/me/notifications/${n.id}/read`);
                if (n.link) router.push(routeFor(n.link, n.subject, n.body));
              }}
              last={i === notes.length - 1}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
