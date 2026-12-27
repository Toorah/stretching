// Exercise library and the two plans. Everything the timer does comes from this file.
// Pose angles are degrees: 0 = right, 90 = up. t torso, n head, f front leg [thigh, shin, foot], b back leg, a arm [upper, fore].
const YT = (id, t) => `https://youtu.be/${id}?t=${t}`;
const LYING = { t: 180, n: 172, b: [0, 0, 70], a: [28, 30] };
const CHAIR = { b: [0, -92, 0], a: [-108, -80], chair: 1 };
const STAND = { t: 90, n: 88, f: [-90, -90, 0], b: [-90, -90, 0], a: [-90, -85] };
const KNEEL = { t: 90, n: 88, f: [0, -90, 0], b: [-95, 180, 180], a: [-125, -20] };
const SPLIT = { t: 82, n: 85, f: [-6, -6, 75], b: [186, 184, 184], a: [-75, -85] };

const EX = {
  warm: { n: 'Get warm', dose: '5 minutes of brisk walking, skipping or squats', cue: 'Brisk walking, skipping or squats. Just get warm.',
    pose: [{ ...STAND, f: [-65, -80, 10], b: [-108, -135, -40], a: [-115, -70] }, { ...STAND, f: [-108, -135, -40], b: [-65, -80, 10], a: [-65, -30] }], loop: 1 },

  knee: { n: 'Knee slider, lying', dose: '15 to 30 reps, 2 to 3 sets per leg', src: ['Physio REHAB', YT('0cI7qSGVJoU', 117)],
    cue: 'On your back, hold behind the thigh with the hip at 90 degrees. Toes pointed. Straighten the knee until the first drag, then bend back.',
    ph: ['Straighten', 'Bend'], pose: [{ ...LYING, f: [95, 8, -5] }, { ...LYING, f: [95, 72, 68] }] },
  ankle: { n: 'Ankle pumps, lying', dose: '5 to 10 pumps, 3 sets per leg', src: ['Physio REHAB', YT('0cI7qSGVJoU', 240)],
    cue: 'Same position, knee held just short of the drag. Pull the toes toward you, then point. The knee stays still.',
    ph: ['Pull toes back', 'Point'], pose: [{ ...LYING, f: [95, 65, 60] }, { ...LYING, f: [95, 65, 155] }] },
  chin: { n: 'Chin and toe floss, lying', dose: '15 reps per leg, building to 30', src: ['WorkoutsbyDavid', YT('1bCrMIhflL4', 64)],
    cue: 'Knee as straight as feels mild. Chin up with toes back, then chin down with toes pointed.',
    ph: ['Chin up, toes back', 'Chin down, point'], pose: [{ ...LYING, n: 128, f: [95, 78, 75] }, { ...LYING, n: 192, f: [95, 78, 168] }] },
  wall: { n: 'Wall or door-frame floss', dose: '10 reps per leg', src: ['Physio REHAB', YT('0cI7qSGVJoU', 341)],
    cue: 'Heel up the wall. Straighten the knee and point the toes, then bend the knee and pull the toes back.',
    ph: ['Straighten, point', 'Bend, toes back'], pose: [{ ...LYING, a: [10, -5], wall: 1, f: [110, 45, 135] }, { ...LYING, a: [10, -5], wall: 1, f: [80, 80, 78] }] },
  slider: { n: 'Seated slump slider', dose: '3 to 4 reps, sit up to reset, repeat 2 to 3 times', src: ['Physio REHAB', YT('0cI7qSGVJoU', 678)],
    cue: 'Slump on a chair. Straighten the knee as you lift the head. Bend it as you drop the chin. Never chin down with the leg straight.',
    ph: ['Straighten, head up', 'Bend, chin down'], pose: [{ ...CHAIR, t: 78, n: 15, f: [0, -100, -10] }, { ...CHAIR, t: 78, n: 95, f: [0, -12, 70] }] },

  seated: { n: 'Seated hip hinge', dose: '5 slow reps, hold the last one 20 to 30 seconds', src: ['Strength Side', YT('RCtMzDjL_Bo', 96)], slow: 1,
    cue: 'On a chair edge, knees slightly apart. Keep the lower back arched and tip the pelvis forward. Stop when the back starts to round.',
    ph: ['Lean forward', 'Up'], pose: [{ ...CHAIR, a: [-120, -165], t: 90, n: 88, f: [-4, -92, 0] }, { ...CHAIR, a: [-160, 160], t: 45, n: 50, f: [-4, -92, 0] }] },
  hinge: { n: 'Standing hinge', dose: '5 to 6 reps with a 2-second pause at the bottom, hold the last 30 seconds', src: ['Strength Side', YT('RCtMzDjL_Bo', 275)], slow: 1, pause: 2,
    cue: 'Knees locked, butt back, chest forward and down. Keep the lower back arched.',
    ph: ['Hinge down', 'Up'], pose: [{ ...STAND, a: [-120, -165] }, { ...STAND, t: 18, n: 28, f: [-75, -75, 0], b: [-75, -75, 0], a: [-175, 150] }] },
  squatfold: { n: 'Squat-to-fold pulls', dose: '6 to 8 reps, hold the last 20 to 30 seconds', src: ['Strength Side', YT('RCtMzDjL_Bo', 470)], slow: 1,
    cue: 'Hold your legs wherever you can reach. Squat down, then straighten the knees while pulling your chest toward your legs.',
    ph: ['Straighten, chest in', 'Squat'], pose: [{ ...STAND, t: 28, n: 5, f: [-8, -118, 0], b: [-8, -118, 0], a: [-85, -100] }, { ...STAND, t: -38, n: -60, f: [-78, -88, 0], b: [-78, -88, 0], a: [-125, -150] }] },
  cr: { n: 'Front split, contract-relax', dose: 'Contract 6 s at 60 to 70% effort, relax 6 s, 3 times = 1 set', src: ['Yiannis Christoulas', YT('OeJSgrqIxVc', 357)],
    cue: 'Hands on blocks, hips square. Contract: bend the front knee slightly and drag the heel back toward you. Relax: sink lower.',
    pose: [{ ...SPLIT, f: [14, -30, 60], b: [203, 196, 190] }, SPLIT] },
  flexor: { n: 'Back-leg hip flexor lunge', dose: 'Press down 6 s, relax 6 s and shift forward. 2 to 3 sets per side', src: ['Kevin Cha', YT('HYsPx89QIRg', 178)],
    cue: 'Half kneeling, back knee on a cushion, hips square. Tuck the tailbone and squeeze the back glute. Contract: press the back knee into the floor. Relax: shift forward.',
    pose: [KNEEL, { ...KNEEL, f: [8, -108, 0], b: [-128, 180, 180] }] },
  splitsquat: { n: 'Rear-foot-elevated split squat', dose: '8 to 10 per side, 2 to 3 sets', src: ['Kevin Cha', YT('HYsPx89QIRg', 195)], slow: 1,
    cue: 'Back foot up on a bench or chair. Lower under control, then stand up.',
    ph: ['Lower', 'Up'], pose: [{ ...STAND, bench: 1, f: [-72, -90, 0], b: [-105, -165, 180], a: [-90, -80] }, { ...STAND, bench: 1, f: [-5, -98, 0], b: [-112, 160, 180], a: [-90, -80] }] },
  rdl: { n: 'Romanian deadlift', dose: 'Light dumbbells or a backpack, slow lowering, 8 to 10 reps, 2 to 3 sets', src: ['Strength Side', YT('RCtMzDjL_Bo', 275)], slow: 1,
    cue: 'Light weight, back arched. Lower slowly with the hips going back, then stand up.',
    ph: ['Lower slowly', 'Up'], pose: [{ ...STAND, weight: 1 }, { ...STAND, weight: 1, t: 18, n: 28, f: [-74, -80, 0], b: [-74, -80, 0], a: [-92, -92] }] },
  jeff: { n: 'Jefferson curl', dose: 'Very light weight, 5 slow reps', src: ['Kevin Cha', YT('HYsPx89QIRg', 195)], slow: 1,
    cue: 'Very light weight, legs straight. Roll down one vertebra at a time, then roll back up. Slow Nordic hamstring lowers, 3 to 5 reps, are the alternative.',
    ph: ['Roll down', 'Roll up'], pose: [{ ...STAND, weight: 1 }, { ...STAND, weight: 1, t: -22, n: -70, f: [-84, -88, 0], b: [-84, -88, 0], a: [-80, -98] }] },

  dog: { n: 'Downward dog to upward dog', dose: '5 slow reps with a few seconds in each', src: ['Tom Merrick', YT('m_XEo-iecCs', 125)], slow: 1,
    cue: 'Push the hips up and back, then lower them and lift the chest.',
    ph: ['Upward dog', 'Downward dog'], pose: [{ t: -42, n: -75, f: [-122, -122, 0], b: [-122, -122, 0], a: [-42, -42] }, { t: 48, n: 75, f: [186, 183, 180], b: [186, 183, 180], a: [-82, -88] }] },
  twist: { n: 'Twisting lunge', dose: '20 to 30 seconds each side', src: ['Tom Merrick', YT('m_XEo-iecCs', 237)],
    cue: 'Lunge and twist toward the front leg. Squeeze the back glute.',
    pose: [{ t: 78, n: 80, f: [2, -92, 0], b: [208, 204, 270], a: [120, 100] }] },
  rocks: { n: 'Half-split rocks', dose: 'Shift 10 times, then hold the deepest position 20 to 30 seconds', src: ['Tom Merrick', YT('m_XEo-iecCs', 364)],
    cue: 'Kneel with the front leg straight, toes pulled back. Shift the hips back and forward over the leg. In the hold, tense the front quad.',
    ph: ['Shift back', 'Forward'], pose: [{ t: 55, n: 50, f: [-20, -42, 50], b: [-105, 180, 180], a: [-65, -75] }, { t: 32, n: 20, f: [-32, -32, 80], b: [-68, 180, 180], a: [-62, -70] }] },
  band: { n: 'PNF with a band or towel', dose: '30 s at 80%, push 30, deeper 30, push 10, deepest 30', src: ['StretchAndTrain', YT('gGZbiEdoLg4', 507)],
    cue: 'On your back, band around the foot, leg straight. Pull it to about 80 percent.',
    pose: [{ ...LYING, band: 1, a: [55, 50], f: [82, 82, 165] }, { ...LYING, band: 1, a: [65, 60], f: [104, 104, 187] }] },
  lunge: { n: 'Lunge sequence', dose: '30 s back leg straight, 30 s knee down, 30 s front foot further forward', src: ['StretchAndTrain', YT('gGZbiEdoLg4', 691)],
    cue: 'Deep lunge, back leg straight. Hands on hips, torso upright.',
    pose: [{ ...KNEEL, f: [2, -95, 0], b: [208, 204, 270] }, { ...KNEEL, f: [4, -104, 0], b: [236, 180, 180] }, { ...KNEEL, f: [2, -62, 0], b: [232, 180, 180] }] },
  quad: { n: 'Kneeling quad pull', dose: 'Rock forward 5 times, then hold 20 seconds', src: ['Tom Merrick', YT('m_XEo-iecCs', 302)],
    cue: 'Grab the back foot, or rest it on a sofa. Squeeze the glute and rock the hips forward.',
    ph: ['Rock forward', 'Back'], pose: [{ ...KNEEL, b: [-100, 118, 100], a: [222, 205] }, { ...KNEEL, f: [8, -108, 0], b: [-126, 105, 90], a: [225, 200] }] },
  psoas: { n: 'Psoas reach', dose: '30 seconds', src: ['Squat University', YT('9V8oGt2hfCI', 215)],
    cue: 'Kneeling, tuck the tailbone and squeeze the glute. Reach the same-side arm overhead and lean away.',
    pose: [{ ...KNEEL, t: 97, n: 100, a: [92, 108] }] },
  split: { n: 'The split', dose: 'Four 30-second blocks per side', src: ['StretchAndTrain', YT('gGZbiEdoLg4', 782)],
    cue: 'Blocks or books under the hands, hips square. Ease in slowly.',
    pose: [{ ...SPLIT, f: [-3, -14, 65], b: [200, 194, 190] }, { ...SPLIT, a: [-125, -20] }, { ...SPLIT, t: 14, n: 8, a: [-15, -8] }] },
};

