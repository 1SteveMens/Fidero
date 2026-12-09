import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, space } from '@tenmina/tokens';
import { ListRow, Panel, Screen, T, usePalette } from '@tenmina/ui';
import { ProblemBox, useAction, useCountry, useGuide, useSession } from '@tenmina/mobile';
import { CURRENCY_SIGN, currencyName, regionName } from '@tenmina/shared';

const sign = (c: string) => CURRENCY_SIGN[c] ?? c;

/**
 * Your currency (UX proposal 7; founder 9 December 2026). Which currency the "≈" guide on the card and the home is in:
 * the one where you live (from configuration), another one with a published guide rate, or none. The account still
 * holds the home currency; a guide is never a quote or a conversion, and Tenmina moves no money across borders.
 */
export default function Currency() {
  const p = usePalette();
  const { me, reloadMe } = useSession();
  const country = useCountry();
  const guide = useGuide();
  const act = useAction();
  const [saving, setSaving] = useState<string | null>(null);
  const home = country.currency;
  const chosen = (me?.display_currency ?? '').toUpperCase();
  const offered = me?.guide_currencies ?? [];
  const resCur = me?.residence_currency ?? null;
  const where = me?.residence_country ? regionName(me.residence_country) : null;

  async function choose(value: string) {
    if (value === chosen) return;
    setSaving(value);
    const r = await act.run('PATCH', '/v1/me', { display_currency: value });
    if (r) {
      await reloadMe();
      guide.setShow(value === home ? 'home' : 'away');
    }
    setSaving(null);
  }

  const tick = (value: string) =>
    saving === value ? <ActivityIndicator color={brand.cobalt} /> : chosen === value ? <Ionicons name="checkmark-circle" size={24} color={brand.cobalt} /> : <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: p.line }} />;

  const followDetail = !where
    ? 'Add where you live to your profile first.'
    : resCur && offered.includes(resCur)
      ? `${where}: ${sign(resCur)} ${currencyName(resCur)}`
      : `${where}: no guide rate for ${resCur ? currencyName(resCur) : 'its currency'} yet, so only ${sign(home)} shows.`;

  return (
    <Screen back title="Your currency">
      <T v="callout" muted>
        Your account holds {currencyName(home)}. Choose the currency you think in, and amounts show beside it as a guide, like "≈ £116". Your bank or transfer service sets the real rate.
      </T>
      <Panel>
        <ListRow icon="location-outline" iconTone="surface" title="Follow where I live" detail={followDetail} trailing={tick('')} onPress={() => void choose('')} />
        {offered.map((c) => (
          <ListRow key={c} icon="cash-outline" iconTone="surface" title={`${sign(c)} ${currencyName(c)}`} detail={`A guide beside ${sign(home)}`} trailing={tick(c)} onPress={() => void choose(c)} />
        ))}
        <ListRow icon="close-circle-outline" iconTone="surface" title={`Only ${sign(home)}`} detail="No guide. Every amount as the bank holds it." trailing={tick(home)} onPress={() => void choose(home)} last />
      </Panel>
      <ProblemBox problem={act.problem} />
      <T v="footnote" muted style={{ marginTop: space[1] }}>
        A currency shows here once Tenmina publishes a guide rate for it. Payees are always paid in {sign(home)}, and approvals always show {sign(home)} first.
      </T>
    </Screen>
  );
}
