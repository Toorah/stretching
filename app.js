const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'stretching.v1';
const DEF = { floss: 3, slow: 6, ready: 8, rest: 30, voice: '', speak: true, count: true, beep: true, tight: '' };
let S = { picked: false, test: {}, plan: 'nerve', off: { nerve: [], muscle: [] }, back: { nerve: 0, muscle: 0 }, set: { ...DEF }, log: { nerve: {}, muscle: {} } };
let saveOk = true;
const merge = d => {
  if (!d || typeof d !== 'object' || !d.log) throw Error('Not a backup from this app');
  S = { ...S, ...d, set: { ...DEF, ...d.set }, off: { ...S.off, ...d.off }, back: { ...S.back, ...d.back }, log: { nerve: {}, muscle: {}, ...d.log } };
  if (!PLANS[S.plan]) S.plan = 'nerve';
};
try { const d = localStorage.getItem(KEY); if (d) merge(JSON.parse(d)); } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch { saveOk = false; } };

/* dates: always local */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-'); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const nice = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => day(s).toLocaleDateString('en-GB', o);
const P = () => PLANS[S.plan];
const wkName = w => w === 7 ? 'Test week' : `Week ${w + 1}`;
const entry = d => S.log[S.plan][d] || {};
const patch = (d, o) => { S.log[S.plan][d] = { ...entry(d), ...o }; save(); };
/* plan position: counts days with a check-in, never the calendar. S.back shifts it when a week is picked by hand */
const checked = d => Object.entries(entry(d)).some(([k, v]) => v != null && v !== '' && !(v === 0 && k in P().kinds));
const checkins = () => Object.keys(S.log[S.plan]).filter(checked).sort();
const count = (d = today()) => checkins().filter(x => x < d).length;
const pos = d => Math.max(0, count(d) + S.back[S.plan]);
const weekOf = n => Math.min(7, Math.floor(n / 7));
const week = d => weekOf(pos(d));
const suggested = () => [0, 2, 4].includes(pos() % 7) || week() === 7 ? 'session' : P().daily;
const isTest = d => pos(d) === 0 || pos(d) % 7 === 6 || week(d) === 7;

/* figure */
const LEN = { t: 38, n: 13, f: [27, 26, 9], b: [27, 26, 9], a: [18, 18] };
const go = ([x, y], a, l) => [x + Math.cos(a * Math.PI / 180) * l, y - Math.sin(a * Math.PI / 180) * l];
const mix = (a, b, k) => {
  const o = { ...b }, m = (x, y) => x + (y - x) * k;
  for (const i of ['t', 'n']) o[i] = m(a[i], b[i]);
  for (const i of ['f', 'b', 'a']) o[i] = b[i].map((v, j) => m(a[i][j], v));
  return o;
};
function figure(p) {
  const hip = [0, 0], neck = go(hip, p.t, LEN.t), chain = (s, k) => p[k].reduce((r, a, i) => [...r, go(r[i], a, LEN[k][i])], [s]);
  const head = go(neck, p.n, LEN.n), f = chain(hip, 'f'), b = chain(hip, 'b'), a = chain(neck, 'a');
  const all = [hip, neck, ...f, ...b, ...a], floor = Math.max(head[1] + 4, ...all.map(q => q[1]));
  const pts = q => q.map(v => v.map(n => n.toFixed(1)).join()).join(' '), L = (q, c) => `<polyline class="${c}" points="${pts(q)}"/>`;
  const H = a[2], base = floor + 4;
  let prop = '';
  if (p.chair) prop = `<path class="prop" d="M-14 5H14M-10 5V${base}M10 5V${base}"/>`;
  if (p.bench) prop = `<path class="prop" d="M${b[2][0] - 16} ${b[2][1] + 5}h26M${b[2][0] - 11} ${b[2][1] + 5}V${base}M${b[2][0] + 5} ${b[2][1] + 5}V${base}"/>`;
  if (p.wall) prop = `<path class="prop" d="M17 ${base}V-70"/>`;
  if (p.band) prop = `<path class="band" d="M${H}L${f[3]}"/>`;
  if (p.weight) prop = `<circle class="wt" cx="${H[0]}" cy="${H[1] + 4}" r="6"/>`;
  return `<svg viewBox="-80 ${base - 118} 160 124" aria-hidden="true"><path class="floor" d="M-78 ${base}H78"/>${L(b, 'far')}${p.weight ? '' : prop}${L([hip, neck], 'body')}${L(f, 'near')}<circle class="head" cx="${head[0]}" cy="${head[1]}" r="8"/>${L(a, 'arm')}${p.weight ? prop : ''}</svg>`;
}
const still = ex => figure(EX[ex].pose.at(-1));

