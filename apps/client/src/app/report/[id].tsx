import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space, paper, verdict } from '@tenmina/tokens';
import { Button, Label, Panel, Rise, Screen, T } from '@tenmina/ui';
import { LoadState, day, shortHash, useGet, words } from '@tenmina/mobile';

interface Report {
  id: string;
  reference: string;
  case: string;
  case_reference: string;
  version: number;
  status: string;
  overall_verdict: 'green' | 'amber' | 'red' | null;
  released_at: string | null;
  pdf_sha256: string;
  supersedes: string | null;
  correction_reason: string;
  conditions: { id: string; position: number; text: string; responsible: string; closing_evidence: string }[];
}

const WORD = { green: 'Green', amber: 'Amber', red: 'Red' } as const;
const HEAD = {
  green: 'Nothing found that should stop you.',
  amber: 'You can go ahead only after the conditions below are met.',
  red: 'Do not pay. We found something serious.',
} as const;

/** Report viewer (SCR-PTL-14, W-08): the verdict with icon and word, what must happen first, and the sealed PDF. */
export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useGet<Report>(`/v1/reports/${id}`);
  const d = r.data;
  const v = d?.overall_verdict ?? null;
  const tone = v === 'green' ? 'lime' : v === 'amber' ? 'amber' : 'red';
  const mark = v === 'green' ? 'checkmark' : v === 'amber' ? 'alert' : 'close';

  // The sealed PDF opens in the app's reader through a short-lived signed link (FR-RPT-007, FR-EVD-003).
  const openPdf = () => router.push({ pathname: '/file/[id]', params: { id, from: 'report', name: d ? `Report ${d.reference}` : 'Report', type: 'application/pdf' } });

  return (
    <Screen
     
      back
      title={d ? `Report ${d.reference}` : 'Report'}
      trailing={d ? <Label>{`V${d.version}`}</Label> : undefined}
      footer={d ? <Button title="Read the PDF" icon="document-outline" variant="dark" onPress={openPdf} /> : undefined}
    >
      <LoadState loading={r.loading} problem={r.problem} onRetry={r.reload} hasData={!!d} />
      {d && v ? (
        <>
          <Rise delay={60}>
            <Panel tone={tone}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <T v="display" color={brand.ink} style={{ fontSize: 46, lineHeight: 50 }}>{WORD[v]}</T>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: paper.ground, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={mark} size={26} color={tone === 'lime' ? brand.limeDeep : tone === 'amber' ? verdict.amber.text : brand.red} />
                </View>
              </View>
              <T v="headline" color={brand.ink} style={{ fontSize: 18, lineHeight: 23 }}>{HEAD[v]}</T>
              <Label color={brand.ink}>{`Released ${day(d.released_at)} · case ${d.case_reference}`}</Label>
            </Panel>
          </Rise>
          {d.correction_reason ? (
            <Panel>
              <Label>Corrected version</Label>
              <T v="callout">{d.correction_reason}</T>
            </Panel>
          ) : null}
          {d.conditions.length ? (
            <Rise delay={140}>
              <Panel style={{ gap: 0, paddingVertical: space[2] }}>
                <Label style={{ paddingVertical: space[2] }}>Must happen before you pay</Label>
                {d.conditions.map((c, i) => (
                  <View key={c.id} style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderTopWidth: 1, borderTopColor: paper.line }}>
                    <View style={{ width: 22, height: 22, borderRadius: 7, backgroundColor: brand.paper, alignItems: 'center', justifyContent: 'center' }}>
                      <T v="footnote" color={brand.ink} style={{ fontFamily: font.heavy }}>{String(i + 1)}</T>
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="callout">{c.text}</T>
                      <T v="footnote" muted>{`${words(c.responsible)} · closed by: ${c.closing_evidence}`}</T>
                    </View>
                  </View>
                ))}
              </Panel>
            </Rise>
          ) : null}
          <Rise delay={220}>
            <View style={{ flexDirection: 'row', gap: space[3], borderRadius: radius.lg, borderWidth: 1, borderColor: paper.line, padding: space[4] }}>
              <Ionicons name="lock-closed" size={18} color={brand.limeDeep} />
              <View style={{ flex: 1, gap: space[2] }}>
                <T v="mono">{`Sealed · ${shortHash(d.pdf_sha256)}`}</T>
                <T v="footnote" muted>If anyone changes the PDF, this fingerprint will not match. Anyone you share it with can check it on the Tenmina website.</T>
              </View>
            </View>
          </Rise>
          <Button title="Back to the case" variant="quiet" onPress={() => router.push(`/case/${d.case}`)} />
        </>
      ) : null}
    </Screen>
  );
}
