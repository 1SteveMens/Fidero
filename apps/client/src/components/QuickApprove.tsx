import { createContext, useContext, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, holdToApproveMs, paper, radius, space } from '@tenmina/tokens';
import { Button, HoldButton, T, haptic, useScreenReader } from '@tenmina/ui';
import { FactorStep, useGuide, LoadState, ProblemBox, day, money, toProblem, useApi, useHoldThenFactor, useLoad, useSecondFactor, type ApiMoney } from '@tenmina/mobile';
import { splitTitle } from '@tenmina/shared';
import { routeFor, type HomeItem, type Instruction } from '../lib';

/**
 * Approve from the list (UX proposal 4, 8 December 2026). The gold "Approve" chip on a payment or a bill opens this
 * sheet over the list: the amount, who is paid with the bank's name check, what Tenmina checked, who sends the money
 * (the bank, or the client from their own bank), and the same hold and second factor as the full screen (RUL-11, FR-ACC-014, FR-ACC-015). The full
 * screen is one tap away. Anything that blocks the approval sends the person to the full screen instead.
 */
type Opener = { open: (item: HomeItem) => void; canOpen: (item: HomeItem) => boolean };
const Ctx = createContext<Opener>({ open: () => undefined, canOpen: () => false });

/** The screen this item opens, if it is a payment or a bill the sheet can approve. */
function target(item: HomeItem): { kind: 'release' | 'invoice'; id: string } | null {
  if (!item.needs_action || item.action !== 'Approve') return null;
  const to = routeFor(item.link);
  if (typeof to !== 'string') return null;
  const m = to.match(/^\/(release|invoice)\/([^/?]+)$/);
  return m ? { kind: m[1] as 'release' | 'invoice', id: m[2] } : null;
}

export function useQuickApprove(): Opener {
  return useContext(Ctx);
}

export function QuickApproveProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<HomeItem | null>(null);
  const insets = useSafeAreaInsets();
  const t = item ? target(item) : null;
  const close = () => setItem(null);
  return (
    <Ctx.Provider value={{ open: (i) => (target(i) ? setItem(i) : router.push(routeFor(i.link, i.title, i.status_text))), canOpen: (i) => !!target(i) }}>
      {children}
      <Modal visible={!!item} transparent animationType="slide" onRequestClose={close}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(19,20,31,0.45)' }} />
          <View style={{ backgroundColor: paper.ground, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '92%', paddingBottom: insets.bottom + space[3] }}>
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: paper.line, marginTop: 10 }} />
            <ScrollView contentContainerStyle={{ padding: 20, gap: space[3] }} keyboardShouldPersistTaps="handled">
              {item && t ? (
                t.kind === 'release' ? <ReleaseBody id={t.id} item={item} onClose={close} /> : <InvoiceBody id={t.id} item={item} onClose={close} />
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Ctx.Provider>
  );
}

interface SheetProps {
  heading: string;
  amount: ApiMoney;
  line: string;
  payee: { name: string; last4?: string; matched: boolean | null };
  check: string;
  sentBy: string;
  blockers: string[];
  full: string;
  onApprove: (code: string) => Promise<unknown>;
  onClose: () => void;
}

function Body({ heading, amount, line, payee, check, sentBy, blockers, full, onApprove, onClose }: SheetProps) {
  const factor = useSecondFactor();
  const screenReader = useScreenReader();
  const [done, setDone] = useState(false);
  const guide = useGuide();
  const approx = guide.show === 'away' ? guide.approx(amount) : null;
  const hold = useHoldThenFactor(factor, async (f) => {
    try {
      await onApprove(f.code);
      haptic('success');
      setDone(true);
      return undefined;
    } catch (e) {
      haptic('warning');
      return toProblem(e);
    }
  });
  const openFull = () => {
    onClose();
    router.push(full as never);
  };
  if (done) {
    return (
      <View style={{ alignItems: 'center', gap: space[3], paddingVertical: space[4] }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="checkmark" size={34} color={brand.ink} />
        </View>
        <T v="title" style={{ textAlign: 'center' }}>{`You approved ${money(amount)}`}</T>
        <T v="callout" muted style={{ textAlign: 'center' }}>Approved. Tenmina staff check next. The money stays at the bank until then.</T>
        <Button title="Done" onPress={onClose} />
      </View>
    );
  }
  const initials = payee.name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  const ready = blockers.length === 0 && payee.matched !== false;
  return (
    <>
      <View style={{ gap: 2 }}>
        <T v="callout" muted header style={{ fontFamily: font.semibold }}>{heading}</T>
        <T v="amount" numberOfLines={1} style={{ fontSize: 40, lineHeight: 48, letterSpacing: -1.2 }}>{money(amount)}</T>
        {approx ? <T v="callout" muted style={{ fontFamily: font.semibold }}>{approx}</T> : null}
        {line ? <T v="footnote" muted>{line}</T> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderRadius: radius.lg, borderWidth: 1, borderColor: paper.line, padding: space[3] }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: brand.cobaltTint, alignItems: 'center', justifyContent: 'center' }}>
          <T v="headline" color={brand.cobaltText} style={{ fontSize: 14 }}>{initials || '·'}</T>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="headline" numberOfLines={2} style={{ fontSize: 15 }}>{payee.name}</T>
          <T v="footnote" color={payee.matched === false ? brand.red : brand.limeDeep} style={{ fontFamily: font.bold }}>
            {`${payee.last4 ? `••• ${payee.last4} · ` : ''}${payee.matched === false ? 'name does not match' : payee.matched ? '✓ name matched' : 'name check pending'}`}
          </T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="checkmark" size={16} color={brand.limeDeep} />
        <T v="callout" color={brand.limeDeep} style={{ fontFamily: font.bold }}>{check}</T>
      </View>
      <T v="footnote" muted>{sentBy}</T>
      {ready ? (
        <>
          <FactorStep factor={factor} held={hold.held} onCancel={hold.cancel} />
          {hold.held || factor.mode === 'paused' || factor.mode === 'none' ? null : (
            <>
              <HoldButton label="Approve" holdMs={holdToApproveMs} screenReader={screenReader} disabled={!hold.canHold} loading={hold.busy} onConfirm={hold.onHold} />
              {hold.then ? <T v="footnote" muted style={{ textAlign: 'center' }}>{hold.then}</T> : null}
            </>
          )}
          {factor.mode === 'none' ? <T v="callout">Confirm your mobile number first, in You, then Security.</T> : null}
        </>
      ) : (
        <View style={{ gap: space[2] }}>
          {blockers.map((b) => <T key={b} v="callout">{b}</T>)}
        </View>
      )}
      <ProblemBox problem={hold.problem} />
      <Button title="Open full details" variant="quiet" onPress={openFull} />
    </>
  );
}

