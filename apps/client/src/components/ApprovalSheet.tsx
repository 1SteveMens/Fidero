import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, holdToApproveMs, space, paper } from '@tenmina/tokens';
import { Button, Chip, HoldButton, MoneyBox, Panel, Pulse, Rise, Screen, T, Tick, haptic, usePalette, useReducedMotion, useScreenReader } from '@tenmina/ui';
import { Field, ProblemBox, SecondFactorInput, methodWords, money, useSecondFactor, type ApiMoney, type ApprovalMethod, type Problem } from '@tenmina/mobile';

/** Who approves, in order. Two different Tenmina staff, then the bank pays (RUL-05, RUL-11). */
const CHAIN = ['You', 'Staff 1', 'Staff 2', 'Bank pays'] as const;

export interface PayeeLine {
  name: string;
  last4?: string;
  bank?: string;
  place?: string;
  /** The bank's account-name check (FR-ESC-015). Red only when it does not match. */
  matched: boolean | null;
}

/**
 * One approval pattern for every payment (RUL-05, RUL-11, RUL-22; prototype c-approve): the amount, Where the
 * money goes (from the client's account, sent by the bank and not Tenmina, to the payee with the bank's name
 * check), the proof and who approves, then press and hold. When the hold completes the phone asks for Face
 * ID or a fingerprint and steps up with this phone's approval key
 * (FR-ACC-014); without one, the code shows instead: the authenticator's if the
 * client set one up, else a code sent by SMS (FR-ACC-015). Silence is never
 * approval: nothing moves until the client acts, and declining says why.
 *
 * `onApprove(code)` gets the authenticator code, or "" when Face ID or an SMS
 * code already stepped up; the API then uses that fresh step-up.
 */
