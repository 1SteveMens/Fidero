import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { router, type Href } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space, paper } from '@tenmina/tokens';
import { ArrowBox, Button, Chip, IconTile, Label, ListRow, NeedsYou, Panel, Pill, T, haptic, usePalette, type IconName } from '@tenmina/ui';
import { money, useGet, type ApiMoney } from '@tenmina/mobile';
import { splitTitle } from '@tenmina/shared';
import { iconFor, routeFor, type Home, type HomeItem } from '../lib';
import { useQuickApprove } from './QuickApprove';

/** GET /v1/home, shared by the tabs so each shows the same "Needs you" (F-35). */
export function useHome() {
  return useGet<Home>('/v1/home');
}

/** The one short line under a title: when it is due and the amount; the status sentence only when there is neither. */
export function detailOf(i: HomeItem): string {
  const short = [i.needs_action ? i.due_label : '', i.amount ? money(i.amount) : ''].filter(Boolean).join(' · ');
  return short || i.status_text;
}

/** A row's title and line (UX proposal 3): "Ward bill" over "Komfo Anokye Teaching Hospital · GH₵ 1,850", so a
 * title fits on one line and the payee is not repeated in it. `end` is the amount (or when it is due), kept whole
 * while the payee shortens; `detail` alone is the whole line for places that show one string. */
export function rowText(i: HomeItem): { title: string; detail: string; line: string; end?: string } {
  const s = splitTitle(i.title);
  const amount = i.amount ? money(i.amount) : '';
  const due = i.needs_action ? i.due_label : '';
  let line: string;
  let end: string | undefined;
  if (s.sub) {
    line = s.sub;
    end = amount || due || undefined;
  } else if (due || amount) {
    line = due || amount;
    end = due && amount ? amount : undefined;
  } else line = i.status_text;
  return { title: s.title, line, end, detail: [line, end].filter(Boolean).join(' · ') };
}

/** The verb for something that needs the client ("Approve", "Pay"); "Needs you" when the API names none. */
export const verbOf = (i: HomeItem) => (i.action && i.action !== 'Open' ? i.action : 'Needs you');

/** The gold verb chip. On a payment or a bill to approve it is a button that opens the approval sheet over the list
 * (UX proposal 4); elsewhere it is a label and the row opens. */
export function VerbChip({ item }: { item: HomeItem }) {
  const quick = useQuickApprove();
  if (!quick.canOpen(item)) return <Chip tone="gold" label={verbOf(item)} />;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        quick.open(item);
      }}
      accessibilityRole="button"
      accessibilityLabel={`Approve ${item.title} here`}
      hitSlop={10}
    >
      <Chip tone="gold" label={verbOf(item)} />
    </Pressable>
  );
}

