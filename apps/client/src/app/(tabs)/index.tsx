import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space } from '@tenmina/tokens';
import { IconButton, Screen, T, TenminaAccountCard, haptic, usePalette, type AccountCommitmentRow, type IconName, type TenminaAccountCardData } from '@tenmina/ui';
import { LoadState, money, secureGet, toMinor, useGet, useGuide, useLoad, type ApiMoney, usePullToRefresh } from '@tenmina/mobile';
import { CurrencySwitch } from '../../components/CurrencySwitch';
import { useQuickApprove } from '../../components/QuickApprove';
import { COMMITMENT_KIND, FIRST_RUN_KEY, TAB_LINES, commitmentProgress, commitmentState, type HomeItem, type Home as HomeData, type TenminaAccount } from '../../lib';

/** A commitment row, plus what the Property tile adds up: its kind as the API names it and what is set aside. */
type Row = AccountCommitmentRow & { rawKind: string; setAside: ApiMoney };
type Money = Omit<TenminaAccountCardData, 'commitments'> & { commitments: Row[]; fundable: string | null; currency: string | null };

/** The client's one Tenmina account and the commitments inside it (decision 2026-11-17). The bank holds it, never
 * Tenmina (RUL-01). No account yet: no card. */
async function loadAccount(api: Parameters<Parameters<typeof useLoad>[0]>[0]): Promise<Money | null> {
  const acc = await api.get<TenminaAccount>('/v1/account').catch(() => null);
  if (!acc) return null;
  const open = acc.commitments.filter((c) => !['released', 'cancelled'].includes(c.status) || Number(c.set_aside.amount) > 0);
  return {
    reference: acc.pay_in?.reference ?? acc.reference,
    heldAt: (acc.pay_in?.bank_name ?? acc.bank_name).replace(/\s*\[TO VERIFY\]/, '') || 'Partner bank',
    href: '/money',
    fundable: acc.commitments.find((c) => c.can_fund)?.id ?? null,
    currency: acc.balances[0]?.currency ?? null,
    balances: acc.balances.map((b) => ({ held: toMinor(b.held_at_bank), free: toMinor(b.free_balance), setAside: toMinor(b.set_aside) })),
    commitments: open.map((c): Row => {
      const setAside = Number(c.set_aside.amount) > 0;
      return {
        id: c.id, label: c.title, kind: COMMITMENT_KIND[c.kind] ?? c.kind, state: commitmentState(c), href: `/escrow/${c.id}`,
        amount: toMinor(setAside ? c.set_aside : c.agreed), amountNote: setAside ? 'set aside' : 'agreed', needsYou: c.needs_you,
        progress: commitmentProgress(c), rawKind: c.kind, setAside: c.set_aside,
      };
    }),
  };
}

/** "Good morning", "Good afternoon" or "Good evening" by the phone's own clock: the client's time, wherever they live. */
function greeting(now = new Date()): string {
  const h = now.getHours();
  return h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '·';
}

/** Adds up amounts in one currency (the account's). Other currencies are left out rather than mixed. */
function total(amounts: ({ amount: string; currency: string } | null | undefined)[], currency: string | null): ApiMoney | null {
  const same = amounts.filter((m): m is { amount: string; currency: string } => !!m && (!currency || m.currency === currency) && Number(m.amount) > 0);
  if (!same.length) return null;
  const cur = currency ?? same[0].currency;
  const sum = same.filter((m) => m.currency === cur).reduce((a, m) => a + Math.round(Number(m.amount) * 100), 0);
  return { amount: (sum / 100).toFixed(2), currency: cur };
}

interface Tile {
  key: string;
  label: string;
  icon: IconName;
  href: string;
  items: HomeItem[];
  /** The tile's amount when nothing waits for approval: a total, or null for "Nothing due". */
  rest: ApiMoney | null;
  /** The quiet count: "3 deals", "2 open", "1 planned". */
  count: string | null;
}

/**
 * One part of the client's life, as a white tile on the grey page: an icon, a count, a name and an amount. The count
 * is quiet grey ("3 deals", "2 open"). One tile at most is gold: the one holding the most urgent thing that needs the
 * client, with its verb ("2 to approve") and the amount that waits (6.1f: never more than one gold card on a page).
 */
