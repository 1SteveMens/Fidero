import { View } from 'react-native';
import { router } from 'expo-router';
import { brand, font, space } from '@tenmina/tokens';
import { Chip, Label, ListRow, Screen, SwitchRow, T } from '@tenmina/ui';
import { APP_VERSION, initials, useSession, when, words } from '@tenmina/mobile';
import { useField } from '../../store';

const ROLE: Record<string, string> = { IN: 'Inspector', CT: 'Contractor', CE: 'Carer or errand agent', RN: 'Runner', SV: 'Surveyor', QS: 'Quantity surveyor', LW: 'Lawyer' };

/** Account, storage and help (SCR-MOB-13; FR-MOB-008, FR-MOB-009, FR-APP-004). */
export default function Account() {
  const { me, signOut, api } = useSession();
  const { device, captures, ops, noSignal, setNoSignal, lastSyncAt, reset } = useField();
  const waiting = ops.filter((o) => o.state !== 'sent').length;
  const onPhone = captures.filter((c) => c.state !== 'stored').length;
  return (
    <Screen ground="paper" tabs>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <T v="headline" color={brand.ink} style={{ fontSize: 18, fontFamily: font.heavy }}>{initials(me?.full_name)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="title" header style={{ fontSize: 22 }}>{me?.full_name ?? ''}</T>
          <T v="footnote" muted>{(me?.roles ?? []).map((r) => ROLE[r] ?? r).join(' · ')}</T>
        </View>
      </View>
      <View>
        <Label>This phone</Label>
        <ListRow
          icon="key-outline"
          title="Registered to you"
          detail={device ? `${words(device.alg)} key · since ${when(device.registeredAt)} · ${device.id.slice(0, 8)}` : 'Not registered'}
          trailing={device ? <Chip tone="ok" label={words(device.status)} /> : undefined}
        />
        <ListRow icon="camera-outline" title="Evidence taken in this app" detail="Camera only. No gallery or files (RUL-08)" trailing={<T v="headline" style={{ fontSize: 15 }}>{String(captures.length)}</T>} />
        <ListRow icon="cloud-upload-outline" title="Waiting to upload" detail={`${onPhone} ${onPhone === 1 ? 'capture' : 'captures'} kept on the phone until Tenmina has them`} trailing={waiting ? <Chip tone="gold" label={String(waiting)} /> : <T v="headline" style={{ fontSize: 15 }}>0</T>} />
        <ListRow icon="sync-outline" title="Last sync" detail={lastSyncAt ? when(lastSyncAt) : 'Not yet'} />
        <SwitchRow
          icon="cloud-offline-outline"
          title="Test: pretend there is no signal"
          detail="Try the upload queue without airplane mode"
          value={noSignal}
          onChange={setNoSignal}
          last
        />
      </View>
      <View>
        <Label>Help</Label>
        <ListRow icon="help-circle-outline" title="Help and talk to Tenmina" onPress={() => router.push('/help')} />
        <ListRow
          icon="log-out-outline"
          title="Sign out"
          detail={waiting ? `${waiting} ${waiting === 1 ? 'item is' : 'items are'} not sent yet. Send them first, or they stay on this phone.` : undefined}
          onPress={
            waiting
              ? undefined
              : () => {
                  void signOut()
                    .then(reset)
                    .then(() => router.replace('/welcome'));
                }
          }
        />
        <ListRow icon="trash-outline" title="Delete my account" detail="What is deleted and what we must keep (FR-APP-004)" onPress={() => router.push('/delete')} last />
      </View>
      <T v="footnote" muted style={{ textAlign: 'center' }}>{`Tenmina Field ${APP_VERSION} · ${api.header}`}</T>
    </Screen>
  );
}
