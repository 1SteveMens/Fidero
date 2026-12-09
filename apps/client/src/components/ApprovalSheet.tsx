import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, holdToApproveMs, space, paper } from '@tenmina/tokens';
import { Button, Chip, HoldButton, MoneyBox, Panel, Rise, Screen, StepTrail, T, haptic, useReducedMotion, useScreenReader } from '@tenmina/ui';
import { FactorStep, useGuide, Field, ProblemBox, biometricSupport, localApprovalKey, methodWords, money, useHoldThenFactor, useSecondFactor, useSession, type ApiMoney, type ApprovalMethod, type Problem } from '@tenmina/mobile';
import { splitTitle } from '@tenmina/shared';
import { EnrolBiometric } from './EnrolBiometric';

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
 * One approval pattern for every payment (RUL-05, RUL-11, RUL-22; prototype c-approve; UX proposals 1, 2 and 6):
 * a plain name and the amount, with references under "Details"; Where the money goes (from the client's account,
 * sent by the bank and not Tenmina, to the payee with the bank's name check); the proof and who approves; then one
 * hold. After the hold the phone asks for Face ID or a fingerprint and steps up with this phone's approval key
 * (FR-ACC-014); without one the hold texts a code at once and the phone fills it in, or the authenticator's six
 * boxes show (FR-ACC-015). Silence is never approval: nothing moves until the client acts, and declining says why.
 * After an approval by code, a phone that can use Face ID offers to turn it on.
 *
 * `onApprove(code)` gets the authenticator code, or "" when Face ID or an SMS
 * code already stepped up; the API then uses that fresh step-up.
 */
export function ApprovalSheet({
  title,
  name,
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
  /** The payment's own name, split into a short title and one line ("Ward bill" over the hospital). Shown instead
   * of `title` when given. */
  name?: string;
  /** References and dates, under "Details". */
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
  const [problem, setProblem] = useState<Problem>();
  const [done, setDone] = useState<'approved' | 'declined'>();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState(false);
  const guide = useGuide();
  // Cedis stay large (the payee is paid in them); your currency is a small guide beneath, if you chose it (proposal 7).
  const approx = guide.show === 'away' ? guide.approx(amount) : null;
  const [declineBusy, setDeclineBusy] = useState(false);
  const hold = useHoldThenFactor(factor, async (f) => {
    const p = await onApprove(f.code);
    if (p) {
      haptic('warning');
      return p;
    }
    haptic('success');
    setMethod(f.method);
    setDone('approved');
    return undefined;
  });
  const busy = hold.busy || declineBusy;

  async function decline() {
    if (!onDecline) return;
    setDeclineBusy(true);
    const p = await onDecline(reason.trim());
    setDeclineBusy(false);
    if (p) {
      setProblem(p);
      return;
    }
    setDone('declined');
  }

  if (done === 'approved') return <Approved amount={amount} payee={payee} message={approvedMessage} after={after} how={methodWords(method, factor.label)} byCode={method !== 'device_biometric'} />;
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
  const canApprove = ready && matched && hold.canHold && !hold.held;
  const approvals = chain.length === CHAIN.length && chain.every((c, i) => c === CHAIN[i]) ? 'You, then 2 staff, then the bank' : chain.join(', then ');
  const split = name ? splitTitle(name) : null;
  const heading = split?.title ?? title;
  const line = split ? split.sub : description;
  const shown = problem ?? hold.problem;

  return (
    <Screen
      back
      footer={
        declining ? (
          <>
            <Button title="Decline this payment" variant="danger" disabled={reason.trim().length < 5} loading={busy} onPress={() => void decline()} />
            <Button title="Back" variant="quiet" onPress={() => setDeclining(false)} />
          </>
        ) : (
          <>
            {hold.held ? null : <HoldButton label="Approve" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!canApprove} loading={busy} onConfirm={hold.onHold} />}
            {hold.held ? null : (
              <T v="footnote" muted style={{ textAlign: 'center' }}>
                {!ready || !matched ? 'Nothing moves until this is fixed' : hold.then || 'Nothing moves until you approve'}
              </T>
            )}
            {onDecline && ready && !hold.held ? <Button title="Something is wrong" variant="quiet" onPress={() => setDeclining(true)} /> : null}
          </>
        )
      }
    >
      <View style={{ gap: 2, alignItems: 'flex-start' }}>
        {ready ? <Chip tone="gold" label="Approve" /> : null}
        <T v="callout" muted header style={{ fontFamily: font.semibold, fontSize: 15, marginTop: ready ? space[2] : 0 }}>{heading}</T>
        <T v="amount" numberOfLines={1} style={{ fontSize: money(amount).length > 14 ? 36 : 44, lineHeight: 52, letterSpacing: -1.4 }}>{money(amount)}</T>
        {approx ? <T v="callout" muted style={{ fontFamily: font.semibold }}>{approx}</T> : null}
        <Pressable onPress={() => setDetails(!details)} accessibilityRole="button" accessibilityState={{ expanded: details }} accessibilityLabel={`${line ? `${line}. ` : ''}${details ? 'Hide details' : 'Details'}`} hitSlop={8} style={{ minHeight: 32, justifyContent: 'center' }}>
          <T v="footnote" muted style={{ fontSize: 13 }}>
            {line ? `${line} · ` : ''}
            <T v="footnote" color={brand.cobaltText} style={{ fontSize: 13, fontFamily: font.bold }}>{details ? 'Hide details' : 'Details'}</T>
          </T>
        </Pressable>
        {details ? <T v="footnote" muted style={{ fontSize: 13 }}>{source}</T> : null}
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
        <FactorStep factor={factor} held={hold.held} onCancel={hold.cancel} />
      )}
      <ProblemBox problem={shown} />
    </Screen>
  );
}