/** A home item that needs the client: a white row with a gold border, and it opens. */
export function ActionRow({ item }: { item: HomeItem }) {
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        router.push(routeFor(item.link, item.title, item.status_text));
      }}
      accessibilityRole="button"
      accessibilityLabel={`${verbOf(item)}. ${item.title}. ${detailOf(item)}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], backgroundColor: paper.ground, borderWidth: 1.5, borderColor: brand.gold, borderRadius: radius.lg - 4, padding: space[3], opacity: pressed ? 0.85 : 1 })}
    >
      <IconTile name={iconFor(item.kind)} tone="gold" size={38} />
      <View style={{ flex: 1 }}>
        <T v="headline" color={brand.ink} numberOfLines={1} style={{ fontSize: 15 }}>{rowText(item).title}</T>
        <View style={{ flexDirection: 'row', minWidth: 0 }}>
          <T v="footnote" muted numberOfLines={1} style={{ flexShrink: 1 }}>{rowText(item).line}</T>
          {rowText(item).end ? <T v="footnote" muted numberOfLines={1} style={{ flexShrink: 0 }}>{` · ${rowText(item).end}`}</T> : null}
        </View>
      </View>
      <ArrowBox />
    </Pressable>
  );
}

/**
 * Everything that needs the client, most urgent first (the API ranks them): the first as the gold-bordered card,
 * a one-line count of what is urgent and what can wait, then the rest as rows with their verb ("Approve", "Pay"),
 * so gold stays the signal and not the page.
 */
export function NeedsYouList({ items, limit = 5 }: { items: HomeItem[]; limit?: number }) {
  const [all, setAll] = useState(false);
  if (!items.length) {
    return (
      <Panel tone="lime" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name="checkmark-circle" size={22} color={brand.ink} />
        <T v="headline" color={brand.ink} style={{ flex: 1 }}>Nothing needs you right now</T>
      </Panel>
    );
  }
  const [first, ...rest] = items;
  const shown = all ? rest : rest.slice(0, limit);
  const urgent = rest.filter((i) => i.urgency === 0).length;
  const summary = rest.length ? [urgent ? `${urgent} more urgent` : '', `${rest.length - urgent} can wait`].filter(Boolean).join(' · ') : '';
  return (
    <View style={{ gap: space[2] }}>
      <NeedsYou
        title={rowText(first).title}
        detail={rowText(first).detail}
        count={items.length}
        chip={first.action && first.action !== 'Open' ? first.action : undefined}
        onPress={() => router.push(routeFor(first.link, first.title, first.status_text))}
      />
      {shown.length ? (
        <View>
          {shown.map((i, n) => (
            <ListRow
              key={`${i.kind}-${i.id}`}
              icon={iconFor(i.kind)}
              iconTone="gold"
              title={rowText(i).title}
              detail={rowText(i).line}
              end={rowText(i).end}
              lines={1}
              trailing={<VerbChip item={i} />}
              onPress={() => router.push(routeFor(i.link, i.title, i.status_text))}
              last={n === shown.length - 1}
            />
          ))}
        </View>
      ) : null}
      {rest.length > limit ? (
        <Pressable
          onPress={() => setAll((a) => !a)}
          accessibilityRole="button"
          accessibilityLabel={all ? 'Show fewer' : `Show all ${items.length} that need you. ${summary}`}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, paddingHorizontal: space[1], opacity: pressed ? 0.6 : 1 })}
        >
          <T v="footnote" muted>{all ? '' : summary}</T>
          <T v="headline" color={brand.cobaltText} style={{ fontSize: 15 }}>{all ? 'Show fewer' : `Show all ${items.length}`}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Items in a plain list. One that needs the client carries a gold mark and comes first. */
export function ItemList({ items, empty }: { items: HomeItem[]; empty?: string }) {
  items = [...items.filter((i) => i.needs_action), ...items.filter((i) => !i.needs_action)];
  if (!items.length) return empty ? <T v="callout" muted>{empty}</T> : null;
  return (
    <View>
      {items.map((r, i) => (
        <ListRow
          key={`${r.kind}-${r.id}`}
          icon={iconFor(r.kind)}
          iconTone={r.needs_action ? 'gold' : 'cobalt'}
          title={rowText(r).title}
          detail={rowText(r).line}
          end={rowText(r).end}
          lines={1}
          trailing={r.needs_action ? <VerbChip item={r} /> : undefined}
          onPress={() => router.push(routeFor(r.link, r.title, r.status_text))}
          last={i === items.length - 1}
        />
      ))}
    </View>
  );
}

/** A tile that starts something new. */
export function StartTile({ icon, title, detail, tone, href, onPress }: { icon: IconName; title: string; detail: string; tone: 'lime' | 'cobalt' | 'surface'; href?: Href; onPress?: () => void }) {
  const p = usePalette();
  const bg = tone === 'lime' ? brand.lime : tone === 'cobalt' ? brand.cobalt : p.surface;
  const fg = tone === 'cobalt' ? brand.paper : tone === 'lime' ? brand.ink : p.text;
  const sub = tone === 'cobalt' ? brand.paper : tone === 'lime' ? '#3F5A1F' : p.textMuted;
  return (
    <Pressable
      onPress={() => {
        haptic('tap');
        if (onPress) onPress();
        else if (href) router.push(href);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
      style={({ pressed }) => ({ flex: 1, minHeight: 124, borderRadius: radius.lg, backgroundColor: bg, padding: space[3], justifyContent: 'space-between', opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name={icon} size={24} color={fg} />
      <View>
        <T v="headline" color={fg} style={{ fontSize: 15, lineHeight: 18 }}>{title}</T>
        <T v="footnote" color={sub} style={{ fontSize: 12 }}>{detail}</T>
      </View>
    </Pressable>
  );
}

/** Money figures in a row of small panels (held at the bank, waiting, available). */
export function Figures({ items, children }: { items: [string, ApiMoney | null | undefined][]; children?: ReactNode }) {
  // One card (prototype c-build): three figures to a row, anything under them (a stage bar) across the width.
  const cols = items.length === 4 ? 2 : Math.min(items.length, 3);
  return (
    <Panel style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] }}>
        {items.map(([label, m]) => (
          <View key={label} style={{ width: `${100 / cols}%`, paddingRight: space[2], gap: 2 }}>
            <T v="footnote" muted style={{ fontSize: 11.5 }}>{label}</T>
            <T v="headline" numberOfLines={1} style={{ fontSize: items.length > 2 ? 15.5 : 17 }}>{money(m)}</T>
          </View>
        ))}
      </View>
      {children}
    </Panel>
  );
}

/** Stages as short bars with their names under them (prototype ".steps"): deep lime done, cobalt now, grey to come. */
export function StageBar({ stages }: { stages: { name: string; state: 'done' | 'now' | 'later' }[] }) {
  const p = usePalette();
  const shown = stages.length > 6 ? stages.map((s) => ({ ...s, name: '' })) : stages;
  const now = stages.findIndex((s) => s.state === 'now');
  const done = stages.filter((s) => s.state === 'done').length;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`${done} of ${stages.length} done${now >= 0 ? `, now ${stages[now].name}` : ''}`}
      aria-valuemin={0}
      aria-valuemax={stages.length}
      aria-valuenow={done}
      style={{ flexDirection: 'row', gap: 6 }}
    >
      {shown.map((s, i) => (
        <View key={i} style={{ flex: 1, gap: 5 }}>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: s.state === 'done' ? brand.limeDeep : s.state === 'now' ? brand.cobalt : p.lineStrong }} />
          {s.name ? (
            <T v="footnote" numberOfLines={1} color={s.state === 'done' ? brand.limeDeep : s.state === 'now' ? p.text : p.textMuted} style={{ fontSize: 11.5, fontFamily: s.state === 'later' ? undefined : font.bold }}>
              {s.state === 'done' ? `\u2713 ${s.name}` : s.name}
            </T>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** A numbered square, or a lime one with a tick when done (prototype c-build stages). */
export function StageMark({ n, done }: { n: number; done: boolean }) {
  return (
    <View style={{ width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? brand.lime : paper.surface }}>
      {done ? <Ionicons name="checkmark" size={20} color={brand.ink} /> : <T v="headline" style={{ fontFamily: font.heavy }}>{String(n)}</T>}
    </View>
  );
}

/* ---------- Tab pieces from the prototype (03 6.1f) ---------- */

/** A tab's heading and the one line under it (".h1" and ".small.mut" in the prototype). */
export function TabTitle({ title, sub, trailing }: { title: string; sub: string; trailing?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[3] }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="largeTitle" header style={{ fontSize: 26, lineHeight: 32 }}>{title}</T>
        <T v="footnote" muted style={{ fontSize: 13 }}>{sub}</T>
      </View>
      {trailing}
    </View>
  );
}

/** The one thing in progress on a tab, as a grey panel: a chip, its name, where it is, and a chevron. */
export function Lead({ item }: { item: HomeItem }) {
  return (
    <Panel tone="ground" onPress={() => router.push(routeFor(item.link, item.title, item.status_text))} accessibilityLabel={`${item.needs_action ? verbOf(item) : 'In progress'}. ${item.title}. ${detailOf(item)}`} style={{ gap: space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Chip tone={item.needs_action ? 'gold' : 'cobalt'} label={item.needs_action ? [verbOf(item), item.due_label].filter(Boolean).join(' · ') : 'In progress'} />
        <Ionicons name="chevron-forward" size={16} color={paper.textMuted} />
      </View>
      <T v="title" style={{ fontSize: 19, lineHeight: 24 }}>{splitTitle(item.title).title}</T>
      {item.status_text ? <T v="footnote" muted>{item.amount ? `${money(item.amount)} · ${item.status_text}` : item.status_text}</T> : null}
    </Panel>
  );
}

/** A full-width lime action under the lead (".pill.lime", 50 high). */
export function WidePill({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <View style={{ flexDirection: 'row', height: 50 }}>
      <Pill title={title} icon="add" tone="lime" onPress={onPress} />
    </View>
  );
}

/**
 * A labelled list on white (".label" then ".list"): grey icon boxes, the title, amount and state, a gold chip with
 * the verb ("Approve", "Pay") on what needs the client, else a chevron. Shows `limit` rows, then "Show all".
 */
export function Group({ label, items, limit = 4, empty }: { label: string; items: HomeItem[]; limit?: number; empty?: string }) {
  const [all, setAll] = useState(false);
  if (!items.length && !empty) return null;
  const sorted = [...items.filter((i) => i.needs_action), ...items.filter((i) => !i.needs_action)]; // API order kept within each
  const shown = all ? sorted : sorted.slice(0, limit);
  return (
    <View>
      <Label style={{ marginBottom: space[1] }}>{label}</Label>
      {!items.length ? <T v="callout" muted style={{ paddingVertical: space[2] }}>{empty}</T> : null}
      {shown.map((r, i) => (
        <ListRow
          key={`${r.kind}-${r.id}`}
          icon={iconFor(r.kind)}
          iconTone="surface"
          title={rowText(r).title}
          detail={rowText(r).line}
          end={rowText(r).end}
          lines={1}
          trailing={r.needs_action ? <VerbChip item={r} /> : undefined}
          onPress={() => router.push(routeFor(r.link, r.title, r.status_text))}
          last={i === shown.length - 1 && sorted.length <= limit}
        />
      ))}
      {sorted.length > limit ? <Button title={all ? 'Show fewer' : `Show all ${sorted.length}`} variant="quiet" onPress={() => setAll((a) => !a)} /> : null}
    </View>
  );
}

/** A tile in "Everything we can do at home": a white icon box on grey, a name and one line. */
export function ServiceTile({ icon, title, detail, href }: { icon: IconName; title: string; detail: string; href: Href }) {
  return (
    <Panel onPress={() => router.push(href)} accessibilityLabel={`${title}. ${detail}`} style={{ flex: 1, minHeight: 112, padding: space[3], gap: space[2] }}>
      <IconTile name={icon} tone="paper" />
      <View>
        <T v="headline" style={{ fontSize: 14, lineHeight: 18 }}>{title}</T>
        <T v="footnote" muted style={{ fontSize: 11.5, lineHeight: 15 }}>{detail}</T>
      </View>
    </Panel>
  );
}