function HomeTile({ t, currency, top }: { t: Tile; currency: string | null; top: HomeItem | null }) {
  const p = usePalette();
  const quick = useQuickApprove();
  const guide = useGuide();
  const gold = top && t.items.includes(top) ? t.items.filter((i) => i.needs_action && i.action === top.action) : [];
  const sum = (gold.length ? total(gold.map((i) => i.amount), currency) : null) ?? t.rest;
  // In your currency when you chose it on the card (UX proposal 7): "≈ £116", a guide, never a conversion.
  const amount = sum ? (guide.show === 'away' && guide.approx(sum)) || money(sum) : null;
  const pill = gold.length ? (top!.action ? `${gold.length} to ${top!.action.toLowerCase()}` : `${gold.length} need${gold.length === 1 ? 's' : ''} you`) : t.count;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        // One payment or bill to approve: the approval sheet opens over the home (UX proposal 4).
        if (gold.length === 1 && quick.canOpen(gold[0])) quick.open(gold[0]);
        else router.push(t.href as never);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${t.label}. ${pill ?? 'Nothing open'}. ${amount ?? 'Nothing due'}.`}
      style={({ pressed }) => ({ flex: 1, minWidth: 0, backgroundColor: brand.paper, borderRadius: radius.lg, padding: 14, gap: 12, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: p.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={t.icon} size={18} color={brand.ink} />
        </View>
        {pill ? (
          <View style={{ flexShrink: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: gold.length ? brand.goldTint : p.surface }}>
            <T v="footnote" numberOfLines={1} color={gold.length ? brand.goldText : p.textMuted} style={{ fontFamily: font.bold, fontSize: 11.5, lineHeight: 15 }}>{pill}</T>
          </View>
        ) : null}
      </View>
      <View>
        <T v="footnote" muted numberOfLines={1}>{t.label}</T>
        <T v="title" numberOfLines={1} style={{ fontSize: amount ? 20 : 15, lineHeight: 25, letterSpacing: -0.5 }}>{amount ?? 'Nothing due'}</T>
      </View>
    </Pressable>
  );
}

/** A button under the card: Pay in is lime (the main money action), the others white. */
function Action({ title, icon, lime, onPress }: { title: string; icon: IconName; lime?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({ flex: lime ? 1 : 1.12, minHeight: 46, borderRadius: 16, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: lime ? brand.lime : brand.paper, opacity: pressed ? 0.8 : 1 })}
    >
      <Ionicons name={icon} size={15} color={brand.ink} />
      <T v="headline" numberOfLines={1} color={brand.ink} style={{ fontSize: 13.5, lineHeight: 18, fontFamily: lime ? font.heavy : font.bold }}>{title}</T>
    </Pressable>
  );
}

/**
 * Money, the home tab (SCR-PTL-36, F-35; decision 2026-12-08): the greeting with the client's name and the bell, the
 * account card, Pay in, Statement and Set aside, one tile for each part of their life (one gold at most, for the most
 * urgent thing), then the build or deal furthest along. White on a light grey page. Everything that needs
 * them is also on its tab and behind the bell, whose dot shows while anything does.
 */
export default function Home() {
  const pull = usePullToRefresh();
  const p = usePalette();
  const home = useGet<HomeData>('/v1/home');
  const acct = useLoad(loadAccount, 'account');
  const unread = useGet<{ count: number }>('/v1/me/notifications/unread-count');
  const d = home.data;
  const a = acct.data;
  const items = d?.items ?? [];
  const needs = items.filter((i) => i.needs_action);
  const unreadCount = unread.data?.count ?? 0;
  const currency = a?.currency ?? null;
  const name = d?.person.full_name ?? '';
  const guide = useGuide();
  // First open with nothing running yet: the two front doors, once (UX proposal 8).
  const fresh = !!d && !items.length && !d.family_members?.length;
  useEffect(() => {
    if (!fresh) return;
    let live = true;
    void secureGet(FIRST_RUN_KEY).then((v) => { if (live && !v) router.push('/start'); }).catch(() => undefined);
    return () => { live = false; };
  }, [fresh]);
  // The card in your currency when you chose it: "≈ £1,250" large, the cedis held at the bank beneath (proposal 7).
  const held = a?.balances.find((b) => b.held.currency === guide.home)?.held;
  const heldMoney = held ? { amount: (held.amountMinor / 100).toFixed(2), currency: held.currency } : null;
  const approxHeld = guide.show === 'away' ? guide.approx(heldMoney) : null;
  const cardInYours = approxHeld && heldMoney && a ? { headline: approxHeld, note: `${money(heldMoney)} held at ${a.heldAt}` } : null;

  const commits = a?.commitments ?? [];
  const property = commits.filter((c) => c.rawKind === 'purchase' || c.rawKind === 'offplan' || c.rawKind === 'repair');
  const family = items.filter((i) => ['fee', 'care', 'ins', 'family'].includes(i.line) || (!!i.family_member_id && i.line !== 'errands' && i.line !== 'evt'));
  const tiles: Tile[] = [
    { key: 'family', label: 'Family bills', icon: 'school-outline', href: '/family', items: family, rest: null, count: family.length ? `${family.length} open` : null },
    {
      key: 'property', label: 'Property', icon: 'home-outline', href: '/property',
      items: items.filter((i) => (TAB_LINES.property as readonly string[]).includes(i.line)),
      rest: total(property.map((c) => c.setAside), currency), count: property.length ? `${property.length} deal${property.length === 1 ? '' : 's'}` : null,
    },
    // Everything on the Errands tab except events: errands, builds, project funds and disputes.
    { key: 'errands', label: 'Errands', icon: 'create-outline', href: '/projects', items: items.filter((i) => i.kind === 'errand' || (['construction', 'funds', 'disputes'].includes(i.line) && i.line !== 'evt')), rest: null, count: null },
    { key: 'events', label: 'Events', icon: 'calendar-outline', href: '/projects', items: items.filter((i) => i.line === 'evt'), rest: null, count: null },
  ];
  for (const t of tiles) {
    if (t.count === null && t.items.length) t.count = `${t.items.length} ${t.key === 'events' ? 'planned' : 'open'}`;
    if (t.rest === null && t.key !== 'property') t.rest = total(t.items.map((i) => i.amount), currency);
  }
  // The most urgent thing that needs the client and sits in a tile: the API ranks "needs you" by urgency.
  const top = needs.find((i) => tiles.some((t) => t.items.includes(i))) ?? null;
  // The build or deal furthest along that is not finished: its progress bar shows money released on proof.
  const going = [...commits].filter((c) => (c.progress ?? 0) > 0 && (c.progress ?? 0) < 1).sort((x, y) => (y.progress ?? 0) - (x.progress ?? 0))[0];

  return (
    <Screen ground="paper" background={p.surface} tabs refresh={pull}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <View aria-hidden style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: brand.ink, alignItems: 'center', justifyContent: 'center' }}>
          <T v="headline" color={brand.lime} style={{ fontFamily: font.heavy, fontSize: 14 }}>{initials(name)}</T>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="footnote" muted>{greeting()}</T>
          <T v="title" header numberOfLines={1} style={{ fontSize: 20, lineHeight: 25 }}>{name || ' '}</T>
        </View>
        <IconButton icon="notifications-outline" tone="paper" dot={unreadCount > 0 || needs.length > 0} label={`Notifications${unreadCount ? `, ${unreadCount} new` : ''}${needs.length ? `, ${needs.length} need you` : ''}`} onPress={() => router.push('/inbox')} />
      </View>

      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!d} />

      {a ? (
        <View style={{ gap: space[3] }}>
          {guide.away ? <View style={{ alignItems: 'flex-end', marginBottom: -4 }}><CurrencySwitch /></View> : null}
          <TenminaAccountCard account={a} rows={false} holder={name.toUpperCase()} display={cardInYours} />
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <Action title="Pay in" icon="add" lime onPress={() => router.push('/money')} />
            <Action title="Statement" icon="document-text-outline" onPress={() => router.push('/statement')} />
            <Action title="Set aside" icon="lock-closed-outline" onPress={() => router.push(a.fundable ? `/set-aside/${a.fundable}` : '/money')} />
          </View>
          {cardInYours ? <T v="footnote" muted>{`≈ is a guide at the rate of ${guide.rateDate}. Not a quote: your bank sets the final rate.`}</T> : null}
        </View>
      ) : null}

      {d ? (
        <View style={{ gap: space[3] }}>
          <View style={{ flexDirection: 'row', gap: space[3] }}>
            <HomeTile t={tiles[0]} currency={currency} top={top} />
            <HomeTile t={tiles[1]} currency={currency} top={top} />
          </View>
          <View style={{ flexDirection: 'row', gap: space[3] }}>
            <HomeTile t={tiles[2]} currency={currency} top={top} />
            <HomeTile t={tiles[3]} currency={currency} top={top} />
          </View>
        </View>
      ) : null}

      {going ? (
        <Pressable
          onPress={() => {
            haptic('tap');
            router.push(going.href as never);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${going.label}. ${Math.round((going.progress ?? 0) * 100)}% ${going.amountNote}. ${going.state}`}
          style={({ pressed }) => ({ backgroundColor: brand.paper, borderRadius: radius.lg, padding: space[4], gap: space[2], opacity: pressed ? 0.8 : 1 })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
            <T v="headline" numberOfLines={1} style={{ flex: 1 }}>{going.label}</T>
            <Ionicons name="arrow-forward" size={18} color={brand.ink} />
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: p.surface, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round((going.progress ?? 0) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: brand.cobalt }} />
          </View>
          <T v="footnote" muted numberOfLines={1}>{`${going.kind} · ${going.state}`}</T>
        </Pressable>
      ) : null}
    </Screen>
  );
}
