/* Tenmina prototype, cobalt and lime. All names, amounts, banks and references are samples.
   Screens are plain functions that return HTML. Navigation uses data attributes:
   data-go (open a screen), data-back, data-tab (switch tab), data-act (an action). */
(function () {
  'use strict';

  /* ---------------- icons ---------------- */
  const svg = (d, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const P = {
    back: '<path d="M15 6l-6 6 6 6"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', chev: '<path d="m9 6 6 6-6 6"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', tick: '<path d="m5 12 5 5 9-10"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/>', shieldTick: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    money: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>', home: '<path d="M4 20V9l8-5 8 5v11"/>',
    heart: '<path d="M19 14c1.5-1.4 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5.5 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.1 3 5.5l7 7Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', grid: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6Z"/>', pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
    doc: '<path d="M6 3h9l4 4v14H6Z"/><path d="M9 12h7M9 16h5"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2"/><path d="M3 20v-4h4M21 4v4h-4"/>',
    queue: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>', bag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    face: '<path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M7 21H5a2 2 0 0 1-2-2v-2M17 21h2a2 2 0 0 0 2-2v-2"/><path d="M9 9v1M15 9v1M9.5 15a3.5 3.5 0 0 0 5 0"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>', key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9M17 5l2 2M15 7l2 2"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>', swap: '<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cake: '<path d="M4 21h16v-8H4ZM4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M12 13V9M12 6.5V6"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4Z"/>', list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>',
    car: '<path d="M5 16h14M6 16l1.5-5h9L18 16M7 16v3M17 16v3"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/>', circle: '<circle cx="12" cy="12" r="8"/>',
  };
  const ic = (n, s, w) => svg(P[n], s, w);
  const tick = (s = 14, c = 'var(--a-lime-d)') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">${P.tick}</svg>`;
  const ring = (p, label, s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 44 44" role="img" aria-label="${label}" style="flex:none"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--a-lime-tr)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="var(--a-lime-d)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${Math.round(113 * p)} 113" transform="rotate(-90 22 22)"/></svg>`;
  const scene = '<svg class="scene" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 44 L30 26 L52 38 L72 22 L100 40 L100 60 L0 60Z" fill="#C4C6D3"/><circle cx="80" cy="14" r="6" fill="#ECEDF3"/></svg>';
  const roof = '<svg class="scene" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="390" height="300" fill="#CFDAEC"/><path d="M0 250 H390 V300 H0Z" fill="#B9BBA6"/><path d="M70 250 V150 H320 V250Z" fill="#E9E4DA"/><path d="M40 156 L195 60 L350 156Z" fill="#5C6E8A"/><path d="M60 156 H330" stroke="#8A97AC" stroke-width="6"/><rect x="170" y="186" width="50" height="64" fill="#9C8B76"/><rect x="96" y="176" width="44" height="34" fill="#A8B8CF"/><rect x="252" y="176" width="44" height="34" fill="#A8B8CF"/></svg>';
  const photo = (label, time, h = 96, mini = false) => `<div class="photo" style="height:${h}px" role="img" aria-label="${label}${time ? ', sealed ' + time : ''}">${scene}${label && !mini ? `<span style="position:absolute;left:7px;top:6px;font-size:10.5px;font-weight:700">${label}</span>` : ''}${mini ? `<span class="seal mini">${tick(9, 'var(--a-ink)')}</span>` : `<span class="seal">${tick(10, 'var(--a-ink)')}Sealed ${time}</span>`}</div>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- state ---------------- */
  const fresh = () => ({
    product: 'client',
    stacks: { client: ['c-home'], field: ['f-jobs'], portal: ['p-home'], office: ['o-approvals'] },
    homeTab: 'commit', roofApproved: false, portalApproved: false,
    setAside: 1000, payIn: '2,000', free: 3150, setAsideTo: 'kasoa', potSel: null, stmtSel: '2026-11', txnSel: 't5', errSel: 'birth', flags: {}, chatSel: 'errand', chatErr: null, chatMuted: false, chatFocus: false,
    chats: {
      errand: { open: true, title: { client: 'Yaw Mensah' }, sub: 'Errand agent · Birth certificate for Esi', other: { client: 'Yaw' }, openNote: { client: 'Open while Yaw is at the registry. It closes when this step is done.' }, closedNote: 'This chat closed when the step was done.', msgs: [
        { who: 'worker', name: 'Yaw Mensah', t: '09:42', text: "Good morning. I'm at the Births and Deaths Registry. The officer wants the hospital record and both parents' Ghana Cards." },
        { who: 'client', name: 'Ama', t: '09:45', text: 'Thanks Yaw. The Ghana Cards are in the documents I uploaded. Do they need the weighing card too?' },
        { who: 'worker', name: 'Yaw Mensah', t: '09:51', text: 'The hospital record is enough. Application lodged. They say it will be ready in about two weeks.' }] },
      care: { open: false, title: { client: 'Akosua Darko' }, sub: 'Care visit · Auntie Efua · 28 Nov', other: { client: 'Akosua' }, openNote: { client: '' }, closedNote: 'This chat closed at 10:40 when the visit ended.', msgs: [
        { who: 'worker', name: 'Akosua Darko', t: '10:01', text: "I'm with Auntie Efua now. She is well and sends her love." },
        { who: 'client', name: 'Ama', t: '10:03', text: 'Thank you! Can you check how many blood pressure tablets are left?' },
        { who: 'worker', name: 'Akosua Darko', t: '10:06', text: "About 10 days left. I've put it in the visit report." }] },
      field: { open: true, title: { worker: 'Ama Owusu' }, sub: 'Client · Errand at the Lands Commission', other: { worker: 'Ama' }, openNote: { worker: 'Open while you are checked in (sample: 15:02). It closes when you mark the step done.' }, closedNote: 'This chat closed when you marked the step done.', msgs: [
        { who: 'worker', name: 'Kofi', t: '15:04', text: "I'm at the Lands Commission client service unit. The search request for the Aburi plot is in." },
        { who: 'client', name: 'Ama Owusu', t: '15:10', text: 'Great, thank you. Do they need anything else from me?' }] },
    },
    pots: [{ id: 'kasoa', name: 'Build at Kasoa', go: 'c-build', ring: .6, amt: 9500, target: 0 }, { id: 'aburi', name: 'Plot at Aburi', go: 'c-check', ring: .5, sub: 'Land check · 2 of 4 steps', amt: 3000 }, { id: 'school', name: "Esi's school fees", go: 'c-receipt', ring: .33, sub: 'Paid to Ridge School · term 1', amt: 2750 }],
    checks: [true, true, true], result: 'pass', photos: 4, queue: 4, checkedIn: false,
    office: { sel: 'R-2412', tab: 'me', done: {} },
  });
  let st = fresh();

  /* ---------------- shared pieces ---------------- */
  const backBtn = (label = 'Back') => `<button class="circle-btn" data-back aria-label="${label}">${ic('back', 18, 2.2)}</button>`;
  const topBar = (title, sub, right = '') => `<div class="row" style="align-items:center">${backBtn()}<div style="flex:1;min-width:0"><h1 class="h2" style="font-size:19px">${title}</h1>${sub ? `<div class="small mut">${sub}</div>` : ''}</div>${right}</div>`;
  const phone = ({ body, foot = '', tab = null, flush = false, extra = '' }) => `<div class="app" id="app"><div class="scroll${flush ? ' flush' : ''}">${body}</div>${foot ? `<div class="foot">${foot}</div>` : ''}${tab ? tabbar(tab) : ''}${extra}</div>`;
  const CLIENT_TABS = [['c-home', 'money', 'Money'], ['c-property', 'home', 'Property'], ['c-family', 'heart', 'Family'], ['c-errands', 'list', 'Errands'], ['c-you', 'user', 'You']];
  const FIELD_TABS = [['f-jobs', 'bag', 'Jobs'], ['f-queue', 'queue', 'Queue'], ['f-pay', 'money', 'Pay'], ['f-account', 'user', 'Account']];
  function tabbar(active) {
    const tabs = active.startsWith('f-') ? FIELD_TABS : CLIENT_TABS;
    return `<nav class="tabbar" aria-label="Main">${tabs.map(([id, i, l]) => `<button data-tab="${id}"${id === active ? ' aria-current="page"' : ''}>${ic(i, 22, id === active ? 2.1 : 1.9)}${l}</button>`).join('')}</nav>`;
  }
  const holdBlock = (done, o = {}) => { if (typeof o === 'string') o = { foot: o }; const foot = o.foot || 'Then Face ID', label = o.label || 'Hold to approve'; return `<button class="hold" data-hold data-done="${done}"${o.msg ? ` data-msg="${esc(o.msg)}"` : ''}${o.flag ? ` data-flag="${o.flag}"` : ''} aria-label="${label}, then Face ID"><span class="fill" aria-hidden="true"></span><span class="lbl">${ic('face', 20)}${label}</span></button><div class="hint">${foot} · <button class="link" data-act="code" data-done="${done}">Use a code instead</button></div>`; };
  const item = ({ go, icon = '', t, s = '', right = '', chev = false, tag = 'button' }) => `<li><${tag} class="item"${go ? ` data-go="${go}"` : ''}>${icon}<span class="grow"><span class="t">${t}</span>${s ? `<span class="s">${s}</span>` : ''}</span>${right}${chev ? `<span class="mut">${ic('chev', 16, 2.4)}</span>` : ''}</${tag}></li>`;
  const icoBox = (n, cls = '') => `<span class="ico ${cls}">${ic(n, 20, 1.9)}</span>`;
  const stepsBar = (steps) => `<div class="steps">${steps.map(([label, state]) => `<span><i class="${state}"></i>${state === 'on' ? `<b>${label}</b>` : state === 'done' ? `<b class="okt">${tick(11)}${label}</b>` : `<em>${label}</em>`}</span>`).join('')}</div>`;
  const doneMark = `<div style="width:84px;height:84px;border-radius:42px;background:var(--a-lime);display:grid;place-items:center;margin:40px auto 0">${tick(40, 'var(--a-ink)')}</div>`;

  /* ================= CLIENT APP ================= */
  const S = {};
  const def = (id, meta, render, after) => { S[id] = Object.assign({ id, render, after }, meta); };

  const fmt = (n, cents = false) => '$' + Math.abs(n).toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
  const potById = id => st.pots.find(p => p.id === id);
  const freeNow = () => st.free - st.pots.reduce((a, p) => a + (p.pending || 0), 0);
  const asideNow = () => st.pots.reduce((a, p) => a + p.amt, 0);
  const pendChip = p => p.pending ? `<span class="chip soft" style="margin-top:3px;height:22px;font-size:11.5px">${fmt(p.pending)} pending at GCB Bank</span>` : '';
  function potRow(p) {
    let sub, ringP = p.ring || 0;
    if (p.id === 'kasoa') sub = st.roofApproved ? '<span class="chip cob" style="margin-top:3px;height:22px;font-size:11.5px">Roof payment with Tenmina staff</span>' : '<span class="chip gold" style="margin-top:3px;height:22px;font-size:11.5px">Roof payment needs you</span>';
    else if (p.own) { ringP = p.target ? Math.min(1, p.amt / p.target) : 0; sub = p.target ? `${fmt(p.amt)} of ${fmt(p.target)}${p.by ? ' · by ' + esc(p.by) : ''}` : esc(p.purpose) + ' · made by you'; }
    else sub = p.sub;
    if (p.pending) sub = pendChip(p);
    return `<li><button class="item" data-act="pot" data-v="${p.id}">${ring(ringP, esc(p.name))}<span class="grow"><span class="t">${esc(p.name)}</span><span class="s">${sub}</span></span><span class="b num">${fmt(p.amt)}</span></button></li>`;
  }
  const TX = [
    { id: 't9', d: 'Monday 1 December', t: '09:12', n: 'Ghana Water Ltd', s: 'Bills at home · Auntie Efua', a: -10, k: 'out', ini: 'GW', ghs: 'GH₵ 150', from: 'Free balance', acct: 'GCB · ••• 1190', ref: 'GCB-TRX-88702', proof: 'Water bill, sealed 29 Nov' },
    { id: 't8', d: 'Friday 28 November', t: '14:05', n: 'Kwame Builders Ltd', s: 'Walls · Build at Kasoa', a: -3980, k: 'out', ini: 'KB', ghs: 'GH₵ 59,700', from: 'Build at Kasoa', acct: 'Ecobank · ••• 4410', ref: 'GCB-TRX-88514', proof: 'Walls inspected · 6 sealed photos', proofGo: 'c-proof' },
    { id: 't7', d: 'Friday 28 November', t: '11:30', n: 'Akosua Darko', s: 'Care visit · Auntie Efua', a: -27, k: 'out', ini: 'AD', ghs: 'GH₵ 400', from: 'Free balance', acct: 'MTN MoMo · ••• 318 · ID checked', ref: 'GCB-TRX-88498', proof: 'Visit report · 3 sealed photos', proofGo: 'c-care' },
    { id: 't6', d: 'Wednesday 26 November', t: '16:40', n: 'Set aside for Build at Kasoa', s: 'From your free balance', a: 4000, k: 'move', ref: 'GCB-MOV-30211' },
    { id: 't5', d: 'Wednesday 26 November', t: '08:02', n: 'Pay in from Barclays UK', s: 'Reference TNM-4821', a: 5000, k: 'in', ref: 'GCB-TRX-88401' },
    { id: 't4', d: 'Friday 14 November', t: '10:15', n: 'Ridge School', s: "Term 1 · Esi's school fees", a: -1375, k: 'out', ini: 'RS', ghs: 'GH₵ 20,625', from: "Esi's school fees", acct: 'Stanbic · ••• 0921', ref: 'GCB-TRX-88213', proof: "School's receipt, sealed", proofGo: 'c-receipt' },
    { id: 't3', d: 'Monday 10 November', t: '15:20', n: 'ECG prepaid', s: 'Bills at home · Auntie Efua', a: -60, k: 'out', ini: 'EC', ghs: 'GH₵ 900', from: 'Free balance', acct: 'Meter ••• 4471', ref: 'GCB-TRX-88155', proof: 'Token receipt, sealed' },
    { id: 't2', d: 'Monday 3 November', t: '07:55', n: 'Pay in from Barclays UK', s: 'Reference TNM-4821', a: 8000, k: 'in', ref: 'GCB-TRX-87920' },
  ];
  const txAvatar = (x, z = 42) => { const sz = `width:${z}px;height:${z}px;border-radius:${z / 2}px;`; return x.k === 'in' ? `<span class="ico round cob" style="${sz}color:var(--a-cob-t)">${ic('down', z * .43, 2.2)}</span>` : x.k === 'move' ? `<span class="ico round" style="${sz}">${ic('swap', z * .43, 2)}</span>` : `<span class="ico round" style="${sz}font-size:${Math.round(z * .31)}px;font-weight:800">${x.ini}</span>`; };
  const txAmt = x => x.k === 'in' ? `<b class="num" style="color:var(--a-cob-t)">+${fmt(x.a, true)}</b>` : x.k === 'move' ? `<b class="num mut">${fmt(x.a, true)}</b>` : `<b class="num">−${fmt(x.a, true)}</b>`;
  const txRow = x => `<li data-k="${x.k}" data-q="${esc((x.n + ' ' + x.s).toLowerCase())}"><button class="item" data-act="txn" data-v="${x.id}">${txAvatar(x)}<span class="grow"><span class="t" style="font-size:14.5px">${esc(x.n)}</span><span class="s">${esc(x.s)}</span></span><span style="text-align:right">${txAmt(x)}<span class="s">${x.ghs || (x.k === 'move' ? 'Moved' : x.t)}</span></span></button></li>`;
  const pendingTx = () => {
    const out = [];
    if (st.roofApproved) out.push({ id: 'pr', n: 'Kwame Builders Ltd', s: 'Roof · waiting for Tenmina staff', a: -1240, k: 'out', ini: 'KB', ghs: 'GH₵ 18,600', pend: true, from: 'Build at Kasoa', acct: 'Ecobank · ••• 4410', proof: 'Roof inspected · 4 sealed photos', proofGo: 'c-proof' });
    st.pots.filter(p => p.pending).forEach(p => out.push({ id: 'pm-' + p.id, n: 'Set aside for ' + p.name, s: 'Waiting for GCB Bank to confirm', a: p.pending, k: 'move', pend: true }));
    return out;
  };

  def('c-home', { product: 'client', group: 'Money', name: 'Home' }, () => {
    const commit = st.homeTab === 'commit';
    const commitments = `<ul class="list">${st.pots.map(potRow).join('')}</ul><button class="link small" data-go="c-newpot" style="margin-top:10px;display:inline-flex;align-items:center;gap:6px">${ic('plus', 14, 2.4)}New commitment</button>`;
    const activity = `<ul class="list">${pendingTx().concat(TX.slice(0, 5)).map(txRow).join('')}</ul><button class="link small" data-go="c-statement" style="margin-top:10px">Monthly statements</button>`;
    return phone({ tab: 'c-home', body: `
      <div class="between"><div><div class="small mut">Welcome back</div><h1 class="h1" style="font-size:24px">Ama Owusu</h1></div>
        <button class="circle-btn" data-go="c-notifs" aria-label="Notifications${st.roofApproved ? '' : ', 1 needs you'}">${ic('bell', 19, 1.9)}${st.roofApproved ? '' : '<span class="dot"></span>'}</button></div>
      <section class="acard" aria-label="Your Tenmina account" style="margin-top:18px;height:210px">
        <div class="between"><span style="font-size:17px;font-weight:800;letter-spacing:-.3px">tenmina</span><span class="chip lime" style="font-size:11.5px">${ic('shield', 12, 2.2)}Held at GCB Bank</span></div>
        <div style="margin-top:16px"><div class="small" style="opacity:.8">Balance</div><div class="num" style="font-size:38px;font-weight:800;letter-spacing:-1.2px;line-height:1.1">$18,400.00</div></div>
        <div style="margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><div class="xs" style="opacity:.75">Free to use</div><div class="num b" style="font-size:16px">${fmt(freeNow(), true)}</div></div><div><div class="xs" style="opacity:.75">Set aside</div><div class="num b" style="font-size:16px">${fmt(asideNow(), true)}</div></div></div>
      </section>
      <div class="row" style="gap:8px;margin-top:14px"><button class="pill lime" style="flex:1" data-go="c-payin">${ic('plus', 16, 2.4)}Pay in</button><button class="pill" style="flex:1" data-act="setAsideFor" data-v="">Set aside</button><button class="pill" style="flex:1" data-go="c-statement">Statements</button></div>
      <div class="seg" role="tablist" aria-label="Show" style="margin-top:18px"><button role="tab" data-act="homeTab" data-v="commit" aria-selected="${commit}">Commitments</button><button role="tab" data-act="homeTab" data-v="activity" aria-selected="${!commit}">Activity</button></div>
      <div style="margin-top:4px">${commit ? commitments : activity}</div>` });
  });

  def('c-notifs', { product: 'client', group: 'Money', name: 'Notifications' }, () => phone({ body: `
    ${topBar('Notifications')}
    <ul class="list" style="margin-top:10px">
      ${st.roofApproved ? '' : item({ go: 'c-approve', icon: `<span class="ico" style="background:var(--a-gold-bg);color:var(--a-gold-t)">${ic('bell', 20)}</span>`, t: 'The roof payment needs you', s: 'Build at Kasoa · GH₵ 18,600 · today 10:40', chev: true })}
      ${item({ go: 'c-check', icon: icoBox('pin'), t: 'Site visit today at 13:30', s: 'Plot at Aburi · the surveyor and our inspector', chev: true })}
      ${item({ go: 'c-bill', icon: icoBox('clock', 'cob'), t: 'Hospital bill: with Tenmina staff', s: 'Auntie Efua · you approved on 2 Dec', chev: true })}
      ${item({ go: 'c-receipt', icon: icoBox('doc'), t: 'Receipt from Ridge School', s: 'Term 1 · sealed photo of the receipt', chev: true })}
      ${item({ go: 'c-txn', icon: icoBox('plus', 'lime'), t: 'GCB Bank received $5,000', s: 'Pay in from Barclays UK · 26 Nov', chev: true })}
    </ul>` }));

  def('c-payin', { product: 'client', group: 'Money', name: 'Pay in' }, () => phone({ body: `
    ${topBar('Pay in')}
    <label class="field" for="payin-amt" style="margin-top:22px"><span>How much are you sending?</span></label>
    <div class="row" style="gap:6px"><span class="amount mut" style="font-size:40px">$</span><input id="payin-amt" class="input num" inputmode="decimal" value="${esc(st.payIn)}" style="height:64px;font-size:34px;font-weight:800;border-width:0;padding:0;background:transparent" aria-label="Amount in US dollars"></div>
    <div class="panel fill" style="margin-top:14px"><div class="row">${icoBox('globe')}<span class="small" style="line-height:1.45">Send it with your own bank or a money transfer service. <b>Tenmina does not move money across borders.</b> It lands in your account at GCB Bank.</span></div></div>
    <div class="label">You usually send from</div>
    <ul class="list">${item({ icon: icoBox('money'), t: 'Barclays · ••• 2231', s: 'United Kingdom · in your name', right: tick(16), tag: 'div' })}</ul>`,
    foot: '<button class="btn" data-go="c-payin-details">Show the bank details</button>' }), root => {
    const i = root.querySelector('#payin-amt'); i.addEventListener('input', () => { st.payIn = i.value; });
  });

  def('c-payin-details', { product: 'client', group: 'Money', name: 'Pay in: bank details' }, () => phone({ body: `
    ${topBar('Bank details', 'Send $' + esc(st.payIn) + ' here')}
    <dl class="dl" style="margin-top:16px">
      <dt>Bank</dt><dd>GCB Bank Ltd, Accra</dd>
      <dt>Account name</dt><dd>GCB client escrow · Tenmina</dd>
      <dt>Account number</dt><dd class="num">1021 3300 0000</dd>
      <dt>SWIFT code</dt><dd>GCBXGHAC</dd>
      <dt>Your reference</dt><dd><span class="row" style="justify-content:flex-end;gap:8px"><b class="num">TNM-4821</b><button class="chip soft" data-act="copy" data-v="TNM-4821">${ic('copy', 13)}Copy</button></span></dd>
    </dl>
    <div class="panel fill" style="margin-top:14px"><span class="small" style="line-height:1.45">Always add your reference, so GCB Bank knows the money is yours. The bank holds it under a three-party agreement; Tenmina can never take it out.</span></div>`,
    foot: '<button class="btn" data-act="sentPayIn">I have sent it</button><div class="hint">We tell you when GCB Bank receives it.</div>' }));

  def('c-setaside', { product: 'client', group: 'Money', name: 'Set aside' }, () => {
    const to = potById(st.setAsideTo) || st.pots[0];
    return phone({ body: `
    ${topBar('Set aside', 'Keep money apart for one thing')}
    <div class="label">For</div>
    <div role="radiogroup" aria-label="Commitment" style="display:flex;flex-direction:column;gap:6px">
      ${st.pots.map(p => `<button role="radio" data-act="pickPot" data-v="${p.id}" aria-checked="${p.id === to.id}" class="row" style="height:52px;padding:0 14px;border-radius:14px;gap:10px;${p.id === to.id ? 'background:var(--a-cob);color:#FFFFFF' : 'background:var(--a-surf)'}"><span class="b" style="flex:1;text-align:left">${esc(p.name)}</span><span class="small num" style="opacity:.8">${fmt(p.amt)} now</span></button>`).join('')}
      <button data-go="c-newpot" class="row" style="height:52px;padding:0 14px;border-radius:14px;gap:10px;border:1.5px dashed #C9CAD6">${ic('plus', 16, 2.4)}<span class="b">New commitment</span></button>
    </div>
    <label class="field" for="sa-amt"><span>Amount in US dollars</span><input id="sa-amt" class="input num" inputmode="decimal" value="${st.setAside}"></label>
    <div class="between" style="margin-top:12px"><span class="mut">Free to use after this</span><b class="num" id="sa-left"></b></div>
    <div class="small mut" style="margin-top:12px;line-height:1.45">The money stays in your account at GCB Bank. It can only be paid to ${to.own ? 'payees you add to this commitment' : 'this commitment\'s payee'}, against proof, after you and two Tenmina staff approve. It counts once the bank confirms the move.</div>`,
    foot: holdBlock('setaside', { label: 'Hold to set aside' }) });
  }, root => {
    const i = root.querySelector('#sa-amt'), left = root.querySelector('#sa-left'), h = root.querySelector('[data-hold]');
    const to = potById(st.setAsideTo) || st.pots[0];
    const upd = () => {
      const v = Math.max(0, Math.round(Number(i.value.replace(/[^0-9.]/g, '')) || 0)); st.setAside = v;
      const room = to.target ? to.target - to.amt - (to.pending || 0) : Infinity;
      const ok = v > 0 && v <= freeNow() && v <= room;
      left.textContent = v > freeNow() ? 'More than you have free' : v > room ? 'More than the target needs' : fmt(freeNow() - v, true);
      left.style.color = ok ? '' : 'var(--a-red)'; h.disabled = !ok; h.querySelector('.lbl').lastChild.textContent = 'Hold to set aside ' + fmt(v);
    };
    i.addEventListener('input', upd); upd();
  });

  def('c-newpot', { product: 'client', group: 'Money', name: 'New commitment' }, () => phone({ body: `
    ${topBar('New commitment', 'Money you keep apart for one thing')}
    <label class="field" for="np-name" style="margin-top:18px"><span>Name it</span><input id="np-name" class="input" placeholder="For example, Mum's bills" maxlength="32"></label>
    <div class="label">What is it for?</div>
    <div role="radiogroup" aria-label="Purpose" style="display:flex;flex-wrap:wrap;gap:6px">${['Household bills', 'School fees', 'Medical', 'Event', 'Building', 'Emergencies', 'Something else'].map((l, i) => `<button role="radio" class="chip ${i === 0 ? 'cob' : 'soft'}" style="height:36px;padding:0 14px;font-size:13.5px" aria-checked="${i === 0}" data-purpose="${l}">${l}</button>`).join('')}</div>
    <div class="row" style="gap:10px"><label class="field" for="np-target" style="flex:1"><span>Target <span class="mut">· optional</span></span><input id="np-target" class="input num" inputmode="decimal" placeholder="$"></label><label class="field" for="np-by" style="flex:1"><span>By <span class="mut">· optional</span></span><input id="np-by" class="input" placeholder="March 2027"></label></div>
    <div class="panel fill" style="margin-top:16px"><div class="row" style="align-items:flex-start">${icoBox('shieldTick')}<span class="small" style="line-height:1.45"><b>Who can be paid.</b> Add payees when you know them: a school, a hospital, a utility, a supplier. We check each one first: its registration and a bank account in its name. Nothing is ever paid as cash to a person.</span></div></div>`,
    foot: '<button class="btn" data-act="createPot" disabled>Create</button><div class="hint">Nothing moves yet. You set money aside next.</div>' }), root => {
    const n = root.querySelector('#np-name'), b = root.querySelector('[data-act=createPot]');
    n.addEventListener('input', () => { b.disabled = !n.value.trim(); });
    root.querySelectorAll('[data-purpose]').forEach(c => c.addEventListener('click', () => root.querySelectorAll('[data-purpose]').forEach(x => { const on = x === c; x.setAttribute('aria-checked', String(on)); x.className = 'chip ' + (on ? 'cob' : 'soft'); })));
  });

  def('c-pot', { product: 'client', group: 'Money', name: 'Your own commitment' }, () => {
    const p = potById(st.potSel) || st.pots.find(x => x.own) || { name: "Mum's bills", purpose: 'Household bills', amt: 0, payees: [], own: true, id: 'none' };
    const prog = p.target ? Math.min(1, p.amt / p.target) : 0;
    return phone({ body: `${topBar(esc(p.name), esc(p.purpose) + ' · made by you')}
      <div class="panel" style="margin-top:16px;display:flex;align-items:center;gap:14px">${ring(prog, 'progress', 56)}<div style="flex:1"><div class="xs mut b">Set aside</div><div class="amount" style="font-size:30px">${fmt(p.amt, true)}</div><div class="small mut">${p.target ? 'of ' + fmt(p.target) + (p.by ? ' by ' + esc(p.by) : '') : 'No target'}</div>${pendChip(p)}</div></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="pill lime" style="flex:1" data-act="setAsideFor" data-v="${p.id}">${ic('plus', 16, 2.4)}Set aside</button><button class="pill" style="flex:1" data-act="toast" data-v="Moving money back to your free balance needs your Face ID. Nobody is paid, so no staff approve it.">Move back</button></div>
      <div class="label">Who can be paid</div>
      ${p.payees.length ? `<ul class="list">${p.payees.map(x => item({ tag: 'div', icon: `<span class="ico round" style="font-size:13px;font-weight:800">${x.ini}</span>`, t: esc(x.name), s: esc(x.sub), right: `<span class="chip ok">${tick(11)}Verified</span>` })).join('')}</ul>` : '<div class="panel fill small" style="line-height:1.45">No payees yet. Nothing can be paid from here until you add one.</div>'}
      <button class="pill" style="width:100%;margin-top:10px" data-go="c-addpayee">${ic('plus', 16, 2.4)}Add a payee</button>
      <div class="small mut" style="margin-top:14px;line-height:1.45">Every payment: you approve, then two Tenmina staff. GCB Bank pays the payee directly. A payee, once added, stays locked to this commitment.</div>` });
  });

  const DIRECTORY = [['EC', 'ECG prepaid', 'Electricity · meter number needed'], ['GW', 'Ghana Water Ltd', 'Water · account number needed'], ['KB', 'Korle Bu Teaching Hospital', 'Hospital · Accra'], ['RS', 'Ridge School', 'School · Accra'], ['NM', 'Nyaho Medical Centre', 'Hospital · Accra'], ['MP', 'Mensah Plumbing', 'Supplier · Dansoman']];
  def('c-addpayee', { product: 'client', group: 'Money', name: 'Add a payee' }, () => phone({ body: `
    ${topBar('Add a payee', 'Already checked by Tenmina')}
    <div style="position:relative;margin-top:16px"><span class="mut" style="position:absolute;left:14px;top:15px">${ic('search', 18)}</span><input id="ap-q" class="input" placeholder="Search schools, hospitals, utilities" style="padding-left:42px" aria-label="Search payees"></div>
    <ul class="list" id="ap-list" style="margin-top:6px">${DIRECTORY.map(([i, n, s]) => `<li data-q="${n.toLowerCase()} ${s.toLowerCase()}"><button class="item" data-act="addPayee" data-v="${n}">${`<span class="ico round" style="font-size:13px;font-weight:800">${i}</span>`}<span class="grow"><span class="t">${n}</span><span class="s">${s}</span></span><span class="chip ok">${tick(11)}Verified</span></button></li>`).join('')}</ul>
    <button class="panel fill" data-act="toast" data-v="We check their registration and a bank account in their name first, usually within [TO VERIFY] working days. You can pay them once they pass." style="display:flex;gap:12px;width:100%;text-align:left;margin-top:12px">${icoBox('plus')}<span><b style="display:block">Someone not on the list</b><span class="small mut">We check them before anything can be paid</span></span></button>` }), root => {
    const q = root.querySelector('#ap-q'); q.addEventListener('input', () => { const v = q.value.toLowerCase(); root.querySelectorAll('#ap-list li').forEach(li => { li.hidden = !li.dataset.q.includes(v); }); });
  });

  const MONTHS = [
    { id: '2026-11', n: 'November 2026', range: '1 to 30 November', size: '86 KB', open: 10852, close: 18410, rows: [['3 Nov', 'Pay in · Barclays UK · TNM-4821', 8000], ['10 Nov', 'ECG prepaid · meter 4471', -60], ['14 Nov', 'Ridge School · term 1', -1375], ['26 Nov', 'Pay in · Barclays UK · TNM-4821', 5000], ['26 Nov', 'Set aside · Build at Kasoa', 0], ['28 Nov', 'Akosua Darko · care visit', -27], ['28 Nov', 'Kwame Builders Ltd · walls', -3980]] },
    { id: '2026-10', n: 'October 2026', range: '1 to 31 October', size: '79 KB', open: 7200, close: 10852, rows: [['2 Oct', 'Pay in · Barclays UK · TNM-4821', 9000], ['12 Oct', 'Kwame Builders Ltd · foundation', -5200], ['20 Oct', 'Korle Bu Teaching Hospital', -148]] },
    { id: '2026-09', n: 'September 2026', range: '1 to 30 September', size: '72 KB', open: 2400, close: 7200, rows: [['5 Sep', 'Pay in · Barclays UK · TNM-4821', 5000], ['18 Sep', 'Ghana Water Ltd', -200]] },
    { id: '2026-08', n: 'August 2026', range: '14 to 31 August', size: '61 KB', open: 0, close: 2400, rows: [['14 Aug', 'Account opened', 0], ['15 Aug', 'Pay in · Barclays UK · TNM-4821', 2400]] },
  ];
  const money = n => (n < 0 ? '−' : '') + fmt(n, true);
  def('c-statement', { product: 'client', group: 'Money', name: 'Statements' }, () => phone({ body: `
    ${topBar('Statements', 'Your account at GCB Bank · US dollars')}
    <div class="row" role="radiogroup" aria-label="Year" style="gap:6px;margin-top:16px"><button role="radio" aria-checked="true" class="chip cob" style="height:32px;padding:0 14px;font-size:13px">2026</button></div>
    <ul class="list" style="margin-top:8px">
      <li><div class="item">${icoBox('clock')}<span class="grow"><span class="t">December 2026</span><span class="s">In progress · ready on 1 January</span></span></div></li>
      ${MONTHS.map(m => `<li><div class="item"><button data-act="stmt" data-v="${m.id}" class="row" style="flex:1;min-width:0;gap:12px;text-align:left"><span class="ico" style="color:var(--a-cob-t);background:var(--a-cob-tint)">${ic('doc', 20, 1.9)}</span><span class="grow"><span class="t">${m.n}</span><span class="s">${m.range} · PDF · ${m.size}</span></span></button><button class="circle-btn" data-act="dl" data-v="${m.n}" aria-label="Download the ${m.n} statement" style="width:40px;height:40px">${ic('down', 18, 2.2)}</button></div></li>`).join('')}
    </ul>
    <button class="pill" style="width:100%;margin-top:16px" data-act="toast" data-v="Choose any start and end date. GCB Bank prepares the PDF and we tell you when it is ready.">${ic('clock', 16)}Statement for dates you choose</button>
    <div class="small mut" style="margin-top:14px;line-height:1.45">Each statement lists only what GCB Bank, which holds your money, has confirmed. Your recent payments are under <button class="link" data-act="activity">Activity</button> on the home screen.</div>` }));

  def('c-statement-pdf', { product: 'client', group: 'Money', name: 'Statement PDF' }, () => {
    const m = MONTHS.find(x => x.id === st.stmtSel) || MONTHS[0];
    const inn = m.rows.reduce((a, r) => a + (r[2] > 0 ? r[2] : 0), 0), out = m.rows.reduce((a, r) => a + (r[2] < 0 ? -r[2] : 0), 0);
    const share = inn + out ? Math.round(100 * inn / (inn + out)) : 50;
    const amt = r => !r[2] ? '<span style="color:var(--a-mut)">Moved</span>' : r[2] > 0 ? `<b style="color:var(--a-cob-t)">+${fmt(r[2], true)}</b>` : `−${fmt(r[2], true)}`;
    const kv = (k, v) => `<div><div style="color:var(--a-mut);font-size:9px;font-weight:700;letter-spacing:.3px;text-transform:uppercase">${k}</div><div style="font-weight:700;margin-top:1px">${v}</div></div>`;
    return phone({ body: `${topBar(m.n, 'Statement · PDF')}
      <div role="img" aria-label="Preview of the ${m.n} statement" style="margin-top:16px;border:1px solid var(--a-line-2);border-radius:8px;background:#FFFFFF;font-size:10.5px;line-height:1.45;padding:16px 16px 14px">
        <div class="between" style="align-items:flex-end;padding-bottom:10px;border-bottom:2px solid var(--a-ink)">
          <div><div style="font-size:19px;font-weight:800;letter-spacing:-.5px;color:var(--a-cob-t);line-height:1">tenmina</div><div style="color:var(--a-mut);margin-top:4px">Statement of account</div></div>
          <div style="text-align:right"><div style="font-size:14px;font-weight:800;letter-spacing:-.2px">${m.n}</div><div style="color:var(--a-mut)">${m.range}</div></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin-top:12px">
          ${kv('Account holder', 'Ama Owusu')}${kv('Reference', 'TNM-4821')}
          ${kv('Held at', 'GCB Bank, Accra')}${kv('Currency', 'US dollars')}</div>
        <div style="margin-top:14px;padding:12px;border-radius:10px;background:var(--a-surf)">
          <div class="between" style="align-items:flex-end"><div><div style="color:var(--a-mut);font-weight:700">Closing balance</div><div class="num" style="font-size:24px;font-weight:800;letter-spacing:-.8px;line-height:1.1">${fmt(m.close, true)}</div></div>
            <div style="text-align:right;color:var(--a-mut)">Opening <b class="num" style="color:var(--a-ink)">${fmt(m.open, true)}</b></div></div>
          <div style="display:flex;height:6px;border-radius:3px;overflow:hidden;margin-top:10px;background:#FFFFFF"><span style="width:${share}%;background:var(--a-cob)"></span><span style="flex:1;background:var(--a-ink)"></span></div>
          <div class="between" style="margin-top:6px"><span><span style="display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--a-cob);margin-right:5px"></span>Money in <b class="num" style="color:var(--a-cob-t)">+${fmt(inn, true)}</b></span><span><span style="display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--a-ink);margin-right:5px"></span>Money out <b class="num">−${fmt(out, true)}</b></span></div></div>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:10.5px;line-height:1.4">
          <thead><tr style="text-align:left;color:var(--a-mut);font-size:9px;letter-spacing:.3px;text-transform:uppercase"><th style="padding:4px 0;font-weight:700;border-bottom:1px solid var(--a-line-2)">Date</th><th style="font-weight:700;border-bottom:1px solid var(--a-line-2)">Details</th><th style="text-align:right;font-weight:700;border-bottom:1px solid var(--a-line-2)">Amount</th></tr></thead>
          <tbody>${m.rows.map(r => `<tr><td style="padding:5px 8px 5px 0;white-space:nowrap;color:var(--a-mut);border-bottom:1px solid var(--a-line)">${r[0]}</td><td style="border-bottom:1px solid var(--a-line)">${r[1]}</td><td class="num" style="text-align:right;white-space:nowrap;border-bottom:1px solid var(--a-line)">${amt(r)}</td></tr>`).join('')}</tbody></table>
        <div class="row" style="gap:6px;margin-top:10px;align-items:flex-start"><span style="flex:none;width:14px;height:14px;border-radius:7px;background:var(--a-lime);display:grid;place-items:center">${tick(9, 'var(--a-ink)')}</span><span class="mut">Every line is confirmed by GCB Bank, which holds your money. Money set aside stays in your account and does not change the balance.</span></div>
        <div class="between mut" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--a-line);font-size:9px"><span>Sample · all figures are examples</span><span>Page 1 of 1</span></div></div>`,
      foot: `<div class="row" style="gap:8px"><button class="btn" style="flex:1" data-act="dl" data-v="${m.n}">${ic('down', 18, 2.2)}Download PDF</button><button class="btn soft" style="flex:1" data-act="toast" data-v="In the app this opens the share sheet, to email or save the PDF.">Share</button></div>` });
  });

  def('c-txn', { product: 'client', group: 'Money', name: 'Payment details' }, () => {
    const x = pendingTx().concat(TX).find(t => t.id === st.txnSel) || TX[1];
    const pot = x.k === 'move' ? x.n.replace('Set aside for ', '') : '';
    const rows = x.k === 'in' ? `<dt>From</dt><dd>Barclays · ••• 2231 · in your name</dd><dt>Your reference</dt><dd class="num">TNM-4821</dd><dt>Received by</dt><dd>GCB Bank · into your free balance</dd>`
      : x.k === 'move' ? `<dt>From</dt><dd>Your free balance</dd><dt>To</dt><dd>${esc(pot)}</dd><dt>Approved by</dt><dd>You, with Face ID</dd><dt>Staff approval</dt><dd>Not needed · nobody is paid</dd>`
      : `<dt>From</dt><dd>${esc(x.from)}</dd><dt>To</dt><dd>${esc(x.n)}<br><span class="small mut">${esc(x.acct)}</span></dd><dt>Payee received</dt><dd class="num">${x.ghs}</dd><dt>Approved by</dt><dd>${x.pend ? 'You · now with Tenmina staff' : 'You, Abena Asante, Yaw Darko'}</dd><dt>Proof</dt><dd>${x.proofGo ? `<button class="okt" data-go="${x.proofGo}">${tick(14)}${esc(x.proof)}</button>` : `<span class="okt">${tick(14)}${esc(x.proof)}</span>`}</dd>`;
    return phone({ body: `${topBar('Payment details')}
      <div style="text-align:center;margin-top:20px"><div style="display:flex;justify-content:center">${txAvatar(x, 56)}</div>
        <div class="b" style="margin-top:10px">${esc(x.n)}</div>
        <div class="amount" style="font-size:38px;margin-top:4px;${x.k === 'in' ? 'color:var(--a-cob-t)' : ''}">${x.k === 'in' ? '+' : x.k === 'out' ? '−' : ''}${fmt(x.a, true)}</div>
        <div class="small mut">${x.d ? x.d + ' · ' + x.t : 'Today'}</div>
        <span class="chip ${x.pend ? 'gold' : 'ok'}" style="margin-top:10px">${x.pend ? 'Pending' : tick(11) + 'Completed'}</span></div>
      <dl class="dl" style="margin-top:20px">${rows}${x.ref ? `<dt>Bank reference</dt><dd class="num">${x.ref}</dd>` : ''}</dl>
      <div class="row" style="gap:8px;margin-top:18px"><button class="pill" style="flex:1" data-act="toast" data-v="In the app this shares the bank's receipt as a PDF.">${ic('doc', 16)}Receipt</button><button class="pill" style="flex:1" data-act="toast" data-v="A problem with a payment opens a case. If the money has not left, the release is frozen while we look.">${ic('help', 16)}Report a problem</button></div>` });
  });

  def('c-build', { product: 'client', group: 'Money', name: 'Build at Kasoa' }, () => {
    const roofState = st.roofApproved ? '<span class="chip cob">With Tenmina staff</span>' : '<span class="chip gold">Needs you</span>';
    const stage = (n, t, s, right, go) => `<li><button class="item"${go ? ` data-go="${go}"` : ''}><span class="ico${n <= 2 ? ' lime' : ''}" style="font-weight:800">${n <= 2 ? tick(18, 'var(--a-ink)') : n}</span><span class="grow"><span class="t">${t}</span><span class="s">${s}</span></span>${right}</button></li>`;
    return phone({ body: `${topBar('Build at Kasoa', 'Plot 14, Kasoa New Town · Kwame Builders Ltd')}
      <div class="panel" style="margin-top:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <div><div class="xs mut">Set aside</div><div class="b num" style="font-size:17px">$9,500</div></div><div><div class="xs mut">Paid out</div><div class="b num" style="font-size:17px">$14,250</div></div><div><div class="xs mut">Budget</div><div class="b num" style="font-size:17px">$38,000</div></div>
        <div style="grid-column:1/-1;margin-top:6px">${stepsBar([['Foundation', 'done'], ['Walls', 'done'], ['Roof', 'on'], ['Windows', ''], ['Finishing', '']])}</div></div>
      <div class="label">Stages</div>
      <ul class="list">${stage(1, 'Foundation', 'Passed 10 Oct · paid 12 Oct', '<span class="b num mut">$5,200</span>')}${stage(2, 'Walls', 'Passed 26 Nov · paid 28 Nov', '<span class="b num mut">$3,980</span>')}${stage(3, 'Roof', 'Passed inspection 3 Dec · GH₵ 18,600', roofState, st.roofApproved ? 'c-approved' : 'c-approve')}${stage(4, 'Windows and doors', 'Next · about January', '')}${stage(5, 'Finishing', 'Later', '')}</ul>
      <div class="between" style="margin-top:14px"><span class="label" style="margin:0">Latest proof</span><button class="link small" data-go="c-proof">See all</button></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px"><button data-go="c-proof">${photo('Roof', '3 Dec', 84, true)}</button><button data-go="c-proof">${photo('Walls', '26 Nov', 84, true)}</button><button data-go="c-proof">${photo('Walls', '26 Nov', 84, true)}</button></div>` });
  });

  const moneyBox = (fromT, toT, toS, bank = 'GCB Bank') => `<section class="panel" aria-label="Where the money goes" style="margin-top:22px;padding:18px">
      <div class="row" style="gap:14px"><span class="mcard" aria-hidden="true"></span><span class="grow" style="flex:1;min-width:0"><span class="xs b mut" style="display:block">From</span><span class="b" style="display:block;font-size:15px">${fromT}</span></span></div>
      <div class="row" style="gap:14px;padding:6px 0"><span style="width:44px;display:flex;justify-content:center;flex:none"><span class="flow-v" aria-hidden="true"></span></span><span class="chip soft" style="font-weight:600;color:var(--a-mut)">Sent by ${bank}, not Tenmina</span></div>
      <div class="row" style="gap:14px"><span class="ico round lime" style="width:44px;height:44px;border-radius:22px;font-size:14px;font-weight:800" aria-hidden="true">${toT.split(' ').map(w => w[0]).slice(0, 2).join('')}</span><span style="flex:1;min-width:0"><span class="xs b mut" style="display:block">To</span><span class="b" style="display:block;font-size:15px">${toT}</span><span class="small mut row" style="gap:5px">${toS} · <span class="okt">${tick(13)}name matched</span></span></span></div></section>`;

  def('c-approve', { product: 'client', group: 'Money', name: 'Pay for the roof' }, () => phone({ body: `
    <div class="between">${backBtn()}<span class="chip gold" style="height:28px">Needs you</span></div>
    <h1 style="margin:20px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">Pay for the roof</h1>
    <div class="amount" style="font-size:46px">GH₵ 18,600</div>
    <div class="small mut" style="font-size:13px">About $1,240 · rate confirmed before it moves</div>
    ${moneyBox('Your account · Kasoa build', 'Kwame Builders Ltd', 'Ecobank ••• 4410', 'GCB Bank')}
    <dl class="dl" style="margin-top:16px">
      <dt>Proof</dt><dd><button class="okt" data-go="c-proof">${tick(14)}Roof inspected · 4 sealed photos</button></dd>
      <dt>Approvals</dt><dd>You, then 2 Tenmina staff</dd>
    </dl>`, foot: holdBlock('c-approved') }));

  def('c-proof', { product: 'client', group: 'Money', name: 'Proof: sealed photos' }, () => phone({ body: `
    ${topBar('Proof for the roof', 'Kofi Mensah, inspector · 3 Dec')}
    <div class="photo" style="height:210px;margin-top:16px;border-radius:18px" role="img" aria-label="Roof, north face">${roof}<span class="seal" style="left:10px;bottom:10px;height:26px;font-size:12px;padding:0 10px">${tick(12, 'var(--a-ink)')}Sealed 10:14 · inside the plot</span></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">${photo('North', '', 60, true)}${photo('East', '', 60, true)}${photo('Gutters', '', 60, true)}${photo('Ridge', '', 60, true)}</div>
    <div class="label">What the seal shows</div>
    <ul class="list">
      ${item({ tag: 'div', icon: icoBox('clock'), t: 'Taken 3 Dec, 10:14 to 10:24', s: 'Time from the phone and the network' })}
      ${item({ tag: 'div', icon: icoBox('pin'), t: 'Inside the plot boundary', s: 'Plot 14, Kasoa New Town · within 6 m' })}
      ${item({ tag: 'div', icon: icoBox('lock'), t: 'Not changed since it was taken', s: 'Seal code a3f9 7c21 e04b 9d10' })}
    </ul>
    <div class="label">Inspector's checklist</div>
    <ul class="list">${['Roof covering complete', 'Fascia and gutters fixed', 'No leaks after the water test'].map(t => `<li><div class="item" style="padding:9px 0">${tick(16)}<span class="grow">${t}</span></div></li>`).join('')}</ul>` }));

  def('c-approved', { product: 'client', group: 'Money', name: 'Approved' }, () => phone({ body: `
    ${doneMark}
    <h1 class="h1" style="text-align:center;margin-top:18px">You approved GH₵ 18,600</h1>
    <p class="mut" style="text-align:center;line-height:1.5;margin:8px 12px 0">for the roof at Kasoa. Nothing moves yet. A Tenmina reviewer checks it, then an approver releases it, and GCB Bank sends it to Kwame Builders Ltd.</p>
    <div class="panel" style="margin-top:22px">${stepsBar([['You · 10:52', 'done'], ['Reviewer · now', 'on'], ['Approver', '']])}</div>
    <div class="small mut" style="margin-top:14px;text-align:center">We tell you when it is paid, with the bank's reference.</div>`,
    foot: '<button class="btn" data-tab="c-home">Done</button>' }));

  /* ---- property ---- */
  def('c-property', { product: 'client', group: 'Property', name: 'Property' }, () => phone({ tab: 'c-property', body: `
    <h1 class="h1">Property</h1>
    <div class="small mut">Land checks before you buy, and your building projects.</div>
    <button class="panel" data-go="c-check" style="display:block;width:100%;text-align:left;margin-top:18px">
      <div class="between"><span class="chip cob">Land check in progress</span><span class="mut">${ic('chev', 16, 2.4)}</span></div>
      <div class="h2" style="margin-top:10px;font-size:19px">Plot at Aburi</div><div class="small mut">Akuapem South · ordered 25 Nov</div>
      <div style="margin-top:12px">${stepsBar([['Documents', 'done'], ['Lands Commission', 'done'], ['Site visit', 'on'], ['Report', '']])}</div>
    </button>
    <button class="pill lime" style="width:100%;margin-top:12px;height:50px" data-go="c-order1">${ic('plus', 16, 2.4)}Order a land check</button>
    <div class="label">Checked</div>
    <ul class="list">${item({ go: 'c-report', icon: icoBox('pin'), t: 'Plot 14, Kasoa New Town', s: 'Checked 14 Mar 2026', right: '<span class="verdict green" style="height:26px;font-size:12px">' + ic('shieldTick', 13, 2.2) + 'Green</span>', chev: true })}</ul>
    <div class="label">Managed for you</div>
    <ul class="list">${item({ go: 'c-house', icon: icoBox('key'), t: 'House at Tema', s: 'Let · rent GH₵ 4,500 into your account', chev: true })}</ul>
    <div class="label">Building</div>
    <ul class="list">${item({ go: 'c-build', icon: ring(.6, '60 percent released'), t: 'Build at Kasoa', s: 'Stage 3 of 5 · Roof', chev: true })}</ul>` }));

  def('c-check', { product: 'client', group: 'Property', name: 'Land check: Plot at Aburi' }, () => {
    const s = (state, t, sub) => `<li style="display:flex;gap:12px;padding:10px 0"><span style="width:28px;height:28px;border-radius:14px;flex:none;display:grid;place-items:center;background:${state === 'done' ? 'var(--a-lime-tr)' : state === 'on' ? 'var(--a-cob-tint)' : 'var(--a-surf)'}">${state === 'done' ? tick(14) : state === 'on' ? '<span style="width:8px;height:8px;border-radius:4px;background:var(--a-cob)"></span>' : ''}</span><span><span class="b" style="display:block">${t}</span><span class="small mut">${sub}</span></span></li>`;
    return phone({ body: `${topBar('Plot at Aburi', 'Land check · Akuapem South')}
      <div class="panel fill" style="margin-top:16px"><div class="between"><span class="b">Report expected</span><span class="b">by 12 Dec</span></div><div class="small mut" style="margin-top:4px">Ordered 25 Nov · fee $180 paid</div></div>
      <ul class="list" style="margin-top:10px">
        ${s('done', 'Documents received', 'Site plan and indenture · 26 Nov')}
        ${s('done', 'Search at the Lands Commission', 'Official search fee paid with receipt · 2 Dec')}
        ${s('on', 'Site visit with the surveyor', 'Today at 13:30 · boundary walk and photos')}
        ${s('', 'Your report', 'A verdict with reasons, signed by the people who checked')}
      </ul>
      <div class="panel" style="margin-top:12px;box-shadow:inset 0 0 0 1.5px var(--a-gold)"><span class="b">Do not pay the seller yet.</span> <span class="small">Wait for the report. If you buy, the price can be held by GCB Bank until the title is transferred.</span></div>` });
  });

  def('c-order1', { product: 'client', group: 'Property', name: 'Order a check: where' }, () => phone({ body: `
    ${topBar('Order a land check', 'Step 1 of 3 · Where is the plot?')}
    <div style="margin-top:14px">${stepsBar([['Where', 'on'], ['Documents', ''], ['Pay', '']])}</div>
    <label class="field" for="o-reg"><span>Region</span><input id="o-reg" class="input" value="Eastern"></label>
    <label class="field" for="o-dis"><span>District</span><input id="o-dis" class="input" value="Akuapem South"></label>
    <label class="field" for="o-town"><span>Town or area</span><input id="o-town" class="input" value="Aburi"></label>
    <label class="field" for="o-how"><span>How do we find it?</span><textarea id="o-how" class="input" style="height:76px;padding:12px 14px;resize:none">Near the Methodist school, second plot on the left after the junction.</textarea></label>
    <button class="pill" style="margin-top:12px">${ic('pin', 16)}Drop a pin on the map</button>`,
    foot: '<button class="btn" data-go="c-order2">Continue</button>' }));

  def('c-order2', { product: 'client', group: 'Property', name: 'Order a check: documents' }, () => phone({ body: `
    ${topBar('Order a land check', 'Step 2 of 3 · Documents and seller')}
    <div style="margin-top:14px">${stepsBar([['Where', 'done'], ['Documents', 'on'], ['Pay', '']])}</div>
    <div class="label">Documents you have</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('doc'), t: 'Site plan.pdf', s: '1.2 MB · added', right: tick(16) })}${item({ tag: 'div', icon: icoBox('doc'), t: 'Indenture.jpg', s: '2.8 MB · added', right: tick(16) })}</ul>
    <button class="pill" style="width:100%;margin-top:8px">${ic('plus', 16, 2.4)}Add a document</button>
    <div class="label">The seller</div>
    <label class="field" for="o-sel" style="margin-top:0"><span>Name</span><input id="o-sel" class="input" value="Kwabena Addo"></label>
    <label class="field" for="o-ph"><span>Phone</span><input id="o-ph" class="input" value="+233 24 000 0000"></label>
    <div class="small mut" style="margin-top:10px">We contact the seller only to arrange the site visit.</div>`,
    foot: '<button class="btn" data-go="c-order3">Continue</button>' }));

  def('c-order3', { product: 'client', group: 'Property', name: 'Order a check: pay' }, () => phone({ body: `
    ${topBar('Order a land check', 'Step 3 of 3 · Check and pay')}
    <div style="margin-top:14px">${stepsBar([['Where', 'done'], ['Documents', 'done'], ['Pay', 'on']])}</div>
    <dl class="dl" style="margin-top:12px"><dt>Plot</dt><dd>Aburi · Akuapem South</dd><dt>Documents</dt><dd>2 added</dd><dt>Seller</dt><dd>Kwabena Addo</dd><dt>Report by</dt><dd>about 14 days</dd></dl>
    <div class="label">The report covers</div>
    <ul class="list">${['Search at the Lands Commission', 'Site visit and boundary check', 'Disputes and court cases', 'Planning zone and government acquisition'].map(t => `<li><div class="item" style="padding:8px 0">${tick(15)}<span class="grow small" style="font-size:14px">${t}</span></div></li>`).join('')}</ul>
    <div class="panel fill" style="margin-top:12px"><div class="between"><span class="b">Tenmina's fee</span><b class="num" style="font-size:18px">$180</b></div><div class="small mut" style="margin-top:4px">Paid by card through our payment partner. This is our fee, not money held for you.</div></div>`,
    foot: '<button class="btn" data-go="c-order-done">Pay $180</button>' }));

  def('c-order-done', { product: 'client', group: 'Property', name: 'Order placed' }, () => phone({ body: `
    ${doneMark}<h1 class="h1" style="text-align:center;margin-top:18px">Your check has started</h1>
    <p class="mut" style="text-align:center;margin:6px 0 0">Receipt TNM-R-0192 · $180 paid</p>
    <div class="label" style="margin-top:26px">What happens next</div>
    <ul class="list">${[['Today', 'We read your documents.'], ['This week', 'We search at the Lands Commission.'], ['Next week', 'The surveyor and our inspector visit the plot.'], ['In about 14 days', 'You get the report with a verdict.']].map(([a, b]) => `<li><div class="item" style="padding:9px 0"><span class="b" style="width:110px;flex:none">${a}</span><span class="grow">${b}</span></div></li>`).join('')}</ul>`,
    foot: '<button class="btn" data-tab="c-property">Done</button>' }));

  def('c-report', { product: 'client', group: 'Property', name: 'Report with a verdict' }, () => {
    const sec = (t, r) => `<li><div class="item"><span class="grow"><span class="t" style="font-size:14.5px">${t}</span><span class="s">${r}</span></span>${tick(16)}</div></li>`;
    return phone({ body: `${topBar('Plot 14, Kasoa New Town', 'Land check report · 14 Mar 2026')}
      <div class="panel" style="margin-top:16px"><span class="verdict green">${ic('shieldTick', 15, 2.2)}Green · no problems found</span>
        <p class="small" style="line-height:1.5;margin:10px 0 0">We found nothing that should stop you buying this plot. The report is valid for 90 days from the date above.</p></div>
      <div class="label">Section by section</div>
      <ul class="list">${sec('Search at the Lands Commission', 'Title registered to the seller · no other claims')}${sec('Site visit', 'Boundaries match the site plan · pillars in place')}${sec('Disputes and court cases', 'None found at the High Court registry')}${sec('Planning zone', 'Residential')}${sec('Government acquisition', 'Not affected')}</ul>
      <div class="label">Signed by</div>
      <ul class="list">${item({ tag: 'div', icon: icoBox('user'), t: 'Adom Surveys', s: 'Licensed surveyor' })}${item({ tag: 'div', icon: icoBox('user'), t: 'Ama Boateng', s: 'Lawyer' })}</ul>
      <button class="pill" style="width:100%;margin-top:10px" data-act="toast" data-v="In the app this opens the signed report file.">${ic('doc', 16)}Open the signed report file</button>
      <div class="small mut" style="margin-top:12px;line-height:1.45">A verdict is always one of Green, Amber or Red, shown with its word and this shield. These colours are used for nothing else.</div>` });
  });

  /* ---- family ---- */
  def('c-family', { product: 'client', group: 'Family', name: 'Family' }, () => phone({ tab: 'c-family', body: `
    <h1 class="h1">Family</h1>
    <div class="small mut">Bills and fees paid straight to the school or hospital. Never as cash.</div>
    <div class="row" style="gap:10px;margin-top:18px">
      <div class="panel" style="flex:1;padding:14px"><span class="ico round lime" style="width:40px;height:40px;font-weight:800">E</span><div class="b" style="margin-top:8px">Esi</div><div class="xs mut">Ridge School · Year 4</div></div>
      <div class="panel" style="flex:1;padding:14px"><span class="ico round cob" style="width:40px;height:40px;font-weight:800;color:var(--a-cob-t)">AE</span><div class="b" style="margin-top:8px">Auntie Efua</div><div class="xs mut">Dansoman · care visits</div></div></div>
    <div class="label">Payments</div>
    <ul class="list">
      ${item({ go: 'c-bill', icon: icoBox('doc'), t: 'Hospital bill · Auntie Efua', s: 'Korle Bu Teaching Hospital · GH₵ 4,850', right: '<span class="chip cob">With staff</span>' })}
      ${item({ go: 'c-receipt', icon: icoBox('doc'), t: 'Term 1 fees · Esi', s: 'Ridge School · paid 14 Nov', right: '<span class="chip ok">Paid</span>' })}
      ${item({ icon: icoBox('clock'), t: 'Term 2 fees · Esi', s: 'Invoice expected by 20 Dec', tag: 'div' })}
    </ul>
    <div class="label">Bills and cover</div>
    <ul class="list">${item({ go: 'c-bills', icon: icoBox('bolt'), t: "Bills at Auntie Efua's house", s: 'ECG and Ghana Water · monthly', right: st.flags.ecgDec ? '' : '<span class="chip gold">Needs you</span>', chev: !!st.flags.ecgDec })}${item({ go: 'c-cover', icon: icoBox('shield'), t: 'Health cover · Auntie Efua', s: 'Sample Insurer Ltd · renews 1 Mar', chev: true })}</ul>
    <div class="label">Visits</div>
    <ul class="list">${item({ go: 'c-care', icon: icoBox('heart'), t: 'Care visit · Auntie Efua', s: 'Visited 28 Nov · next 28 Dec', chev: true })}</ul>` }));

  def('c-bill', { product: 'client', group: 'Family', name: 'Hospital bill' }, () => phone({ body: `
    <div class="between">${backBtn()}<span class="chip cob" style="height:28px">With Tenmina staff</span></div>
    <h1 style="margin:20px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">Hospital bill · Auntie Efua</h1>
    <div class="amount">GH₵ 4,850</div><div class="small mut">About $323 · you approved on 2 Dec</div>
    ${moneyBox("Your account · Auntie Efua's care", 'Korle Bu Teaching Hospital', 'GCB ••• 7730')}
    <div class="label">Approvals</div>
    <div class="panel">${stepsBar([['You · 2 Dec', 'done'], ['Reviewer · 2 Dec', 'done'], ['Approver · today', 'on']])}<div class="small mut" style="margin-top:10px">Clears today at 16:30 if the approver signs.</div></div>
    <div class="label">Checked</div>
    <ul class="list">${['Invoice from the hospital, sealed', 'Patient name matches Auntie Efua', 'Paid to the hospital only, never as cash'].map(t => `<li><div class="item" style="padding:9px 0">${tick(16)}<span class="grow">${t}</span></div></li>`).join('')}</ul>` }));

  def('c-care', { product: 'client', group: 'Family', name: 'Care visit report' }, () => phone({ body: `
    ${topBar('Care visit · Auntie Efua', '28 Nov · Akosua Darko, care visitor')}
    <div class="panel fill" style="margin-top:16px"><p style="margin:0;line-height:1.5">Auntie Efua was well and in good spirits. Her blood pressure tablets will run out in about 10 days. She asked for a new mattress.</p></div>
    <div class="label">Checked</div>
    <ul class="list">${['Medicines in the house', 'Food in the house', 'House clean and safe'].map(t => `<li><div class="item" style="padding:9px 0">${tick(16)}<span class="grow">${t}</span></div></li>`).join('')}
      <li><div class="item" style="padding:9px 0"><span class="chip gold" style="height:22px">Asked for</span><span class="grow">A new mattress</span></div></li></ul>
    <div class="label">Photos · 3 sealed</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${photo('Kitchen', '10:02', 84)}${photo('Medicines', '10:05', 84)}${photo('Bedroom', '10:09', 84)}</div>
    <ul class="list" style="margin-top:10px">${item({ tag: 'div', icon: icoBox('lock'), t: '<button class="link" data-act="chat" data-v="care" style="color:inherit;text-decoration:none">Chat from this visit</button>', s: 'Closed at 10:40 · 3 messages', chev: true })}</ul>
    <div class="small mut" style="margin-top:12px">Next visit 28 Dec.</div>` }));

  def('c-receipt', { product: 'client', group: 'Family', name: 'Receipt' }, () => phone({ body: `
    ${topBar('Receipt', "Esi's school fees · term 1")}
    <div style="text-align:center;margin-top:24px"><span class="chip ok">Paid</span><div class="amount" style="margin-top:8px">GH₵ 20,625</div><div class="small mut">$1,375 · 14 Nov 2026</div></div>
    <dl class="dl" style="margin-top:20px">
      <dt>From</dt><dd>Your account · school fees</dd><dt>To</dt><dd>Ridge School · Stanbic ••• 0921</dd><dt>Sent by</dt><dd>GCB Bank</dd><dt>Bank reference</dt><dd class="num">GCB-TRX-88213</dd>
      <dt>Approved by</dt><dd>You, Abena Asante, Yaw Darko</dd><dt>School's receipt</dt><dd><span class="okt">${tick(14)}Sealed photo</span></dd></dl>
    <div style="margin-top:14px">${photo("School's receipt", '15 Nov', 120)}</div>` }));

  def('c-you', { product: 'client', group: 'You', name: 'You' }, () => phone({ tab: 'c-you', body: `
    <div class="row" style="gap:14px"><span class="ico round lime" style="width:56px;height:56px;border-radius:28px;font-size:18px;font-weight:800">AO</span><div><h1 class="h1" style="font-size:22px">Ama Owusu</h1><div class="small mut">London · +44 ••• 812</div></div></div>
    <div class="label">Security</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('face'), t: 'Face ID for approvals', right: '<span class="chip ok">On</span>' })}${item({ tag: 'div', icon: icoBox('lock'), t: 'Code from an authenticator app', s: 'Used on the portal and as a backup', right: '<span class="chip ok">On</span>' })}${item({ tag: 'div', icon: icoBox('phone'), t: 'Trusted phones', s: 'iPhone 15 · this phone', right: '<span class="b">1</span>' })}</ul>
    <div class="label">Account</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('globe'), t: 'Home country', s: 'Ghana', chev: true })}${item({ tag: 'div', icon: icoBox('money'), t: 'Show amounts in', s: 'US dollars and cedis', chev: true })}${item({ tag: 'div', icon: icoBox('bell'), t: 'Notifications', s: 'Needs you, payments, visits', chev: true })}</ul>
    <div class="label">Help</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('help'), t: 'Talk to us', s: 'Chat or call, 8:00 to 20:00 Ghana time', chev: true })}${item({ tag: 'div', icon: icoBox('shield'), t: 'How your money is kept safe', chev: true })}${item({ tag: 'div', icon: icoBox('out'), t: 'Sign out' })}</ul>` }));

  /* ---- errands and more ---- */
  const ERRANDS = [
    { id: 'birth', n: 'Birth certificate', s: 'For a child or a relative', time: 'About 3 weeks', fee: '$45', official: 'GH₵ 250', where: 'Births and Deaths Registry', need: ['Hospital record of the birth or a weighing card', "Parents' Ghana Cards", 'A form signed by a parent'] },
    { id: 'card', n: 'Ghana Card for a relative', s: 'Book, prepare, go with them', time: 'About 2 weeks', fee: '$35', official: 'Free for a first card', where: 'National Identification Authority', need: ['Birth certificate or passport', 'Proof of address', 'The relative attends in person'] },
    { id: 'pass', n: 'Passport renewal help', s: 'Forms, booking, collection', time: 'About 6 weeks', fee: '$60', official: 'Set by the Passport Office', where: 'Passport Office', need: ['The old passport', 'Ghana Card', 'The applicant attends for photos'] },
    { id: 'probate', n: 'Letters of administration', s: "A late relative's estate", time: '3 to 6 months', fee: 'From $250', official: 'Court fees', where: 'High Court probate registry', need: ['Death certificate', 'Family tree affidavit', 'A lawyer, arranged by us'] },
    { id: 'biz', n: 'Register a business', s: 'Company or sole trader', time: 'About 2 weeks', fee: '$80', official: 'Set by the Registrar', where: 'Office of the Registrar of Companies', need: ['Ghana Cards of the owners', 'A business address', 'The business name'] },
    { id: 'util', n: 'Connect electricity or water', s: 'For a new or empty house', time: '2 to 4 weeks', fee: '$40', official: 'Set by ECG or Ghana Water', where: 'ECG or Ghana Water', need: ['Proof you own the house', 'Site plan', 'An inspection by the utility'] },
    { id: 'docs', n: 'Collect and send documents', s: 'Pick up, scan, courier', time: 'About 1 week', fee: '$25', official: 'Courier at cost', where: 'Anywhere in Accra or Kumasi', need: ['Who holds the documents', 'Where they go'] },
    { id: 'watch', n: 'Check on my house or land', s: 'A visit with sealed photos', time: 'Within a week', fee: '$30 a visit', official: 'None', where: 'Your property', need: ['The address or the plot on a map', 'Anything to look at'] },
  ];
  const svc = (go, i, t, s, act) => `<button class="panel" ${act ? `data-act="${act}"` : `data-go="${go}"`} style="text-align:left;padding:14px;display:flex;flex-direction:column;gap:8px;min-height:112px">${icoBox(i)}<span><span class="b" style="display:block;font-size:14px">${t}</span><span class="xs mut">${s}</span></span></button>`;
  def('c-errands', { product: 'client', group: 'Errands and more', name: 'Errands' }, () => phone({ tab: 'c-errands', body: `
    <h1 class="h1">Errands</h1>
    <div class="small mut">Paperwork and tasks done at home, with proof at every step.</div>
    <button class="panel" data-go="c-errand" style="display:block;width:100%;text-align:left;margin-top:18px">
      <div class="between"><span class="chip cob">In progress</span><span class="mut">${ic('chev', 16, 2.4)}</span></div>
      <div class="h2" style="margin-top:10px;font-size:19px">Birth certificate for Esi</div><div class="small mut">Births and Deaths Registry · agent Yaw Mensah</div>
      <div style="margin-top:12px">${stepsBar([['Documents', 'done'], ['At the registry', 'on'], ['Ready', ''], ['Handed over', '']])}</div></button>
    <button class="pill lime" style="width:100%;margin-top:12px;height:50px" data-go="c-errand-cat">${ic('plus', 16, 2.4)}Start an errand</button>
    <div class="label">Coming up</div>
    <ul class="list">${item({ go: 'c-event', icon: icoBox('cake'), t: "Mum's 70th thanksgiving", s: 'Event · 14 Feb 2027 · 3 vendors', right: '<span class="chip gold">Needs you</span>' })}</ul>
    <div class="label">Everything we can do at home</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${svc('c-order1', 'pin', 'Check land', 'Before you buy')}${svc('c-build', 'home', 'Build in stages', 'Pay each stage on proof')}
      ${svc('c-house', 'key', 'Manage a house', 'Rent, repairs, visits')}${svc('c-bills', 'bolt', 'Bills at home', 'Electricity, water, rates')}
      ${svc('c-bill', 'doc', 'School and hospital', 'Paid to them directly')}${svc('c-care', 'heart', 'Care visits', 'Someone checks on them')}
      ${svc('c-event', 'cake', 'Events', 'Funerals, weddings, birthdays')}${svc('c-cover', 'shield', 'Cover for family', 'Health and funeral cover')}
    </div>
    <div class="small mut" style="margin-top:14px;line-height:1.45">Every line pays only checked institutions, suppliers and professionals. Never cash to a person.</div>` }));

  def('c-errand-cat', { product: 'client', group: 'Errands and more', name: 'Start an errand' }, () => phone({ body: `
    ${topBar('Start an errand', 'Ghana · prices are samples')}
    <div style="position:relative;margin-top:16px"><span class="mut" style="position:absolute;left:14px;top:15px">${ic('search', 18)}</span><input id="er-q" class="input" placeholder="What do you need done?" style="padding-left:42px" aria-label="Search errands"></div>
    <ul class="list" id="er-list" style="margin-top:6px">${ERRANDS.map(e => `<li data-q="${(e.n + ' ' + e.s).toLowerCase()}"><button class="item" data-act="errand" data-v="${e.id}">${icoBox(e.id === 'watch' ? 'camera' : 'doc')}<span class="grow"><span class="t">${e.n}</span><span class="s">${e.s} · ${e.time}</span></span><span class="b num small">${e.fee}</span></button></li>`).join('')}</ul>
    <button class="panel fill" data-act="toast" data-v="Tell us what you need. A case manager replies with the steps, the official fees and our charge before anything starts." style="display:flex;gap:12px;width:100%;text-align:left;margin-top:12px">${icoBox('help')}<span><b style="display:block">Something else</b><span class="small mut">Ask us and we quote first</span></span></button>` }), root => {
    const q = root.querySelector('#er-q'); q.addEventListener('input', () => { const v = q.value.toLowerCase(); root.querySelectorAll('#er-list li').forEach(li => { li.hidden = !li.dataset.q.includes(v); }); });
  });

  def('c-errand-item', { product: 'client', group: 'Errands and more', name: 'Errand: what it takes' }, () => {
    const e = ERRANDS.find(x => x.id === st.errSel) || ERRANDS[0];
    return phone({ body: `${topBar(e.n, e.where)}
      <div class="panel" style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><div class="xs mut b">Takes</div><div class="b">${e.time}</div></div><div><div class="xs mut b">Our charge</div><div class="b num">${e.fee}</div></div></div>
      <div class="label">What we need from you</div>
      <ul class="list">${e.need.map(t => `<li><div class="item" style="padding:9px 0">${icoBox('doc')}<span class="grow">${t}</span></div></li>`).join('')}</ul>
      <div class="label">How it works</div>
      <ul class="list">${['A checked agent does each step and checks in with a sealed photo.', 'Official fees are paid from your account straight to ' + e.where + '. Never in cash.', 'Each receipt and the finished document are added here.', "We finish only when the document is checked and handed over."].map((t, i) => `<li><div class="item" style="padding:9px 0;align-items:flex-start"><span class="ico round" style="width:26px;height:26px;font-size:12px;font-weight:800">${i + 1}</span><span class="grow small" style="font-size:14px;line-height:1.4">${t}</span></div></li>`).join('')}</ul>
      <dl class="dl" style="margin-top:8px"><dt>Official fee</dt><dd>${e.official} · from your account</dd><dt>Our charge</dt><dd>${e.fee} · by card</dd></dl>`,
      foot: `<button class="btn" data-act="startErrand">Start · pay ${e.fee.replace('From ', '')} by card</button>` });
  });

  def('c-errand', { product: 'client', group: 'Errands and more', name: 'Errand in progress' }, () => {
    const s = (state, t, sub, extra = '') => `<li style="display:flex;gap:12px;padding:10px 0"><span style="width:28px;height:28px;border-radius:14px;flex:none;display:grid;place-items:center;background:${state === 'done' ? 'var(--a-lime-tr)' : state === 'on' ? 'var(--a-cob-tint)' : 'var(--a-surf)'}">${state === 'done' ? tick(14) : state === 'on' ? '<span style="width:8px;height:8px;border-radius:4px;background:var(--a-cob)"></span>' : ''}</span><span style="flex:1"><span class="b" style="display:block">${t}</span><span class="small mut">${sub}</span>${extra}</span></li>`;
    return phone({ body: `${topBar('Birth certificate for Esi', 'Births and Deaths Registry, Accra')}
      <div class="panel fill" style="margin-top:16px"><div class="between"><span class="b">Expected</span><span class="b">by 19 Dec</span></div><div class="small mut" style="margin-top:4px">Agent Yaw Mensah · ID checked</div></div>
      <ul class="list" style="margin-top:10px">
        ${s('done', 'Documents received', 'Hospital record and Ghana Cards · 24 Nov', `<div style="width:120px;margin-top:8px">${photo('', '24 Nov', 64)}</div>`)}
        ${s('done', 'Official fee paid to the registry', 'GH₵ 250 from your account · receipt sealed 27 Nov')}
        ${s('on', 'At the registry', 'Application lodged 2 Dec · agent checked in 09:40')}
        ${s('', 'Certificate ready', 'We check it against the record')}
        ${s('', 'Handed over', 'To Ama Boateng, your representative, with a signature')}
      </ul>
      <button class="pill" style="width:100%;margin-top:10px;background:var(--a-cob-tint);color:var(--a-cob-t)" data-act="chat" data-v="errand"><span style="width:8px;height:8px;border-radius:4px;background:var(--a-lime-d)"></span>Chat with Yaw · open now</button>
      <button class="pill" style="width:100%;margin-top:8px" data-act="toast" data-v="Between steps, messages go to your case manager.">${ic('help', 16)}Message your case manager</button>` });
  });

  def('c-bills', { product: 'client', group: 'Errands and more', name: 'Bills at home' }, () => {
    const done = st.flags.ecgDec;
    return phone({ body: `${topBar('Bills at home', "Auntie Efua's house, Dansoman")}
      ${done ? '' : `<button class="panel" data-go="c-bill-approve" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-top:16px;box-shadow:inset 0 0 0 1.5px var(--a-gold)"><span class="ico" style="background:var(--a-gold-bg);color:var(--a-gold-t)">${ic('bolt', 20)}</span><span style="flex:1"><b style="display:block">December electricity</b><span class="small mut">ECG prepaid · GH₵ 900 · due 5 Dec</span></span><span class="chip gold">Needs you</span></button>`}
      <div class="label">Paid each month</div>
      <ul class="list">
        ${item({ tag: 'div', icon: `<span class="ico round" style="font-size:13px;font-weight:800">EC</span>`, t: 'ECG prepaid', s: 'Meter ••• 4471 · about GH₵ 900', right: done ? '<span class="chip cob">With staff</span>' : '<span class="chip gold">Needs you</span>' })}
        ${item({ tag: 'div', icon: `<span class="ico round" style="font-size:13px;font-weight:800">GW</span>`, t: 'Ghana Water Ltd', s: 'Account ••• 1190 · paid 1 Dec', right: '<span class="chip ok">Paid</span>' })}
        ${item({ tag: 'div', icon: `<span class="ico round" style="font-size:13px;font-weight:800">AM</span>`, t: 'Accra Metropolitan Assembly', s: 'Property rate · yearly in March', right: '<span class="small mut">Later</span>' })}
      </ul>
      <button class="pill" style="width:100%;margin-top:10px" data-go="c-addpayee">${ic('plus', 16, 2.4)}Add a bill</button>
      <div class="small mut" style="margin-top:14px;line-height:1.45">Paid from your free balance, or from a commitment you set aside for it. We remind you before each bill. Nothing is paid until you approve: silence is never approval.</div>` });
  });

  def('c-bill-approve', { product: 'client', group: 'Errands and more', name: 'Approve a bill' }, () => phone({ body: `
    <div class="between">${backBtn()}<span class="chip gold" style="height:28px">Needs you</span></div>
    <h1 style="margin:20px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">December electricity · Auntie Efua</h1>
    <div class="amount" style="font-size:46px">GH₵ 900</div>
    <div class="small mut" style="font-size:13px">About $60 · rate confirmed before it moves</div>
    ${moneyBox('Your account · free balance', 'ECG prepaid', 'Meter ••• 4471')}
    <dl class="dl" style="margin-top:16px"><dt>Proof</dt><dd><span class="okt">${tick(14)}Last token receipt, sealed</span></dd><dt>Approvals</dt><dd>You, then 2 Tenmina staff</dd></dl>`,
    foot: holdBlock('c-bills', { msg: 'You approved GH₵ 900 for ECG. Tenmina staff check it next.', flag: 'ecgDec' }) }));

  def('c-house', { product: 'client', group: 'Errands and more', name: 'Manage a house' }, () => {
    const q = st.flags.quote;
    const month = (m, s, ok) => `<div style="text-align:center;flex:1"><div style="height:34px;border-radius:10px;display:grid;place-items:center;background:${ok ? 'var(--a-lime-tr)' : 'var(--a-gold-bg)'}">${ok ? tick(14) : `<span class="xs b" style="color:var(--a-gold-t)">Due</span>`}</div><div class="xs mut" style="margin-top:4px">${m}</div></div>`;
    return phone({ body: `${topBar('House at Tema', 'Community 25 · 4 bedrooms')}
      <div class="panel" style="margin-top:16px"><div class="between"><span><span class="xs mut b" style="display:block">Rent</span><span class="amount" style="font-size:26px">GH₵ 4,500</span><span class="small mut"> a month</span></span><span class="chip ok">Let</span></div>
        <div class="small mut" style="margin-top:6px">Tenant Kweku Annan pays straight into your own account at GCB Bank. Tenmina never receives rent.</div>
        <div class="row" style="gap:6px;margin-top:12px">${month('Aug', '', 1)}${month('Sep', '', 1)}${month('Oct', '', 1)}${month('Nov', '', 1)}${month('Dec', '', 0)}</div></div>
      <div class="label">Repairs</div>
      ${q ? `<ul class="list">${item({ tag: 'div', icon: icoBox('tool'), t: 'Leaking kitchen tap', s: 'Mensah Plumbing chosen · paid after an inspection', right: '<span class="chip cob">Booked</span>' })}</ul>`
        : `<div class="panel" style="box-shadow:inset 0 0 0 1.5px var(--a-gold)"><div class="between"><b>Leaking kitchen tap</b><span class="chip gold">Choose a quote</span></div><div class="small mut" style="margin-top:2px">Reported by the tenant 29 Nov · 2 quotes from checked plumbers</div>
          ${[['Mensah Plumbing', 'GH₵ 650 · 2 days · rated 4.6'], ['Nii Fix Ltd', 'GH₵ 820 · 1 day · rated 4.8']].map(([a, b]) => `<button class="item" data-act="quote" data-v="${a}" style="margin-top:6px;border-top:1px solid var(--a-line)"><span class="grow"><span class="t">${a}</span><span class="s">${b}</span></span><span class="pill" style="height:34px;padding:0 12px;font-size:13px">Choose</span></button>`).join('')}</div>`}
      <div class="label">Inspections</div>
      <ul class="list">${item({ tag: 'div', icon: icoBox('camera'), t: 'Quarterly inspection', s: '15 Nov · 12 sealed photos · no problems', right: `<span class="okt small">${tick(13)}Done</span>` })}${item({ tag: 'div', icon: icoBox('clock'), t: 'Next inspection', s: 'February 2027' })}</ul>` });
  });

  def('c-event', { product: 'client', group: 'Errands and more', name: 'Event' }, () => {
    const paid = st.flags.canopy;
    const v = (ini, n, s, r) => item({ tag: 'div', icon: `<span class="ico round" style="font-size:13px;font-weight:800">${ini}</span>`, t: n, s, right: r });
    return phone({ body: `${topBar("Mum's 70th thanksgiving", 'Saturday 14 February 2027 · Kumasi')}
      <div class="panel" style="margin-top:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><div><div class="xs mut">Budget</div><div class="b num" style="font-size:17px">$6,000</div></div><div><div class="xs mut">Set aside</div><div class="b num" style="font-size:17px">$4,500</div></div><div><div class="xs mut">Paid</div><div class="b num" style="font-size:17px">$${paid ? '1,150' : '900'}</div></div></div>
      <div class="label">Vendors · all checked</div>
      <ul class="list">
        ${v('AK', "Auntie Ama's Kitchen Ltd", 'Food for 200 · deposit paid on a signed quote', '<span class="chip ok">Deposit paid</span>')}
        ${v('RR', 'Royal Rentals', 'Canopies and 200 chairs · GH₵ 7,500', paid ? '<span class="chip cob">With staff</span>' : '<button class="chip gold" data-go="c-event-approve">Needs you</button>')}
        ${v('KP', 'Kofi Photography', 'Photos and video · on the day', '<span class="small mut">After the day</span>')}
      </ul>
      ${paid ? '' : '<button class="btn" style="margin-top:14px" data-go="c-event-approve">Review the canopy deposit</button>'}
      <div class="small mut" style="margin-top:14px;line-height:1.45">Vendors are paid against a signed quote and, after the day, photos and a family confirmation. Every payment has a receipt here.</div>` });
  });

  def('c-event-approve', { product: 'client', group: 'Errands and more', name: 'Approve a vendor deposit' }, () => phone({ body: `
    <div class="between">${backBtn()}<span class="chip gold" style="height:28px">Needs you</span></div>
    <h1 style="margin:20px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">Canopy deposit · Mum's 70th</h1>
    <div class="amount" style="font-size:46px">GH₵ 3,750</div>
    <div class="small mut" style="font-size:13px">About $250 · half of the signed quote</div>
    ${moneyBox("Your account · Mum's 70th", 'Royal Rentals', 'Absa ••• 6612')}
    <dl class="dl" style="margin-top:16px"><dt>Proof</dt><dd><span class="okt">${tick(14)}Signed quote, sealed 30 Nov</span></dd><dt>Approvals</dt><dd>You, then 2 Tenmina staff</dd></dl>`,
    foot: holdBlock('c-event', { msg: 'You approved the canopy deposit. Tenmina staff check it next.', flag: 'canopy' }) }));

  def('c-cover', { product: 'client', group: 'Errands and more', name: 'Cover for family' }, () => phone({ body: `
    ${topBar('Cover for family', 'Policies from licensed insurers')}
    <div class="panel" style="margin-top:16px"><div class="between"><span class="chip ok">Active</span><span class="xs mut">Policy ••• 2207</span></div>
      <div class="h2" style="margin-top:10px">Health cover · Auntie Efua</div><div class="small mut">From Sample Insurer Ltd, a licensed insurer</div>
      <dl class="dl" style="margin-top:10px"><dt>Premium</dt><dd>GH₵ 380 a month</dd><dt>Paid to</dt><dd>The insurer's account, from yours</dd><dt>Renews</dt><dd>1 March 2027</dd></dl></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="pill" style="flex:1" data-act="toast" data-v="In the app this opens the insurer's policy document.">${ic('doc', 16)}Policy</button><button class="pill" style="flex:1" data-act="toast" data-v="We help you start the claim. The insurer decides it, not Tenmina.">Start a claim</button></div>
    <div class="label">Also available</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('shield'), t: 'Funeral cover', s: 'For a parent or relative · get a quote', chev: true })}${item({ tag: 'div', icon: icoBox('heart'), t: 'Health cover for another relative', s: 'Get a quote', chev: true })}</ul>
    <div class="small mut" style="margin-top:14px;line-height:1.45">The policy is the insurer's. Tenmina takes no premium into its own account and does not decide claims.</div>` }));

  /* ---- task chat (FR-CHT, RUL-37) ---- */
  // Sample word lists for the prototype only. Real lists are country configuration, one per language, written and checked by
  // native speakers (FR-CHT-003, Q-37). Every message is checked against every language of the country, because people mix
  // languages in one message. Per language: `inside` words are blocked anywhere in a word ("bullshit"); `whole` words only as a
  // whole word (short Twi words sit inside ordinary ones); `aimed` words only after "you" ("you are useless", "wo yɛ aboa");
  // `phrases` as written; `allow` keeps real words that contain a listed one.
  const CHAT_LANGS = {
    en: { name: 'English', inside: ['fuck', 'fuk', 'fck', 'fvck', 'phuck', 'cunt', 'shit', 'bitch', 'bastard', 'asshole', 'arsehole', 'dickhead', 'motherf', 'wank', 'whore', 'slut', 'nigga', 'nigger', 'twat', 'pussy'],
      whole: ['wtf', 'stfu', 'fu', 'fk', 'fyou'],
      aimed: ['idiot', 'stupid', 'fool', 'useless', 'nonsense', 'dumb', 'moron', 'lazy', 'thief', 'liar', 'ugly', 'ass', 'dick', 'prick'],
      you: ['you', 'u', 'ya', 'ur', 'youre', 'your', 'yu'], link: ['are', 'r', 're', 'is', 'so', 'such', 'very', 'a', 'an', 'the', 'big', 'bloody', 'fucking'],
      phrases: [], allow: ['shitake', 'shiitake', 'scunthorpe', 'cocktail', 'titbit'] },
    tw: { name: 'Twi', // seed words, every one [TO VERIFY] by native speakers
      inside: [], whole: ['kwasia', 'kwasea', 'gyimi', 'etwe', 'kote'],
      aimed: ['aboa', 'kwasia', 'kwasea', 'gyimi'], // "aboa" is "animal": blocked only when aimed at a person
      you: ['wo', 'woye', 'wone'], link: ['ye', 'y', 'ne', 'se'],
      phrases: ['wo maame twe', 'wo na twe'], allow: [] },
    fat: { name: 'Fante', // empty until a native speaker writes it; many Twi words are shared but spelled differently
      inside: [], whole: [], aimed: [], you: [], link: [], phrases: [], allow: [] },
    gaa: { name: 'Ga', // empty until a native speaker writes it (Q-37)
      inside: [], whole: [], aimed: [], you: [], link: [], phrases: [], allow: [] },
    ee: { name: 'Ewe', // empty until a native speaker writes it (Q-37)
      inside: [], whole: [], aimed: [], you: [], link: [], phrases: [], allow: [] },
  };
  const LEET = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '+': 't', '8': 'b' };
  const squash = w => w.replace(/(.)\1+/g, '$1'); // "fuuuck" -> "fuck", "gyimii" -> "gyimi"; lists are squashed the same way
  // Ghanaian letters as people type them: ɛ as e or 3, ɔ as o (Twi, Fante, Ga, Ewe); ɖ as d, ƒ as f, ɣ as g or gh, ʋ as v (Ewe);
  // ŋ as ng or n. Tone marks are dropped. Messages and lists are folded the same way, so a list can be written in proper spelling.
  const akan = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/ɛ/g, 'e').replace(/ɔ/g, 'o').replace(/ɖ/g, 'd').replace(/ƒ/g, 'f').replace(/ɣ/g, 'g').replace(/gh/g, 'g').replace(/ʋ/g, 'v').replace(/ŋ|ng/g, 'n');
  const fold = w => squash(akan(w).replace(/[^a-z ]/g, ''));
  function isOffensive(t) {
    let x = akan(t.toLowerCase()).replace(/[!|.?,]+(?=\s|$)/g, '').replace(/[01!|34@5$7+8]/g, c => LEET[c]); // "kwasea!": end punctuation is not a letter
    x = x.replace(/\b(\w)([\s._*-]+\w\b)+/g, m => m.replace(/[\s._*-]+/g, '')); // "f u c k", "f.u.c.k" -> "fuck"
    const words = x.split(/\s+/).map(w => w.replace(/[^a-z*]/g, '')).filter(Boolean);
    const plain = ' ' + words.map(w => squash(w.replace(/\*/g, ''))).join(' ') + ' ';
    const fl = a => a.map(fold);
    for (const L of Object.values(CHAT_LANGS)) {
      const inside = fl(L.inside), whole = fl(L.whole), allow = fl(L.allow);
      for (const w of words) {
        if (w.includes('*')) { const re = new RegExp('^' + w.replace(/\*+/g, '[a-z]{0,3}') + '$'); if (inside.some(r => re.test(r) || re.test(r + 'ing') || re.test(r + 'er'))) return true; }
        const z = squash(w.replace(/\*/g, ''));
        if (allow.includes(z)) continue;
        if (inside.some(r => z.includes(r)) || whole.includes(z)) return true;
      }
      if (L.phrases.some(ph => plain.includes(' ' + fold(ph) + ' '))) return true;
      if (L.aimed.length) {
        const A = fl(L.aimed).join('|'), Y = fl(L.you).join('|'), K = fl(L.link).join('|');
        if (new RegExp(` (${Y})( (${K}))* (${A})(s|ic|er)? | (${A}) (${Y}) `).test(plain)) return true;
      }
    }
    return false;
  }
  function blockReason(t) {
    const x = t.toLowerCase();
    if (/\b(momo|mobile money|pay me|cash)\b/.test(x) || /\b(send|transfer|give)\b.{0,20}\b(money|fee|fees|payment)\b.{0,20}\b(me|my)\b|\b(send|transfer|give) me\b.{0,25}\b(money|fee|fees|payment)\b/.test(x)) return 'payment';
    if (/\b(account|acct|a\/c)\b/.test(x) && /\d{6,}/.test(x.replace(/[\s-]/g, ''))) return 'account';
    if (/(\+?\d[\d\s-]{7,}\d)/.test(t) || /\b(whatsapp|call me on|my number)\b/.test(x)) return 'phone';
    if (isOffensive(t)) return 'offensive';
    return null;
  }
  const BLOCK_TEXT = {
    payment: { client: 'Not sent. Payments never go to a person. Tenmina never asks you to pay an agent directly.', worker: "Not sent. Fees are paid from the client's account to the agency, never to you." },
    account: { client: "Not sent. Bank and mobile money details can't be shared in chat.", worker: "Not sent. Bank and mobile money details can't be shared in chat." },
    phone: { client: "Not sent. Phone numbers and other contacts can't be shared. Keep the conversation here.", worker: "Not sent. Phone numbers and other contacts can't be shared. Keep the conversation here." },
    offensive: { client: 'Not sent. Please keep messages respectful.', worker: 'Not sent. Please keep messages respectful.' },
  };
  const THREADS = () => st.chats;
  function chatScreen(key, side) {
    const th = THREADS()[key];
    const bubble = m => {
      const mine = m.who === side;
      return `<div style="display:flex;flex-direction:column;align-items:${mine ? 'flex-end' : 'flex-start'};margin-top:10px">
        ${mine ? '' : `<span class="xs b mut" style="margin:0 0 3px 4px">${m.name}</span>`}
        <div style="max-width:78%;padding:10px 13px;border-radius:18px;${mine ? 'background:var(--a-cob);color:#FFFFFF;border-bottom-right-radius:6px' : 'background:var(--a-surf);border-bottom-left-radius:6px'};font-size:14.5px;line-height:1.4">${esc(m.text)}</div>
        <span class="xs mut" style="margin:3px 4px 0">${m.t}${mine ? '' : ` · <button class="link xs" style="color:var(--a-mut)" data-act="report">Report</button>`}</span></div>`;
    };
    const err = st.chatErr && st.chatErr.key === key ? st.chatErr : null;
    const foot = th.open
      ? `${err ? `<div class="small" role="alert" style="color:var(--a-red);background:var(--a-red-bg);border-radius:12px;padding:8px 12px;margin-bottom:8px;line-height:1.4">${BLOCK_TEXT[err.reason][side === 'client' ? 'client' : 'worker']}</div>` : ''}
        <div class="row" style="gap:8px"><input id="chat-in" class="input" placeholder="Message ${esc(th.other[side])}" value="${esc(err ? err.text : '')}" style="flex:1;height:48px;border-radius:24px;${err ? 'border-color:var(--a-red)' : ''}" aria-label="Message"><button class="circle-btn" data-act="chatSend" data-v="${key}" aria-label="Send" style="width:48px;height:48px;background:var(--a-cob);color:#FFFFFF">${ic('send', 18, 2.2)}</button></div>`
      : `<div class="small mut" style="text-align:center;padding:12px;border-radius:14px;background:var(--a-surf)">${th.closedNote}</div>`;
    return phone({ body: `${topBar(esc(th.title[side]), esc(th.sub), th.open && side === 'client' ? `<button class="chip soft" data-act="mute" aria-pressed="${st.chatMuted}">${st.chatMuted ? 'Muted' : 'Mute'}</button>` : '')}
      <div class="panel fill small" style="margin-top:14px;padding:10px 12px;line-height:1.45;display:flex;gap:10px;align-items:flex-start">${th.open ? '<span style="width:8px;height:8px;border-radius:4px;background:var(--a-lime-d);margin-top:5px;flex:none"></span>' : `<span class="mut" style="flex:none">${ic('lock', 14)}</span>`}<span>${th.open ? th.openNote[side] : 'Closed.'} ${side === 'client' ? 'Your' : 'The'} case manager can read this chat.</span></div>
      <div style="padding-bottom:8px">${th.msgs.map(bubble).join('')}</div>`, foot });
  }
  const chatAfter = key => root => {
    const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop = sc.scrollHeight;
    const i = root.querySelector('#chat-in'); if (i) { i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ACT.chatSend(key); } }); if (st.chatFocus) { i.focus(); st.chatFocus = false; } }
  };
  def('c-chat', { product: 'client', group: 'Errands and more', name: 'Chat with the agent', bottom: true }, () => chatScreen(st.chatSel || 'errand', 'client'), root => chatAfter(st.chatSel || 'errand')(root));
  def('f-chat', { product: 'field', group: 'Jobs', name: 'Task chat', bottom: true }, () => chatScreen('field', 'worker'), root => chatAfter('field')(root));

  /* ================= TENMINA FIELD ================= */
  def('f-jobs', { product: 'field', group: 'Jobs', name: 'Jobs' }, () => phone({ tab: 'f-jobs', body: `
    <div class="between"><div><div class="small mut">Wednesday 3 December · Kofi</div><h1 class="h1" style="font-size:28px">Jobs</h1></div>
      <button class="chip soft" style="height:32px;font-size:12.5px" data-act="sync" aria-label="Sync now">${'<span class="sync-i" style="display:inline-flex">' + ic('sync', 14, 2.2) + '</span>'}${st.queue ? 'Synced 08:12' : 'Synced now'}</button></div>
    <button data-go="${st.checkedIn ? 'f-inspect' : 'f-checkin'}" aria-label="Next job: roof inspection at Build at Kasoa, 10:00" style="margin-top:16px;display:block;width:100%;text-align:left;border-radius:20px;background:var(--a-surf);overflow:hidden">
      <div style="height:92px;position:relative;background:#E4E5EC">
        <svg width="100%" height="92" viewBox="0 0 354 92" preserveAspectRatio="none" role="img" aria-label="Route to the site, 14 km"><path d="M0 30 L354 18 M0 70 L354 80 M90 0 L120 92 M250 0 L230 92" stroke="#FFFFFF" stroke-width="7" fill="none"/><path d="M0 52 L354 48 M175 0 L182 92" stroke="#F4F4F8" stroke-width="4" fill="none"/><path d="M46 66 C 100 66, 120 30, 180 40 S 280 30, 300 34" stroke="var(--a-cob)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 4" fill="none"/><circle cx="46" cy="66" r="7" fill="var(--a-lime)" stroke="var(--a-ink)" stroke-width="2"/><path d="M300 34 m-9 -10 a9 9 0 1 1 18 0 c0 7 -9 15 -9 15 s-9 -8 -9 -15z" fill="var(--a-cob)"/><circle cx="300" cy="24" r="3.2" fill="#FFFFFF"/></svg>
        <span class="chip" style="position:absolute;left:10px;top:10px;height:24px;background:#FFFFFF;font-weight:700;font-size:11.5px">14 km · about 35 min</span></div>
      <div style="display:flex;align-items:stretch;padding:14px 16px"><div style="width:62px;flex:none;border-right:1.5px dashed #C9CAD6;padding-right:12px;display:flex;flex-direction:column;justify-content:center"><span class="xs b mut">Next</span><span class="num" style="font-size:22px;font-weight:800;letter-spacing:-.5px">10:00</span></div>
        <div style="flex:1;min-width:0;padding-left:14px"><span class="chip lime" style="height:22px;font-size:11px">Inspection</span><div style="font-size:19px;font-weight:800;letter-spacing:-.3px;margin-top:4px">Roof inspection</div><div class="small mut">Build at Kasoa · Stage 3 of 5</div></div></div>
      <div style="padding:0 16px 16px"><span class="btn" style="height:46px;border-radius:14px;font-size:15px">${st.checkedIn ? 'Continue the inspection' : 'Start · check in at the site'}</span></div></button>
    <div class="label" style="margin-top:20px">Later today</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('pin'), t: 'Boundary walk · Plot at Aburi', s: 'Site visit with the surveyor', right: '<span class="b num">13:30</span>' })}${item({ go: 'f-chat', icon: icoBox('doc'), t: 'Errand · Lands Commission', s: 'Official search · chat with the client', right: '<span class="b num">15:00</span>' })}${item({ tag: 'div', icon: icoBox('heart'), t: 'Care visit · Dansoman', s: 'Monthly visit for the Owusu family', right: '<span class="b num">16:30</span>' })}</ul>
    ${st.queue ? `<button class="panel fill" data-tab="f-queue" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-top:12px;padding:12px 14px">${ring(.33, '2 of 6 uploaded', 40)}<span><span class="b" style="display:block">${st.queue} captures waiting to upload</span><span class="small mut">Sealed on this phone. They upload when you have signal.</span></span></button>` : ''}` }));

  def('f-checkin', { product: 'field', group: 'Jobs', name: 'Check in at the site' }, () => phone({ body: `
    ${topBar('Check in', 'Roof inspection · Build at Kasoa')}
    <div style="margin-top:16px;height:300px;border-radius:20px;background:#E4E5EC;position:relative;overflow:hidden">
      <svg width="100%" height="300" viewBox="0 0 354 300" preserveAspectRatio="none" role="img" aria-label="Map: you are inside the plot boundary"><path d="M0 60 L354 40 M0 240 L354 260 M70 0 L100 300 M280 0 L260 300" stroke="#FFFFFF" stroke-width="10" fill="none"/><path d="M120 90 L245 80 L258 205 L128 214Z" fill="rgba(42,98,232,.12)" stroke="var(--a-cob)" stroke-width="2.5" stroke-dasharray="7 5"/><circle cx="188" cy="150" r="22" fill="rgba(198,234,75,.35)"/><circle cx="188" cy="150" r="8" fill="var(--a-lime)" stroke="var(--a-ink)" stroke-width="2.5"/></svg>
      <span class="chip" style="position:absolute;left:12px;top:12px;background:#FFFFFF">Plot 14 boundary</span></div>
    <div class="panel" style="margin-top:12px"><div class="row">${tick(18)}<span><span class="b" style="display:block">You are inside the plot</span><span class="small mut">Location accurate to 6 m · 10:06</span></span></div></div>
    <div class="small mut" style="margin-top:12px;line-height:1.45">Your check-in time and place are sealed with every photo you take here.</div>`,
    foot: '<button class="btn" data-act="checkin">Check in</button>' }));

  def('f-inspect', { product: 'field', group: 'Jobs', name: 'Roof inspection' }, () => {
    const names = ['Roof covering complete', 'Fascia and gutters fixed', 'No leaks after the water test'];
    const times = ['10:14', '10:17', '10:21', '10:24', '10:31', '10:33', '10:35'];
    const labels = ['North face', 'East face', 'Gutters', 'Ridge', 'Gutters close', 'South face', 'Valley'];
    return phone({ body: `${topBar('Roof inspection', 'Build at Kasoa · Stage 3 of 5 · checked in 10:06')}
      <div class="panel fill small" style="margin-top:14px;padding:10px 12px;line-height:1.4">The milestone is not paid until it passes. The client and two Tenmina staff see your result and photos.</div>
      <div class="label">Checklist</div>
      <ul class="list">${names.map((n, i) => `<li><button class="item" style="padding:9px 0" data-act="check" data-v="${i}" role="checkbox" aria-checked="${st.checks[i]}"><span style="width:22px;height:22px;border-radius:7px;flex:none;display:grid;place-items:center;${st.checks[i] ? 'background:var(--a-lime-tr)' : 'box-shadow:inset 0 0 0 1.5px #C9CAD6'}">${st.checks[i] ? tick(14) : ''}</span><span class="grow">${n}</span></button></li>`).join('')}</ul>
      <div class="between" style="margin-top:12px"><span class="label" style="margin:0">Photos · ${st.photos} sealed</span><span class="xs mut">GPS within the plot</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px">${Array.from({ length: st.photos }, (_, i) => photo(labels[i] || 'Photo', times[i] || '10:40', 96)).join('')}
        <button data-go="f-camera" style="border-radius:12px;height:96px;box-shadow:inset 0 0 0 1.5px #D5D6E0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:700">${ic('camera', 22)}Photo</button>
        <button data-act="toast" data-v="Recording works the same way: up to 60 seconds, sealed when you stop." style="border-radius:12px;height:96px;box-shadow:inset 0 0 0 1.5px #D5D6E0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:700">${ic('video', 22)}Video</button></div>
      <div class="label">Result</div>
      <div class="seg cob" role="radiogroup" aria-label="Result" style="grid-template-columns:1fr 1.4fr 1fr;grid-auto-flow:row;gap:6px;background:none;padding:0">${[['pass', 'Pass'], ['defects', 'Pass with defects'], ['fail', 'Fail']].map(([v, l]) => `<button role="radio" data-act="result" data-v="${v}" aria-checked="${st.result === v}" style="height:44px;border-radius:14px;${st.result === v ? '' : 'background:var(--a-surf);color:var(--a-ink)'}">${l}</button>`).join('')}</div>
      ${st.result === 'pass' && st.checks.includes(false) ? '<div class="small" style="color:var(--a-red);margin-top:8px">A pass needs every checklist item ticked.</div>' : ''}`,
      foot: `<button class="btn" data-go="f-done"${st.result === 'pass' && st.checks.includes(false) ? ' disabled' : ''}>Submit result</button><div class="hint">No signal? It is saved here and sent later.</div>` });
  });

  def('f-camera', { product: 'field', group: 'Jobs', name: 'Camera' }, () => `<div class="app" id="app"><div class="cam">
      <div class="between" style="position:absolute;left:18px;right:18px;top:54px;z-index:2"><button class="circle-btn" data-back aria-label="Close the camera" style="background:rgba(255,255,255,.16);color:#FFFFFF">${ic('close', 16, 2.4)}</button><span class="chip lime">${ic('pin', 12, 2.2)}Inside the plot · 6 m</span></div>
      <div class="view" style="margin-top:0">${roof.replace('class="scene"', 'class="scene" style="opacity:.92"')}<span style="position:absolute;inset:22% 14%;border:2px solid rgba(255,255,255,.7);border-radius:14px"></span></div>
      <div style="padding:20px 0 40px;display:flex;flex-direction:column;align-items:center;gap:10px;background:#0D0E14"><span class="small" style="opacity:.8">Gutters, close up</span><button class="shutter" data-act="shoot" aria-label="Take the photo"><i></i></button></div>
    </div></div>`);

  def('f-sealed', { product: 'field', group: 'Jobs', name: 'Sealed photo' }, () => phone({ body: `
    ${topBar('Check this capture')}
    <div class="photo" style="height:300px;margin-top:16px;border-radius:18px">${roof}<span class="seal" style="left:10px;bottom:10px;height:26px;font-size:12px;padding:0 10px">${tick(12, 'var(--a-ink)')}Sealed 10:31</span></div>
    <dl class="dl" style="margin-top:14px"><dt>Taken</dt><dd>3 Dec, 10:31</dd><dt>Place</dt><dd>Inside Plot 14 · 6 m</dd><dt>Seal code</dt><dd class="num">e81c 04d2 77ab 31f0</dd></dl>`,
    foot: '<button class="btn" data-act="usePhoto">Use this photo</button><button class="btn soft" data-go="f-camera">Take it again</button>' }));

  def('f-done', { product: 'field', group: 'Jobs', name: 'Result saved' }, () => phone({ body: `
    ${doneMark}<h1 class="h1" style="text-align:center;margin-top:18px">Result saved</h1>
    <p class="mut" style="text-align:center;margin:6px 16px 0;line-height:1.5">Roof inspection · ${st.result === 'pass' ? 'Pass' : st.result === 'fail' ? 'Fail' : 'Pass with defects'} · ${st.photos} sealed photos. Sending now. The client and two Tenmina staff will see it.</p>`,
    foot: '<button class="btn" data-act="backToJobs">Back to jobs</button>' }));

  def('f-queue', { product: 'field', group: 'Queue', name: 'Queue' }, () => phone({ tab: 'f-queue', body: `
    <h1 class="h1">Queue</h1><div class="small mut">Captures are sealed on this phone first, then upload.</div>
    ${st.queue ? `<ul class="list" style="margin-top:12px">${[['North face', '10:14', '2.1 MB'], ['East face', '10:17', '1.9 MB'], ['Gutters', '10:21', '2.4 MB'], ['Ridge', '10:24', '2.0 MB']].slice(0, st.queue).map(([a, b, c]) => `<li><div class="item"><span style="width:52px;flex:none">${photo(a, b, 52, true)}</span><span class="grow"><span class="t">${a}</span><span class="s">Roof inspection · ${b} · ${c}</span></span><span class="chip soft">Waiting</span></div></li>`).join('')}</ul>`
      : `<div class="panel fill" style="margin-top:16px;text-align:center;padding:28px 16px">${tick(28)}<div class="b" style="margin-top:8px">Everything is uploaded</div><div class="small mut">Nothing is waiting on this phone.</div></div>`}`,
    foot: st.queue ? '<button class="btn" data-act="sync">Tap to sync now</button><div class="hint">The first sync needs signal. After that, your jobs stay on this phone.</div>' : '', tab: 'f-queue' }));

  def('f-pay', { product: 'field', group: 'Pay', name: 'Pay' }, () => phone({ tab: 'f-pay', body: `
    <h1 class="h1">Pay</h1>
    <div class="panel" style="margin-top:16px"><div class="small mut">December so far</div><div class="amount" style="font-size:36px">GH₵ 3,450</div><div class="small mut">12 jobs · paid every Friday to MTN MoMo ••• 552</div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="pill lime" style="flex:1" data-go="f-claim">${ic('car', 16)}Travel and expenses</button><button class="pill" style="flex:1" data-act="toast" data-v="Statements list every job and payment by month.">Statements</button></div>
    <div class="label">Recent</div>
    <ul class="list">${[['Roof inspection · Kasoa', '3 Dec', 'GH₵ 350'], ['Care visit · Dansoman', '28 Nov', 'GH₵ 200'], ['Walls inspection · Kasoa', '26 Nov', 'GH₵ 350'], ['Errand · Lands Commission', '25 Nov', 'GH₵ 150']].map(([a, b, c]) => item({ tag: 'div', icon: icoBox('bag'), t: a, s: b, right: `<span class="b num">${c}</span>` })).join('')}</ul>` }));

  def('f-claim', { product: 'field', group: 'Pay', name: 'Travel and expenses' }, () => {
    const trip = (t, from, band, amt, done) => `<li class="row" style="padding:14px 0;gap:12px;align-items:flex-start;border-bottom:1px solid var(--a-line)">${icoBox('car')}<div style="flex:1;min-width:0"><div class="b">${t}</div><div class="small mut" style="margin-top:2px">${from}</div><div class="small mut">${band}</div></div><div style="text-align:right"><div class="b num">GH₵ ${amt}</div>${done ? `<span class="chip soft" style="margin-top:6px">${tick(12)}Confirmed</span>` : ''}</div></li>`;
    return phone({ body: `
    ${topBar('Travel and expenses', 'Today · 3 Dec')}
    <div class="panel fill small" style="margin-top:14px;padding:12px;line-height:1.45">Travel is worked out from the fare table, from your last check-in to each site. You confirm it; there's nothing to type and no receipt needed for trotro or taxi.</div>
    <ul style="list-style:none;margin:6px 0 0;padding:0">
      ${trip('Roof inspection · Kasoa', 'From your base, Madina (first job today)', 'Band C · 25 to 45 km', '45', true)}
      ${trip('Errand · Lands Commission', 'From your last check-in: Kasoa, 11:05', 'Band B · 10 to 25 km', '30', st.travelOk)}
    </ul>
    <div class="xs mut" style="margin-top:8px">Sample bands and fares. Real amounts are set from fares on the routes [TO VERIFY].</div>
    <div class="label">Trip cost more?</div>
    <ul class="list">${item({ tag: 'button', icon: icoBox('phone'), t: 'I used Uber or Bolt', s: "Attach the trip receipt from the app. Paid at cost, up to the limit.", chev: true }).replace('<button', '<button data-act="toast" data-v="Pick the trip in the Uber or Bolt app and share its receipt here. It replaces the band amount for that trip."')}${item({ tag: 'button', icon: icoBox('car'), t: 'Hired taxi', s: 'Ask your case manager before the trip', chev: true }).replace('<button', '<button data-act="toast" data-v="Request sent to your case manager. Once approved, take the taxi and claim it here."')}</ul>
    <div class="label">Other expenses</div>
    <button class="pill" style="width:100%" data-act="toast" data-v="Official fees and agreed costs need a photo of the receipt.">${ic('camera', 16)}Photo of a receipt</button>
    <div class="small mut" style="margin-top:10px">No check-in at a site means no travel for that job. Staff check unusual travel before Thursday's pay run.</div>`,
    foot: st.travelOk ? '<button class="btn soft" data-back>Done</button>' : '<button class="btn" data-act="claim">Confirm GH₵ 30 travel</button>' });
  });

  def('f-account', { product: 'field', group: 'Account', name: 'Account' }, () => phone({ tab: 'f-account', body: `
    <div class="row" style="gap:14px"><span class="ico round lime" style="width:56px;height:56px;border-radius:28px;font-size:18px;font-weight:800">KM</span><div><h1 class="h1" style="font-size:22px">Kofi Mensah</h1><div class="small mut">Inspector · Greater Accra</div></div></div>
    <div class="label">You</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('phone'), t: 'Phone', s: '+233 ••• 552', chev: true })}${item({ tag: 'div', icon: icoBox('money'), t: 'Paid to', s: 'MTN MoMo ••• 552', chev: true })}${item({ tag: 'div', icon: icoBox('lock'), t: 'Sign-in', s: 'Face ID on this phone', chev: true })}</ul>
    <div class="label">Help</div>
    <ul class="list">${item({ tag: 'div', icon: icoBox('help'), t: 'Call the field desk', s: '7:00 to 19:00', chev: true })}${item({ tag: 'div', icon: icoBox('out'), t: 'Sign out' })}${item({ tag: 'div', icon: `<span class="ico" style="background:var(--a-red-bg);color:var(--a-red)">${ic('close', 18)}</span>`, t: '<span style="color:var(--a-red)">Delete my account</span>' })}</ul>` }));

  /* ================= CLIENT PORTAL ================= */
  const deskNav = (items, active, title, sub) => `<aside class="nav"><div style="padding:0 12px"><div style="font-size:22px;font-weight:800;letter-spacing:-.5px;color:var(--a-cob-t)">tenmina</div>${sub ? `<div class="xs b mut">${sub}</div>` : ''}</div>
    <nav aria-label="Main" style="display:flex;flex-direction:column;gap:3px;margin-top:24px">${items.map(([i, l, c]) => `<button class="navlink"${l === active ? ' aria-current="page"' : ' disabled title="Not in this prototype"'}>${i ? ic(i, 19, 2) : ''}${l}${c ? `<span style="margin-left:auto" class="chip ${l === active ? 'cob' : 'soft'}">${c}</span>` : ''}</button>`).join('')}</nav>${title}</aside>`;

  def('p-home', { product: 'portal', group: 'Portal', name: 'Money', wide: true }, () => {
    const rows = [['Build at Kasoa', 'Construction · stage 3 of 5', .6, st.portalApproved || st.roofApproved ? '<span class="chip cob">Roof payment with Tenmina staff</span>' : '<span class="chip gold">Roof payment needs you</span>', '$9,500', '$14,250'], ['Plot at Aburi', 'Land check · 2 of 4 steps', .5, '<span class="small mut">Site visit today</span>', '$3,000', '$0'], ["Esi's school fees", 'Paid to Ridge School', .33, `<span class="okt small">${tick(13)}Term 1 receipt in</span>`, '$2,750', '$1,375']];
    const needs = !(st.portalApproved || st.roofApproved);
    return `<div class="desk">${deskNav([['money', 'Money'], ['home', 'Property'], ['heart', 'Family'], ['grid', 'Projects'], ['inbox', 'Inbox', needs ? '1' : ''], ['user', 'Account']], 'Money', `<div style="margin-top:auto;display:flex;align-items:center;gap:10px;padding:0 12px"><span class="ico round lime" style="width:36px;height:36px;font-size:13px;font-weight:800">AO</span><span><span class="b" style="display:block">Ama Owusu</span><span class="xs mut">London · GMT</span></span></div>`)}
      <main>
        <div class="between"><div><div class="mut">Wednesday 3 December</div><h1 class="h1" style="font-size:30px">Welcome back, Ama</h1></div><div class="row" style="gap:8px"><button class="pill lime">${ic('plus', 16, 2.4)}Pay in</button><button class="pill" style="background:#FFFFFF;box-shadow:inset 0 0 0 1px var(--a-line-2)">Set aside</button><button class="pill" style="background:#FFFFFF;box-shadow:inset 0 0 0 1px var(--a-line-2)">Statement</button></div></div>
        <div style="display:grid;grid-template-columns:360px 1fr;gap:20px;margin-top:22px">
          <section class="acard" aria-label="Your Tenmina account" style="height:232px"><div class="between"><span style="font-size:18px;font-weight:800">tenmina</span><span class="chip lime" style="font-size:11.5px">${ic('shield', 12, 2.2)}Held at GCB Bank</span></div><div style="margin-top:18px"><div style="opacity:.8">Balance</div><div class="num" style="font-size:42px;font-weight:800;letter-spacing:-1.3px;line-height:1.1">$18,400.00</div></div><div style="margin-top:auto;display:grid;grid-template-columns:1fr 1fr"><div><div class="xs" style="opacity:.75">Free to use</div><div class="b num" style="font-size:17px">$3,150.00</div></div><div><div class="xs" style="opacity:.75">Set aside</div><div class="b num" style="font-size:17px">$15,250.00</div></div></div></section>
          ${needs ? `<section class="box" aria-label="Needs you" style="display:flex;gap:22px;padding:22px 24px"><div style="flex:1;min-width:0"><span class="chip gold">Needs you</span><h2 style="margin:12px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">Pay for the roof · Build at Kasoa</h2><div class="num" style="font-size:36px;font-weight:800;letter-spacing:-1.2px;line-height:1.15">GH₵ 18,600</div><div class="small mut">About $1,240 · to Kwame Builders Ltd, Ecobank ••• 4410</div><div class="row" style="gap:10px;margin-top:18px"><button class="btn" style="width:auto;height:46px;padding:0 18px;border-radius:16px;font-size:14.5px" data-go="p-approve">Review and approve</button><button class="pill" style="border-radius:16px" data-act="toast" data-v="Questions go to your Tenmina case manager.">Ask us</button></div></div>
            <ul class="list" style="width:220px;border-left:1px solid var(--a-line);padding-left:22px;display:flex;flex-direction:column;justify-content:center;gap:12px"><li style="border:0;display:flex;gap:8px">${tick(15)}<span><b>Roof inspected</b><br><span class="small mut">4 sealed photos · 3 Dec 10:24</span></span></li><li style="border:0;display:flex;gap:8px">${tick(15)}<span><b>Name matched by the bank</b><br><span class="small mut">Kwame Builders Ltd</span></span></li><li style="border:0;display:flex;gap:8px"><span class="mut">${ic('circle', 15, 2.4)}</span><span><b>You, then 2 Tenmina staff</b><br><span class="small mut">Nothing moves until all three approve</span></span></li></ul></section>`
        : `<section class="box" style="display:flex;align-items:center;gap:18px;padding:22px 24px"><span style="width:56px;height:56px;border-radius:28px;background:var(--a-lime);display:grid;place-items:center;flex:none">${tick(26, 'var(--a-ink)')}</span><div><div class="h2">Nothing needs you right now</div><div class="mut" style="margin-top:4px">You approved the roof payment. A Tenmina reviewer is checking it, then an approver releases it.</div><div style="margin-top:12px;max-width:420px">${stepsBar([['You', 'done'], ['Reviewer · now', 'on'], ['Approver', '']])}</div></div></section>`}
        </div>
        <div style="display:grid;grid-template-columns:1fr 340px;gap:20px;margin-top:20px">
          <section class="box"><h2 class="h2">Commitments</h2><table class="t" style="margin-top:6px"><thead><tr><th style="padding-left:0">Commitment</th><th>Status</th><th style="text-align:right">Set aside</th><th style="text-align:right;padding-right:0">Paid out</th></tr></thead><tbody>${rows.map(r => `<tr><td style="padding-left:0"><div class="row" style="gap:12px">${ring(r[2], 'progress', 30)}<div><div class="b">${r[0]}</div><div class="small mut">${r[1]}</div></div></div></td><td>${r[3]}</td><td class="b num" style="text-align:right">${r[4]}</td><td class="num mut" style="text-align:right;padding-right:0">${r[5]}</td></tr>`).join('')}</tbody></table></section>
          <section class="box"><h2 class="h2">Activity</h2><ul class="list" style="margin-top:4px">${[['Paid to Kwame Builders Ltd', 'Walls · 28 Nov', '−$3,980'], ['Pay in from Barclays UK', '26 Nov', '+$5,000'], ['Land check fee', 'Plot at Aburi · 25 Nov', '−$180'], ['Paid to Ridge School', 'Term 1 · 14 Nov', '−$1,375']].map(([a, b, c]) => `<li><div class="between" style="padding:10px 0"><span><span class="b" style="display:block">${a}</span><span class="small mut">${b}</span></span><b class="num">${c}</b></div></li>`).join('')}</ul></section>
        </div>
      </main></div>`;
  });

  def('p-approve', { product: 'portal', group: 'Portal', name: 'Approve on a laptop', wide: true }, () => `<div class="desk" style="display:block">${S['p-home'].render().replace('<div class="desk">', '<div class="desk" aria-hidden="true">')}
      <div class="overlay center app" id="app" style="position:absolute;inset:0;background:rgba(19,20,31,.45)"><div style="width:460px;background:#FFFFFF;border-radius:28px;padding:22px 24px 24px">
        <div class="between"><span class="chip gold" style="height:28px">Needs you</span><button class="circle-btn" data-back aria-label="Close">${ic('close', 16, 2.4)}</button></div>
        <h2 style="margin:14px 0 0;font-size:15px;font-weight:600;color:var(--a-mut)">Pay for the roof</h2><div class="amount">GH₵ 18,600</div><div class="small mut">About $1,240 · rate confirmed before it moves</div>
        ${moneyBox('Your account · Kasoa build', 'Kwame Builders Ltd', 'Ecobank ••• 4410')}
        <dl class="dl" style="margin-top:12px"><dt>Proof</dt><dd><span class="okt">${tick(14)}Roof inspected · 4 sealed photos</span></dd><dt>Approvals</dt><dd>You, then 2 Tenmina staff</dd></dl>
        <div class="foot" style="padding:14px 0 0">${holdBlock('p-home', 'Then a code by text message').replace('Use a code instead', 'Enter the code now')}</div></div></div></div>`);

  /* ================= BACK OFFICE ================= */
  const ROWS = [
    { id: 'R-2412', name: 'Roof · Kasoa build', client: 'Ama Owusu', payee: 'Kwame Builders Ltd', acct: 'Ecobank · ••• 4410', amt: 'GH₵ 18,600', proof: '4 photos', role: 'approver', reviewer: ['Abena Asante', '11:40'], clientAt: '11:02', clock: 'Clears 14:00', by: 'Kofi Mensah, inspector · 3 Dec 10:24', title: 'Roof payment, stage 3 of 5' },
    { id: 'R-2409', name: 'Term 2 fees · Esi', client: 'Ama Owusu', payee: 'Ridge School', acct: 'Stanbic · ••• 0921', amt: 'GH₵ 20,625', proof: 'Invoice', role: 'reviewer', clientAt: '09:15', clock: '—', by: 'Invoice from Ridge School · sealed 2 Dec', title: 'School fees, term 2' },
    { id: 'R-2407', name: 'Hospital · Auntie Efua', client: 'Ama Owusu', payee: 'Korle Bu Hospital', acct: 'GCB · ••• 7730', amt: 'GH₵ 4,850', proof: 'Invoice', role: 'approver', reviewer: ['Kwesi Boateng', '2 Dec'], clientAt: '2 Dec', clock: 'Clears 16:30', by: 'Invoice from the hospital · sealed 1 Dec', title: 'Hospital bill' },
    { id: 'R-2405', name: 'Survey · Aburi plot', client: 'Ama Owusu', payee: 'Adom Surveys', acct: 'CalBank · ••• 1182', amt: 'GH₵ 2,400', proof: 'Report', role: 'reviewer', clientAt: '08:50', clock: '—', by: 'Survey report · sealed 2 Dec', title: 'Survey fee' },
    { id: 'R-2398', name: 'Plumbing · Dansoman', client: 'Kojo Asare', payee: 'Mensah Plumbing', acct: 'Fidelity · ••• 3307', amt: 'GH₵ 7,200', proof: '6 photos', role: 'client', clock: 'Waiting for client', by: 'Kofi Mensah, inspector · 2 Dec', title: 'Plumbing, first fix' },
    { id: 'R-2396', name: 'Electricity · Dansoman', client: 'Kojo Asare', payee: 'ECG prepaid', acct: 'Meter ••• 4471', amt: 'GH₵ 900', proof: 'Bill', role: 'released', reviewer: ['Abena Asante', '08:40'], clientAt: '08:10', clock: 'Released 09:12', by: 'Bill from ECG · sealed 1 Dec', title: 'Electricity top-up' },
  ];
  const rowState = r => { const d = st.office.done[r.id]; if (d === 'released') return 'released'; if (d === 'reviewed') return 'reviewed'; return r.role; };
  const tabOf = r => { const s = rowState(r); return s === 'released' ? 'released' : s === 'client' ? 'client' : s === 'reviewed' ? 'others' : 'me'; };

  def('o-approvals', { product: 'office', group: 'Back office', name: 'Approvals', wide: true }, () => {
    const o = st.office; const shown = ROWS.filter(r => tabOf(r) === o.tab || (o.tab === 'me' && false));
    const counts = { me: ROWS.filter(r => tabOf(r) === 'me').length, client: ROWS.filter(r => tabOf(r) === 'client').length, others: ROWS.filter(r => tabOf(r) === 'others').length, released: ROWS.filter(r => tabOf(r) === 'released').length };
    const sel = ROWS.find(r => r.id === o.sel) || shown[0] || ROWS[0];
    const mark = (k) => k === 'ok' ? tick(14) : k === 'you' ? '<span class="chip cob" style="height:20px;font-size:11px;padding:0 7px">You</span>' : `<span class="mut">${ic('circle', 14, 2.6)}</span>`;
    const cells = r => { const s = rowState(r); const c = s === 'client' ? 'wait' : 'ok'; const rev = s === 'reviewer' ? 'you' : (s === 'client' ? 'wait' : 'ok'); const app = s === 'approver' ? 'you' : s === 'released' ? 'ok' : 'wait'; return [c, rev, app]; };
    const ss = rowState(sel);
    const step = (state, who, what, when) => `<li style="display:flex;gap:10px;padding:7px 0"><span style="width:22px;height:22px;border-radius:11px;flex:none;display:grid;place-items:center;background:${state === 'ok' ? 'var(--a-lime-tr)' : state === 'you' ? 'var(--a-cob-tint)' : 'var(--a-surf)'}">${state === 'ok' ? tick(13) : state === 'you' ? '<span style="width:8px;height:8px;border-radius:4px;background:var(--a-cob)"></span>' : ''}</span><span style="flex:1"><b style="display:block">${who}</b><span class="xs mut">${what}</span></span><span class="xs mut">${when}</span></li>`;
    const steps = [
      step(ss === 'client' ? 'wait' : 'ok', sel.client + ', client', ss === 'client' ? 'Has not approved yet' : 'Approved with Face ID', sel.clientAt || ''),
      ss === 'reviewer' ? step('you', 'You, reviewer', 'Check the proof and the payee', 'Now') : ss === 'reviewed' ? step('ok', 'You, reviewer', 'Reviewed', 'Just now') : ss === 'client' ? step('wait', 'Reviewer', 'After the client', '') : step('ok', sel.reviewer[0] + ', reviewer', 'Checked the proof and the payee', sel.reviewer[1]),
      ss === 'approver' ? step('you', 'You, approver', 'Your approval releases the money', 'Now') : ss === 'released' ? step('ok', (st.office.done[sel.id] ? 'You' : 'Yaw Darko') + ', approver', 'Released · GCB Bank sent it', st.office.done[sel.id] ? 'Just now' : '09:12') : step('wait', 'Approver', ss === 'reviewed' ? 'Someone other than you' : 'After the reviewer', ''),
    ].join('');
    const actions = ss === 'approver' ? `<button class="btn" style="flex:1;height:46px;border-radius:14px;font-size:14.5px" data-act="officeApprove">Approve release</button><button class="pill" style="border-radius:14px" data-act="toast" data-v="Returned items go back to the reviewer with your comment.">Return</button>`
      : ss === 'reviewer' ? `<button class="btn" style="flex:1;height:46px;border-radius:14px;font-size:14.5px" data-act="officeReview">Mark as reviewed</button><button class="pill" style="border-radius:14px" data-act="toast" data-v="Returned items go back to the case owner with your comment.">Return</button>`
      : ss === 'reviewed' ? '<div class="small mut" style="line-height:1.45">You reviewed this, so a different person must approve it.</div>'
      : ss === 'client' ? '<div class="small mut" style="line-height:1.45">Waiting for the client. Silence is never approval, so nothing moves until they approve.</div>'
      : `<div class="small okt">${tick(14)}Released. GCB Bank reference GCB-TRX-${sel.id.slice(2)}9</div>`;
    return `<div class="desk">${deskNav([['', 'Cases', '12'], ['', 'Approvals', String(counts.me)], ['', 'Payments'], ['', 'Escrow'], ['', 'Construction'], ['', 'Field', '3'], ['', 'Payees'], ['', 'Disputes', '1'], ['', 'Audit']], 'Approvals', '<div style="margin-top:auto;padding:0 12px" class="small"><b style="display:block">Yaw Darko</b><span class="mut">Reviewer and approver · signed in with a key</span></div>', 'Back office · Ghana').replace('<aside class="nav">', '<aside class="nav" style="width:196px">')}
      <main style="display:flex;gap:18px;padding:24px">
        <div style="flex:1;min-width:0">
          <h1 class="h1">Approvals</h1>
          <div class="seg" role="tablist" style="display:inline-grid;margin-top:14px;background:#ECECF2">${[['me', 'For me'], ['others', 'For others'], ['client', 'For the client'], ['released', 'Released today']].map(([k, l]) => `<button role="tab" data-act="officeTab" data-v="${k}" aria-selected="${o.tab === k}" style="padding:0 14px;height:32px;border-radius:9px;white-space:nowrap">${l} · ${counts[k]}</button>`).join('')}</div>
          <div class="box" style="margin-top:14px;padding:0;overflow:hidden"><table class="t"><thead><tr><th style="padding-left:14px">Release</th><th>Payee</th><th style="text-align:right">Amount</th><th style="text-align:center">Client</th><th style="text-align:center">Reviewer</th><th style="text-align:center">Approver</th><th>Clock</th></tr></thead>
            <tbody>${shown.length ? shown.map(r => { const [a, b, c] = cells(r); return `<tr data-row="${r.id}" class="${r.id === sel.id ? 'sel' : ''}" tabindex="0"><td style="padding-left:14px"><div class="b nw">${r.name}</div><div class="xs mut">${r.id}</div></td><td>${r.payee}</td><td class="b num nw" style="text-align:right">${r.amt}</td><td style="text-align:center">${mark(a)}</td><td style="text-align:center">${mark(b)}</td><td style="text-align:center">${mark(c)}</td><td class="mut nw">${rowState(r) === 'released' && st.office.done[r.id] ? 'Released just now' : r.clock}</td></tr>`; }).join('') : '<tr><td colspan="7" style="padding:28px;text-align:center" class="mut">Nothing here.</td></tr>'}</tbody></table></div>
          <div class="xs mut" style="margin-top:10px">Order: the client first, then a reviewer, then an approver. One person cannot fill two places. Silence is never approval.</div>
        </div>
        <aside class="box" aria-label="Selected release" style="width:316px;flex:none;padding:20px;display:flex;flex-direction:column">
          <div class="xs b mut">${sel.id} · ${sel.client}</div><h2 class="h2" style="margin-top:4px;font-size:18px">${sel.title}</h2><div class="num" style="font-size:32px;font-weight:800;letter-spacing:-1px;margin-top:4px">${sel.amt}</div>
          <dl class="dl" style="margin-top:8px;font-size:13px"><dt>Payee</dt><dd class="b">${sel.payee}</dd><dt>Account</dt><dd class="b">${sel.acct}</dd><dt>Name check</dt><dd><span class="okt">${tick(13)}Matched by the bank</span></dd><dt>Escrow</dt><dd class="b">GCB Bank · enough held</dd></dl>
          <div class="xs bb mut" style="margin-top:10px">Proof · ${sel.by}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px">${photo('', '', 60, true)}${photo('', '', 60, true)}${photo('', '', 60, true)}${photo('', '', 60, true)}</div>
          <ul class="list" style="margin-top:10px;font-size:13px">${steps}</ul>
          <div style="margin-top:auto;display:flex;gap:8px;padding-top:12px">${actions}</div>
        </aside>
      </main></div>`;
  });

  /* ---------------- product meta and tips ---------------- */
  const PRODUCTS = {
    client: { label: 'Tenmina app', start: 'c-home', w: 390, h: 844, tip: 'Try: open <b>Build at Kasoa</b>, then the roof payment. Press and hold <b>Hold to approve</b> for about 1.5 seconds. Also try <b>Set aside</b> then <b>New commitment</b>, <b>Statements</b>, and the <b>Errands</b> tab: open the birth certificate errand and chat with Yaw. Try sending a phone number, "MoMo me the fee" or a rude word in English or Twi (Fante, Ga and Ewe lists are waiting for native speakers).' },
    field: { label: 'Tenmina Field', start: 'f-jobs', w: 390, h: 844, tip: 'Try: start the roof job, check in, untick a checklist item, take a photo and watch it seal, then sync the queue. Open <b>Errand · Lands Commission</b> to see the task chat as the agent sees it.' },
    portal: { label: 'Client portal', start: 'p-home', w: 1280, h: 800, tip: 'Try: <b>Review and approve</b>. On a laptop there is no Face ID, so the hold is followed by a code sent by text message. The portal has the same sections as the app; this prototype shows Money.' },
    office: { label: 'Back office', start: 'o-approvals', w: 1280, h: 800, tip: 'Try: approve the roof release, then mark the school fees as reviewed. You cannot then approve what you reviewed. Other menu items are not in this prototype.' },
  };

  /* ---------------- rendering ---------------- */
  const frame = document.getElementById('frame'), box = document.getElementById('frameBox'), wrap = document.getElementById('frameWrap'), side = document.getElementById('side');
  const cur = () => { const s = st.stacks[st.product]; return s[s.length - 1]; };
  let toastTimer;
  function render() {
    const id = cur(), scr = S[id];
    frame.innerHTML = scr.render();
    frame.classList.toggle('wide', !!scr.wide);
    if (scr.after) scr.after(frame);
    document.querySelectorAll('[data-product]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.product === st.product)));
    renderSide(); fit();
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
    const sc = frame.querySelector('.scroll'); if (sc && !scr.bottom) sc.scrollTop = 0;
  }
  function renderSide() {
    const p = PRODUCTS[st.product]; const groups = {};
    Object.values(S).filter(s => s.product === st.product).forEach(s => (groups[s.group] = groups[s.group] || []).push(s));
    side.innerHTML = `<h2>${p.label}</h2><p>Every screen is clickable. Jump straight to one here.</p>${Object.entries(groups).map(([g, list]) => `<div class="group">${g}</div><ol>${list.map(s => `<li><button type="button" data-jump="${s.id}" aria-current="${s.id === cur()}">${s.name}</button></li>`).join('')}</ol>`).join('')}<div class="tip">${p.tip}</div><div class="tip">Motion happens only when you act: holding to approve, sealing a photo, syncing. Nothing moves on its own.</div><button type="button" class="tip" data-reset style="width:100%;text-align:left;font-weight:700">Start again with the sample data</button>`;
  }
  function fit() {
    const p = PRODUCTS[st.product]; const availW = wrap.clientWidth; const availH = Math.max(420, window.innerHeight - wrap.getBoundingClientRect().top - 24);
    const s = Math.min(1, availW / p.w, p.w > 500 ? 10 : availH / p.h);
    frame.style.width = p.w + 'px'; frame.style.height = p.h + 'px'; frame.style.transform = `scale(${s})`;
    box.style.width = (p.w * s) + 'px'; box.style.height = (p.h * s) + 'px';
  }
  function go(id) { const prod = S[id].product; if (prod !== st.product) st.product = prod; st.stacks[prod].push(id); render(); }
  function tab(id) { const prod = S[id].product; st.product = prod; st.stacks[prod] = [id]; render(); }
  function back() { const s = st.stacks[st.product]; if (s.length > 1) s.pop(); render(); }
  function toast(msg) { const app = frame.querySelector('#app') || frame.firstElementChild; const old = frame.querySelector('.toast'); if (old) old.remove(); const t = document.createElement('div'); t.className = 'toast flash'; t.setAttribute('role', 'status'); t.textContent = msg; app.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2600); }
  function later(fn, msg) { setTimeout(() => { fn(); if (msg) toast(msg); }, 0); }

  /* ---------------- approval: hold, Face ID, code ---------------- */
  let holdTimer = null, holdBtn = null;
  function startHold(btn) { if (holdTimer || btn.disabled) return; holdBtn = btn; btn.classList.add('holding'); const app = frame.querySelector('#app'); if (app) app.classList.add('holding-now'); holdTimer = setTimeout(() => { holdTimer = null; finishHold(btn); }, 1500); }
  function cancelHold() { if (!holdBtn) return; clearTimeout(holdTimer); holdTimer = null; holdBtn.classList.remove('holding'); const app = frame.querySelector('#app'); if (app) app.classList.remove('holding-now'); holdBtn = null; }
  function finishHold(btn) {
    const done = btn.dataset.done; holdBtn = null; const app = frame.querySelector('#app'); if (app) app.classList.remove('holding-now');
    if (st.product === 'portal') { showCode(done); return; }
    const ov = document.createElement('div'); ov.className = 'overlay center'; ov.innerHTML = `<div class="faceid" role="status"><div>${ic('face', 64, 1.6).replace('class=', 'class=')}<div class="scan" style="margin-top:6px">Face ID</div></div></div>`;
    ov.querySelector('svg').classList.add('scan'); app.appendChild(ov);
    setTimeout(() => { const f = ov.querySelector('.faceid'); f.classList.add('done'); f.innerHTML = `<div>${tick(64)}<div style="margin-top:6px">Approved</div></div>`; }, 1000);
    setTimeout(() => complete(done), 1600);
  }
  function showCode(done) {
    const app = frame.querySelector('#app'); const ov = document.createElement('div'); ov.className = 'overlay'; ov.style.zIndex = 40;
    ov.innerHTML = `<div class="sheet" role="dialog" aria-label="Enter your code"><span class="grab"></span><div class="h2" style="text-align:center">Enter the code we texted to <span class="nw">+44 ••• 812</span></div><div class="code" aria-label="Code 482 107"><span>4</span><span>8</span><span>2</span><span>1</span><span>0</span><span>7</span></div><div class="small mut" style="text-align:center;margin-top:10px">Sample code, filled in for the prototype.</div><div style="display:flex;gap:8px;margin-top:18px"><button class="btn soft" data-close>Cancel</button><button class="btn" data-confirm>Confirm</button></div></div>`;
    if (st.product === 'portal') { ov.style.alignItems = 'center'; ov.style.justifyContent = 'center'; ov.querySelector('.sheet').style.cssText = 'width:420px;border-radius:24px;padding:20px 22px'; }
    app.appendChild(ov);
    ov.querySelector('[data-close]').onclick = () => ov.remove();
    ov.querySelector('[data-confirm]').onclick = () => complete(done);
  }
  function complete(done) {
    const hb = frame.querySelector('[data-hold]'); const msg = hb && hb.dataset.msg, flag = hb && hb.dataset.flag;
    if (flag) st.flags[flag] = true;
    if (done === 'setaside') {
      const p = potById(st.setAsideTo) || st.pots[0], v = st.setAside; p.pending = (p.pending || 0) + v;
      st.stacks.client = ['c-home']; st.homeTab = 'commit'; render(); toast('Sent to GCB Bank. ' + fmt(v) + ' counts for ' + p.name + ' when the bank confirms.');
      setTimeout(() => { p.pending -= v; p.amt += v; st.free -= v; render(); if (st.product === 'client') toast('GCB Bank confirmed ' + fmt(v) + ' set aside for ' + p.name); }, 5000);
      return;
    }
    if (done === 'c-approved') { st.roofApproved = true; st.stacks.client = ['c-home', 'c-approved']; render(); return; }
    if (done === 'p-home') { st.portalApproved = true; st.roofApproved = true; st.stacks.portal = ['p-home']; render(); toast('You approved GH₵ 18,600. A Tenmina reviewer checks it next.'); return; }
    const s = st.stacks[st.product], i = s.indexOf(done); if (i >= 0) s.length = i + 1; else s.push(done); render(); if (msg) toast(msg);
  }

  /* ---------------- actions ---------------- */
  const ACT = {
    homeTab: v => { st.homeTab = v; render(); },
    code: (v, el) => showCode(el.dataset.done),
    copy: v => { const done = () => toast('Reference ' + v + ' copied'); try { navigator.clipboard.writeText(v).then(done, () => toast('Copy did not work here. The reference is ' + v)); } catch (e) { toast('The reference is ' + v); } },
    sentPayIn: () => { st.stacks.client = ['c-home']; render(); toast("Thanks. We'll tell you when GCB Bank receives it."); },
    pot: v => { const p = potById(v); if (p.go) return go(p.go); st.potSel = v; go('c-pot'); },
    setAsideFor: v => { if (v) st.setAsideTo = v; go('c-setaside'); },
    pickPot: v => { st.setAsideTo = v; render(); },
    createPot: () => {
      const n = frame.querySelector('#np-name').value.trim(); if (!n) return;
      const c = frame.querySelector('[data-purpose][aria-checked="true"]'), pur = c ? c.dataset.purpose : 'Something else';
      const t = Math.round(Number(frame.querySelector('#np-target').value.replace(/[^0-9.]/g, '')) || 0), by = frame.querySelector('#np-by').value.trim();
      const id = 'p' + (st.pots.length + 1); st.pots.push({ id, name: n, purpose: pur, target: t, by, amt: 0, payees: [], own: true });
      st.setAsideTo = id; st.potSel = id; st.setAside = Math.min(st.setAside, freeNow(), t || Infinity);
      const s = st.stacks.client; s.pop(); if (s[s.length - 1] !== 'c-setaside') s.push('c-setaside'); render(); toast('Created “' + n + '”. Now set money aside for it.');
    },
    addPayee: v => {
      const s = st.stacks.client, prev = s[s.length - 2], d = DIRECTORY.find(x => x[1] === v), p = potById(st.potSel);
      if (prev === 'c-pot' && p) { if (!p.payees.find(x => x.name === v)) p.payees.push({ ini: d[0], name: v, sub: d[2] }); back(); toast(v + ' added. It stays locked to ' + p.name + '.'); }
      else { back(); toast(v + ' added. We remind you before each payment.'); }
    },
    txn: v => { st.txnSel = v; go('c-txn'); },
    stmt: v => { st.stmtSel = v; go('c-statement-pdf'); },
    dl: v => toast(v + ' statement saved as a PDF (sample).'),
    activity: () => { st.homeTab = 'activity'; st.stacks.client = ['c-home']; render(); },
    errand: v => { st.errSel = v; go('c-errand-item'); },
    startErrand: () => { const e = ERRANDS.find(x => x.id === st.errSel) || ERRANDS[0]; st.stacks.client = ['c-errands']; render(); toast(e.n + ': started. A case manager confirms the steps today.'); },
    chat: v => { st.chatSel = v; st.chatErr = null; go('c-chat'); },
    report: () => toast('Reported. Your case manager looks at it today.'),
    mute: () => { st.chatMuted = !st.chatMuted; render(); toast(st.chatMuted ? 'Muted. Messages still arrive here, without notifications.' : 'Notifications back on.'); },
    chatSend: key => {
      const i = frame.querySelector('#chat-in'); if (!i) return; const text = i.value.trim(); if (!text) return;
      const th = st.chats[key], side = key === 'field' ? 'worker' : 'client', reason = blockReason(text);
      const t = th.msgs[th.msgs.length - 1].t; // sample clock: keeps the thread's own time
      if (reason) { st.chatErr = { key, reason, text }; st.chatFocus = true; render(); return; }
      st.chatErr = null; th.msgs.push({ who: side, name: side === 'client' ? 'Ama' : 'Kofi', t, text }); st.chatFocus = true; render();
      if (key === 'errand') setTimeout(() => { th.msgs.push({ who: 'worker', name: 'Yaw Mensah', t, text: 'Noted, thank you. I will update you here.' }); if (cur() === 'c-chat') render(); }, 1600);
    },
    quote: v => { st.flags.quote = v; render(); toast(v + ' chosen. The money is held and paid after an inspection with photos.'); },
    toast: v => toast(v),
    radio: () => {},
    sync: (v, el) => { const i = frame.querySelector('.sync-i'); if (i) { i.classList.remove('spin'); void i.offsetWidth; i.classList.add('spin'); } const had = st.queue; setTimeout(() => { st.queue = 0; render(); toast(had ? 'Uploaded ' + had + ' sealed captures' : 'Everything is up to date'); }, 900); },
    checkin: () => { st.checkedIn = true; st.stacks.field = ['f-jobs', 'f-inspect']; render(); toast('Checked in at 10:06'); },
    check: v => { st.checks[+v] = !st.checks[+v]; render(); },
    result: v => { st.result = v; render(); },
    shoot: () => { const v = frame.querySelector('.view'); const s = document.createElement('div'); s.className = 'overlay center'; s.innerHTML = '<div class="faceid sealing" role="status" style="width:160px;height:120px">' + ic('lock', 40, 1.8) + '<div>Sealing…</div></div>'; v.appendChild(s); setTimeout(() => { st.stacks.field[st.stacks.field.length - 1] = 'f-sealed'; render(); }, 1100); },
    usePhoto: () => { st.photos = Math.min(7, st.photos + 1); st.queue += 1; const s = st.stacks.field; while (s.length && s[s.length - 1] !== 'f-inspect') s.pop(); if (!s.length) s.push('f-jobs', 'f-inspect'); render(); toast('Photo added. It uploads when you have signal.'); },
    backToJobs: () => { st.stacks.field = ['f-jobs']; st.checkedIn = false; render(); },
    claim: () => { st.travelOk = true; render(); toast('Travel confirmed. It joins Thursday\'s pay run.'); },
    officeTab: v => { st.office.tab = v; const first = ROWS.find(r => tabOf(r) === v); if (first) st.office.sel = first.id; render(); },
    officeApprove: () => {
      const app = frame.querySelector('.desk'); const ov = document.createElement('div'); ov.className = 'overlay center'; ov.style.zIndex = 40;
      ov.innerHTML = `<div class="box" role="status" style="width:360px;text-align:center;padding:26px"><div style="color:var(--a-cob)" class="scan">${ic('key', 44, 1.8)}</div><div class="h2" style="margin-top:10px">Touch your security key</div><div class="small mut" style="margin-top:4px">Every release needs your key.</div></div>`;
      app.appendChild(ov);
      setTimeout(() => { const id = st.office.sel; st.office.done[id] = 'released'; if (id === 'R-2412') st.roofApproved = true; render(); toast(id + ' released. GCB Bank sends it now.'); }, 1200);
    },
    officeReview: () => { const id = st.office.sel; st.office.done[id] = 'reviewed'; render(); toast(id + ' reviewed. It now waits for a different approver.'); },
  };

  /* ---------------- events ---------------- */
  frame.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-back],[data-tab],[data-act],[data-row]'); if (!t || t.disabled) return;
    if (t.hasAttribute('data-hold')) return;
    if (t.dataset.go) return go(t.dataset.go);
    if (t.hasAttribute('data-back')) return back();
    if (t.dataset.tab) return tab(t.dataset.tab);
    if (t.dataset.row) { st.office.sel = t.dataset.row; return render(); }
    const fn = ACT[t.dataset.act]; if (fn) fn(t.dataset.v, t);
  });
  frame.addEventListener('keydown', e => {
    const row = e.target.closest('[data-row]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); st.office.sel = row.dataset.row; render(); }
    const h = e.target.closest('[data-hold]'); if (h && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(h); }
  });
  frame.addEventListener('keyup', e => { if (e.target.closest('[data-hold]') && (e.key === ' ' || e.key === 'Enter')) cancelHold(); });
  frame.addEventListener('pointerdown', e => { const h = e.target.closest('[data-hold]'); if (h) { e.preventDefault(); startHold(h); } });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => frame.addEventListener(ev, e => { if (holdBtn && (ev !== 'pointerleave' || !e.relatedTarget || !holdBtn.contains(e.relatedTarget))) cancelHold(); }, true));
  frame.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
  document.querySelector('.switch').addEventListener('click', e => { const b = e.target.closest('[data-product]'); if (!b) return; st.product = b.dataset.product; render(); });
  side.addEventListener('click', e => {
    const j = e.target.closest('[data-jump]'); if (j) { const id = j.dataset.jump; const prod = S[id].product; const start = PRODUCTS[prod].start; st.stacks[prod] = id === start ? [start] : [start, id]; render(); return; }
    if (e.target.closest('[data-reset]')) { const p = st.product; st = fresh(); st.product = p; render(); }
  });
  window.addEventListener('resize', fit);
  function fromHash() { const id = location.hash.slice(1); if (S[id]) { const prod = S[id].product; const start = PRODUCTS[prod].start; st.product = prod; if (cur() !== id || st.product !== prod) st.stacks[prod] = id === start ? [start] : [start, id]; } render(); }
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== cur()) fromHash(); });
  fromHash();
})();
