import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { brand, font, paper, radius, space } from '@tenmina/tokens';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Chip, Label, ListRow, Panel, Screen, T } from '@tenmina/ui';
import { KV, LoadState, Section, day, itemsOf, money, useLoad, words } from '@tenmina/mobile';

interface Managed {
  id: string;
  title: string;
  asset_reference: string;
  locality: string;
  status: string;
  rent_account: { bank_name: string; account_name: string; last4: string; verification_status: string } | null;
  active_tenancy: { tenant_name?: string; rent?: { amount: string; currency: string }; starts_on?: string; ends_on?: string } | null;
  blockers: { rule: string; message: string }[];
  next_inspection_due_on: string | null;
  inspection_interval_months: number;
}

interface Repair {
  id: string;
  property: string;
  title: string;
  status: string;
  urgent: boolean;
  quotes: unknown[];
}

/**
 * Property dashboard (SCR-PTL-46, SCR-PTL-47, W-32): rent into the owner's own
 * account (RUL-24), inspections with photos, repairs and their quotes, and the timeline.
 */
export default function ManagedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useLoad(async (a) => {
    const [p, timeline, repairs] = await Promise.all([
      a.get<Managed>(`/v1/managed-properties/${id}`),
      a.get<{ date: string; kind: string; title: string; status: string; detail: string; id: string; amount?: { amount: string; currency: string } }[]>(`/v1/managed-properties/${id}/timeline`),
      a.get<{ items: Repair[] }>('/v1/repairs'),
    ]);
    return { p, timeline, repairs: itemsOf(repairs).filter((r) => r.property === id) };
  }, `managed-${id}`);
  const d = data.data?.p;
  const rents = (data.data?.timeline ?? []).filter((t) => t.kind === 'rent').slice(-5);
  const rent = d?.active_tenancy?.rent ?? rents[rents.length - 1]?.amount;

  return (
    <Screen ground="paper" back eyebrow={d ? `${d.asset_reference} · ${d.locality}` : 'Property'} title={d?.title}>
      <LoadState loading={data.loading} problem={data.problem} onRetry={data.reload} hasData={!!d} />
      {d && data.data ? (
        <>
          <Chip label={words(d.status)} tone={d.status === 'managed' || d.status === 'active' ? 'ok' : 'surface'} />
          {d.blockers.length ? (
            <Panel>
              <Label>Before management starts</Label>
              {d.blockers.map((b) => (
                <View key={b.message} style={{ flexDirection: 'row', gap: space[2] }}>
                  <Label style={{ marginTop: 3 }}>{b.rule}</Label>
                  <T v="callout" style={{ flex: 1 }}>{b.message}</T>
                </View>
              ))}
            </Panel>
          ) : null}
          {rent || rents.length ? (
            <Panel>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Label>Rent</Label>
                  {rent ? (
                    <T v="title" style={{ fontSize: 24 }}>
                      {money(rent).replace(/\.00$/, '')}
                      <T v="footnote" muted>{'  a month'}</T>
                    </T>
                  ) : null}
                </View>
                <Chip label={d.active_tenancy ? 'Let' : 'Empty'} tone={d.active_tenancy ? 'ok' : 'surface'} />
              </View>
              <T v="footnote" muted>
                {`${d.active_tenancy?.tenant_name ? `${d.active_tenancy.tenant_name} pays` : 'The tenant pays'} straight into your own account${d.rent_account ? ` at ${d.rent_account.bank_name}` : ''}. Tenmina never receives rent.`}
              </T>
              {rents.length ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {rents.map((r) => {
                    const ok = r.status === 'received';
                    const late = r.status === 'late' || r.status === 'missed';
                    return (
                      <View key={r.id} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                        <View style={{ alignSelf: 'stretch', height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? brand.limeTrack : late ? brand.redTint : brand.goldTint }}>
                          {ok ? <Ionicons name="checkmark" size={16} color={brand.limeDeep} /> : <T v="footnote" color={late ? brand.red : brand.goldText} style={{ fontSize: 11.5, fontFamily: font.bold }}>{late ? 'Late' : 'Due'}</T>}
                        </View>
                        <T v="footnote" muted style={{ fontSize: 11.5 }}>{r.title.replace(/^Rent for /, '').slice(0, 3)}</T>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </Panel>
          ) : null}
          <KV
            rows={[
              ['Rent goes to', d.rent_account ? `${d.rent_account.account_name} ••${d.rent_account.last4} · ${words(d.rent_account.verification_status)}` : 'Add your own bank account'],
              ['Tenant', d.active_tenancy?.tenant_name ?? 'None'],
              ['Next inspection', d.next_inspection_due_on ? day(d.next_inspection_due_on) : `Every ${d.inspection_interval_months} months`],
            ]}
          />
          <Section title={`Repairs · ${data.data.repairs.length}`}>
            {data.data.repairs.length ? (
              <View>
                {data.data.repairs.map((r, i) => (
                  <ListRow
                    key={r.id}
                    icon="hammer-outline"
                    iconTone="surface"
                    title={r.title}
                    detail={`${words(r.status)}${r.urgent ? ' · urgent' : ''} · ${r.quotes.length} quotes`}
                    trailing={r.status === 'quotes_ready' ? <Chip label="Choose a quote" tone="gold" /> : undefined}
                    onPress={() => router.push(`/repair/${r.id}`)}
                    last={i === data.data!.repairs.length - 1}
                  />
                ))}
              </View>
            ) : (
              <T v="callout" muted>No repairs.</T>
            )}
          </Section>
          <Section title="Timeline">
            <View>
              {data.data.timeline.map((t, i) => (
                <View key={`${t.kind}-${t.id}-${t.date}`} style={{ gap: 1, paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: paper.line }}>
                  <View style={{ flexDirection: 'row', gap: space[2] }}>
                    <T v="headline" style={{ flex: 1, fontSize: 15 }}>{t.title}</T>
                    <T v="footnote" muted>{day(t.date)}</T>
                  </View>
                  <T v="footnote" muted>{[words(t.status), t.detail].filter(Boolean).join(' · ')}</T>
                </View>
              ))}
            </View>
          </Section>
        </>
      ) : null}
    </Screen>
  );
}
