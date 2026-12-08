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
  name: string;
  description: string;
  available: boolean;
  price: ApiMoney | null;
  local_price?: ApiMoney | null;
}

/**
 * Start land watch (J-13, FR-WCH-001): only for a plot bought through Tenmina or verified by a recent Tenmina report.
 * The client picks the plot, reads what is included and the price, accepts the terms, then pays the fee.
 */
export default function NewLandWatch() {
  const params = useLocalSearchParams<{ asset?: string }>();
  const data = useLoad(async (a) => {
    const [eligible, products, terms] = await Promise.all([
      a.get<Eligible[]>('/v1/land-watches/eligible-assets'),
      a.get<Product[]>('/v1/catalogue/products'),
      a.get<{ terms: { title: string; text: string }; terms_version: string; scope_version: string }>('/v1/catalogue/terms'),
    ]);
    return { eligible, product: products.find((p) => p.kind === 'land_watch'), terms };
  }, 'land-watch-new');
  const [pick, setPick] = useState<string | undefined>(params.asset);
  const act = useAction();
  const d = data.data;
  const chosen = pick ?? (d?.eligible.length === 1 ? d.eligible[0].asset_id : undefined);

  async function start() {
    if (!chosen || !d) return;
    const r = await act.run<{ id: string; order_id: string | null }>('POST', '/v1/land-watches', {
      asset_id: chosen,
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
            <T v="callout">Regular official searches at the registry, from Tenmina&apos;s own account</T>
            <T v="callout">Regular visits with photos of each pillar and of the land</T>
            <T v="callout">A satellite comparison each month where images allow</T>
            <T v="callout">If anything changes: a call from your case manager and your options, with a lawyer</T>
            <T v="footnote" muted>You see the date of every search and visit in the app.</T>
            {d.product?.price ? <T v="headline" style={{ marginTop: space[1] }}>{`${money(d.product.price)} a year`}</T> : null}
            {d.product?.local_price && d.product.price && d.product.local_price.currency !== d.product.price.currency ? <T v="footnote" muted>{`or ${money(d.product.local_price)} by mobile money`}</T> : null}
          </Panel>

          <View style={{ gap: space[2] }}>
            <Label>Your plot</Label>
            {d.eligible.length ? (
              d.eligible.map((e) => (
                <Choice
                  key={e.asset_id}
                  selected={chosen === e.asset_id}
                  onPress={() => setPick(e.asset_id)}
                  title={e.name}
                  detail={`${e.reference} · ${e.because === 'registration' ? 'Bought through Tenmina' : 'Checked by Tenmina'}`}
                />
              ))
            ) : (
              <T v="callout" muted>
                No plot can be watched yet. A plot needs a purchase through Tenmina or a recent Tenmina land check first.
              </T>
            )}
          </View>

          {d.eligible.length ? (
            <>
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
