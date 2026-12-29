// Restroom model with real floor plans in three sizes. Feet and seconds.
// Every visit is built from parts, and the totals were checked against measured times.
(function (root) {
  // [women, men]. M = measured or reported in a study, E = estimate (no measurement found).
  const F = {
    pee: [71, 40],             // M  stall visit to urinate (Taipei); urinal 34-45 s (Taipei, Japan MLIT)
    peeStall: 54,              // M  men who urinate in a stall (Henning 1977, second hand)
    poo: [.06, .09],           // M  share of visits: women 4-9%, men 9% (Rawls 1988, Taipei)
    pooT: 318,                 // M  (Taipei)
    likesStall: .22,           // M  men who pick a stall without needing one: 31% use stalls (Rawls) less the 9% above
    period: .055, periodT: 60, // E  about 9% of women bleeding on a given day x 60% of visits with a change; Rawls counted 2.2%
    child: [.027, .022], childT: 75,    // M share (Rawls), E time
    diaper: [.004, .001], diaperT: 180, // E  (Rawls saw 1 in 224 and 0 in 230)
    care: [.019, .012], careT: 120,     // E  from AARP 2025: 61% of caregivers are women, 26% help with the toilet
    wheel: .02, wheelT: 230,   // M share of adults, E time
    pregnant: .015, pregT: 10, pregVisits: 1.4,       // E
    uti: [.03, .03 / 8], utiVisits: 1.7,              // M 12 against 7 trips a day with repeat UTIs; ratio from Invisible Women
    oab: [.169, .16], oabVisits: 1.4,                 // M overactive bladder share, E extra visits
    phone: [.02, .09], phoneT: 120,                   // M share in public stalls (Japan MLIT), E time
    wipe: [.15, .10], wipeT: 12,                      // E  wiping or covering the seat
    coat: .3, coatT: 11,                              // M  winter adds 11 s to women's stall time (VRI); E share
    wash: [.924, .81], washT: [8.8, 8], dryT: [8, 7], // M  (New Zealand, 1,200 people)
    look: [.81, .63], lookT: 5,                       // M share who check the mirror (Rawls), E time
    groom: [.32, .2], groomT: 30,                     // M share who fix hair or make-up (Rawls), E time
    freq: 1.17,                // M  women's visits against men's (Burgio 1991)
    closed: .04                // E  ordinary stalls out of order or avoided
  };
  const CV = .4, SPEED = 4;    // spread of each part; walking, ft/s
  // u = feet from the shared plumbing wall, y = feet in from the front wall (negative is outside).
  const SIZES = {
    large:  { people: 350, use: .4, rush: 10, length: 60, W: 14, chase: 1.5, urinal: 2.5, start: 5, min: 40, max: 70, long: 42, out: 19 },
    medium: { people: 100, use: .4, rush: 15, length: 32.5, W: 9, chase: .67, urinal: 3, start: 5.08, min: 40, max: 68, long: 22.1, out: 14 },
    small:  { people: 50, use: .4, rush: 30, length: 15, W: 6.5, chase: .67, long: 7.5, out: 11 }
  };
  const ACC = 5, STALL = 3, DEEP = 5, CL = 17 / 12;  // 60 in accessible stall, 36 in stall, 60 in deep, 17 in to toilet centre
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function lognormal(r, mean, cv) { if (!cv) return mean; let u = 0; while (!u) u = r(); const s2 = Math.log(1 + cv * cv); return mean * Math.exp(Math.sqrt(s2) * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()) - s2 / 2); }
  const dist = q => { let d = 0; for (let i = 1; i < q.length; i++) d += Math.abs(q[i][0] - q[i - 1][0]) + Math.abs(q[i][1] - q[i - 1][1]); return d; };

  function room(size, side, sex, len) {
    const z = SIZES[size], rm = { size, side, sex, len, W: z.W, fx: [], sinks: [] };
    if (size === 'small') {
      rm.single = true;
      rm.fx = [{ type: 's', y: 0, w: len, cy: len - CL, acc: true }];
      rm.sinks = [1.25];
      const wash = [2.7, 1.5], seat = [2, len - CL], door = [4.5, 0];
      rm.door = [3, 6]; rm.wash = 2.7; rm.towel = [2.7, 2.4];
      rm.route = {
        enter: () => [[4.5, -1], [4.5, len - CL], seat], toSink: () => [seat, [3.6, len - CL], [3.6, 1.5], wash],
        dry: () => [wash, rm.towel], out: () => [rm.towel, [4.5, 2.4], [4.5, -1.6], [z.W + 2, -1.6]],
        leave: () => [seat, [4.5, len - CL], door, [4.5, -1.6], [z.W + 2, -1.6]]
      };
      rm.outside = z.W + 2 - 4.5 + 1.6;
      return rm;
    }
    // Fit the most fixtures. Men get at least one toilet for every three fixtures (IPC 424.2 caps urinals at 67%).
    const wall = len - z.start; let best = [1, 0];
    const need = (s, u) => ACC + (s - 1) * STALL + u * z.urinal + (size === 'large' && u > 1 ? .5 : 0); // one 36 in accessible urinal
    for (let n = 1; n < 60; n++) { const s = sex === 'w' ? n : Math.max(1, Math.ceil(n / 3 - 1e-9)), u = n - s; if (need(s, u) <= wall + 1e-9) best = [s, u]; }
    const [s, u] = best, spare = wall - need(s, u); let y = z.start;
    const add = (type, w, x) => { rm.fx.push({ type, y, w, ...x }); y += w; };
    const accessible = () => add('s', ACC + spare, { acc: true });
    if (size === 'medium') accessible();                                   // sinks, accessible stall, then the rest
    for (let i = 0; i < u; i++) add('u', !i && size === 'large' && u > 1 ? 3 : z.urinal);
    for (let i = 1; i < s; i++) add('s', STALL, { amb: s + u >= 6 && i === s - 1 }); // ambulatory stall once there are six fixtures
    if (size === 'large') accessible();
    for (const f of rm.fx) { f.cy = f.acc ? f.y + f.w - CL : f.y + f.w / 2; f.door = f.acc ? f.y + .25 + 1.375 : f.cy; }
    const n = Math.max(size === 'medium' ? 2 : 1, Math.round((s + u) / 2)), big = size === 'large';
    for (let i = 0; i < (big ? n : 2); i++) rm.sinks.push(big ? z.start + 1.8 + i * 2.5 : 1.25 + i * 2.5);
    const IN = 7, OUT = big ? 9.3 : 7, inX = big ? 2 : 6, outX = big ? 4.6 : 6, turn = big ? 3.6 : 1.6;
    rm.wash = big ? 11.2 : 2.9; rm.towel = big ? [11.2, 3.2] : [7.2, 4.4]; rm.door = big ? [.6, 6] : [4.5, 7.5];
    const seat = f => [f.type === 's' ? 2.2 : 2.4, f.cy];
    const toSeat = f => f.type === 's' ? [[IN, f.door], [4, f.door], [4, f.cy], seat(f)] : [[IN, f.cy], seat(f)];
    const exit = [[outX, 1.3], [outX, -1.6], [z.W + 2, -1.6]];
    rm.route = {
      enter: f => [[inX, -1], [inX, turn], [IN, turn], ...toSeat(f)],
      toSink: (f, k) => [...toSeat(f).reverse(), [OUT, f.door], [OUT, k], [rm.wash, k]],
      dry: k => [[rm.wash, k], [OUT, k], [OUT, rm.towel[1]], rm.towel],
      out: () => [rm.towel, [rm.towel[0], 1.3], ...exit],
      leave: f => [...toSeat(f).reverse(), [OUT, f.door], [OUT, 1.3], ...exit]
    };
    rm.outside = z.W + 2 - outX + 1.6;
    return rm;
  }
  function plan(size, share, shared) {
    const L = SIZES[size].length;
    if (size === 'small') return [room(size, 0, shared ? 'a' : 'w', 7.5), room(size, 1, shared ? 'a' : 'm', 7.5)];
    return [room(size, 0, 'w', L * share), room(size, 1, 'm', L * (1 - share))];
  }

  // Average number of visits compared with someone who has none of these conditions.
  const extra = x => 1 + F.uti[x] * (F.utiVisits - 1) + F.oab[x] * (F.oabVisits - 1) + (x ? 0 : F.pregnant * (F.pregVisits - 1));
  function crowd(size, seed, womenPct) {
    const z = SIZES[size], r = rng(seed), out = [], share = (womenPct ?? 50) / 100;
    const count = x => Math.floor(x) + (r() < x % 1 ? 1 : 0), yes = q => r() < q;
    for (const x of [0, 1]) {
      const n = count(z.people * (x ? 1 - share : share) * z.use * (x ? 1 : F.freq) * extra(x));
      for (let i = 0; i < n; i++) {
        const c = { sex: x ? 'm' : 'w', t: r() * z.rush * 60 }, k = r();
        // At most one companion or mobility need per visit.
        const a = F.care[x], b = a + F.child[x], d = b + F.diaper[x], e = d + F.wheel;
        c.who = k < a ? 'care' : k < b ? 'child' : k < d ? 'diaper' : k < e ? 'wheel' : '';
        const poo = yes(F.poo[x]), period = yes(x ? 0 : F.period), prefers = yes(F.likesStall), phone = yes(F.phone[x]), wipe = yes(F.wipe[x]), coat = yes(F.coat), preg = yes(x ? 0 : F.pregnant);
        c.poo = poo; c.period = period;
        c.needs = !x || poo || !!c.who; c.likes = prefers;
        const more = (c.who ? F[c.who + 'T'] : 0) + (period ? F.periodT : 0) + (phone ? F.phoneT : 0) + (wipe ? F.wipeT : 0) + (coat ? F.coatT : 0) + (preg ? F.pregT : 0);
        const spread = lognormal(r, 1, CV);
        c.stallUse = ((poo ? F.pooT : x ? F.peeStall : F.pee[0]) + more) * spread;
        c.urinalUse = F.pee[1] * spread;
        const wash = yes(F.wash[x]), look = yes(F.look[x]), groom = yes(F.groom[x]), s2 = lognormal(r, 1, CV);
        c.wash = ((wash ? F.washT[x] : 0) + (look ? F.lookT : 0) + (groom ? F.groomT : 0)) * s2;
        c.dry = wash ? F.dryT[x] * s2 : 0;
        out.push(c);
      }
    }
    return out.sort((a, b) => a.t - b.t);
  }

  function serve(list, rooms) {
    const S = []; rooms.forEach(rm => rm.fx.forEach((f, i) => { if (!f.closed) S.push({ rm, f, i, free: 0 }); }));
    // Lower is better; Infinity means this person cannot use it.
    const rank = (c, f) => {
      if (f.type === 'u') return c.needs ? Infinity : c.likes ? 5 : 0;
      if (c.who === 'wheel') return f.acc ? 0 : Infinity;
      if (c.who) return f.acc ? 0 : 1;
      return (f.acc ? 3 : 1) + (c.needs || c.likes ? 0 : 1);               // others leave the accessible stall for last
    };
    const q = []; let i = 0, now = 0;
    while (i < list.length || q.length) {
      while (i < list.length && list[i].t <= now) q.push(list[i++]);
      for (let k = 0; k < q.length;) {
        const c = q[k]; let b = null, v = Infinity;
        for (const s of S) if (s.free <= now) { const w = rank(c, s.f); if (w < v) { v = w; b = s; } }
        if (!b) { k++; continue; }
        const rm = b.rm, R = rm.route; c.rm = rm; c.fix = b.i; c.f = b.f; c.enter = now; c.wait = now - c.t; c.use = b.f.type === 'u' ? c.urinalUse : c.stallUse;
        c.sit = now + dist(R.enter(b.f)) / SPEED; c.up = c.sit + c.use; b.free = c.up;
        if (rm.single) { finish(c, rm, 0, 0); b.free = c.out; }            // the whole room is taken until they leave
        q.splice(k, 1);
      }
      let next = i < list.length ? list[i].t : Infinity;
      if (q.length) for (const s of S) if (s.free > now && s.free < next) next = s.free;
      if (next === Infinity) break; now = next;
    }
    // Sinks: first to arrive goes first, nearest open sink.
    for (const rm of rooms) if (!rm.single) {
      const sf = rm.sinks.map(() => 0), mine = list.filter(c => c.rm === rm), reach = (c, j) => c.up + dist(rm.route.toSink(c.f, rm.sinks[j])) / SPEED;
      const order = new Map(mine.map(c => [c, reach(c, rm.sinks.length - 1)]));
      for (const c of mine.slice().sort((a, b) => order.get(a) - order.get(b))) {
        let j = -1; const near = n => Math.abs(rm.sinks[n] - c.f.door);
        if (c.wash) { rm.sinks.forEach((s, n) => { if (sf[n] <= reach(c, n) && (j < 0 || near(n) < near(j))) j = n; }); if (j < 0) j = sf.indexOf(Math.min(...sf)); }
        finish(c, rm, j, sf[j] || 0); if (c.wash) sf[j] = c.done;
      }
    }
    return list;
  }
  function finish(c, rm, j, free) {
    const R = rm.route;
    if (!c.wash) { c.done = c.dried = c.up; c.out = c.up + (dist(R.leave(c.f)) - rm.outside) / SPEED; return; }
    const k = rm.sinks[j]; c.snk = j; c.reach = c.up + dist(R.toSink(c.f, k)) / SPEED;
    c.washAt = Math.max(c.reach, free); c.done = c.washAt + c.wash;
    c.dryAt = c.done + dist(R.dry(k)) / SPEED; c.dried = c.dryAt + c.dry;
    c.out = c.dried + (dist(R.out()) - rm.outside) / SPEED;
  }
  // opt: { size, share, shared, womenPct }
  function run(opt, seed) {
    const rooms = plan(opt.size, opt.share, opt.shared), all = crowd(opt.size, seed, opt.womenPct), r = rng(seed ^ 0x5bd1e995);
    for (const rm of rooms) for (const f of rm.fx) if (r() < F.closed && f.type === 's' && !f.acc) f.closed = true;
    const shared = opt.size === 'small' && opt.shared, groups = shared ? [rooms] : rooms.map(x => [x]);
    groups.forEach((g, i) => serve(shared ? all : all.filter(c => c.sex === (i ? 'm' : 'w')), g));
    return { all, rooms, groups };
  }
  function many(opt, reps, seed) {
    const o = { w: [0, 0, 0, 0], m: [0, 0, 0, 0] }; let rooms;
    for (let k = 0; k < reps; k++) { const r = run(opt, (seed || 1) * 100003 + k); rooms = r.rooms; for (const c of r.all) { const a = o[c.sex]; a[0]++; a[1] += c.wait; a[2] += c.out - c.enter; if (c.f.type === 's') { a[3] += c.use; a[4] = (a[4] || 0) + 1; } } }
    const f = a => ({ n: a[0] / reps, wait: a[1] / a[0], inside: a[2] / a[0], stall: a[3] / a[4], stallShare: a[4] / a[0] });
    return { w: f(o.w), m: f(o.m), all: (o.w[1] + o.m[1]) / (o.w[0] + o.m[0]), rooms };
  }
  // Workload split: time x width of the fixture used, summed over many visits.
  function rule(womenPct) {
    const s = { w: 0, m: 0 };
    for (let k = 0; k < 300; k++) for (const c of crowd('large', k, womenPct)) s[c.sex] += c.needs || c.likes ? c.stallUse * STALL : c.urinalUse * 2.5;
    return s.w / (s.w + s.m);
  }
  const api = { F, SIZES, SPEED, ACC, STALL, DEEP, CL, rng, lognormal, dist, plan, crowd, serve, run, many, rule };
  if (typeof module !== 'undefined') module.exports = api; else root.BathroomModel = api;
})(typeof self !== 'undefined' ? self : this);
