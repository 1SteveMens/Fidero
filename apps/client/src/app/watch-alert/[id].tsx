import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Chip, Choice, Input, Label, Panel, Screen, T } from '@tenmina/ui';
import { LoadState, ProblemBox, day, useAction, useLoad, when } from '@tenmina/mobile';
import type { WatchAlert } from '../land-watch/[id]';

const SOURCE: Record<string, string> = { search: 'the registry search', visit: 'the visit to your plot', satellite: 'satellite images', staff: 'your case manager', client: 'you' };

/**
 * A change on a watched plot (RUL-40, FR-WCH-005): what was found, what the case manager did, and the client's choice
 * among the options. Tenmina does nothing against anyone on the land without this instruction and a lawyer's advice.
 */
export default function WatchAlertScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = useLoad((api) => api.get<WatchAlert>(`/v1/watch-alerts/${id}`), `watch-alert-${id}`);
  const [choice, setChoice] = useState<string>();
  const [note, setNote] = useState('');
  const act = useAction();
  const d = a.data;
  const canChoose = d && ['open', 'incident_opened'].includes(d.status);

  async function send() {
    if (!choice) return;
    const r = await act.run('POST', `/v1/watch-alerts/${id}/instruction`, { choice, instruction: note });
    if (r) a.reload();
  }

  return (
    <Screen ground="paper" back eyebrow="Land watch" title={d ? `Change found on ${d.place}` : 'Change found'}>
      <LoadState loading={a.loading} problem={a.problem} onRetry={a.reload} hasData={!!d} />
      {d ? (
        <>
          <Chip label={d.status === 'closed' ? 'Resolved' : d.status === 'instructed' ? 'Acting on your choice' : 'Needs your choice'} tone={d.status === 'closed' ? 'ok' : d.status === 'instructed' ? 'cobalt' : 'gold'} />
          <Panel tone="gold" style={{ gap: space[1] }}>
            <Label>{`Found by ${SOURCE[d.source] ?? d.source} · ${day(d.created_at)}`}</Label>
            <T v="headline">{d.summary}</T>
          </Panel>
          {d.incident_note ? (
            <View style={{ gap: space[1] }}>
              <Label>Your case manager</Label>
              <T v="callout">{d.incident_note}</T>
            </View>
          ) : (
            <T v="callout" muted>{`Your case manager will call you by ${when(d.incident_due_at)} and explain what was found.`}</T>
          )}

          {d.client_choice ? (
            <View style={{ gap: space[1] }}>
              <Label>You chose</Label>
              <T v="headline">{d.client_choice_text}</T>
              {d.client_instruction ? <T v="callout" muted>{d.client_instruction}</T> : null}
            </View>
          ) : null}
          {d.closed_note ? (
            <View style={{ gap: space[1] }}>
              <Label>How it was resolved</Label>
              <T v="callout">{d.closed_note}</T>
            </View>
          ) : null}

          {canChoose ? (
            <View style={{ gap: space[2] }}>
              <Label>{d.client_choice ? 'Change your choice' : 'What do you want to do?'}</Label>
              {d.options.filter((o) => !o.needs_lawyer).map((o) => (
                <Choice key={o.key} selected={choice === o.key} onPress={() => setChoice(o.key)} title={o.label} />
              ))}
              {d.options.some((o) => o.needs_lawyer) ? (
                <>
                  <Label style={{ marginTop: space[2] }}>With a lawyer&apos;s advice first</Label>
                  <T v="footnote" muted>Tenmina puts you in touch with a lawyer before any of these.</T>
                  {d.options.filter((o) => o.needs_lawyer).map((o) => (
                    <Choice key={o.key} selected={choice === o.key} onPress={() => setChoice(o.key)} title={o.label} />
                  ))}
                </>
              ) : null}
              <Input label="Anything we should know (optional)" value={note} onChange={setNote} multiline />
              <T v="footnote" muted>Nothing is done on the land without your instruction and a lawyer&apos;s advice. Any visit after a change follows Tenmina&apos;s safety rules.</T>
              <Button title="Send my choice" variant="primary" disabled={!choice} loading={act.busy} onPress={() => void send()} />
              {!choice ? <T v="footnote" muted style={{ textAlign: 'center' }}>Choose an option first.</T> : null}
              <ProblemBox problem={act.problem} />
            </View>
          ) : null}
          <Button title="See the plot's timeline" variant="quiet" onPress={() => router.push(`/land-watch/${d.watch}`)} />
        </>
      ) : null}
    </Screen>
  );
}
