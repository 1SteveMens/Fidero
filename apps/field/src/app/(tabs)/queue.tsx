import { View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, space } from '@tenmina/tokens';
import { Button, Chip, IconTile, Label, Panel, Screen, T, usePalette, type IconName } from '@tenmina/ui';
import { clock } from '@tenmina/mobile';
import { useField } from '../../store';
import type { Op } from '../../types';

const ICON: Record<string, IconName> = {
  evidence: 'camera-outline',
  submission: 'checkmark-done-outline',
  inspection: 'clipboard-outline',
  checkin: 'locate-outline',
  checkout: 'exit-outline',
  visit_item: 'heart-outline',
  concern: 'flag-outline',
  expense: 'receipt-outline',
};

function Row({ op, last }: { op: Op; last: boolean }) {
  const pal = usePalette();
  const { retry, removeOp, captures } = useField();
  const cap = op.captureId ? captures.find((c) => c.id === op.captureId) : undefined;
  const flags = cap?.flags?.length ? `${cap.flags.length} for review` : '';
  return (
    <View style={{ paddingVertical: space[3], borderBottomWidth: last ? 0 : 1, borderBottomColor: pal.line, gap: space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <IconTile name={ICON[op.kind] ?? 'cloud-upload-outline'} tone="surface" />
        <View style={{ flex: 1 }}>
          <T v="headline" style={{ fontSize: 15 }}>{op.label}</T>
          <T v="footnote" muted>{`Saved ${clock(op.createdAt)}${op.sentAt ? ` · received ${clock(op.sentAt)}` : ''}${flags ? ` · ${flags}` : ''}`}</T>
        </View>
        {op.state === 'sent' ? (
          <Chip tone="ok" icon="checkmark" label="Received" />
        ) : op.state === 'sending' ? (
          <Chip tone="cobalt" label="Sending" />
        ) : op.state === 'failed' ? (
          <Chip tone="gold" label="Needs you" />
        ) : (
          <Chip tone="surface" label="Waiting" />
        )}
      </View>
      {op.state === 'failed' && op.problem ? (
        <View style={{ gap: space[2] }}>
          <T v="footnote">{op.problem.detail}</T>
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <View style={{ flex: 1 }}>
              <Button title="Try again" onPress={() => retry(op.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Remove" variant="soft" onPress={() => removeOp(op.id)} />
            </View>
          </View>
        </View>
      ) : null}
      {op.state === 'waiting' && op.problem ? <T v="footnote" muted>{`Last try: ${op.problem.code === 'offline' ? 'no signal' : op.problem.detail}`}</T> : null}
    </View>
  );
}

/**
 * Queue (SCR-MOB-08; FR-MOB-005, FR-MOB-008): everything sealed on the phone
 * until Tenmina confirms it, in the order it is sent. Nothing is lost if the
 * app closes or the phone restarts.
 */
export default function Queue() {
  const { ops, online, syncNow } = useField();
  const open = ops.filter((o) => o.state !== 'sent');
  const sent = ops.filter((o) => o.state === 'sent').slice(-10).reverse();
  return (
    <Screen
      ground="paper"
      tabs
      title="Queue"
      eyebrow="Captures are sealed on this phone first, then upload."
      footer={
        open.length ? (
          <View style={{ gap: space[2] }}>
            <Button title={online ? 'Tap to sync now' : 'Waiting for signal'} disabled={!online} onPress={() => void syncNow()} />
            <T v="footnote" muted style={{ textAlign: 'center' }}>Items stay on this phone, even if the app closes, until Tenmina confirms it has them.</T>
          </View>
        ) : undefined
      }
    >
      {!online ? (
        <Panel tone="gold" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="cloud-offline-outline" size={22} color={brand.goldText} />
          <T v="callout" style={{ flex: 1 }}>{`No signal. ${open.length} ${open.length === 1 ? 'item is' : 'items are'} sealed on this phone and upload by themselves when you have signal.`}</T>
        </Panel>
      ) : null}
      {open.length === 0 ? (
        <Panel tone="raised" style={{ alignItems: 'center', paddingVertical: space[6], gap: space[1] }}>
          <Ionicons name="checkmark" size={28} color={brand.limeDeep} />
          <T v="headline">Everything is uploaded</T>
          <T v="footnote" muted>Nothing is waiting on this phone.</T>
        </Panel>
      ) : (
        <View>
          {open.map((o, i) => (
            <Row key={o.id} op={o} last={i === open.length - 1} />
          ))}
        </View>
      )}
      {sent.length ? (
        <View>
          <Label>Received by Tenmina</Label>
          {sent.map((o, i) => (
            <Row key={o.id} op={o} last={i === sent.length - 1} />
          ))}
        </View>
      ) : null}
      {!open.length ? <T v="footnote" muted>Photos are deleted from the phone once Tenmina has stored them.</T> : null}
    </Screen>
  );
}
