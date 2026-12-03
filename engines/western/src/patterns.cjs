'use strict';
const { rules } = require('./pattern-rules.cjs');
const profile = 'openfate-western-patterns/1';
const byId = new Map(rules.map((r) => [r.id, r]));
const bodies = new Set([
  'Sun',
  'Moon',
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Pluto',
]);
const major = new Set([0, 60, 90, 120, 180]);
const angles = [0, ...new Set(rules.flatMap((r) => (r.edges || []).map((e) => e[2])))];
const maskAll = 1023;
const indexOfBit = (bit) => 31 - Math.clz32(bit);
function metadata(r) {
  return {
    id: r.id,
    name: r.name,
    english: r.english,
    group: r.group,
    reading: r.reading,
    source: r.source,
    aliases: [...r.aliases],
    ...(r.edges ? { edges: r.edges.map((e) => [...e]) } : {}),
  };
}
function listWesternPatterns() {
  return rules.map(metadata);
}
function distance(x, y) {
  const n = Math.abs(x - y);
  return Math.min(n, 360 - n);
}
function context(chart, options = {}) {
  const p = chart?.positions;
  if (
    chart?.profile !== 'openfate-western-natal/1' ||
    !Array.isArray(p) ||
    p.length !== 10 ||
    new Set(p.map((x) => x.body)).size !== 10 ||
    p.some(
      (x) =>
        !bodies.has(x.body) ||
        !Number.isFinite(x.longitude) ||
        x.longitude < 0 ||
        x.longitude >= 360,
    )
  )
    throw new TypeError('Supply ten distinct OpenFate natal positions with canonical longitudes.');
  const orb = options.majorOrb ?? chart.policy?.orbDegrees ?? 6,
    minor = options.minorOrb ?? Math.min(2, orb);
  if (
    !Number.isFinite(orb) ||
    orb < 0 ||
    orb > 12 ||
    !Number.isFinite(minor) ||
    minor < 0 ||
    minor > 5
  )
    throw new RangeError('majorOrb must be 0–12 degrees and minorOrb 0–5.');
  const links = [],
    width = [],
    dist = new Float64Array(100);
  for (const a of angles) {
    links[a] = new Uint16Array(10);
    width[a] = major.has(a) ? orb : minor;
  }
  for (let i = 0; i < 10; i++)
    for (let j = i + 1; j < 10; j++) {
      const sep = distance(p[i].longitude, p[j].longitude);
      dist[i * 10 + j] = dist[j * 10 + i] = sep;
      for (const a of angles)
        if (Math.abs(sep - a) <= width[a] + 1e-10) {
          links[a][i] |= 1 << j;
          links[a][j] |= 1 << i;
        }
    }
  const order = p.map((_, i) => i).sort((a, b) => p[a].longitude - p[b].longitude || a - b);
  const gaps = order.map((i, k) =>
    k === 9
      ? p[order[0]].longitude + 360 - p[i].longitude
      : p[order[k + 1]].longitude - p[i].longitude,
  );
  return { p, links, dist, width, orb, minor, order, gaps };
}
for (const r of rules)
  if (r.edges) {
    r.pre = Array.from({ length: r.size }, () => []);
    for (const [a, b, angle] of r.edges) r.pre[Math.max(a, b)].push([Math.min(a, b), angle]);
  }
