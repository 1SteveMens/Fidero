import { Pressable, View } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { brand, space } from '@tenmina/tokens';
import { Button, IconTile, Input, Label, Panel, Screen, T, usePalette } from '@tenmina/ui';
import { LoadState, ProblemBox, itemsOf, money, useAction, useGet, useSession, type ApiMoney } from '@tenmina/mobile';
import type { Home } from '../../lib';

interface CatalogueItem {
  code?: string;
  key?: string;
  name: string;
  description?: string;
  official_fees?: ApiMoney;
  tenmina_charge?: ApiMoney;
  target_days?: number;
}

/** Errand catalogue (SCR-PTL-49, FR-TSK-001): choose the paperwork, say who it is for, and Tenmina quotes. */
export default function NewErrand() {
  const { me } = useSession();
  const cat = useGet<{ items: CatalogueItem[] } | CatalogueItem[]>(me?.home_country ? '/v1/errand-catalogue' : null, { country: me?.home_country });
  const home = useGet<Home>('/v1/home');
  const act = useAction();
  const [code, setCode] = useState<string>();
  const [member, setMember] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const pal = usePalette();
  const items = itemsOf(cat.data as { items: CatalogueItem[] });

  async function create() {
    const r = await act.run<{ id: string }>('POST', '/v1/errands', { code, for_family_member_id: member });
    if (r) router.replace(`/errand/${r.id}`);
  }

  const shown = items.filter((c) => !q.trim() || `${c.name} ${c.description ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  const chosen = items.find((c) => (c.code ?? c.key ?? c.name) === code);

  return (
    <Screen
      ground="paper"
      back
      title="Start an errand"
      eyebrow="A vetted agent does the steps, with proof at each one"
      footer={<Button title={chosen ? `Ask for: ${chosen.name}` : 'Choose an errand'} disabled={!code} loading={act.busy} onPress={() => void create()} />}
    >
      <Input label="What do you need done?" value={q} onChange={setQ} placeholder="Search errands" />
      <LoadState loading={cat.loading} problem={cat.problem} onRetry={cat.reload} hasData={!!cat.data} />
      {shown.length ? (
        <View>
          {shown.map((c, i) => {
            const k = c.code ?? c.key ?? c.name;
            const on = code === k;
            return (
              <Pressable
                key={k}
                onPress={() => setCode(on ? undefined : k)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${c.name}. ${c.tenmina_charge ? `Tenmina charge ${money(c.tenmina_charge)}.` : ''}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: pal.line }}
              >
                <IconTile name={on ? 'checkmark' : 'document-text-outline'} tone={on ? 'lime' : 'surface'} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="headline" style={{ fontSize: 15 }}>{c.name}</T>
                  <T v="footnote" muted>{[c.official_fees && Number(c.official_fees.amount) > 0 ? `Official fees ${money(c.official_fees)}` : 'No official fees', c.target_days ? `about ${c.target_days} days` : ''].filter(Boolean).join(' · ')}</T>
                </View>
                {c.tenmina_charge ? <T v="headline" style={{ fontSize: 14 }}>{money(c.tenmina_charge)}</T> : null}
              </Pressable>
            );
          })}
        </View>
      ) : cat.data ? (
        <T v="callout" muted>Nothing matches. Ask us in Help and a case manager quotes first.</T>
      ) : null}
      <Panel tone="raised" style={{ gap: space[1] }}>
        <T v="headline" style={{ fontSize: 15 }}>How it is paid</T>
        <T v="footnote" muted>Official fees are paid by the bank straight to the agency, after you approve each one. Never cash to the agent.</T>
      </Panel>
      {home.data?.family_members.length ? (
        <View style={{ gap: space[2] }}>
          <Label>Who is it for?</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {[{ id: null as string | null, name: 'Me' }, ...home.data.family_members.map((m) => ({ id: m.id as string | null, name: m.full_name }))].map((m) => {
              const on = member === m.id;
              return (
                <Pressable
                  key={m.id ?? 'me'}
                  onPress={() => setMember(m.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={{ minHeight: 44, paddingHorizontal: space[4], borderRadius: 22, justifyContent: 'center', backgroundColor: on ? brand.cobalt : pal.surface }}
                >
                  <T v="headline" color={on ? brand.paper : pal.text} style={{ fontSize: 14 }}>{m.name}</T>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
      <ProblemBox problem={act.problem} />
    </Screen>
  );
}
