import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { brand, space } from '@tenmina/tokens';
import { ListRow, Panel, Rise, Screen, T } from '@tenmina/ui';
import { LoadState, ProblemBox, money, useAction, useGet, type ApiMoney } from '@tenmina/mobile';
import { openFile } from '../components/files';

/** One currency of one month (GET /v1/account/statements). */
interface MonthCurrency {
  currency: string;
  opening: ApiMoney;
  money_in: ApiMoney;
  money_out: ApiMoney;
  closing: ApiMoney;
}

interface Month {
  month: string;
  label: string;
  complete: boolean;
  currencies: MonthCurrency[];
  lines: number;
  pdf: { evidence_id: string; sha256: string; issued_at: string } | null;
}

interface Statements {
  account: { reference: string; holder: string; bank: string };
  months: Month[];
}

/**
 * Statements (SCR-PTL-59, FR-ESC-014; founder, 9 December 2026): one PDF a month, newest first, never the full list of
 * lines. Each row shows the month's closing balance and what went in and out. Tapping it opens the month's statement:
 * a closed month's PDF is made once and kept, so the same file opens every time; the month in progress is made fresh
 * to today. Only what the bank has confirmed is on it.
 */
export default function Statement() {
  const q = useGet<Statements>('/v1/account/statements');
  const pdf = useAction();
  const [opening, setOpening] = useState<string | null>(null);

  async function open(m: Month) {
    setOpening(m.month);
    const doc = m.pdf ?? (await pdf.run<{ evidence_id: string }>('POST', `/v1/account/statements/${m.month}/pdf`, {}, { idempotencyKey: `statement-${m.month}-${new Date().toISOString().slice(0, 16)}` }));
    setOpening(null);
    if (doc) openFile(doc.evidence_id, `Statement ${m.label}.pdf`, 'application/pdf');
  }

  const months = q.data?.months ?? [];
  return (
    <Screen ground="paper" back eyebrow="Your Tenmina account">
      <T v="title" header>Statement</T>
      <T v="callout" muted>One PDF for each month, with only what the bank has confirmed. Tap a month to open it.</T>
      <LoadState loading={q.loading} problem={q.problem?.status === 404 ? undefined : q.problem} onRetry={q.reload} hasData={!!q.data} />
      {q.problem?.status === 404 ? (
        <Panel>
          <T v="headline">No account yet</T>
          <T v="callout" muted>Your statement starts when the bank opens your Tenmina account.</T>
        </Panel>
      ) : null}
      {q.data && !months.length ? <T v="callout" muted>Nothing yet. Your first statement shows here once the bank confirms money in.</T> : null}
      {pdf.problem ? <ProblemBox problem={pdf.problem} /> : null}
      {months.length ? (
        <Rise>
          <Panel>
            {months.map((m, i) => {
              const main = m.currencies[0];
              const others = m.currencies.slice(1).map((c) => money(c.closing)).join(' · ');
              const detail = [
                m.complete ? null : 'So far this month',
                main ? `In ${money(main.money_in)} · out ${money(main.money_out)}` : 'No money moved',
                `${m.lines} ${m.lines === 1 ? 'line' : 'lines'}`,
              ].filter(Boolean).join(' · ');
              return (
                <ListRow
                  key={m.month}
                  icon="document-text-outline"
                  iconTone={m.complete ? 'surface' : 'cobalt'}
                  title={m.label}
                  detail={others ? `${detail} · also ${others}` : detail}
                  onPress={() => open(m)}
                  last={i === months.length - 1}
                  trailing={
                    opening === m.month ? (
                      <ActivityIndicator color={brand.cobalt} />
                    ) : (
                      <View style={{ alignItems: 'flex-end', gap: 1 }}>
                        <T v="headline" style={{ fontSize: 15 }}>{main ? money(main.closing) : '–'}</T>
                        <T v="footnote" muted>PDF</T>
                      </View>
                    )
                  }
                />
              );
            })}
          </Panel>
        </Rise>
      ) : null}
      {q.data ? (
        <T v="footnote" muted style={{ marginTop: space[2] }}>
          {q.data.account.holder} · {q.data.account.reference} · held at {q.data.account.bank.replace(/\s*\[TO VERIFY\]/, '')}. Each PDF carries a fingerprint so anyone can check it has not been changed.
        </T>
      ) : null}
    </Screen>
  );
}