/** After the client approves: what happens next, and that the money is still at the bank. */
function Approved({ amount, payee, message, after, how, byCode }: { amount: ApiMoney; payee: PayeeLine; message: string; after?: { title: string; detail: string }[]; how: string; byCode: boolean }) {
  const reduced = useReducedMotion();
  const offer = useFaceIdOffer(byCode);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const pop = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [pop, reduced]);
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
          <StepTrail steps={rows.map((r, i) => ({ id: String(i), title: r.title, detail: r.detail, state: r.state === 'done' ? 'done' : r.state === 'now' ? 'current' : 'upcoming' }))} />
        </Panel>
      </Rise>
      {offer && !enrolled ? (
        <Panel>
          <T v="headline">{`Approve faster next time with ${offer}`}</T>
          {enrolling ? (
            <EnrolBiometric onDone={() => setEnrolled(true)} onSkip={() => setEnrolling(false)} />
          ) : (
            <>
              <T v="footnote" muted>{`One hold, then ${offer}. No code to wait for.`}</T>
              <Button title={`Turn on ${offer}`} variant="dark" onPress={() => setEnrolling(true)} />
            </>
          )}
        </Panel>
      ) : null}
      {enrolled ? <T v="callout" style={{ textAlign: 'center' }}>{`${offer} is on for approvals on this phone.`}</T> : null}
    </Screen>
  );
}

/**
 * UX proposal 6: after an approval by code, a phone that can use Face ID or a fingerprint but has no approval key
 * yet offers to turn it on (FR-ACC-014). Returns the name to show ("Face ID"), or null when there is nothing to
 * offer.
 */
function useFaceIdOffer(byCode: boolean): string | null {
  const { me } = useSession();
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    if (!byCode || !me || Platform.OS === 'web') return;
    let live = true;
    void Promise.all([biometricSupport(), localApprovalKey(me.id)]).then(([support, key]) => {
      if (live && support.available && !key) setLabel(support.label);
    });
    return () => {
      live = false;
    };
  }, [byCode, me]);
  return label;
}
