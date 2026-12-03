'use strict';
const { rules, ji, sha, empty } = require('./pattern-rules.cjs');
const profile = 'openfate-ziwei-patterns/1';
const branches = '子丑寅卯辰巳午未申酉戌亥';
const fields = ['majorStars', 'minorStars', 'auxiliaryStars'];
const offsets = {
  '': [0],
  四正: [0, 4, 6, 8],
  三合: [0, 4, 8],
  外會: [4, 6, 8],
  對: [6],
  軸: [0, 6],
  後: [1],
};
const offsetsMask = Object.fromEntries(
  Object.entries(offsets).map(([k, v]) => [
    k,
    Array.from({ length: 12 }, (_, i) => v.reduce((m, n) => m | (1 << (i + n) % 12), 0)),
  ]),
);
const status = (n) => (n === 0 ? 'matched' : n === -1 ? 'needs-input' : 'miss');
const byId = new Map(rules.map((r, i) => [r.id, i]));
const groups = { 富: '定富局', 貴: '定貴局', 貧: '定貧賤局', 雜: '定雜局', 延: '補充星系與結構' };
function metadata(r) {
  return {
    id: r.id,
    name: r.name,
    group: groups[r.section],
    reading: r.reading,
    aliases: [...r.aliases],
    source: r.source,
    variant: r.variant,
  };
}
function listZiweiPatterns() {
  return rules.map(metadata);
}
function context(chart, options = {}, detail = false) {
  if (chart?.profile !== 'openfate-ziwei-natal/1' || chart.palaces?.length !== 12)
    throw new TypeError('Supply a full OpenFate Ziwei natal chart.');
  if (options.youthSetback !== undefined && typeof options.youthSetback !== 'boolean')
    throw new TypeError('youthSetback must be boolean.');
  let outcomes = options.yearOutcomes;
  if (outcomes !== undefined) {
    if (
      !Array.isArray(outcomes) ||
      outcomes.some(
        (x) =>
          !x ||
          !Number.isInteger(x.age) ||
          x.age < 1 ||
          x.age > 150 ||
          !['favorable', 'difficult'].includes(x.outcome),
      ) ||
      new Set(outcomes.map((x) => x.age)).size !== outcomes.length
    )
      throw new RangeError(
        'yearOutcomes requires distinct nominal ages (1–150) and favorable or difficult.',
      );
    outcomes = [...outcomes].sort((a, b) => a.age - b.age);
  }
  const pos = Object.create(null),
    bits = Object.create(null),
    light = Object.create(null),
    paths = Object.create(null),
    lightPaths = Object.create(null);
  const pal = chart.palaces;
  pos['命'] = chart.lifePalaceIndex;
  pos['身'] = chart.bodyPalaceIndex;
  for (let i = 0; i < 12; i++) {
    const p = pal[i];
    pos[p.name] = i;
    pos[p.branch] = i;
    for (const field of fields) {
      for (let j = 0; j < p[field].length; j++) {
        const star = p[field][j],
          name = star.name;
        pos[name] = i;
        bits[name] = 1 << i;
        light[name] = star.brightness;
        let ref;
        if (detail) {
          ref = '/palaces/' + i + '/' + field + '/' + j;
          paths[name] = ref + '/name';
          lightPaths[name] = ref + '/brightness';
        }
        if (star.transformation) {
          const n = '化' + star.transformation;
          pos[n] = i;
          bits[n] = 1 << i;
          light[n] = star.brightness;
          if (detail) {
            paths[n] = ref + '/transformation';
            lightPaths[n] = ref + '/brightness';
          }
        }
      }
    }
  }
  return { chart, pal, pos, bits, light, paths, lightPaths, options, outcomes, detail };
}
function zone(spec) {
  const [base, s = ''] = spec.split(':');
  if (s === '六合')
    return (c) => {
      const p = c.pal[c.pos[base]];
      return p ? 1 << c.pos[branches[(13 - branches.indexOf(p.branch)) % 12]] : 0;
    };
  if (!offsetsMask[s]) throw new Error('Unknown palace relation ' + spec);
  return (c) => offsetsMask[s][c.pos[base]] || 0;
}
const inMask = (c, mask, n) => Boolean(c.bits[n] & mask);
const numIn = (c, mask, names) => names.reduce((n, s) => n + Number(inMask(c, mask, s)), 0);
function palaceRefs(mask) {
  const refs = [];
  for (let i = 0; i < 12; i++) if (mask & (1 << i)) refs.push('/palaces/' + i + '/name');
  return refs;
}
function cycleContext(c) {
  if (c.periods) return c.periods;
  const strong = [],
    weak = [],
    luHorse = [],
    hasVoid = [];
  for (let i = 0; i < 12; i++) {
    const mask = offsetsMask.四正[i],
      p = c.pal[i],
      seat = 1 << i;
    strong[i] =
      p.majorStars.some((s) => s.brightness === '廟' || s.brightness === '旺') &&
      ji.some((s) => inMask(c, mask, s));
    weak[i] =
      p.majorStars.length === 0 ||
      (p.majorStars.some((s) => s.brightness === '陷') &&
        !p.majorStars.some((s) => s.brightness === '廟' || s.brightness === '旺'));
    luHorse[i] = inMask(c, mask, '天馬') && (inMask(c, mask, '祿存') || inMask(c, mask, '化祿'));
    hasVoid[i] = empty.some((s) => inMask(c, seat, s));
  }
  const order = c.pal
    .map((_, i) => i)
    .sort((a, b) => c.pal[a].decadeAges[0] - c.pal[b].decadeAges[0]);
  return (c.periods = { strong, weak, luHorse, hasVoid, order });
}
function cycles(c, id, out) {
  const { strong, weak, luHorse, hasVoid, order } = cycleContext(c);
  const life = c.pos['命'];
  if (id === 'water-stars') {
    let observed = false;
    const a = c.outcomes || [];
    for (let i = 2; i < a.length; i++) {
      const [x, y, z] = a.slice(i - 2, i + 1);
      if (z.age - y.age !== 1 || y.age - x.age !== 1) continue;
      observed = true;
      if (x.outcome !== y.outcome && y.outcome !== z.outcome) {
        if (out) out.observedAges = [x.age, y.age, z.age];
        return 0;
      }
    }
    return observed ? 1 : -1;
  }
  let eligible = false;
  for (let k = 0; k < order.length; k++) {
    const i = order[k],
      prev = order[k - 1],
      p = c.pal[i],
      mask = offsetsMask.四正[i];
    let ok = false,
      annual = null;
    switch (id) {
      case 'wind-cloud':
        if (weak[life] && weak[c.pos['身']] && luHorse[i]) {
          for (let age = p.decadeAges[0]; age <= p.decadeAges[1]; age++) {
            const branch = branches[(c.chart.lunar.year + age - 1 - 4) % 12];
            if (luHorse[c.pos[branch]]) {
              annual = { age, branch };
              ok = true;
              break;
            }
          }
        }
        break;
      case 'brocade':
        ok = strong[i] && sha.some((s) => inMask(c, 1 << i, s));
        break;
      case 'horse-weary':
        ok = inMask(c, mask, '七殺') && hasVoid[c.pos['祿存']] && hasVoid[c.pos['天馬']];
        break;
      case 'return-in-glory':
        eligible = (p.decadeAges[1] > 40 && '辰戌丑未'.includes(p.branch)) || eligible;
        ok =
          c.options.youthSetback === true && p.decadeAges[1] > 40 && '辰戌丑未'.includes(p.branch);
        break;
      case 'successive-limits':
        ok = prev !== undefined && weak[prev] && weak[i];
        break;
      case 'mixed-limits':
        ok = c.pal[life].majorStars.length > 0 && prev !== undefined && strong[prev] && weak[i];
        break;
      case 'spring-after-winter':
        ok = weak[life] && k > 0 && strong[i];
        break;
      default:
        throw new Error('Unknown cycle ' + id);
    }
    if (ok) {
      if (out) {
        out.periods = (['successive-limits', 'mixed-limits'].includes(id) ? [prev, i] : [i]).map(
          (j) => ({ index: j, ages: c.pal[j].decadeAges, ref: '/palaces/' + j + '/decadeAges' }),
        );
        if (annual) out.annual = annual;
      }
      return 0;
    }
  }
  return id === 'return-in-glory' && eligible && c.options.youthSetback === undefined ? -1 : 1;
}
const opLabel = {
  'all-stars': '會齊',
  'some-star': '至少一顆',
  'no-star': '避開',
  branch: '地支',
  bright: '亮度',
  flanks: '分夾兩鄰',
  'across-trines': '分居兩個三合宮',
  'major-count': '主星顆數',
  same: '同一宮',
  'at-least': '至少',
  'at-most': '至多',
  'weak-major': '有落陷主星',
};
function compile(tree) {
  const [op, a, ...rest] = tree;
  if (op === 'and' || op === 'or') {
    const children = tree.slice(1).map(compile),
      all = op === 'and';
    return (c, out) => {
      let n = all ? 0 : Infinity;
      const parts = out ? [] : null;
      for (const f of children) {
        const detail = out ? {} : null;
        const v = f(c, detail);
        if (out) parts.push(detail);
        n = all ? n + v : Math.min(n, v);
        if (!out && ((all && n > 0) || (!all && n === 0))) break;
      }
      if (out)
        Object.assign(out, {
          label: all ? '全部條件' : '任一組成立',
          status: status(n),
          children: parts,
        });
      return n;
    };
  }
  if (op === 'cycle')
    return (c, out) => {
      const n = cycles(c, a, out);
      if (out) {
        out.label = rules[byId.get(a)].reading;
        out.status = status(n);
        out.refs = [];
        if (a !== 'water-stars') {
          const cycle = cycleContext(c);
          if (a === 'return-in-glory' && !out.periods) {
            const i = cycle.order.find(
              (i) => c.pal[i].decadeAges[1] > 40 && '辰戌丑未'.includes(c.pal[i].branch),
            );
            if (i !== undefined)
              out.periods = [
                { index: i, ages: c.pal[i].decadeAges, ref: '/palaces/' + i + '/decadeAges' },
              ];
          }
          out.refs = ['/lifePalaceIndex', '/bodyPalaceIndex'];
          const keys = new Set((out.periods || []).map((p) => p.index));
          if (['wind-cloud', 'spring-after-winter', 'mixed-limits'].includes(a))
            keys.add(c.pos['命']);
          if (a === 'wind-cloud') {
            keys.add(c.pos['身']);
            out.refs.push('/lunar/year');
            if (out.annual) keys.add(c.pos[out.annual.branch]);
          }
          if (a === 'horse-weary') {
            keys.add(c.pos['天馬']);
            keys.add(c.pos['祿存']);
          }
          if (!keys.size) for (const i of cycle.order) keys.add(i);
          for (const i of keys) {
            const base = '/palaces/' + i;
            out.refs.push(base + '/name', base + '/branch', base + '/decadeAges');
            if (a === 'return-in-glory') continue;
            out.refs.push(base + '/majorStars');
            for (const [j, star] of c.pal[i].majorStars.entries())
              out.refs.push(base + '/majorStars/' + j + '/brightness');
            for (const name of [...ji, ...sha, ...empty, '七殺', '天馬', '祿存', '化祿'])
              if (c.paths[name] && inMask(c, offsetsMask.四正[i], name))
                out.refs.push(c.paths[name]);
          }
          out.refs = [...new Set(out.refs)];
        }
      }
      return n;
    };
  const maskOf = zone(a);
  const [b, d] = rest;
  let test;
  switch (op) {
    case 'all-stars':
      test = (c, m) => rest.every((s) => inMask(c, m, s));
      break;
    case 'some-star':
      test = (c, m) => rest.some((s) => inMask(c, m, s));
      break;
    case 'no-star':
      test = (c, m) => !rest.some((s) => inMask(c, m, s));
      break;
    case 'at-least':
    case 'at-most': {
      const names = rest.slice(1);
      test = (c, m) => (op === 'at-least' ? numIn(c, m, names) >= b : numIn(c, m, names) <= b);
      break;
    }
    case 'branch':
      test = (c) => Boolean(c.pal[c.pos[a]] && b.includes(c.pal[c.pos[a]].branch));
      break;
    case 'bright':
      test = (c) => Boolean(c.light[a] && b.includes(c.light[a]));
      break;
    case 'major-count':
      test = (c) => c.pal[c.pos[a]].majorStars.length === b;
      break;
    case 'weak-major':
      test = (c) => c.pal[c.pos[a]].majorStars.some((s) => s.brightness === '陷');
      break;
    case 'same':
      test = (c) => c.pos[a] !== undefined && c.pos[a] === c.pos[b];
      break;
    case 'flanks':
    case 'across-trines': {
      const step = op === 'flanks' ? 1 : 4;
      test = (c) => {
        const i = c.pos[a];
        if (i === undefined) return false;
        const l = (i + step) % 12,
          r = (i + 12 - step) % 12;
        return (c.pos[b] === l && c.pos[d] === r) || (c.pos[b] === r && c.pos[d] === l);
      };
      break;
    }
    default:
      throw new Error('Unknown clause ' + op);
  }
  return (c, out) => {
    const mask = maskOf(c);
    const n = test(c, mask) ? 0 : 1;
    if (out) {
      const i = c.pos[a.split(':')[0]];
      let refs = palaceRefs(mask);
      if (op === 'flanks' || op === 'across-trines') {
        const step = op === 'flanks' ? 1 : 4;
        refs.push(...palaceRefs((1 << (i + step) % 12) | (1 << (i + 12 - step) % 12)));
      }
      if (op === 'branch') refs.push('/palaces/' + i + '/branch');
      if (op === 'major-count' || op === 'weak-major') refs.push('/palaces/' + i + '/majorStars');
      if (op === 'same' && c.pos[b] !== undefined) refs.push('/palaces/' + c.pos[b] + '/name');
      if (op === 'bright' && c.lightPaths[a]) refs.push(c.lightPaths[a]);
      for (const s of [a.split(':')[0], ...rest]) if (c.paths[s]) refs.push(c.paths[s]);
      Object.assign(out, {
        label: [a, opLabel[op], ...rest].join(' '),
        status: status(n),
        refs: [...new Set(refs)],
      });
    }
    return n;
  };
}
const compiled = rules.map((r) => compile(r.tree));
function scan(chart, options = {}) {
  const c = context(chart, options),
    matches = [],
    pending = [];
  for (let i = 0; i < compiled.length; i++) {
    const n = compiled[i](c);
    if (n === 0) matches.push(rules[i].id);
    if (n === -1) pending.push(rules[i].id);
  }
  const signature =
    c.pal[c.pos['命']].majorStars
      .map((s) => s.name)
      .sort()
      .join('、') || '空宮';
  return { matches, pending, signature };
}
function detectZiweiPatterns(chart, options) {
  return { profile, ...scan(chart, options) };
}
function explainZiweiPattern(chart, id, options) {
  const i = byId.get(id);
  if (i === undefined) throw new RangeError('Unknown Ziwei pattern: ' + id);
  const checks = {},
    n = compiled[i](context(chart, options, true), checks);
  return { profile, ...metadata(rules[i]), status: status(n), checks };
}
module.exports = { listZiweiPatterns, detectZiweiPatterns, explainZiweiPattern };