const SET_REST = 'rest'; // use the "rest between sets" setting; the plans only give a rest for the contract-relax split
const reps = (ex, n, o = {}) => ({ ex, reps: n, sets: 1, sides: 2, ...o });
const seq = (ex, s, o = {}) => ({ ex, seq: s, sets: 1, sides: 2, ...o });
const CR = [0, 1, 2].flatMap(() => [['Contract', 6, 0], ['Relax', 6, 1]]);

const PLANS = {
  nerve: {
    name: 'Nerve flossing plan', short: 'Nerve plan',
    kinds: { floss: 'Flossing', session: 'Full session' }, daily: 'floss',
    per: ['3', '2 to 3', '3', '3', '3', '3', '3', '0'],
    focus: ['Learn the arched-back hinge', 'The front split starts, on high blocks', 'First re-test on day 21', 'More load, same calm intensity', 'Lighter week if anything is sore. Re-test on day 35', 'Hips square, back knee down', 'Keep it steady, no maximal range yet', 'Warm up, floss, then measure'],
    effort: w => w < 2 ? 'Keep hamstring stretches at a calm 5 to 6 out of 10. Flossing is a mild pull, never pain.' : 'Flossing is a mild pull, never pain. Contract at 60 to 70% effort.',
    pain: 'Pain behind the knee or in the low back',
    build(kind, w) {
      const n = w === 0 ? 10 : 20, p = 'Flossing';
      const floss = [reps('knee', n, { sets: 2, p }), reps('ankle', 5, { sets: 3, p }), reps('chin', n, { p })];
      if (w >= 2) floss.push(reps('wall', 10, { p }), reps('slider', 3, { sets: 2, p }));
      if (kind === 'floss') return floss;
      const warm = seq('warm', [['Keep moving', 300, 0]], { sides: 1, p: 'Warm-up' });
      if (w === 7) return [warm, ...floss];
      const A = 'A. Hamstrings, arched back', D = 'D. Strength in the new range';
      const out = [warm, ...floss,
        reps('seated', 5, { sides: 1, hold: 25, p: A }), reps('hinge', 6, { sides: 1, hold: 30, p: A }), reps('squatfold', 7, { sides: 1, hold: 25, p: A })];
      if (w >= 1) out.push(seq('cr', CR, { sets: w === 1 ? 2 : w < 4 ? 3 : 4, rest: 60, bySide: 1, p: 'B. Front split' }));
      out.push(seq('flexor', CR, { sets: w >= 4 ? 3 : 2, p: 'C. Back-leg hip flexors' }));
      if (w >= 2) {
        const r = w >= 5 ? 10 : 8;
        out.push(reps('splitsquat', r, { sets: 2, rest: SET_REST, p: D }), reps('rdl', r, { sets: 2, sides: 1, rest: SET_REST, p: D }));
      }
      if (w >= 3) out.push(reps('jeff', 5, { sets: 2, sides: 1, rest: SET_REST, p: D }));
      return out;
    },
  },
  muscle: {
    name: 'Muscle-limited plan', short: 'Muscle plan',
    kinds: { topup: 'Daily top-up', session: 'Full session' }, daily: 'topup',
    per: ['3', '2 to 3', '3', '3 to 4', '3', '3 to 4', '3', '1 to 2'],
    focus: ['High blocks, one round per side', 'Strength work starts. Daily top-ups count', 'First re-test on day 21', 'More load, same calm intensity', 'Easier week if anything is sore. Re-test on day 35', 'Hips square, back knee pointing down', 'Hold steady, no maximal attempts yet', 'Full warm-up, then measure'],
    effort: () => 'Stretch at a strong but calm 6 to 7 out of 10. If you cannot breathe slowly, it is too deep.',
    pain: 'Sharp pain at the sit bone, behind the knee or in the front of the hip',
    build(kind, w, tight) {
      if (kind === 'topup') return [seq('quad', [['Hold', 60, 1]], { p: 'Daily top-up' }), seq('rocks', [['Hold', 60, 1]], { p: 'Daily top-up' })];
      const W = '1. Warm-up';
      const warm = [seq('warm', [['Keep moving', 180, 0]], { sides: 1, p: W }), reps('dog', 5, { sides: 1, p: W }), seq('twist', [['Hold', 25, 0]], { p: W })];
      if (w === 7) return warm;
      const block = [['Ease in', 30, 0], ['Hold upright', 30, 1], ['Fold over the front leg', 30, 2], ['Sit upright', 30, 1]];
      if (w >= 5) block.push(['Fold over the front leg', 30, 2], ['Sit upright', 30, 1]);
      const side = s => {
        const o = { sides: 1, only: s };
        const out = [
          reps('rocks', 10, { ...o, hold: 25, p: '2. Front-leg hamstring' }),
          seq('band', [['Pull to 80%', 30, 0], ['Push against the band', 30, 0], ['Pull deeper', 30, 1], ['Push', 10, 1], ['Deepest', 30, 1]], { ...o, p: '2. Front-leg hamstring' }),
          seq('lunge', [['Back leg straight', 30, 0], ['Back knee down', 30, 1], ['Front foot further forward', 30, 2]], { ...o, p: '3. Back-leg hip flexor and quad' }),
          reps('quad', 5, { ...o, hold: 20, p: '3. Back-leg hip flexor and quad' }),
          seq('psoas', [['Hold', 30, 0]], { ...o, p: '3. Back-leg hip flexor and quad' }),
          seq('split', block, { ...o, sets: w >= 4 && tight === s ? 2 : 1, rest: SET_REST, p: '4. The split' })];
        if (w >= 2) out.push(seq('cr', CR, { ...o, sets: w < 4 ? 2 : 3, rest: 60, p: '4. The split' }));
        return out;
      };
      const S = '5. Strength in range', out = [...warm, ...side('Left'), ...side('Right')], r = w >= 5 ? 10 : 8;
      if (w >= 1) out.push(reps('splitsquat', r, { sets: 2, rest: SET_REST, p: S }), reps('rdl', r, { sets: 2, sides: 1, rest: SET_REST, p: S }));
      if (w >= 3) out.push(reps('jeff', 5, { sets: 2, sides: 1, rest: SET_REST, p: S }));
      return out;
    },
  },
};

