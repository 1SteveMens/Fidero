import { router } from 'expo-router';
import { brand, holdToApproveMs } from '@tenmina/tokens';
import { Button, HoldButton, Label, Panel, T, haptic, useScreenReader } from '@tenmina/ui';
import { FactorStep, ProblemBox, money, toProblem, useHoldThenFactor, useSecondFactor, type ApiMoney } from '@tenmina/mobile';

/**
 * A smaller approval on a gold-edged panel, for screens that list several payments
 * (event vendors, repair quotes). Same rule as the full sheet: one hold, then Face
 * ID or a fingerprint (FR-ACC-014), or where this phone has no approval key a
 * code by SMS that the phone fills in, or the authenticator code (FR-ACC-015).
 * The step-up runs first (6.3), then the action.
 */
export function InlineApproval({ title, amount, payee, note, onApprove, onDone }: { title: string; amount: ApiMoney; payee: string; note?: string; onApprove: () => Promise<unknown>; onDone: () => void }) {
  const factor = useSecondFactor();
  const screenReader = useScreenReader();
  const hold = useHoldThenFactor(
    factor,
    async () => {
      try {
        await onApprove();
        haptic('success');
        onDone();
        return undefined;
      } catch (e) {
        return toProblem(e);
      }
    },
    { stepUp: true },
  );

  return (
    // Needs you: a white card with the gold edge (prototype c-event-approve).
    <Panel tone="gold">
      <Label color={brand.goldText}>Needs you · you approve first</Label>
      <T v="headline">{title}</T>
      <T v="amount" style={{ fontSize: 30, lineHeight: 36 }}>{money(amount)}</T>
      <T v="footnote" muted>{`To ${payee}, a verified payee. Then two Tenmina staff approve and the bank pays.${note ? ` ${note}` : ''}`}</T>
      {factor.mode === 'none' ? (
        <Button title="Confirm your mobile number first" onPress={() => router.push('/account/phone')} />
      ) : (
        <>
          <FactorStep factor={factor} held={hold.held} onCancel={hold.cancel} />
          {factor.mode !== 'paused' && !hold.held ? (
            <>
              <HoldButton label="Approve" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!hold.canHold} loading={hold.busy} onConfirm={hold.onHold} />
              {hold.then ? <T v="footnote" muted style={{ textAlign: 'center' }}>{hold.then}</T> : null}
            </>
          ) : null}
        </>
      )}
      <ProblemBox problem={hold.problem} />
    </Panel>
  );
}