export function ApprovalSheet({
  title,
  source,
  amount,
  description,
  payee,
  checks,
  blockers,
  onApprove,
  onDecline,
  approvedMessage,
  children,
  chain = CHAIN,
  after,
  from,
  bank = 'the bank',
}: {
  title: string;
  source: string;
  amount: ApiMoney;
  description?: string;
  payee: PayeeLine;
  checks: { label: string; detail?: string; ok: boolean }[];
  blockers: string[];
  onApprove: (code: string) => Promise<Problem | undefined>;
  onDecline?: (reason: string) => Promise<Problem | undefined>;
  approvedMessage: string;
  children?: ReactNode;
  chain?: readonly string[];
  /** What happens after the client approves; by default two staff, then the bank. */
  after?: { title: string; detail: string }[];
  /** Where the money comes from, for "Where the money goes", for example "Your account · Build at Kasoa". */
  from?: string;
  /** Who sends it: the partner bank by name, or "you" when the client pays an institution directly. */
  bank?: string;
}) {
  const screenReader = useScreenReader();
  const factor = useSecondFactor();
  const [method, setMethod] = useState<ApprovalMethod>('totp');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>();
  const [done, setDone] = useState<'approved' | 'declined'>();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');

  async function approve() {
    setBusy(true);
    setProblem(undefined);
    const f = await factor.confirm();
    if (!f.ok) {
      setBusy(false);
      haptic('warning');
      setProblem(f.problem);
      return;
    }
    const p = await onApprove(f.code);
    setBusy(false);
    if (p) {
      haptic('warning');
      setProblem(p);
      factor.reset();
      return;
    }
    haptic('success');
    setMethod(f.method);
    setDone('approved');
  }

  async function decline() {
    if (!onDecline) return;
    setBusy(true);
    const p = await onDecline(reason.trim());
    setBusy(false);
    if (p) {
      setProblem(p);
      return;
    }
    setDone('declined');
  }

  if (done === 'approved') return <Approved amount={amount} payee={payee} message={approvedMessage} after={after} how={methodWords(method, factor.label)} />;
  if (done === 'declined') {
    return (
      <Screen footer={<Button title="Done" onPress={() => router.back()} />}>
        <View style={{ paddingTop: space[7], gap: space[3] }}>
          <T v="display" header>Declined.</T>
          <T v="callout" muted>Nothing was paid. The money stays at the bank. Tenmina will contact you about what happens next.</T>
        </View>
      </Screen>
    );
  }

  const noMfa = factor.mode === 'none';
  const ready = blockers.length === 0;
  const matched = payee.matched !== false;
  const canApprove = ready && matched && factor.ready;
  const approvals = chain.length === CHAIN.length && chain.every((c, i) => c === CHAIN[i]) ? 'You, then 2 Tenmina staff, then the bank pays' : chain.join(', then ');

  return (
    <Screen
      back
      trailing={ready ? <Chip tone="gold" label="Needs you" /> : undefined}
      footer={
        declining ? (
          <>
            <Button title="Decline this payment" variant="danger" disabled={reason.trim().length < 5} loading={busy} onPress={() => void decline()} />
            <Button title="Back" variant="quiet" onPress={() => setDeclining(false)} />
          </>
        ) : (
          <>
            <HoldButton label="Approve" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!canApprove} loading={busy} onConfirm={() => void approve()} />
            <T v="footnote" muted style={{ textAlign: 'center' }}>
              {!ready || !matched ? 'Nothing moves until this is fixed' : factor.mode === 'biometric' ? `Then ${factor.label}. Nothing moves until you approve` : factor.ready ? 'Nothing moves until you approve' : 'Enter the code above, then hold to approve'}
            </T>
            {onDecline && ready ? <Button title="Something is wrong: decline" variant="quiet" onPress={() => setDeclining(true)} /> : null}
          </>
        )
      }
    >
      <View style={{ gap: 2 }}>
        <T v="callout" muted header style={{ fontFamily: font.semibold, fontSize: 15 }}>{title}</T>
        <T v="amount" numberOfLines={1} style={{ fontSize: money(amount).length > 14 ? 36 : 44, lineHeight: 52, letterSpacing: -1.4 }}>{money(amount)}</T>
        {description ? <T v="footnote" muted style={{ fontSize: 13 }}>{description}</T> : null}
        <T v="footnote" muted style={{ fontSize: 13 }}>{source}</T>
      </View>

      <MoneyBox
        from={from ?? 'Your Tenmina account'}
        to={payee.name}
        toDetail={[payee.place, payee.bank, payee.last4 ? `••• ${payee.last4}` : undefined].filter(Boolean).join(' · ')}
        bank={bank}
        nameMatched={payee.matched}
      />

      <View>
        {checks.length ? (
          <View style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1, borderBottomColor: paper.line }}>
            <T v="callout" muted style={{ width: 84 }}>Proof</T>
            <View style={{ flex: 1, gap: space[2] }}>
              {checks.map((c, i) => (
                <View key={`${c.label}-${i}`} accessible accessibilityLabel={`${c.ok ? 'Done' : 'Not done'}: ${c.label}${c.detail ? `, ${c.detail}` : ''}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
                  <Ionicons name={c.ok ? 'checkmark' : 'close'} size={16} color={c.ok ? brand.limeDeep : brand.red} style={{ marginTop: 2 }} />
                  <T v="callout" color={c.ok ? brand.limeDeep : brand.red} style={{ flex: 1, fontFamily: font.bold }}>{c.detail ? `${c.label} · ${c.detail}` : c.label}</T>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3] }}>
          <T v="callout" muted style={{ width: 84 }}>Approvals</T>
          <T v="callout" style={{ flex: 1, fontFamily: font.bold }}>{approvals}</T>
        </View>
      </View>

      {children}

      {!ready ? (
        <Panel tone="ground" style={{ borderWidth: 1.5, borderColor: brand.gold }}>
          <Chip tone="gold" label="Not ready for your approval" />
          {blockers.map((b) => (
            <T key={b} v="callout">{b}</T>
          ))}
        </Panel>
      ) : noMfa ? (
        <Panel tone="ground" style={{ borderWidth: 1.5, borderColor: brand.gold }}>
          <Chip tone="gold" label="Confirm your mobile number first" />
          <T v="callout">Every approval needs a second check: Face ID or a fingerprint on this phone, or a code we text you. Confirm your number to get the codes.</T>
          <Button title="Confirm your number" variant="primary" onPress={() => router.push('/account/phone')} />
        </Panel>
      ) : declining ? (
        <Field label="Why are you declining?" value={reason} onChange={setReason} multiline hint="Tenmina staff read this before anything else happens." />
      ) : (
        <SecondFactorInput factor={factor} />
      )}
      <ProblemBox problem={problem} />
    </Screen>
  );
}

/** After the client approves: what happens next, and that the money is still at the bank. */
function Approved({ amount, payee, message, after, how }: { amount: ApiMoney; payee: PayeeLine; message: string; after?: { title: string; detail: string }[]; how: string }) {
  const reduced = useReducedMotion();
  const pop = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [pop, reduced]);
  const p = usePalette();
  const next = after ?? [
    { title: 'Tenmina staff, first check', detail: 'Checking the conditions again' },
    { title: 'Tenmina staff, second check', detail: 'A different person checks again' },
    { title: 'The bank pays', detail: `${payee.name}${payee.last4 ? ` ••${payee.last4}` : ''}. The receipt comes here.` },
  ];
  const rows: { state: 'done' | 'now' | 'next'; title: string; detail: string }[] = [
    { state: 'done', title: 'You approved', detail: `Just now, with ${how}` },
    ...next.map((r, i) => ({ ...r, state: (i === 0 ? 'now' : 'next') as 'now' | 'next' })),
  ];
  return (
    <Screen footer={<Button title="Done" onPress={() => router.back()} />}>
      <View style={{ alignItems: 'center', paddingTop: space[6], gap: space[4] }}>
        <Animated.View style={{ transform: [{ scale: pop }], width: 84, height: 84, borderRadius: 42, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="checkmark" size={44} color={brand.ink} />
        </Animated.View>
        <T v="largeTitle" header style={{ textAlign: 'center' }}>{`You approved ${money(amount)}`}</T>
        <T v="callout" muted style={{ textAlign: 'center' }}>{message}</T>
      </View>
      <Rise delay={300}>
        <Panel>
          {rows.map((r, i) => (
            <View key={r.title} style={{ flexDirection: 'row', gap: space[3] }}>
              <View style={{ alignItems: 'center' }}>
                {r.state === 'done' ? (
                  <Tick size={30} />
                ) : r.state === 'now' ? (
                  <Pulse size={30} radius={9} color={brand.cobalt}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: brand.paper }} />
                  </Pulse>
                ) : (
                  <View style={{ width: 30, height: 30, borderRadius: 9, borderWidth: 2, borderColor: p.lineStrong }} />
                )}
                {i < rows.length - 1 ? <View style={{ width: 2, flex: 1, minHeight: 16, backgroundColor: r.state === 'done' ? brand.limeDeep : p.line }} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: i < rows.length - 1 ? space[4] : 0 }}>
                <T v="headline">{r.title}</T>
                <T v="footnote" muted>{r.detail}</T>
              </View>
            </View>
          ))}
        </Panel>
      </Rise>
    </Screen>
  );
}
