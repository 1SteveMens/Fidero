import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { brand, font, space } from '@tenmina/tokens';
import { Button, Chip, Label, ListRow, Rise, Screen, T } from '@tenmina/ui';
import { CURRENCY_SIGN } from '@tenmina/shared';
import { APP_VERSION, initials, itemsOf, localApprovalKey, useCountry, useGet, useSession, usePullToRefresh } from '@tenmina/mobile';

/**
 * You (prototype c-you; SCR-PTL-20, 21, 34 and SCR-APP-04): who you are, security, how fees
 * are paid, your data. Everything opens inside the app: the mobile number for
 * codes by text message (FR-ACC-015), bank accounts, representatives and help.
 */
export default function Account() {
  const pull = usePullToRefresh();
  const country = useCountry();
  const { me, signOut, config, api } = useSession();
  const reps = useGet<{ items: { id: string; full_name: string; status: string }[] }>('/v1/me/representatives');
  const banks = useGet<{ items: { id: string; bank_name: string; account_number_last4: string; verification_status: string }[] }>('/v1/bank-accounts');
  const web = (config?.fee_payment_mode ?? 'web') === 'web';
  const [faceId, setFaceId] = useState(false);
  useFocusEffect(
    useCallback(() => {
      if (me) void localApprovalKey(me.id).then((k) => setFaceId(!!k));
    }, [me]),
  );

  return (
    <Screen tabs refresh={pull}>
      <Rise style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <T v="headline" color={brand.ink} style={{ fontSize: 18, fontFamily: font.heavy }}>{initials(me?.full_name)}</T>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="largeTitle" header numberOfLines={1} style={{ fontSize: 22, lineHeight: 28 }}>{me?.full_name ?? ''}</T>
          <T v="footnote" muted numberOfLines={1}>{[me?.phone_masked, me?.id_check_status === 'passed' ? 'identity checked' : 'identity not checked yet'].filter(Boolean).join(' · ')}</T>
        </View>
      </Rise>

      <Rise delay={80}>
        <Label style={{ marginBottom: space[1] }}>Security</Label>
        <View>
          <ListRow
            icon="chatbubble-ellipses-outline"
            title="Mobile number"
            detail={
              me?.sms_pause
                ? `${me.phone_masked ?? ''} · approvals by text paused`
                : me?.mfa_enabled
                  ? `${me?.phone_masked ?? ''} · you sign in with the authenticator`
                  : `${me?.phone_masked ?? ''} · codes for sign-in and the website`
            }
            onPress={() => router.push('/account/phone')}
            trailing={me?.sms_pause ? <Chip label="Paused" tone="gold" /> : me?.phone_verified ? <Chip label="Confirmed" tone="ok" /> : <Chip label="Confirm" tone="gold" />}
          />
          <ListRow
            icon="scan-outline"
            title="Face ID or fingerprint for approvals"
            detail={faceId ? 'On for this phone · manage phones' : 'Approve without typing a code'}
            onPress={() => router.push('/account/approval-keys')}
            trailing={faceId ? <Chip label="On" tone="ok" /> : <Chip label="Off" tone="surface" />}
          />
          <ListRow
            icon="key-outline"
            title="Authenticator app"
            detail={me?.mfa_enabled ? 'Replaces the text message code' : 'Optional, instead of codes by text'}
            onPress={() => router.push('/account/security')}
            trailing={me?.mfa_enabled ? <Chip label="On" tone="ok" /> : <Chip label="Off" tone="surface" />}
            last
          />
        </View>
      </Rise>

      <Rise delay={140}>
        <Label style={{ marginBottom: space[1] }}>Money and settings</Label>
        <View>
          <ListRow icon="business-outline" title="Where your money is held" detail="At the partner bank, in your own accounts. Tenmina never holds it." />
          <ListRow
            icon="card-outline"
            title="Paying Tenmina's fees"
            detail={web ? 'On the Tenmina website, never inside the app' : 'With the payment provider in the app'}
            trailing={<Chip label={web ? 'Website' : 'In app'} tone="surface" />}
          />
          <ListRow
            icon="wallet-outline"
            title="Your bank accounts"
            detail={banks.data ? `${itemsOf(banks.data).length} saved · refunds go only here` : 'Loading'}
            onPress={() => router.push('/account/bank-accounts')}
          />
          <ListRow
            icon="cash-outline"
            title="Your currency"
            detail={me?.guide_currency ? `${CURRENCY_SIGN[me.guide_currency] ?? me.guide_currency} as a guide beside ${CURRENCY_SIGN[country.currency] ?? country.currency}${me.display_currency ? '' : ' · where you live'}` : `Only ${CURRENCY_SIGN[country.currency] ?? country.currency}`}
            onPress={() => router.push('/account/currency')}
          />
          <ListRow icon="notifications-outline" title="Notifications" detail="App, email, text and WhatsApp" onPress={() => router.push('/account/notifications')} />
          <ListRow
            icon="people-outline"
            title="Representatives"
            detail={reps.data ? `${itemsOf(reps.data).filter((r) => r.status === 'active').length} active · read-only or limited` : 'People who act for you'}
            onPress={() => router.push('/account/representatives')}
          />
          <ListRow icon="flag-outline" title="Country" detail={country.currency ? `${country.name} · prices in ${country.currency}` : country.name} last />
        </View>
      </Rise>

      <Rise delay={200}>
        <Label style={{ marginBottom: space[1] }}>Privacy</Label>
        <View>
          <ListRow icon="shield-checkmark-outline" title="My data" detail="Ask for a copy of what we hold" onPress={() => router.push('/account/data')} />
          <ListRow icon="trash-outline" title="Delete my account" detail="What is deleted and what we must keep" onPress={() => router.push('/account/delete')} last />
        </View>
      </Rise>

      <Button title="Talk to us" variant="soft" icon="help-circle-outline" onPress={() => router.push('/help')} />
      <Button
        title="Sign out"
        variant="quiet"
        onPress={() => {
          void signOut().then(() => router.replace('/welcome'));
        }}
      />
      <Label style={{ textAlign: 'center' }}>{`Tenmina ${APP_VERSION} · ${api.header}`}</Label>
    </Screen>
  );
}
