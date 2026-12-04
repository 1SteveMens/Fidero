import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space } from '@tenmina/tokens';
import { Button, Chip, IconTile, Label, ListRow, Panel, Screen, T, usePalette, type IconName } from '@tenmina/ui';
import { Empty, ProblemBox, clock, day, useSession } from '@tenmina/mobile';
import { jobKey, useField } from '../../store';
import { KIND_LABEL } from '../../screens/common';
import type { Job } from '../../types';

const KIND_ICON: Record<string, IconName> = {
  inspection: 'camera-outline',
  property_inspection: 'camera-outline',
  milestone: 'camera-outline',
  recheck: 'camera-outline',
  boq_visit: 'construct-outline',
  care_visit: 'heart-outline',
  case_task: 'location-outline',
  task: 'location-outline',
  fee_runner_task: 'receipt-outline',
  errand_step: 'document-text-outline',
  errand: 'document-text-outline',
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The sync state at the top of Jobs: when the phone last heard from Tenmina, or that it has no signal. Tap to sync. */
function SyncChip() {
  const p = usePalette();
  const { online, lastSyncAt, syncNow } = useField();
  const label = !online ? 'Offline' : lastSyncAt ? `Synced ${clock(lastSyncAt)}` : 'Sync now';
  return (
    <Pressable
      onPress={() => void syncNow()}
      accessibilityRole="button"
      accessibilityLabel={`${label}. Sync now`}
      style={({ pressed }) => ({ minHeight: 44, minWidth: 44, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: online ? p.surface : brand.goldTint }}>
        <Ionicons name={online ? 'sync' : 'cloud-offline-outline'} size={14} color={online ? p.text : brand.goldText} />
        <T v="footnote" color={online ? p.text : brand.goldText} style={{ fontSize: 12.5, fontFamily: font.bold }}>{label}</T>
      </View>
    </Pressable>
  );
}

/** The next job: when, what and where, and one button to start it. */
function NextJob({ job, onPress }: { job: Job; onPress: () => void }) {
  const p = usePalette();
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: p.surface, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'stretch', paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[3] }}>
        <View style={{ width: 80, paddingRight: space[3], borderRightWidth: 1.5, borderStyle: 'dashed', borderRightColor: p.lineStrong, justifyContent: 'center' }}>
          <T v="footnote" muted style={{ fontSize: 11.5, fontFamily: font.bold }}>Next</T>
          <T v="title" numberOfLines={1} style={{ fontSize: 22, fontFamily: font.heavy, letterSpacing: -0.5 }}>{job.due_at ? clock(job.due_at) : 'Today'}</T>
        </View>
        <View style={{ flex: 1, minWidth: 0, paddingLeft: space[3], gap: 2 }}>
          <View style={{ alignSelf: 'flex-start' }}>
            <Chip tone="lime" label={KIND_LABEL[job.kind] ?? job.kind} />
          </View>
          <T v="headline" style={{ fontSize: 19, fontFamily: font.heavy, letterSpacing: -0.3 }}>{job.title}</T>
          <T v="footnote" muted>{job.address || '—'}</T>
        </View>
      </View>
      <View style={{ paddingHorizontal: space[4], paddingBottom: space[4] }}>
        <Button title="Start the job" onPress={onPress} />
      </View>
    </View>
  );
}