/* timeline: items -> blocks -> timed segments */
const say = (t, w) => t.split(' ').length / 2.4 + (w || 1.5);
function timeline(items) {
  const out = [], c = S.set;
  items.forEach(it => {
    const e = EX[it.ex], rs = e.slow ? c.slow : c.floss;
    const sides = it.sides === 2 ? ['Left', 'Right'] : [it.only || ''];
    const order = [];
    if (it.bySide) sides.forEach(s => { for (let k = 0; k < it.sets; k++) order.push([s, k]); });
    else for (let k = 0; k < it.sets; k++) sides.forEach(s => order.push([s, k]));
    order.forEach(([side, k], i) => {
      const segs = [], leg = side ? `${side} leg` : '', prev = order[i - 1];
      const setTxt = it.sets > 1 ? `Set ${k + 1} of ${it.sets}` : '';
      const intro = i === 0 ? [e.n, leg, e.cue].filter(Boolean).join('. ') : [leg, setTxt].filter(Boolean).join('. ');
      const rest = prev && it.rest && (it.bySide || it.sides === 1 || side === sides[0]) && prev[1] !== k ? (it.rest === 'rest' ? c.rest : it.rest) : 0;
      if (rest) segs.push({ t: 'rest', label: 'Rest', sec: rest, say: `Rest. Next, ${intro}`, pose: 0 });
      else segs.push({ t: 'ready', label: i === 0 ? 'Get ready' : 'Switch', sec: Math.ceil(Math.max(i ? c.ready * .7 : c.ready, say(intro))), say: intro, pose: 0 });
      if (it.reps) for (let r = 0; r < it.reps; r++) {
        const last = r === it.reps - 1, first = r === 0;
        segs.push({ t: 'rep', rep: r + 1, of: it.reps, label: e.ph[0], sec: first ? Math.max(rs / 2, say(e.ph[0], .6)) : rs / 2, say: first ? e.ph[0] : c.count ? String(r + 1) : '', pose: 1 });
        if (e.pause) segs.push({ t: 'rep', rep: r + 1, of: it.reps, label: 'Pause', sec: e.pause, pose: 1 });
        if (last && it.hold) segs.push({ t: 'hold', label: 'Hold', sec: it.hold, say: `Hold, ${it.hold} seconds`, pose: 1 });
        else segs.push({ t: 'rep', rep: r + 1, of: it.reps, label: e.ph[1], sec: first ? Math.max(rs / 2, say(e.ph[1], .6)) : rs / 2, say: first ? e.ph[1] : '', pose: 0, back: 1 });
      }
      (it.seq || []).forEach(([label, sec, pose]) => segs.push({ t: 'hold', label, sec, say: sec > 10 ? `${label}, ${sec >= 120 ? sec / 60 + ' minutes' : sec + ' seconds'}` : label, pose }));
      out.push({ it, ex: it.ex, side, set: setTxt, segs, sec: segs.reduce((a, s) => a + s.sec, 0) });
    });
  });
  return out;
}
const items = kind => P().build(kind, week(), S.set.tight).filter(i => !S.off[S.plan].includes(i.ex));
const secs = bl => bl.reduce((a, b) => a + b.sec, 0);
const mins = bl => `${Math.max(1, Math.round(secs(bl) / 60))} min`;
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* sound */
let ac, voices = [];
const synth = window.speechSynthesis;
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []; if (view === 'settings') render(); };
function speak(t) {
  if (!t || !synth || !S.set.speak) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(t), v = voices.find(x => x.voiceURI === S.set.voice);
  u.lang = 'en-GB'; if (v) { u.voice = v; u.lang = v.lang; }
  synth.speak(u);
}
function beep(f = 660, len = .12) {
  if (!S.set.beep || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}

/* player */
let R = null, lock;
const keepAwake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && R && !R.paused) keepAwake(); });
function start(kind) {
  const bl = timeline(items(kind));
  if (!bl.length) return;
  ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
  R = { kind, bl, plan: S.plan, date: today(), b: 0, s: 0, t: 0, last: Date.now(), paused: false, from: null, total: secs(bl) };
  $('#player').hidden = false; document.body.classList.add('lock'); $('#pp').focus();
  keepAwake(); enter(); R.iv = setInterval(tick, 100);
}
const seg = () => R.bl[R.b].segs[R.s];
const target = () => { const p = EX[R.bl[R.b].ex].pose; return p[Math.min(seg().pose, p.length - 1)]; };
function enter() {
  const g = seg(), p = target();
  R.from = R.now && R.ex === R.bl[R.b].ex ? R.now : p; R.ex = R.bl[R.b].ex; R.beeped = 0;
  if (g.t === 'hold') beep(880, .25); else if (g.t === 'rep') beep(g.back ? 440 : 660);
  if (g.say) speak(g.say);
  paintBlock(); paint();
}
function tick() {
  const n = Date.now(), dt = Math.min(1500, n - R.last) / 1000; R.last = n;
  if (R.paused) return;
  R.t += dt;
  const g = seg(), left = g.sec - R.t;
  if (g.t !== 'rep' && g.sec >= 10 && left <= 3 && left > 0 && Math.ceil(left) !== R.beeped) { R.beeped = Math.ceil(left); beep(520, .08); }
  if (R.t >= g.sec) { R.t -= g.sec; return next(); }
  paint();
}
function next() {
  if (++R.s >= R.bl[R.b].segs.length) { R.s = 0; if (++R.b >= R.bl.length) return finish(true); }
  enter();
}
function jump(d) {
  if (d < 0 && (R.s > 1 || R.b === 0)) d = 0;
  R.s = 0; R.t = 0; R.b += d;
  if (R.b >= R.bl.length) return finish(true);
  enter();
}
function pause(v = !R.paused) {
  R.paused = v; $('#pp').textContent = v ? 'Resume' : 'Pause'; $('#player').classList.toggle('paused', v);
  if (v) { synth?.cancel(); lock?.release?.(); } else { keepAwake(); ac.resume(); }
}
function paintBlock() {
  const b = R.bl[R.b], e = EX[b.ex], nx = R.bl[R.b + 1];
  $('#pname').textContent = e.n;
  $('#pside').textContent = [b.side && `${b.side} leg`, b.set].filter(Boolean).join(', ') || b.it.p;
  $('#pcue').textContent = e.cue;
  $('#pnext').textContent = nx ? `Next: ${EX[nx.ex].n}${nx.side ? `, ${nx.side.toLowerCase()} leg` : ''}` : 'Last one';
  $('#pvid').innerHTML = e.src ? `<a href="${e.src[1]}" target="_blank" rel="noopener">Watch the video</a>` : '';
}
function paint() {
  const g = seg(), e = EX[R.bl[R.b].ex];
  $('#player').dataset.t = g.t;
  $('#pphase').textContent = g.label;
  $('#pnum').textContent = g.t === 'rep' ? g.rep : g.sec >= 100 ? clock(Math.ceil(g.sec - R.t)) : Math.ceil(g.sec - R.t);
  $('#pof').textContent = g.t === 'rep' ? `of ${g.of} reps` : 'seconds'.repeat(g.sec < 100);
  let k = Math.min(1, R.t / Math.min(g.sec, 1.6)); k = k * k * (3 - 2 * k);
  if (e.loop) { const q = Date.now() / 450; R.now = mix(e.pose[0], e.pose[1], R.paused ? 0 : (1 + Math.sin(q)) / 2); }
  else R.now = mix(R.from, target(), k);
  $('#pfig').innerHTML = figure(R.now);
  const done = secs(R.bl.slice(0, R.b)) + R.bl[R.b].segs.slice(0, R.s).reduce((a, s) => a + s.sec, 0) + R.t;
  $('#pbar').style.width = `${100 * done / R.total}%`;
  $('#pleft').textContent = `${clock(R.total - done)} left`;
}
function finish(done) {
  clearInterval(R.iv); lock?.release?.(); synth?.cancel();
  const { kind, date, plan } = R; R = null;
  $('#player').hidden = true; document.body.classList.remove('lock');
  if (!done) return;
  S.plan = plan;
  patch(date, { [kind]: (+entry(date)[kind] || 0) + 1, ...(plan === 'nerve' && kind === 'session' ? { floss: (+entry(date).floss || 0) + 1 } : {}) });
  speak('Done. Well held. Take a moment for the check-in.');
  ciDate = date; nav('checkin');
}

