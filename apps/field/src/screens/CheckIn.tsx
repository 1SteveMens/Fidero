import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space, paper } from '@tenmina/tokens';
import { Button, Input, Panel, Pulse, T, usePalette } from '@tenmina/ui';
import { clock } from '@tenmina/mobile';
import { currentPosition, siteCheck, type Position } from '../capture';
import { useField } from '../store';
import type { Job } from '../types';

/**
 * Check in or out at the registered address (FR-MOB-012). The position is
 * signed with the time. Far away is recorded and flagged for review, never
 * blocked, and the person says why.
 */
export function CheckCard({ job, kind, done, onDone }: { job: Job; kind: 'checkin' | 'checkout'; done?: string; onDone: (at: string, why?: string) => void }) {
  const { signedCheck } = useField();
  const [pos, setPos] = useState<Position>();
  const [locating, setLocating] = useState(true);
  const [why, setWhy] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const pal = usePalette();

  async function locate() {
    setLocating(true);
    setPos(await currentPosition());
    setLocating(false);
  }
  useEffect(() => {
    if (!done) void locate();
  }, [done]);

  if (done) {
    return (
      <Panel tone="raised" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name="checkmark" size={20} color={brand.limeDeep} />
        <T v="callout" style={{ flex: 1 }}>{`${kind === 'checkin' ? 'Checked in' : 'Checked out'} at ${clock(done)}. Signed on this phone.`}</T>
      </Panel>
    );
  }
  const check = siteCheck(job, pos);
  return (
    <Panel style={{ gap: space[3] }}>
      {/* A drawing, not a map: the registered address as a dashed boundary and you as the dot, inside it or away from it. */}
      <View style={{ height: 200, borderRadius: radius.lg, backgroundColor: '#E4E5EC', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 46, height: 9, backgroundColor: paper.ground, transform: [{ rotate: '-3deg' }] }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 34, height: 9, backgroundColor: paper.ground, transform: [{ rotate: '2deg' }] }} />
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 54, width: 9, backgroundColor: paper.ground, transform: [{ rotate: '5deg' }] }} />
        <View style={{ position: 'absolute', left: '30%', right: '22%', top: 62, bottom: 52, borderRadius: 6, borderWidth: 2.5, borderStyle: 'dashed', borderColor: brand.cobalt, backgroundColor: 'rgba(42,98,232,0.12)' }} />
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: check.far ? '8%' : '48%', justifyContent: 'center' }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: check.far ? 'rgba(232,168,0,0.3)' : 'rgba(198,234,75,0.45)', alignItems: 'center', justifyContent: 'center' }}>
            <Pulse size={16} radius={8} color={check.far ? brand.gold : brand.lime} />
          </View>
        </View>
        <View style={{ position: 'absolute', left: space[3], top: space[3], paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: paper.ground, justifyContent: 'center' }}>
          <T v="footnote" style={{ fontSize: 12, fontFamily: font.bold }}>{job.address ? `Address · ${job.address}` : 'The registered address'}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        {locating ? <Ionicons name="locate-outline" size={20} color={pal.textMuted} /> : check.far ? <Ionicons name="alert-circle-outline" size={20} color={brand.goldText} /> : <Ionicons name="checkmark" size={20} color={brand.limeDeep} />}
        <View style={{ flex: 1 }}>
          <T v="headline" style={{ fontSize: 15 }}>{locating ? 'Finding your position…' : check.text}</T>
          {pos && !locating ? <T v="footnote" muted>{`Your check-in time and place are sealed with every photo you take here.`}</T> : null}
        </View>
      </View>
      <Button title="Check my position again" variant="soft" icon="refresh" onPress={() => void locate()} />
      {!pos && !locating ? <T v="callout" muted>Turn on location for Tenmina Field. A check-in needs your position.</T> : null}
      {check.far && pos && !locating ? <Input label={`Why are you ${kind === 'checkin' ? 'checking in' : 'checking out'} from here?`} value={why} onChange={setWhy} multiline hint="It is flagged for review. The family or client sees your reason." /> : null}
      {err ? (
        <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: space[2], alignItems: 'flex-start' }}>
          <Ionicons name="alert-circle" size={20} color={pal.text} />
          <T v="callout" style={{ flex: 1 }}>{err}</T>
        </View>
      ) : null}
      <Button
        title={kind === 'checkin' ? 'Check in' : 'Check out'}
        icon="locate"
        loading={busy}
        disabled={locating || !pos || (check.far && why.trim().length < 5)}
        onPress={() => {
          if (!pos) return;
          setBusy(true);
          setErr(undefined);
          void signedCheck(kind, job.subject_type, job.subject_id, pos)
            .then((op) => onDone(op.createdAt, check.far ? why.trim() : undefined))
            .catch((e: unknown) => setErr(e instanceof Error ? e.message : 'Could not sign the check-in.'))
            .finally(() => setBusy(false));
        }}
      />
    </Panel>
  );
}
