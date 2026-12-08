import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { brand, font, radius, space } from '@tenmina/tokens';
import { Button, Chip, Label, Screen, T, usePalette } from '@tenmina/ui';
import { LoadState, ProblemBox, Section, day, initials, money, words, useAction, useGet, type ApiMoney } from '@tenmina/mobile';
import { openFile } from '../../components/files';
import { shortName } from '../../lib';

interface Line {
  at: string;
  type: string;
  id: string;
  institution: string;
  reference: string;
  description: string;
  amount: ApiMoney | null;
  status: string;
  route?: string;
  evidence_id?: string;
}

interface Statement {
  family_member: { id: string; full_name: string; relationship: string; address?: string };
  lines: Line[];
  totals: Record<string, ApiMoney | string | number> | null;
  held_at_bank: ApiMoney | null;
  note: string;
}

/** Colours for the split of the year's total: cobalt, lime, then a light cobalt. */
const SPLIT = [brand.cobalt, brand.lime, '#8FB0FF'];

/** "5,990" without the sign, for the split under the total. */
function bare(m: ApiMoney): string {
  return money(m).replace(/^[^\d−-]*/, '');
}

/**
 * Everything paid for one person (SCR-PTL-42, W-28, FR-FEE-007; UX proposal 12, 8 December 2026): the year's total
 * paid for them and where it went, each payment with its receipt, and the whole statement as a sealed PDF to share
 * with the family who share the cost (US-FEE-007 AC2). Every payment went straight to a school, hospital, insurer or
 * carer, never as cash (RUL-22).
 */
