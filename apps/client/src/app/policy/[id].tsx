import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Chip, Label, Panel, Screen, T } from '@tenmina/ui';
import { KV, LoadState, day, money, useGet, words, type ApiMoney } from '@tenmina/mobile';

interface Policy {
  id: string;
  insurer_name: string;
  product_name: string;
  policy_number: string;
  starts_on: string;
  renews_on: string;
  claim_contact: string;
  premium: ApiMoney;
  premium_period: string;
  premium_route: string;
  status: string;
  status_note: string;
  statement: string;
}

/** Policy wallet (SCR-PTL-52, FR-INS-004): the insurer's policy, sold only as the licensed insurer's product. */
export default function PolicyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useGet<Policy>(`/v1/insurance/policies/${id}`);
  const d = p.data;
  return (
    <Screen ground="paper" back title="Cover" eyebrow="A policy from a licensed insurer">
      <LoadState loading={p.loading} problem={p.problem} onRetry={p.reload} hasData={!!d} />
      {d ? (
        <>
          <Panel>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Chip label={words(d.status)} tone={d.status === 'active' ? 'ok' : 'surface'} />
              <T v="footnote" muted>{`Policy ${d.policy_number}`}</T>
            </View>
            <View style={{ gap: 2 }}>
              <T v="headline" style={{ fontSize: 17 }}>{d.product_name}</T>
              <T v="footnote" muted>{`From ${d.insurer_name}, a licensed insurer`}</T>
            </View>
            <KV
            rows={[
              ['Insurer', d.insurer_name],
              ['Cover from', day(d.starts_on)],
              ['Renews', day(d.renews_on)],
              ['Premium', `${money(d.premium)} a ${d.premium_period}`],
              ['Paid', d.premium_route === 'client_direct_to_insurer' ? 'By you, straight to the insurer' : 'From your held money, to the insurer'],
              ['To claim', d.claim_contact],
            ]}
            />
          </Panel>
          <T v="footnote" muted>{d.statement}</T>
          {d.status_note ? (
            <Panel>
              <Label>Note</Label>
              <T v="callout">{d.status_note}</T>
            </Panel>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