function ReleaseBody({ id, item, onClose }: { id: string; item: HomeItem; onClose: () => void }) {
  const api = useApi();
  const q = useLoad((a) => a.get<Instruction>(`/v1/release-instructions/${id}`), `quick-release-${id}`);
  if (!q.data) return <LoadState loading={q.loading} problem={q.problem} onRetry={q.reload} hasData={false} />;
  const ins = q.data;
  const name = splitTitle(ins.subject_label || ins.reason || item.title);
  const mismatch = ins.blocking_reasons.some((b) => /name/i.test(b.message) && /match/i.test(b.message));
  return (
    <Body
      heading={name.title}
      amount={ins.money}
      line={[item.due_label, name.sub].filter(Boolean).join(' · ')}
      payee={{ name: ins.payee_name, last4: ins.payee_account_last4, matched: !mismatch }}
      check="Payee checked by Tenmina and the bank"
      sentBy="Sent by the bank, not Tenmina"
      blockers={ins.status !== 'awaiting_client' ? ['This payment no longer needs you.'] : ins.blocking_reasons.map((b) => b.message)}
      full={`/release/${id}`}
      onApprove={(code) => api.post(`/v1/release-instructions/${id}/client-approval`, { approve: true, code, gesture: 'press_and_hold' })}
      onClose={onClose}
    />
  );
}

interface Preview {
  route: 'client_direct' | 'held_funds';
  institution: { name: string; payee_status: string; name_match: string; account_name: string; account_last4: string };
  family_member: { id: string; relationship: string } | null;
  amount: ApiMoney;
}

function InvoiceBody({ id, item, onClose }: { id: string; item: HomeItem; onClose: () => void }) {
  const api = useApi();
  const q = useLoad(async (a) => {
    const inv = await a.get<{ description: string; due_on: string | null; status: string; checked_by_name: string; name_on_invoice: string }>(`/v1/invoices/${id}`);
    const preview = await a.get<Preview>(`/v1/invoices/${id}/approval-preview`);
    return { inv, preview };
  }, `quick-invoice-${id}`);
  if (!q.data) return <LoadState loading={q.loading} problem={q.problem} onRetry={q.reload} hasData={false} />;
  const { inv, preview } = q.data;
  const inst = preview.institution;
  return (
    <Body
      heading={[inv.description || 'Bill', inv.name_on_invoice].filter(Boolean).join(' · ')}
      amount={preview.amount}
      line={[inv.due_on ? `Due ${day(inv.due_on)}` : '', 'bill checked by Tenmina'].filter(Boolean).join(' · ')}
      payee={{ name: inst.name, last4: inst.account_last4, matched: inst.name_match === 'matched' ? true : inst.name_match ? false : null }}
      check="Bill checked"
      sentBy={preview.route === 'client_direct' ? 'You pay from your own bank. Tenmina never holds the money.' : 'Sent by the bank, not Tenmina'}
      blockers={
        inst.payee_status !== 'verified'
          ? ['The institution is not verified yet. We pay only verified institutions.']
          : inv.status !== 'checked'
            ? ['This bill no longer needs you.']
            : preview.route === 'client_direct'
              ? ['You pay this bill yourself, from your own bank. Open the full details for the account to pay.']
              : []
      }
      full={`/invoice/${id}`}
      onApprove={(code) => api.post(`/v1/invoices/${id}/client-approval`, { code, confirm_amount: preview.amount, confirm_payee_account_name: inst.account_name })}
      onClose={onClose}
    />
  );
}
