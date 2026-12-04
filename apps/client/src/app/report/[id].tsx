import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space, paper } from '@tenmina/tokens';
import { Button, Label, Panel, Rise, Screen, T, VerdictChip } from '@tenmina/ui';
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

const HEAD_SHORT = { green: 'no problems found', amber: 'conditions first', red: 'do not pay' } as const;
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

  // The sealed PDF opens in the app's reader through a short-lived signed link (FR-RPT-007, FR-EVD-003).
  const openPdf = () => router.push({ pathname: '/file/[id]', params: { id, from: 'report', name: d ? `Report ${d.reference}` : 'Report', type: 'application/pdf' } });

  return (
    <Screen
      back
      title={d ? `Report ${d.reference}` : 'Report'}
      eyebrow={d ? `Version ${d.version}${d.released_at ? ` · released ${day(d.released_at)}` : ''} · case ${d.case_reference}` : undefined}
      footer={d ? <Button title="Open the signed report file" icon="document-outline" variant="soft" onPress={openPdf} /> : undefined}
    >
      <LoadState loading={r.loading} problem={r.problem} onRetry={r.reload} hasData={!!d} />
      {d && v ? (
        <>
          <Rise delay={60}>
            <Panel style={{ gap: space[2] }}>
              <VerdictChip verdict={v} suffix={`· ${HEAD_SHORT[v]}`} />
              <T v="callout" style={{ lineHeight: 21 }}>{HEAD[v]}</T>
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
              <View>
                <Label style={{ paddingBottom: space[1] }}>Must happen before you pay</Label>
                {d.conditions.map((c, i) => (
                  <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: paper.line }}>
                    <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: paper.surface, alignItems: 'center', justifyContent: 'center' }}>
                      <T v="headline" style={{ fontFamily: font.heavy }}>{String(i + 1)}</T>
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="headline" style={{ fontSize: 15 }}>{c.text}</T>
                      <T v="footnote" muted>{`${words(c.responsible)} · closed by: ${c.closing_evidence}`}</T>
                    </View>
                  </View>
                ))}
              </View>
            </Rise>
          ) : null}
          <Rise delay={220}>
            <View style={{ flexDirection: 'row', gap: space[3], borderRadius: radius.lg, backgroundColor: paper.surface, padding: space[4] }}>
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
