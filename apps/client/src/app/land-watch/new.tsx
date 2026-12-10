import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Choice, Label, Panel, Screen, T } from '@tenmina/ui';
import { LoadState, ProblemBox, money, useAction, useLoad, type ApiMoney } from '@tenmina/mobile';

interface Eligible {
  asset_id: string;
  name: string;
  reference: string;
  because: string;
  country: string;
}

interface Product {
  kind: string;
  available: boolean;
}

interface Plan {
  plan: 'monthly' | 'yearly';
  months: number;
  price: ApiMoney;
  local_price: ApiMoney | null;
  first_payment: ApiMoney;
  first_local: ApiMoney | null;
}

/**
 * Start land watch (J-13, FR-WCH-001): only for a plot bought through Haily or verified by a recent Haily report.
 * The client picks the plot and a monthly or yearly plan, reads what is included and the price, accepts the
 * terms, then pays the first month or year with the one-off setup fee.
 */
export default function NewLandWatch() {
  const params = useLocalSearchParams<{ asset?: string }>();
  const data = useLoad(async (a) => {
    const [eligible, products, plans, terms] = await Promise.all([
      a.get<Eligible[]>('/v1/land-watches/eligible-assets'),
      a.get<Product[]>('/v1/catalogue/products'),
      a.get<{ plans: Plan[]; setup_fee: ApiMoney }>('/v1/land-watches/plans'),
      a.get<{ terms: { title: string; text: string }; terms_version: string; scope_version: string }>('/v1/catalogue/terms'),
    ]);
    return { eligible, product: products.find((p) => p.kind === 'land_watch'), plans, terms };
  }, 'land-watch-new');
  const [pick, setPick] = useState<string | undefined>(params.asset);
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');
  const act = useAction();
  const d = data.data;
  const chosen = pick ?? (d?.eligible.length === 1 ? d.eligible[0].asset_id : undefined);

  async function start() {
    if (!chosen || !d) return;
    const r = await act.run<{ id: string; order_id: string | null }>('POST', '/v1/land-watches', {
      asset_id: chosen,
      plan,
      terms_version: d.terms.terms_version,
      scope_version: d.terms.scope_version,
    });
    if (r?.order_id) router.replace(`/pay-fee/${r.order_id}`);
    else if (r) router.replace(`/land-watch/${r.id}`);
  }

  return (
    <Screen ground="paper" back eyebrow="Land watch" title="Watch a plot you own">
      <LoadState loading={data.loading} problem={data.problem} onRetry={data.reload} hasData={!!d} />
      {d ? (
        <>
          <T v="callout">
            Plots are sold twice, granted again by a family or stool, or built on while nobody visits. Land watch searches your plot at the registry and visits it on a schedule, and tells you the same day if anything changes.
          </T>
          <Panel style={{ gap: space[1] }}>
            <Label>What is included</Label>
            <T v="callout">Regular official searches at the registry, from Haily&apos;s own account</T>
            <T v="callout">Regular visits with photos of each pillar and of the land</T>
            <T v="callout">Satellite images compared each month where images allow; you see them when something changes</T>
            <T v="callout">If anything changes: a call from your case manager and your options, with a lawyer</T>
            <T v="footnote" muted>You see the date of every search and visit in the app.</T>
          </Panel>

          <View style={{ gap: space[2] }}>
            <Label>Your plan</Label>
            {d.plans.plans.map((p) => (
              <Choice
                key={p.plan}
                selected={plan === p.plan}
                onPress={() => setPlan(p.plan)}
                title={p.plan === 'monthly' ? `${money(p.price)} a month` : `${money(p.price)} a year`}
                detail={p.plan === 'monthly' ? 'Pay each month. Stop when you like.' : `12 months at once, for less than paying monthly`}
              />
            ))}
            <T v="footnote" muted>{`The first payment adds a one-off setup fee of ${money(d.plans.setup_fee)} for the starting point: the search, boundary and photos the watch compares against. If a month is not paid by its date, the watch stops that day.`}</T>
          </View>

          <View style={{ gap: space[2] }}>
            <Label>Your plot</Label>
            {d.eligible.length ? (
              d.eligible.map((e) => (
                <Choice
                  key={e.asset_id}
                  selected={chosen === e.asset_id}
                  onPress={() => setPick(e.asset_id)}
                  title={e.name}
                  detail={`${e.reference} · ${e.because === 'registration' ? 'Bought through Haily' : 'Checked by Haily'}`}
                />
              ))
            ) : (
              <T v="callout" muted>
                No plot can be watched yet. A plot needs a purchase through Haily or a recent Haily land check first.
              </T>
            )}
          </View>

          {d.eligible.length ? (
            <>
              {(() => {
                const p = d.plans.plans.find((x) => x.plan === plan);
                return p ? <T v="callout">{`First payment ${money(p.first_payment)}${p.first_local && p.first_local.currency !== p.first_payment.currency ? `, or ${money(p.first_local)} by mobile money` : ''}`}</T> : null;
              })()}
              <T v="footnote" muted>{`By starting you accept ${d.terms.terms.title}.`}</T>
              <Button title="Start and pay" variant="primary" disabled={!chosen || d.product?.available === false} loading={act.busy} onPress={() => void start()} />
            </>
          ) : (
            <Button title="Order a land check" variant="soft" onPress={() => router.push('/order')} />
          )}
          <ProblemBox problem={act.problem} />
        </>
      ) : null}
    </Screen>
  );
}