// The two tests both plans open with. `nerve` marks answers that point to the nerve, `clear` answers that rule it out.
const FOLD = { t: 52, n: 45, a: [-30, -15] }, SLUMP = { ...CHAIR, t: 78, f: [0, -10, 82] };
const TESTS = [
  { n: 'Seated fold test', src: ['Livinleggings', YT('VuKQezeo3X4', 57)],
    how: 'Sit with legs straight and toes pointed. Fold forward until you feel a stretch. Without moving your torso, pull your toes back.',
    pose: [{ ...FOLD, f: [0, 0, 12], b: [0, 0, 12] }, { ...FOLD, f: [0, 0, 88], b: [0, 0, 88] }],
    qs: [
      { id: 'fold', q: 'What happens when you pull your toes back?', a: [['nerve', 'The pull jumps up'], ['clear', 'No real change'], ['unsure', 'Not sure']] },
      { id: 'calf', if: ['fold', 'nerve'], q: 'Keep the feet still and lift your torso a little. Does it ease?', a: [['nerve', 'Yes, it eases'], ['unsure', 'No, or not sure']], hint: 'If it eases, the pull is not just your calf.' }] },
  { n: 'Slump test', src: ['Movement Maintenance', YT('WZO5kQCrr98', 57)],
    how: 'Sit on a chair edge, hands behind your back, and slump. Straighten one knee with the ankle pulled up. Then drop your chin to your chest.',
    pose: [{ ...SLUMP, n: 88 }, { ...SLUMP, n: 12 }],
    qs: [
      { id: 'where', q: 'Where do you feel it?', a: [['nerve', 'Behind the knee or in the calf'], ['clear', 'Only in the hamstring belly'], ['unsure', 'Not sure']] },
      { id: 'chin', q: 'Does it change when your chin drops?', a: [['nerve', 'Yes'], ['clear', 'No'], ['unsure', 'Not sure']] }] },
];
