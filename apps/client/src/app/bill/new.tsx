import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Choice, Label, Panel, Screen, T } from '@tenmina/ui';
import { Field, ProblemBox, itemsOf, useAction, useCountry, useGet } from '@tenmina/mobile';
import { asBase64, pickFile, type Picked } from '../../components/files';
import type { FamilyMember } from '../../lib';

const RELATIONSHIPS = [['mother', 'Mother'], ['father', 'Father'], ['child', 'Child'], ['other', 'Other']] as const;

interface Institution { id: string; legal_name: string; status: string; type: string }

/**
 * The bill door (UX proposal 8, 8 December 2026; FR-FEE-001, FR-FEE-002): three short steps, and the family member
 * is added on the way. 1, who the bill is for (name, how they are related, their town); 2, the school or hospital;
 * 3, the bill and a photo of it. Tenmina then checks the bill with the institution before the client approves it,
 * and the money goes only to the institution's verified account, never to a relative.
 */
export default function NewBill() {
  const params = useLocalSearchParams<{ member?: string }>();
  const country = useCountry();
  const act = useAction();
  const members = useGet<{ items: FamilyMember[] } | FamilyMember[]>('/v1/family-members');
  const insts = useGet<{ items: Institution[] } | Institution[]>(country.code ? '/v1/institutions' : null, { country: country.code });
  const [step, setStep] = useState<1 | 2 | 3>(params.member ? 2 : 1);
  const [memberId, setMemberId] = useState<string | null>(params.member ?? null);
  const [name, setName] = useState('');
  const [rel, setRel] = useState<string>('mother');
  const [town, setTown] = useState('');
  const [inst, setInst] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [ref, setRef] = useState('');
  const [what, setWhat] = useState('');
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [pickProblem, setPickProblem] = useState<string | null>(null);
  const existing = itemsOf(members.data);
  const institutions = itemsOf(insts.data).filter((i) => i.status !== 'not_eligible');

  async function addMember() {
    const r = await act.run<FamilyMember>('POST', '/v1/family-members', { full_name: name.trim(), relationship: rel, address: town.trim(), may_confirm_visits: false });
    if (r) {
      setMemberId(r.id);
      setStep(2);
    }
  }

  async function choosePhoto() {
    setPickProblem(null);
    try {
      const p = await pickFile('photos');
      if (p) setPhoto(p);
    } catch (e) {
      setPickProblem(e instanceof Error ? e.message : 'Could not open your photos.');
    }
  }

  async function send() {
    if (!photo || !inst) return;
    const document_base64 = await asBase64(photo);
    const r = await act.run<{ id: string }>('POST', '/v1/invoices', {
      institution_id: inst,
      family_member_id: memberId,
      institution_reference: ref.trim(),
      amount: { amount: amount.replace(/[^\d.]/g, ''), currency: country.currency },
      description: what.trim(),
      document_base64,
      file_name: photo.name,
      content_type: photo.type,
    });
    if (r) router.replace(`/invoice/${r.id}`);
  }

  const footer =
    step === 1 ? <Button title="Next" disabled={name.trim().length < 2} loading={act.busy} onPress={() => void addMember()} />
      : step === 2 ? <Button title="Next" disabled={!inst} onPress={() => setStep(3)} />
        : <Button title="Send for checking" disabled={!photo || !amount || !ref.trim()} loading={act.busy} onPress={() => void send()} />;

  return (
    <Screen ground="paper" back title={step === 1 ? 'Who is the bill for?' : step === 2 ? 'Which school or hospital?' : 'The bill'} eyebrow={`Step ${step} of 3`} footer={footer}>
      {step === 1 ? (
        <>
          {existing.length ? (
            <View>
              <Label>Someone you added before</Label>
              {existing.map((m) => (
                <Choice key={m.id} selected={false} onPress={() => { setMemberId(m.id); setStep(2); }} title={m.full_name} detail={m.relationship} />
              ))}
            </View>
          ) : null}
          <Field label="Their name" value={name} onChange={setName} />
          <View>
            <Label>They are your</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4] }}>
              {RELATIONSHIPS.map(([k, t]) => (
                <View key={k} style={{ width: '45%' }}>
                  <Choice selected={rel === k} onPress={() => setRel(k)} title={t} />
                </View>
              ))}
            </View>
          </View>
          <Field label="Their town" value={town} onChange={setTown} placeholder="For example: Kumasi" />
          <T v="footnote" muted>Next: the school or hospital, then a photo of the bill.</T>
        </>
      ) : null}

      {step === 2 ? (
        <>
          {institutions.map((i) => (
            <Choice key={i.id} selected={inst === i.id} onPress={() => setInst(i.id)} title={i.legal_name} detail={i.status === 'verified' ? 'Checked by Tenmina' : 'Tenmina is checking it'} />
          ))}
          {insts.data && !institutions.length ? <T v="callout" muted>No schools or hospitals yet. Your case manager adds yours and checks it.</T> : null}
          <Panel tone="raised">
            <T v="footnote">Not listed? Tell us its name from the Help screen. Tenmina checks its registration and its bank account before anything is paid.</T>
          </Panel>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <Field label={`Amount on the bill (${country.currency})`} value={amount} onChange={(v) => setAmount(v.replace(/[^\d.]/g, ''))} keyboardType="decimal-pad" />
          <Field label="Bill number on it" value={ref} onChange={setRef} />
          <Field label="What it is for" value={what} onChange={setWhat} placeholder="For example: Term 2 fees" />
          <Panel tone="raised">
            <T v="headline">{photo ? photo.name : 'A photo of the bill'}</T>
            <T v="footnote" muted>Stored with its fingerprint, so nobody can change it later.</T>
            <Button title={photo ? 'Choose another photo' : 'Choose a photo'} variant="quiet" onPress={() => void choosePhoto()} />
            {pickProblem ? <T v="footnote">{pickProblem}</T> : null}
          </Panel>
          <T v="footnote" muted>Tenmina checks the bill with the institution. Then you approve it, and the bank pays the institution directly.</T>
        </>
      ) : null}
      <ProblemBox problem={act.problem} />
    </Screen>
  );
}
