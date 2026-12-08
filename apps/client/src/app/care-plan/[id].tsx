import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { brand, holdToApproveMs, space } from '@tenmina/tokens';
import { Button, Chip, HoldButton, Label, ListRow, Panel, Screen, T, useScreenReader } from '@tenmina/ui';
import { KV, LoadState, ProblemBox, FactorStep, useHoldThenFactor, Section, day, itemsOf, money, useAction, useGet, useLoad, useSecondFactor, when, words, type ApiMoney } from '@tenmina/mobile';

interface CarePlan {
  id: string;
  reference: string;
  status: string;
  status_reason: string;
  family_member: { id: string; full_name: string; relationship: string };
  address: string;
  schedule: { weekly?: string[]; window?: string };
  visit_fee: ApiMoney;
  confirmers: { id: string; full_name: string }[];
  confirm_channel: string;
  carer: { id: string; name: string; status: string; pay_route: string } | null;
  escrow: string | null;
  fee_order_id: string | null;
  fee_paid_at: string | null;
  terms_accepted_at: string | null;
  notes: string;
  items: { id: string; key: string; label: string; photo_required: boolean; reading_required: boolean; reading_kind: string }[];
  next_visit_at: string | null;
  needs_client: string | null;
}

const CHANNEL: Record<string, string> = { sms: 'text message', whatsapp: 'WhatsApp', call: 'phone call', app: 'the app' };

interface Visit {
  id: string;
  window_start: string;
  status: string;
  items_done: number;
  items: unknown[];
}

/**
 * Care plan, visits and alerts (SCR-PTL-43, SCR-PTL-44; W-29): who visits, what
 * they do, who confirms, and each visit's state. Starting the plan accepts the
 * terms and agrees the carer as payee: press and hold, then Face ID or a
 * fingerprint, or a code by SMS or the authenticator (RUL-28, FR-ACC-014, FR-ACC-015).
 */
export default function CarePlanScreen() {
  const factor = useSecondFactor();
  const screenReader = useScreenReader();
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = useGet<CarePlan>(`/v1/care-plans/${id}`);
  const visits = useGet<{ items: (Visit & { plan: string })[] }>('/v1/care-visits');
  const terms = useLoad((a) => a.get<{ terms: { title: string; text: string }; terms_version: string; scope_version: string }>('/v1/catalogue/terms'), 'terms');
  const act = useAction();
  const d = plan.data;
  const mine = itemsOf(visits.data).filter((v) => v.plan === id);
  const hold = useHoldThenFactor(
    factor,
    async () => {
      const r = await act.run('POST', `/v1/care-plans/${id}/activate`, { terms_version: terms.data?.terms_version, scope_version: terms.data?.scope_version });
      if (r) plan.reload();
      return undefined;
    },
    { stepUp: true },
  );

  return (
    <Screen ground="paper" back eyebrow={d?.reference} title={d ? `Care for ${d.family_member.full_name}` : 'Care plan'}>
      <LoadState loading={plan.loading} problem={plan.problem} onRetry={plan.reload} hasData={!!d} />
      {d ? (
        <>
          <View style={{ flexDirection: 'row', gap: space[2], flexWrap: 'wrap' }}>
            <Chip label={words(d.status)} tone={d.status === 'active' ? 'ok' : 'surface'} />
            <Chip label={`${money(d.visit_fee)} a visit`} tone="surface" />
          </View>

          {d.needs_client === 'activate' ? (
            <Panel tone="raised">
              <Label color={brand.goldText}>Needs you · start the plan</Label>
              <T v="headline">{`${d.carer?.name ?? 'The carer'} is ready to visit.`}</T>
              <T v="footnote" muted>
                {`Accepting starts the visits. Each visit is paid ${money(d.visit_fee)} from your money held at the bank, only after the family confirms it.`}
              </T>
              {terms.data ? <T v="footnote" muted>{`${terms.data.terms.title}: ${terms.data.terms.text}`}</T> : null}
              {factor.mode !== 'none' ? (
                <>
                  <FactorStep factor={factor} held={hold.held} onCancel={hold.cancel} />
                  {hold.held || factor.mode === 'paused' ? null : (
                    <>
                      <HoldButton label="Hold to start the plan" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!hold.canHold || !terms.data} loading={act.busy || hold.busy} onConfirm={hold.onHold} />
                      {hold.then ? <T v="footnote" muted style={{ textAlign: 'center' }}>{hold.then}</T> : null}
                    </>
                  )}
                </>
              ) : (
                <Button title="Confirm your mobile number first" variant="primary" onPress={() => router.push('/account/phone')} />
              )}
              <ProblemBox problem={hold.problem ?? act.problem} />
            </Panel>
          ) : null}
          {d.fee_order_id && !d.fee_paid_at && d.status === 'active' ? (
            <Panel tone="orange" onPress={() => router.push(`/pay-fee/${d.fee_order_id}`)}>
              <Label color={brand.ink}>Needs you</Label>
              <T v="headline" color={brand.ink}>Pay Tenmina's fee for the plan</T>
            </Panel>
          ) : null}

          <KV
            rows={[
              ['Carer', d.carer ? `${d.carer.name} · ${words(d.carer.status)}` : 'Not assigned yet'],
              ['Where', d.address],
              ['When', `${(d.schedule.weekly ?? []).map((x) => x.toUpperCase()).join(', ')} ${d.schedule.window ?? ''}`.trim() || '—'],
              ['Confirms', `${d.confirmers.map((c) => c.full_name).join(', ') || '—'} by ${CHANNEL[d.confirm_channel] ?? words(d.confirm_channel)}`],
              ['Next visit', when(d.next_visit_at)],
            ]}
          />

          <Section title="What the carer does">
            <View>
              {d.items.map((i, n) => (
                <ListRow key={i.id} icon="checkbox-outline" iconTone="surface" title={i.label} detail={[i.photo_required ? 'Photo' : '', i.reading_required ? `${words(i.reading_kind)} reading` : ''].filter(Boolean).join(' · ') || undefined} last={n === d.items.length - 1} />
              ))}
            </View>
          </Section>

          <Section title={`Visits · ${mine.length}`}>
            {mine.length ? (
              <View>
                {mine.slice(0, 12).map((v, n) => (
                  <ListRow key={v.id} icon="heart-outline" iconTone={v.status === 'confirmed' ? 'lime' : 'ink'} title={day(v.window_start)} detail={`${words(v.status)} · ${v.items_done} of ${v.items.length} done`} onPress={() => router.push(`/care-visit/${v.id}`)} last={n === Math.min(mine.length, 12) - 1} />
                ))}
              </View>
            ) : (
              <T v="callout" muted>No visits yet.</T>
            )}
          </Section>
        </>
      ) : null}
    </Screen>
  );
}