/* views */
let view = 'today', kind = null, ciDate = today();
const nav = v => { if (location.hash.slice(1) === v) show(); else location.hash = v; };
const show = () => { const h = location.hash.slice(1); view = h === 'test' ? h : !S.picked ? 'start' : V[h] ? h : 'today'; render(); scrollTo(0, 0); };
const pills = (name, val, opts) => `<div class="pills" role="group">${opts.map(([v, l]) => `<button data-set="${name}" data-v="${esc(v)}" aria-pressed="${String(val ?? '') === String(v)}">${l}</button>`).join('')}</div>`;

/* route test: any nerve sign means the nerve plan; all clear means the muscle plan */
const asked = () => TESTS.flatMap(t => t.qs).filter(q => !q.if || S.test[q.if[0]] === q.if[1]);
const verdict = () => {
  const v = asked().map(q => S.test[q.id]);
  if (v.some(x => !x)) return null;
  const sign = asked().some(q => S.test[q.id] === 'nerve' && !(q.id === 'fold'));
  return sign ? 'nerve' : v.every(x => x === 'clear') ? 'muscle' : 'unsure';
};
const ROUTE = {
  nerve: 'For a pull behind the knee or in the calf, or hamstrings that never seem to loosen. Daily nerve flossing, plus three strength-stretch sessions a week.',
  muscle: 'For when the nerve is not the limit. Three or four split sessions a week, plus a 5-minute top-up on other days.',
};
const WHY = {
  nerve: 'At least one answer points to the sciatic nerve. Flossing comes first.',
  muscle: 'Nothing points to the nerve. Muscle and stretch tolerance are the limit.',
  unsure: 'The answers don’t settle it. The nerve plan covers both causes, so it is the safer start. Repeat the test in a week or so.',
};
const V = {
  start() {
    return `<section class="hero first"><div class="in"><div class="htxt"><h1>Which route fits you?</h1><p>Both build up to a front split. The test tells you which one you need.</p>
      <a class="go" href="#test">Take the 2-minute test</a></div><div class="hfig">${still('split')}</div></div></section>
      <div class="in body"><h2>Or pick one yourself</h2><div class="routes">${Object.entries(ROUTE).map(([k, t]) => `<button data-pick="${k}"><b>${PLANS[k].name}</b><span>${t}</span></button>`).join('')}</div>
      <p class="sub">Your choice is saved on this device. You can change it later in Settings.${Object.values(S.log).some(l => Object.keys(l).length) ? ' Your check-ins so far are kept.' : ''}</p></div>`;
  },
  test() {
    const v = verdict(), to = v === 'muscle' ? 'muscle' : 'nerve', other = to === 'nerve' ? 'muscle' : 'nerve';
    return `<div class="in body"><p><a href="#start">Back to the routes</a></p><h1>Nerve or muscle?</h1>
      <p class="note">If you have sciatica, a disc problem or back pain that travels down the leg, see a physio before doing this.</p>
      <p>Try each test on both legs. If one leg reacts, answer for that leg.</p>
      ${TESTS.map(t => `<h2>${t.n}</h2><div class="pair">${t.pose.map(p => `<div>${figure(p)}</div>`).join('')}</div><p>${t.how} <a href="${t.src[1]}" target="_blank" rel="noopener">Watch: ${t.src[0]}</a></p>
        ${t.qs.filter(q => asked().includes(q)).map(q => `<h3 class="q">${q.q}</h3>${pills('q:' + q.id, S.test[q.id], q.a)}${q.hint ? `<p class="sub">${q.hint}</p>` : ''}`).join('')}`).join('')}
      <div role="status">${v ? `<div class="res"><h2>${PLANS[to].name}</h2><p>${WHY[v]}</p><button class="go" data-pick="${to}">Use this plan</button><button data-pick="${other}">Use the ${PLANS[other].name.toLowerCase()} instead</button></div>` : '<p class="sub">Answer every question to see your route.</p>'}</div>
      <p class="sub">This is a self-check from the videos, not a diagnosis.</p></div>`;
  },
  today() {
    const w = week(), p = P(), k = kind && p.kinds[kind] ? kind : suggested(), its = items(k), all = p.build(k, w, S.set.tight), d = today(), e = entry(d);
    const parts = []; all.forEach(i => { let g = parts.find(x => x.p === i.p); if (!g) parts.push(g = { p: i.p, xs: [] }); if (!g.xs.some(x => x.ex === i.ex)) g.xs.push(i); });
    const done = Object.keys(p.kinds).filter(x => e[x]).map(x => `${p.kinds[x].toLowerCase()}${e[x] > 1 ? ` × ${+e[x]}` : ''}`);
    const amount = i => [i.reps && `${i.reps} reps`, i.hold && `hold ${i.hold} s`, i.seq && `${clock(i.seq.reduce((a, s) => a + s[1], 0))}`, i.sets > 1 && `${i.sets} sets`, (i.sides === 2 || i.only) && 'each leg'].filter(Boolean).join(', ');
    return `<section class="hero"><div class="in">
      <div class="htxt"><p>Day ${pos() + 1}, ${wkName(w).toLowerCase()}</p><h1>${p.kinds[k]}</h1>
      <div class="pills on">${Object.entries(p.kinds).map(([v, l]) => `<button data-kind="${v}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>
      <button class="go" id="go" ${its.length ? '' : 'disabled'}>Start, ${mins(timeline(its))}</button>
      <p>${done.length ? `Logged today: ${done.join(', ')}.` : k === suggested() ? 'This is today’s suggestion from the plan.' : `The plan suggests ${p.kinds[suggested()].toLowerCase()} today.`}</p></div>
      <div class="hfig">${still(k === 'session' ? 'split' : its[0]?.ex || 'split')}</div></div></section>
    <div class="in body">
      <p class="note"><b>${esc(p.focus[w])}.</b> ${p.effort(w)}${isTest(d) ? ` <a href="#checkin">Today is a measuring day.</a>` : ''}</p>
      <div class="wk"><label for="wk">Following</label><select id="wk">${p.focus.map((_, i) => `<option value="${i}" ${i === w ? 'selected' : ''}>${wkName(i)}${i === weekOf(count()) ? ' (by check-ins)' : ''}</option>`).join('')}</select><span>Each day you check in moves the plan on by one. Missed a whole week? Pick the previous one.</span></div>
      ${parts.map(g => `<h2>${g.p}</h2><ul class="list">${g.xs.map(i => { const x = EX[i.ex], off = S.off[S.plan].includes(i.ex); return `<li class="${off ? 'off' : ''}"><div class="th">${still(i.ex)}</div><div><h3>${x.n}</h3><p>${amount(i)}</p><details><summary>How to</summary><p>${x.cue}</p><p>Plan: ${x.dose}.</p>${x.src ? `<p><a href="${x.src[1]}" target="_blank" rel="noopener">Watch: ${x.src[0]}</a></p>` : ''}</details></div><button class="tog" data-off="${i.ex}" aria-pressed="${!off}" aria-label="Include ${x.n}">${off ? 'Skipped' : 'Included'}</button></li>`; }).join('')}</ul>`).join('')}
    </div>`;
  },
  checkin() {
    const d = ciDate, e = entry(d), p = P(), n = S.plan === 'nerve', num = (k, l, u) => `<label>${l}<span><input id="f-${k}" type="number" inputmode="decimal" min="0" step="any" data-num="${k}" value="${esc(e[k])}">${u}</span></label>`;
    const warn = e.pain === 'pain' ? (n ? 'The plan says soreness is fine but this is not. Skip hard stretching and see a physio if it stays.' : 'The plan says stop for today. Sit-bone pain often gets worse with deep stretching, so get it checked.')
      : e.nerve === 'bad' ? (n ? 'That means you went too far. Back off to a milder pull next time. If it keeps lingering, see a physio.' : 'This plan assumes the nerve is not the limit. Use the nerve plan instead, or add its daily flossing.') : '';
    return `<div class="in body"><div class="dt"><button data-day="-1" aria-label="Previous day">‹</button><h1>${d === today() ? 'Today' : nice(d, { weekday: 'short', day: 'numeric', month: 'short' })}</h1><button data-day="1" aria-label="Next day" ${d >= today() ? 'disabled' : ''}>›</button></div>
      <p class="sub">${p.name}, day ${pos(d) + 1}. Saves as you tap.${saveOk ? '' : ' <b>This browser is blocking storage, so nothing is being saved.</b>'}</p>
      <h2>What did you do?</h2>${Object.entries(p.kinds).map(([k, l]) => `<div class="step"><span>${l}</span><button data-step="${k}" data-by="-1" aria-label="One less">−</button><output>${+e[k] || 0}</output><button data-step="${k}" data-by="1" aria-label="One more">+</button></div>`).join('')}
      <h2>How strong was the stretch?</h2>${pills('effort', e.effort, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => [x, x]))}<p class="sub">Plan target: ${n ? (week(d) < 2 ? '5 to 6 on hamstrings, mild on flossing' : 'calm on hamstrings, mild on flossing') : '6 to 7'}.</p>
      <h2>Any soreness or pain?</h2>${pills('pain', e.pain, [['none', 'None'], ['sore', 'Normal soreness'], ['pain', p.pain]])}
      <h2>Any nerve symptoms?</h2>${pills('nerve', e.nerve, [['none', 'None'], ['mild', 'Mild pull that went away'], ['bad', 'Sharp, burning, tingling or lingering']])}
      ${warn ? `<p class="warn" role="status">${warn}</p>` : ''}
      <details class="meas" ${isTest(d) || ['splitL', 'splitR', 'blocks', 'raise', 'toe', 'chin'].some(k => e[k] != null) ? 'open' : ''}><summary>Measurements${isTest(d) ? ', due today' : ''}</summary>
        <p class="sub">Same warm-up and same time of day each time.</p>
        ${n ? `<h3>Slump test: does dropping the chin add pull?</h3>${pills('chin', e.chin, [['2', 'Clearly'], ['1', 'A little'], ['0', 'No'],])}` : ''}
        <h3>Standing fold, fingertips reach</h3>${pills('toe', e.toe, [['knee', 'Knee'], ['shin', 'Shin'], ['ankle', 'Ankle'], ['floor', 'Floor']])}
        <div class="nums">${num('splitL', 'Split gap, left leg front', 'cm')}${num('splitR', 'Split gap, right leg front', 'cm')}${num('blocks', 'Blocks under hands', '')}${num('raise', 'Straight-leg raise', '°')}</div></details>
      <h2><label for="note">Note</label></h2><textarea id="note" rows="3">${esc(e.note)}</textarea></div>`;
  },
  progress() {
    const p = P(), L = S.log[S.plan], dl = p.daily;
    const all = checkins(), back = S.back[S.plan], now = Math.floor(count() / 7);
    const rows = Array.from({ length: Math.max(8, now + 1) }, (_, i) => {
      const ds = all.slice(i * 7, i * 7 + 7), ses = ds.reduce((a, d) => a + (+L[d].session || 0), 0);
      const cells = Array.from({ length: 7 }, (_, j) => { const d = ds[j]; return d ? `<button data-go="${d}" class="${L[d].session ? 'full' : L[d][dl] ? 'half' : ''}" aria-label="Day ${i * 7 + j + 1}, ${nice(d)}${L[d].session ? ', full session' : L[d][dl] ? `, ${p.kinds[dl].toLowerCase()}` : ''}">${i * 7 + j + 1}</button>` : `<button disabled>${i * 7 + j + 1}</button>`; }).join('');
      const goal = !back && i < 7 && p.per[i] !== '0' ? ` of ${p.per[i]}` : '';
      const span = ds.length ? `, ${nice(ds[0], { day: 'numeric', month: 'short' })}${ds.length > 1 ? ` to ${nice(ds.at(-1), { day: 'numeric', month: 'short' })}` : ''}` : '';
      return `<div class="wrow ${i === now ? 'cur' : ''}"><h3>${back || i > 7 ? `Days ${i * 7 + 1} to ${i * 7 + 7}` : wkName(i)}</h3><div class="days">${cells}</div><p>${ses}${goal} sessions${span}</p></div>`;
    }).join('');
    const F = [['splitL', 'Split gap left', 'cm'], ['splitR', 'Split gap right', 'cm'], ['blocks', 'Blocks', ''], ['raise', 'Leg raise', '°']];
    const m = F.map(([k, l, u]) => { const v = Object.keys(L).sort().filter(d => L[d][k] != null && L[d][k] !== '').map(d => [d, +L[d][k]]); return { l, u, v }; }).filter(x => x.v.length);
    return `<div class="in body"><h1>Progress</h1><p class="sub">${p.name}. ${all.length} ${all.length === 1 ? 'day' : 'days'} checked in. Tap one to open it. Solid is a full session, pale is ${p.kinds[dl].toLowerCase()}.</p>${rows}
      <h2>Measurements</h2>${m.length ? m.map(x => { const mx = Math.max(...x.v.map(v => v[1]), 1), ch = +(x.v.at(-1)[1] - x.v[0][1]).toFixed(1); return `<div class="m"><h3>${x.l}${x.v.length > 1 ? `, ${ch > 0 ? '+' : ''}${ch}${x.u && ' ' + x.u} since ${nice(x.v[0][0], { day: 'numeric', month: 'short' })}` : ''}</h3>${x.v.map(([d, v]) => `<div class="bar"><span>${nice(d, { day: 'numeric', month: 'short' })}</span><i><b style="width:${100 * v / mx}%"></b></i><span>${v}${x.u && ' ' + x.u}</span></div>`).join('')}</div>`; }).join('') : `<p>None yet. Add them in the <a href="#checkin">check-in</a>, on day 1 and on the last day of each week.</p>`}</div>`;
  },
  settings() {
    const c = S.set, r = (k, l, a, b, s, u = 's') => `<label class="rng" for="s-${k}">${l}<output>${c[k]} ${u}</output><input type="range" id="s-${k}" data-rng="${k}" min="${a}" max="${b}" step="${s}" value="${esc(c[k])}"></label>`;
    const ck = (k, l) => `<label class="ck"><input type="checkbox" id="s-${k}" data-ck="${k}" ${c[k] ? 'checked' : ''}>${l}</label>`;
    return `<div class="in body"><h1>Settings</h1>
      <h2>Route</h2><p>You are on the ${P().name.toLowerCase()}. Check-ins are kept for each route if you switch.</p><p><a href="#start">Change route</a> or <a href="#test">take the test</a></p>
      <h2>Pace</h2><p class="sub">The plans give reps and holds but not these four. They are this app’s defaults, so set what feels right.</p>
      ${r('floss', 'One flossing or rocking rep', 2, 8, .5)}${r('slow', 'One slow strength or hinge rep', 4, 12, 1)}${r('ready', 'Get ready before an exercise', 4, 20, 1)}${r('rest', 'Rest between strength sets', 0, 120, 10)}
      <h2>Tighter side</h2><p class="sub">From week 5 the muscle plan adds a second split round on it.</p>${pills('tight', c.tight, [['', 'Even'], ['Left', 'Left'], ['Right', 'Right']])}
      <h2>Sound</h2>${ck('speak', 'Spoken guide')}${ck('count', 'Count reps out loud')}${ck('beep', 'Beeps')}
      ${synth ? `<label class="rng" for="s-voice">Voice<select id="s-voice"><option value="">Device default</option>${voices.map(v => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === c.voice ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label><button class="sec" id="tryv">Test the voice</button>` : '<p>This browser has no speech, so you get beeps and text only.</p>'}
      <h2>Your data</h2><p class="sub">Check-ins stay in this browser and are not sent anywhere. Move or back them up with a file.</p><div class="row"><button class="sec" id="exp">Save a backup</button><button class="sec" id="imp">Load a backup</button><input type="file" id="file" accept=".json,application/json" hidden></div><p id="msg" role="status"></p>
      <h2>Safety</h2><p>Always warm up first. Never hold a nerve on full tension: leg straight, toes back and chin down together. If you have sciatica, a disc problem or back pain that travels down the leg, see a physio before starting. This is a summary of videos and research, not medical advice.</p></div>`;
  },
};
function render() {
  document.body.classList.toggle('new', !S.picked);
  document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + view));
  $('#plan').value = S.plan;
  $('main').innerHTML = V[view]();
}
document.addEventListener('click', ev => {
  if (R && ev.target.closest('#pvid a')) pause(true);
  const b = ev.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.id === 'go') return start(kind && P().kinds[kind] ? kind : suggested());
  if (b.id === 'pp') return pause();
  if (b.id === 'pprev') return jump(-1);
  if (b.id === 'pnx') return jump(1);
  if (b.id === 'px') { pause(true); return $('#quit').showModal(); }
  if (b.id === 'qd') { $('#quit').close(); return finish(true); }
  if (b.id === 'qx') { $('#quit').close(); return finish(false); }
  if (b.id === 'qc') { $('#quit').close(); return pause(false); }
  if (b.id === 'tryv') return speak('Knee slider, left leg. Straighten, and bend.');
  if (b.id === 'imp') return $('#file').click();
  if (b.id === 'exp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `stretching-${today()}.json`; a.click(); return; }
  if (d.pick) { S.plan = d.pick; S.picked = true; kind = null; ciDate = today(); save(); return nav('today'); }
  if (d.kind) kind = d.kind;
  else if (d.set?.startsWith('q:')) { S.test[d.set.slice(2)] = d.v; save(); }
  else if (d.off) { const o = S.off[S.plan]; S.off[S.plan] = o.includes(d.off) ? o.filter(x => x !== d.off) : [...o, d.off]; save(); }
  else if (d.set === 'tight') { S.set.tight = d.v; save(); }
  else if (d.set) patch(ciDate, { [d.set]: String(entry(ciDate)[d.set] ?? '') === d.v ? undefined : d.v });
  else if (d.step) patch(ciDate, { [d.step]: Math.max(0, (+entry(ciDate)[d.step] || 0) + +d.by) });
  else if (d.day) { const n = add(ciDate, +d.day); if (n <= today()) ciDate = n; }
  else if (d.go) { ciDate = d.go; return nav('checkin'); }
  else return;
  const open = [...document.querySelectorAll('main details')].map(x => x.open), sel = Object.entries(d).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
  render();
  if (!d.day) document.querySelectorAll('main details').forEach((x, i) => { if (open[i]) x.open = true; });
  document.querySelector('main button' + sel)?.focus({ preventScroll: true });
});
document.addEventListener('input', ev => {
  const e = ev.target, d = e.dataset;
  if (d.num) patch(ciDate, { [d.num]: e.value === '' ? undefined : +e.value });
  if (e.id === 'note') patch(ciDate, { note: e.value });
  if (d.rng) { S.set[d.rng] = +e.value; e.previousElementSibling.textContent = e.value + ' s'; save(); }
});
document.addEventListener('change', async ev => {
  const e = ev.target;
  if (e.id === 'plan') { S.plan = e.value; kind = null; save(); render(); }
  if (e.id === 'wk') { S.back[S.plan] = +e.value === weekOf(count()) ? 0 : e.value * 7 - count(); save(); render(); }
  if (e.id === 's-voice') { S.set.voice = e.value; save(); }
  if (e.dataset.ck) { S.set[e.dataset.ck] = e.checked; save(); }
  if (e.id === 'file' && e.files[0]) { let m = 'Backup loaded.'; try { merge(JSON.parse(await e.files[0].text())); save(); } catch { m = 'That file is not a backup from this app. Nothing changed.'; } render(); $('#msg').textContent = m; }
});
document.addEventListener('keydown', ev => {
  if (!R || $('#quit').open) return;
  if (ev.key === 'ArrowRight') jump(1); else if (ev.key === 'ArrowLeft') jump(-1); else if (ev.key === 'Escape') $('#px').click();
  else if (ev.key === ' ' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); pause(); }
});
$('#quit').addEventListener('cancel', () => pause(false));
$('#plan').innerHTML = Object.entries(PLANS).map(([k, p]) => `<option value="${k}">${p.short}</option>`).join('');
addEventListener('hashchange', show);
let seen = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== seen) { seen = ciDate = today(); if (!R) render(); } });
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
show();