/** Jobs (SCR-MOB-02; FR-MOB-001): everything assigned, from the last sync, readable offline. */
export default function Jobs() {
  const { me } = useSession();
  const { jobs, errands, ops, lastSyncAt, syncNow, syncProblem, online } = useField();
  const waiting = ops.filter((o) => o.state !== 'sent').length;
  const doneKeys = new Set(ops.filter((o) => ['submission', 'inspection', 'checkout'].includes(o.kind) && o.state !== 'failed').map((o) => jobKey(o.subjectType, o.subjectId)));
  // Steps of an errand open the errand screen, which drives them through /v1/mobile/errands.
  const sorted = [...jobs].filter((j) => !(j.details as { errand_id?: string }).errand_id || !errands.some((e) => e.id === (j.details as { errand_id?: string }).errand_id)).sort((a, b) => (a.due_at ?? '9999').localeCompare(b.due_at ?? '9999'));
  const nextJob = sorted.find((j) => j.accepts_submissions && !doneKeys.has(jobKey(j.subject_type, j.subject_id)));
  const later = sorted.filter((j) => j !== nextJob);
  const now = new Date();
  const firstName = (me?.full_name ?? '').split(' ')[0];
  const open = (j: Job) => router.push({ pathname: '/job/[type]/[id]', params: { type: j.subject_type, id: j.subject_id } });

  return (
    <Screen ground="paper" tabs>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
        <View style={{ flex: 1 }}>
          <T v="footnote" muted>{`${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}${firstName ? ` · ${firstName}` : ''}`}</T>
          <T v="largeTitle" header style={{ fontSize: 28 }}>Jobs</T>
        </View>
        <SyncChip />
      </View>
      {syncProblem && syncProblem.code !== 'offline' ? <ProblemBox problem={syncProblem} onRetry={() => void syncNow()} /> : null}
      {!lastSyncAt && !jobs.length ? <Empty icon="sync-outline" title="Getting your jobs" detail="The first sync needs signal. After that, your jobs stay on this phone." /> : null}
      {lastSyncAt && !jobs.length && !errands.length ? <Empty title="No jobs right now" detail="Tenmina assigns work here. The app checks every minute, or tap the sync button." /> : null}

      {nextJob ? <NextJob job={nextJob} onPress={() => open(nextJob)} /> : null}

      {later.length || errands.length ? (
        <View>
          <Label>{nextJob ? 'Later' : 'Your jobs'}</Label>
          <View>
            {later.map((j, i) => {
              const sent = doneKeys.has(jobKey(j.subject_type, j.subject_id));
              return (
                <ListRow
                  key={jobKey(j.subject_type, j.subject_id)}
                  icon={KIND_ICON[j.kind] ?? 'briefcase-outline'}
                  title={j.title}
                  detail={[KIND_LABEL[j.kind] ?? j.kind, j.address, !j.accepts_submissions ? j.state_reason : ''].filter(Boolean).join(' · ')}
                  trailing={sent ? <Chip tone="ok" label="Sent" /> : <T v="headline" style={{ fontSize: 15 }}>{j.due_at ? clock(j.due_at) : ''}</T>}
                  onPress={() => open(j)}
                  last={i === later.length - 1 && !errands.length}
                />
              );
            })}
            {errands.map((e, i) => (
              <ListRow
                key={e.id}
                icon="document-text-outline"
                title={`Errand · ${e.name}`}
                detail={`${e.reference} · ${e.steps.filter((s) => s.status === 'done').length} of ${e.steps.length} steps${e.due_on ? ` · due ${day(e.due_on)}` : ''}`}
                onPress={() => router.push({ pathname: '/errand/[id]', params: { id: e.id } })}
                last={i === errands.length - 1}
              />
            ))}
          </View>
        </View>
      ) : null}

      {waiting > 0 ? (
        <Panel tone="raised" onPress={() => router.push('/queue')} accessibilityLabel={`${waiting} waiting to upload. Open the queue.`} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <IconTile name="cloud-upload-outline" tone="paper" size={40} />
          <View style={{ flex: 1 }}>
            <T v="headline" style={{ fontSize: 15 }}>{`${waiting} ${waiting === 1 ? 'capture' : 'captures'} waiting to upload`}</T>
            <T v="footnote" muted>{online ? 'Sealed on this phone. Sending now.' : 'Sealed on this phone. They upload when you have signal.'}</T>
          </View>
        </Panel>
      ) : null}
    </Screen>
  );
}
