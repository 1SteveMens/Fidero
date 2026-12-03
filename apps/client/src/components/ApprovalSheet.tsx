import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, holdToApproveMs, radius, space, paper } from '@tenmina/tokens';
import { Button, HoldButton, Label, Panel, Pulse, Rise, Screen, T, Tick, haptic, usePalette, useReducedMotion, useScreenReader } from '@tenmina/ui';
import { Field, ProblemBox, SecondFactorInput, initials, methodWords, money, useSecondFactor, type ApiMoney, type ApprovalMethod, type Problem } from '@tenmina/mobile';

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
 * One approval pattern for every payment (RUL-05, RUL-11, RUL-22): the amount
 * and exactly who is paid on a ticket, every condition ticked, the approval
 * chain, then press and hold. When the hold completes the phone asks for Face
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

  return (
    <Screen
     
      title={title}
      eyebrow="You approve first"
      footer={
        declining ? (
          <>
            <Button title="Decline this payment" variant="danger" disabled={reason.trim().length < 5} loading={busy} onPress={() => void decline()} />
            <Button title="Back" variant="quiet" onPress={() => setDeclining(false)} />
          </>
        ) : (
          <>
            <HoldButton label="Approve" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!canApprove} loading={busy} onConfirm={() => void approve()} />
            <Label style={{ textAlign: 'center' }}>Nothing moves until you approve</Label>
            {onDecline && ready ? <Button title="Something is wrong: decline" variant="danger" onPress={() => setDeclining(true)} /> : null}
          </>
        )
      }
    >
      <Rise delay={60}>
        <Ticket
          top={
            <>
              <Label color={brand.ink}>{source}</Label>
              <T v="amount" color={brand.ink} style={{ fontSize: 38, lineHeight: 44 }}>{money(amount)}</T>
              {description ? <T v="callout" color={brand.ink}>{description}</T> : null}
            </>
          }
          bottom={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: brand.cobaltTint, alignItems: 'center', justifyContent: 'center' }}>
                <T v="headline" color={brand.cobaltText}>{initials(payee.name)}</T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="headline" color={brand.ink}>{payee.name}</T>
                <Label color={matched ? brand.ink : brand.red}>
                  {[payee.place, payee.bank, payee.last4 ? `••${payee.last4}` : undefined, payee.matched === null ? 'name check pending' : matched ? 'name matched' : 'name not matched']
                    .filter(Boolean)
                    .join(' · ')}
                </Label>
              </View>
              {payee.matched === null ? null : <Tick ok={matched} size={26} />}
            </View>
          }
        />
      </Rise>

      {checks.length ? (
        <Rise delay={160}>
          <Panel style={{ paddingVertical: space[2], gap: 0 }}>
            {checks.map((c, i) => (
              <View key={`${c.label}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderBottomWidth: i < checks.length - 1 ? 1 : 0, borderBottomColor: paper.line }}>
                <Tick ok={c.ok} />
                <T v="callout" style={{ flex: 1 }}>{c.label}</T>
                {c.detail ? <Label>{c.detail}</Label> : null}
              </View>
            ))}
          </Panel>
        </Rise>
      ) : null}

      {children}

      <Rise delay={260}>
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`You approve first. Then ${chain.slice(1).join(', then ')}.`}>
          {chain.map((c, i) => (
            <View key={c} style={{ flex: 1, gap: 6 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: i === 0 ? brand.cobalt : paper.line }} />
              <Label color={i === 0 ? brand.cobaltText : undefined}>{i === 0 ? 'You · now' : c}</Label>
            </View>
          ))}
        </View>
      </Rise>

      {!ready ? (
        <Panel style={{ borderWidth: 2, borderColor: brand.orange, backgroundColor: 'transparent' }}>
          <Label color={brand.goldText}>Not ready for your approval</Label>
          {blockers.map((b) => (
            <T key={b} v="callout">{b}</T>
          ))}
        </Panel>
      ) : noMfa ? (
        <Panel style={{ borderWidth: 2, borderColor: brand.orange, backgroundColor: 'transparent' }}>
          <Label color={brand.goldText}>Confirm your mobile number first</Label>
          <T v="callout">Every approval needs a second check: Face ID or a fingerprint on this phone, or a code we text you. Confirm your number to get the codes.</T>
          <Button title="Confirm your number" variant="dark" onPress={() => router.push('/account/phone')} />
        </Panel>
      ) : declining ? (
        <Field label="Why are you declining?" value={reason} onChange={setReason} multiline hint="Tenmina staff read this before anything else happens." />
      ) : (
        <Rise delay={340}>
          <SecondFactorInput factor={factor} />
        </Rise>
      )}
      <ProblemBox problem={problem} />
    </Screen>
  );
}

/** The amount above a tear line, who gets paid below. Used only where money is about to move. */
function Ticket({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  const [tear, setTear] = useState<number>();
  return (
    <View style={{ backgroundColor: brand.paper, borderRadius: radius.xl, borderWidth: 1, borderColor: paper.line, overflow: 'hidden' }}>
      <View onLayout={(e) => setTear(e.nativeEvent.layout.height)} style={{ padding: space[5], paddingBottom: space[4], gap: 4 }}>
        {top}
      </View>
      <View style={{ marginHorizontal: space[4], borderTopWidth: 2, borderStyle: 'dashed', borderColor: paper.lineStrong }} />
      <View style={{ padding: space[5], paddingTop: space[4] }}>{bottom}</View>
      {tear !== undefined ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', left: -11, top: tear - 10, width: 22, height: 22, borderRadius: 11, backgroundColor: paper.ground, borderWidth: 1, borderColor: paper.line }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: -11, top: tear - 10, width: 22, height: 22, borderRadius: 11, backgroundColor: paper.ground, borderWidth: 1, borderColor: paper.line }} />
        </>
      ) : null}
    </View>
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
        <Animated.View style={{ transform: [{ scale: pop }], width: 104, height: 104, borderRadius: 52, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="checkmark" size={56} color={brand.ink} />
        </Animated.View>
        <T v="display" header style={{ textAlign: 'center' }}>Your approval is in.</T>
        <T v="callout" muted style={{ textAlign: 'center' }}>{`${money(amount)}. ${message}`}</T>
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