export default function MemberStatement() {
  const pal = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useGet<Statement>(`/v1/family-members/${id}/statement`);
  const pdf = useAction();
  const [all, setAll] = useState(false);
  const d = s.data;
  const year = new Date().getFullYear();
  const name = d ? shortName(d.family_member) : '';

  async function sharePdf() {
    const doc = await pdf.run<{ evidence: string; sha256: string }>('POST', `/v1/family-members/${id}/statement-pdfs`, {}, { idempotencyKey: `statement-${id}-${new Date().toISOString().slice(0, 16)}` });
    if (doc) openFile(doc.evidence, `${name}-${year}.pdf`, 'application/pdf');
  }

  const lines = d?.lines ?? [];
  const invoiceOf = (ref: string) => lines.find((l) => l.type === 'invoice' && l.reference === ref);
  const receiptOf = (pid: string) => lines.find((l) => l.type === 'receipt' && l.id === pid && l.evidence_id);
  const paid = lines.filter((l) => l.type === 'payment' && l.amount && new Date(l.at).getFullYear() === year).reverse();
  const currency = paid[0]?.amount?.currency ?? 'GHS';
  const same = paid.filter((l) => l.amount!.currency === currency);
  const sum = (ls: Line[]) => ({ amount: (ls.reduce((t, l) => t + Math.round(Number(l.amount!.amount) * 100), 0) / 100).toFixed(2), currency });
  const byPayee = Object.entries(
    same.reduce<Record<string, Line[]>>((acc, l) => {
      (acc[l.institution] ??= []).push(l);
      return acc;
    }, {}),
  ).sort((a, b) => Number(sum(b[1]).amount) - Number(sum(a[1]).amount));
  const receipts = paid.filter((l) => receiptOf(l.id)).length;
  const shown = all ? paid : paid.slice(0, 4);

  return (
    <Screen
      ground="paper"
      back
      footer={d ? <Button title={`Share ${name}'s ${year} as a PDF`} icon="share-outline" variant="dark" loading={pdf.busy} onPress={() => void sharePdf()} /> : undefined}
    >
      <LoadState loading={s.loading} problem={s.problem} onRetry={s.reload} hasData={!!d} />
      {d ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
              <T v="headline" style={{ fontFamily: font.heavy }}>{initials(d.family_member.full_name)}</T>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="title" header numberOfLines={1}>{d.family_member.full_name}</T>
              <T v="footnote" muted numberOfLines={1}>{[name !== d.family_member.full_name.split(' ')[0] ? name : words(d.family_member.relationship), d.family_member.address].filter(Boolean).join(' · ')}</T>
            </View>
          </View>

          <View style={{ borderRadius: radius.xl, backgroundColor: pal.surface, padding: space[4], gap: space[2] }}>
            <Label>{`Paid for ${name} in ${year}`}</Label>
            <T v="amount" style={{ fontSize: 34, lineHeight: 40 }}>{money(sum(same))}</T>
            {byPayee.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
                {byPayee.slice(0, 3).map(([who, ls], i) => (
                  <View key={who} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: SPLIT[i] }} />
                    <T v="footnote" style={{ fontFamily: font.bold }}>{`${who.replace(/\s*\(demo\)|\s*\(sample\)/, '')} ${bare(sum(ls))}`}</T>
                  </View>
                ))}
              </View>
            ) : null}
            <T v="footnote" muted>
              {paid.length ? `${paid.length} payment${paid.length === 1 ? '' : 's'} · ${receipts === paid.length ? 'every one with a receipt' : `${receipts} with a receipt so far`}` : `Nothing paid for ${name} yet this year.`}
            </T>
          </View>

          {paid.length ? (
            <View>
              {shown.map((l, i) => {
                const inv = invoiceOf(l.reference);
                const rec = receiptOf(l.id);
                return (
                  <Pressable
                    key={`${l.id}-${i}`}
                    onPress={() => (inv ? router.push(`/invoice/${inv.id}`) : undefined)}
                    disabled={!inv}
                    accessibilityRole={inv ? 'button' : undefined}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: pal.line }}
                  >
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <T v="headline" numberOfLines={1} style={{ fontSize: 15 }}>{inv?.description || 'Payment'}</T>
                      <T v="footnote" muted numberOfLines={1}>{`${day(l.at)} · ${l.institution}`}</T>
                    </View>
                    {rec ? (
                      <Pressable onPress={() => openFile(rec.evidence_id!, `Receipt ${l.reference}`)} accessibilityRole="button" accessibilityLabel={`Open the receipt for ${inv?.description ?? 'this payment'}`} hitSlop={8}>
                        <Chip tone="lime" label="Receipt" />
                      </Pressable>
                    ) : null}
                    <T v="headline" style={{ fontSize: 15 }}>{money(l.amount!)}</T>
                  </Pressable>
                );
              })}
              {paid.length > 4 ? <Button title={all ? 'Show fewer' : `See all ${paid.length}`} variant="quiet" onPress={() => setAll(!all)} /> : null}
            </View>
          ) : null}

          <Section title={`Full statement · ${lines.length} lines`}>
            <View>
              {[...lines].reverse().slice(0, all ? undefined : 6).map((l, i) => (
                <View key={`${l.type}-${l.id}-${i}`} style={{ paddingVertical: space[2], borderTopWidth: i ? 1 : 0, borderTopColor: pal.line, gap: 2 }}>
                  <View style={{ flexDirection: 'row', gap: space[2] }}>
                    <T v="callout" style={{ flex: 1 }}>{`${l.description} · ${l.institution}`}</T>
                    {l.amount ? <T v="callout" style={{ fontFamily: font.bold }}>{money(l.amount)}</T> : null}
                  </View>
                  <Label>{`${day(l.at)} · ${words(l.type)} · ${words(l.status)}${l.route ? ` · ${l.route === 'held_funds' ? 'paid by the bank' : 'paid by you'}` : ''}`}</Label>
                </View>
              ))}
            </View>
          </Section>
          {d.note ? <T v="footnote" muted>{d.note}</T> : null}
          <ProblemBox problem={pdf.problem} />
        </>
      ) : null}
    </Screen>
  );
}
