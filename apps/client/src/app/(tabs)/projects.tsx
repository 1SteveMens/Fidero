import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Label, Rise, Screen, Segmented, T } from '@tenmina/ui';
import { LoadState, usePullToRefresh } from '@tenmina/mobile';
import { Group, Lead, ServiceTile, TabTitle, WidePill, useHome } from '../../components/rows';

/**
 * Errands and events, the projects-and-errands tab (03 2.3a; prototype c-errands; UX proposal 10): named for both and
 * split in two, with All, Errands and Events to choose. The errand in progress, "Start an errand", events (a funeral,
 * a naming ceremony), errands, then project funds and disputes, then everything Tenmina can do at home. Every line
 * pays only checked institutions, suppliers and professionals. Never cash to a person (RUL-22).
 */
export default function Errands() {
  const pull = usePullToRefresh();
  const home = useHome();
  const [show, setShow] = useState<'all' | 'errands' | 'events'>('all');
  const items = home.data?.items ?? [];
  const errands = items.filter((i) => i.kind === 'errand');
  const events = items.filter((i) => i.line === 'evt');
  const lead = errands.find((i) => i.needs_action) ?? errands[0];
  const showErrands = show !== 'events';
  const showEvents = show !== 'errands';

  return (
    <Screen ground="paper" tabs refresh={pull}>
      <TabTitle title="Errands and events" sub="Paperwork, tasks and family events at home, with proof at every step." />
      <LoadState loading={home.loading} problem={home.problem} onRetry={home.reload} hasData={!!home.data} />
      {home.data ? (
        <>
          <Segmented
            label="Show"
            value={show}
            onChange={setShow}
            options={[
              { key: 'all', label: `All · ${errands.length + events.length}` },
              { key: 'errands', label: `Errands · ${errands.length}` },
              { key: 'events', label: `Events · ${events.length}` },
            ]}
          />
          {showErrands ? (
            <Rise style={{ gap: space[3] }}>
              {lead ? <Lead item={lead} /> : null}
              <WidePill title="Start an errand" onPress={() => router.push('/errand/new')} />
            </Rise>
          ) : (
            <WidePill title="Plan an event" onPress={() => router.push('/event/new')} />
          )}
          {showEvents ? <Group label="Events" items={events} empty={show === 'events' ? 'No events yet. A funeral, a wedding or a naming ceremony, paid to each supplier on proof.' : undefined} /> : null}
          {showErrands ? <Group label="Errands" items={errands.filter((i) => i !== lead)} /> : null}
          {show === 'all' ? (
            <>
              <Group label="Project funds" items={items.filter((i) => i.line === 'funds')} />
              <Group label="Disputes" items={items.filter((i) => i.line === 'disputes')} />
            </>
          ) : null}
          <View style={{ gap: space[2] }}>
            <Label>Everything we can do at home</Label>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <ServiceTile icon="location-outline" title="Check land" detail="Before you buy" href="/order" />
              <ServiceTile icon="home-outline" title="Build in stages" detail="Pay each stage on proof" href={{ pathname: '/project/new', params: { type: 'construction' } }} />
            </View>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <ServiceTile icon="key-outline" title="Manage a house" detail="Rent, repairs, visits" href="/managed/new" />
              <ServiceTile icon="cash-outline" title="Project funds" detail="Released against invoices" href={{ pathname: '/project/new', params: { type: 'funds' } }} />
            </View>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <ServiceTile icon="document-text-outline" title="School and hospital" detail="Paid to them directly" href="/family" />
              <ServiceTile icon="heart-outline" title="Care visits" detail="Someone checks on them" href="/family" />
            </View>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <ServiceTile icon="gift-outline" title="Events" detail="Funerals, weddings, birthdays" href="/event/new" />
              <ServiceTile icon="briefcase-outline" title="Paperwork" detail="Certificates, cards, records" href="/errand/new" />
            </View>
          </View>
          <T v="footnote" muted style={{ lineHeight: 18 }}>Every line pays only checked institutions, suppliers and professionals. Never cash to a person.</T>
        </>
      ) : null}
    </Screen>
  );
}