function related(c, r, all) {
  const chosen = [],
    instances = [],
    seen = new Set();
  function visit(k, used) {
    if (k === r.size) {
      if (!all) return true;
      if (!seen.has(used)) {
        seen.add(used);
        instances.push([...chosen]);
      }
      return false;
    }
    let candidates = maskAll ^ used;
    for (const [earlier, angle] of r.pre[k]) candidates &= c.links[angle][chosen[earlier]];
    while (candidates) {
      const bit = candidates & -candidates;
      candidates ^= bit;
      chosen[k] = indexOfBit(bit);
      if (visit(k + 1, used | bit)) return true;
    }
    return false;
  }
  const hit = visit(0, 0);
  return all ? instances : hit;
}
function closest(c, r) {
  const chosen = [];
  let best = null,
    bound = Infinity,
    total = Infinity;
  function visit(k, used, max, sum) {
    if (k === r.size) {
      best = [...chosen];
      bound = max;
      total = sum;
      return;
    }
    for (let i = 0; i < 10; i++) {
      const bit = 1 << i;
      if (used & bit) continue;
      let m = max,
        s = sum;
      for (const [j, a] of r.pre[k]) {
        const extra = Math.max(0, Math.abs(c.dist[i * 10 + chosen[j]] - a) - c.width[a]);
        m = Math.max(m, extra);
        s += extra;
      }
      if (m > bound || (m === bound && s >= total)) continue;
      chosen[k] = i;
      visit(k + 1, used | bit, m, s);
    }
  }
  visit(0, 0, 0, 0);
  return best;
}
function edgeResult(c, i, j, angle) {
  const actual = c.dist[i * 10 + j],
    deviation = Math.abs(actual - angle),
    passed = deviation <= c.width[angle] + 1e-10;
  return {
    label: c.p[i].body + ' · ' + c.p[j].body + ' ' + angle + '°',
    status: passed ? 'matched' : 'miss',
    angle,
    separation: actual,
    deviation,
    orb: c.width[angle],
    refs: ['/positions/' + i + '/longitude', '/positions/' + j + '/longitude'],
  };
}
function geometricInstance(c, r, group) {
  return {
    bodies: group.map((i) => c.p[i].body),
    checks: r.edges.map(([a, b, d]) => edgeResult(c, group[a], group[b], d)),
  };
}
function clusters(c, all) {
  const found = [];
  function search(group, possible, excluded) {
    if (!possible && !excluded && group.length >= 3) {
      if (!all) return true;
      found.push(group);
      return false;
    }
    while (possible) {
      const bit = possible & -possible,
        i = indexOfBit(bit);
      possible ^= bit;
      if (search([...group, i], possible & c.links[0][i], excluded & c.links[0][i])) return true;
      excluded |= bit;
    }
    return false;
  }
  const hit = search([], maskAll, 0);
  return all ? found : hit;
}
function grouped(c, field) {
  if (
    field === 'house' &&
    c.p.some((x) => !Number.isInteger(x.house) || x.house < 1 || x.house > 12)
  )
    return null;
  const keys = {};
  for (let i = 0; i < 10; i++) {
    const value = field === 'house' ? c.p[i].house : Math.floor(c.p[i].longitude / 30);
    (keys[value] ??= []).push(i);
  }
  return Object.values(keys).sort((a, b) => b.length - a.length || a[0] - b[0]);
}
function split(c, threshold) {
  const cuts = [];
  for (let i = 0; i < 10; i++) if (c.gaps[i] >= threshold) cuts.push(i);
  if (!cuts.length) return [];
  return cuts.map((k, i) => {
    const end = cuts[(i + 1) % cuts.length],
      g = [];
    let j = k;
    do {
      j = (j + 1) % 10;
      g.push(c.order[j]);
    } while (j !== end);
    return g;
  });
}
function shape(c, id, detail) {
  const g = c.gaps,
    order = c.order,
    largest = Math.max(...g),
    li = g.indexOf(largest),
    arc = 360 - largest;
  const tests = [],
    refs = detail ? order.map((i) => '/positions/' + i + '/longitude') : null;
  let passed = true;
  const check = (label, ok, value) => {
    if (detail) tests.push({ label, status: ok ? 'matched' : 'miss', value, refs });
    passed = passed && ok;
  };
  let selected;
  switch (id) {
    case 'bundle':
      check('覆蓋弧 ≤ 120°', arc <= 120, arc);
      break;
    case 'bowl':
    case 'locomotive': {
      const second = Math.max(...g.filter((_, i) => i !== li));
      if (id === 'bowl') check('覆蓋弧 150°–180°', arc >= 150 && arc <= 180, arc);
      else check('最大空隙 105°–135°', largest >= 105 && largest <= 135, largest);
      check('其餘空隙均 < 60°', second < 60, second);
      break;
    }
    case 'bucket': {
      let best = null;
      for (let k = 0; k < 10; k++) {
        const a = g[(k + 9) % 10],
          b = g[k],
          other = g.filter((_, i) => i !== k && i !== (k + 9) % 10),
          rim = 360 - Math.max(a + b, ...other);
        const excess = Math.max(0, 60 - a, 60 - b, 120 - rim, rim - 180);
        if (!best || excess < best.excess) best = { k, excess, rim, a, b };
      }
      selected = [order[best.k]];
      check('桶柄兩側空隙 ≥ 60°', Math.min(best.a, best.b) >= 60, [best.a, best.b]);
      check('其餘九顆覆蓋弧 120°–180°', best.rim >= 120 && best.rim <= 180, best.rim);
      break;
    }
    case 'seesaw':
    case 'splay': {
      const seesaw = id === 'seesaw',
        groups = split(c, seesaw ? 60 : 50);
      check(
        seesaw ? '兩段空隙 ≥ 60°' : '三段空隙 ≥ 50°',
        groups.length === (seesaw ? 2 : 3),
        groups.length,
      );
      check(
        '每群至少兩顆',
        groups.length > 0 && groups.every((a) => a.length >= 2),
        groups.map((a) => a.length),
      );
      if (seesaw)
        check(
          '兩群之間至少一組對分',
          groups.length === 2 &&
            groups[0].some((i) => groups[1].some((j) => Boolean(c.links[180][i] & (1 << j)))),
          groups.length === 2 ? groups.map((v) => v.map((i) => c.p[i].body)) : [],
        );
      break;
    }
    case 'splash': {
      const n = new Set(c.p.map((x) => Math.floor(x.longitude / 30))).size;
      check('至少八個星座', n >= 8, n);
      check('最大空隙 ≤ 60°', largest <= 60, largest);
      break;
    }
    default:
      throw Error('Unknown shape ' + id);
  }
  return detail
    ? { passed, checks: tests, bodies: (selected || order).map((i) => c.p[i].body) }
    : passed;
}
function outcome(c, r, detail) {
  if (r.edges) {
    const v = related(c, r, detail);
    if (!detail) return v ? 'matched' : 'miss';
    return {
      status: v.length ? 'matched' : 'miss',
      instances: v.map((g) => geometricInstance(c, r, g)),
      ...(v.length ? {} : { closest: geometricInstance(c, r, closest(c, r)) }),
    };
  }
  if (r.id === 'conjunction-cluster') {
    const v = clusters(c, detail);
    if (!detail) return v ? 'matched' : 'miss';
    const instances = v.map((g) => {
      const checks = [];
      for (let k = 1; k < g.length; k++)
        for (let j = 0; j < k; j++) checks.push(edgeResult(c, g[j], g[k], 0));
      return { bodies: g.map((i) => c.p[i].body), checks };
    });
    const triple = {
      size: 3,
      pre: [
        [],
        [[0, 0]],
        [
          [0, 0],
          [1, 0],
        ],
      ],
      edges: [
        [0, 1, 0],
        [0, 2, 0],
        [1, 2, 0],
      ],
    };
    return {
      status: v.length ? 'matched' : 'miss',
      instances,
      ...(v.length ? {} : { closest: geometricInstance(c, triple, closest(c, triple)) }),
    };
  }
  if (r.group === '群星') {
    const field = r.id === 'sign-stellium' ? 'sign' : 'house',
      all = grouped(c, field);
    if (!all)
      return detail
        ? {
            status: 'needs-input',
            instances: [],
            checks: [
              {
                label: '計算宮位需要出生地經緯度',
                status: 'needs-input',
                refs: ['/positions/0/house'],
              },
            ],
          }
        : 'needs-input';
    const hits = all.filter((g) => g.length >= 3),
      status = hits.length ? 'matched' : 'miss';
    if (!detail) return status;
    const instance = (g) => ({
      bodies: g.map((i) => c.p[i].body),
      checks: [
        {
          label: field === 'house' ? '同宮至少三顆' : '同星座至少三顆',
          status: g.length >= 3 ? 'matched' : 'miss',
          value: g.length,
          refs: g.map((i) => '/positions/' + i + '/' + field),
        },
      ],
    });
    return {
      status,
      instances: hits.map(instance),
      ...(hits.length ? {} : { closest: instance(all[0]) }),
    };
  }
  const v = shape(c, r.id, detail);
  if (!detail) return v ? 'matched' : 'miss';
  return {
    status: v.passed ? 'matched' : 'miss',
    checks: v.checks,
    instances: v.passed ? [{ bodies: v.bodies, checks: v.checks }] : [],
  };
}
function detectWesternPatterns(chart, options) {
  const c = context(chart, options),
    matches = [],
    pending = [];
  for (const r of rules) {
    const s = outcome(c, r, false);
    if (s === 'matched') matches.push(r.id);
    if (s === 'needs-input') pending.push(r.id);
  }
  return { profile, matches, pending };
}
function explainWesternPattern(chart, id, options) {
  const r = byId.get(id);
  if (!r) throw new RangeError('Unknown Western pattern: ' + id);
  const c = context(chart, options);
  return { profile, ...metadata(r), majorOrb: c.orb, minorOrb: c.minor, ...outcome(c, r, true) };
}
module.exports = { listWesternPatterns, detectWesternPatterns, explainWesternPattern };
