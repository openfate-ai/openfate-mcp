'use strict';

const A = require('astronomy-engine');
const { readClock, coordinate } = require('./clock.cjs');

const BODIES = [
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
];
const SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];
const ASPECTS = [
  ['conjunction', 0],
  ['sextile', 60],
  ['square', 90],
  ['trine', 120],
  ['opposition', 180],
];
const RAD = Math.PI / 180;
const wrap = (x) => ((x % 360) + 360) % 360;
const signed = (x) => wrap(x + 180) - 180;
const accepted = new Set(['datetime', 'latitude', 'longitude', 'houseSystem', 'orb']);

function ecliptic(body, time) {
  if (body === 'Moon') {
    const lunar = A.EclipticGeoMoon(time);
    return { longitude: lunar.lon, latitude: lunar.lat };
  }
  const point = A.Ecliptic(A.GeoVector(body, time, true));
  return { longitude: point.elon, latitude: point.elat };
}

function chartAngles(time, latitude, longitude) {
  if (Math.abs(latitude) === 90)
    throw new RangeError(
      'At a geographic pole the local east direction is undefined. Omit coordinates to get geocentric positions.'
    );
  const theta = wrap(15 * A.SiderealTime(time) + longitude) * RAD;
  const tilt = A.e_tilt(time).tobl * RAD;
  const phi = latitude * RAD;
  // The rising point lies in both the horizon and the ecliptic. Select the east intersection.
  const zx = Math.cos(phi) * Math.cos(theta);
  const zy = Math.cos(phi) * Math.sin(theta) * Math.cos(tilt) + Math.sin(phi) * Math.sin(tilt);
  const eastProjection = zy * Math.sin(theta) + zx * Math.cos(theta) * Math.cos(tilt);
  if (Math.hypot(zx, zy) < 1e-12 || Math.abs(eastProjection) < 1e-12) {
    throw new RangeError(
      'The rising intersection is indeterminate at these coordinates and instant.'
    );
  }
  const asc = wrap(Math.atan2(zx, -zy) / RAD + (eastProjection < 0 ? 180 : 0));
  const mc = wrap(Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(tilt)) / RAD);
  return { ascendant: asc, midheaven: mc, descendant: wrap(asc + 180), imumCoeli: wrap(mc + 180) };
}

function houseModel(ascendant, system) {
  const first = system === 'whole-sign' ? 30 * Math.floor(ascendant / 30) : ascendant;
  return Array.from({ length: 12 }, (_, i) => ({ house: i + 1, longitude: wrap(first + 30 * i) }));
}

function houseAt(longitude, cusps) {
  if (!cusps.length) return null;
  return 1 + Math.floor(wrap(longitude - cusps[0].longitude) / 30);
}

function aspects(positions, orb) {
  const result = [];
  for (const [i, a] of positions.entries()) {
    for (let j = i + 1; j < positions.length; j++) {
      const b = positions[j];
      const separation = Math.abs(signed(a.longitude - b.longitude));
      for (const [type, angle] of ASPECTS) {
        const deviation = Math.abs(separation - angle);
        if (deviation <= orb)
          result.push({
            type,
            angle,
            separation,
            orb: deviation,
            bodies: [a.body, b.body],
            refs: ['/positions/' + i + '/longitude', '/positions/' + j + '/longitude'],
          });
      }
    }
  }
  return result;
}

function calculateWesternChart(input) {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !accepted.has(key))
  ) {
    throw new RangeError('Expected a Western natal chart input with documented fields.');
  }
  const { datetime, latitude, longitude, houseSystem = 'whole-sign', orb = 6 } = input;
  if (!['whole-sign', 'equal'].includes(houseSystem))
    throw new RangeError('houseSystem must be whole-sign or equal.');
  if (!Number.isFinite(orb) || orb < 0 || orb > 12)
    throw new RangeError('orb must be a number between 0 and 12 degrees.');
  if ((latitude === undefined) !== (longitude === undefined))
    throw new RangeError('Supply both coordinates or neither.');
  const { instant } = readClock(datetime);
  const time = A.MakeTime(instant);
  const angles =
    latitude === undefined
      ? null
      : chartAngles(
          time,
          coordinate(latitude, 'latitude', 90),
          coordinate(longitude, 'longitude', 180)
        );
  const houses = angles ? houseModel(angles.ascendant, houseSystem) : [];
  const before = time.AddDays(-1 / 24);
  const after = time.AddDays(1 / 24);
  const positions = BODIES.map((body) => {
    const point = ecliptic(body, time);
    const lon = wrap(point.longitude);
    const speed = signed(ecliptic(body, after).longitude - ecliptic(body, before).longitude) * 12;
    const motion = Math.abs(speed) < 0.00001 ? 'stationary' : speed < 0 ? 'retrograde' : 'direct';
    return {
      body,
      longitude: lon,
      latitude: point.latitude,
      sign: SIGNS[Math.floor(lon / 30)],
      degreeInSign: lon % 30,
      speedDegPerDay: speed,
      motion,
      house: houseAt(lon, houses),
    };
  });
  return {
    profile: 'openfate-western-natal/1',
    instant: instant.toISOString(),
    input: { ...input },
    policy: {
      ephemeris: 'astronomy-engine@2.1.19',
      zodiac: 'tropical',
      frame: 'geocentric-true-ecliptic-of-date',
      houseSystem: angles ? houseSystem : null,
      orbDegrees: orb,
    },
    angles,
    houses,
    positions,
    aspects: aspects(positions, orb),
  };
}

function compareWesternHouses(input) {
  if (input?.latitude === undefined || input?.longitude === undefined)
    throw new RangeError('House comparison requires both coordinates.');
  const chart = calculateWesternChart(input);
  const whole = houseModel(chart.angles.ascendant, 'whole-sign');
  const equal = houseModel(chart.angles.ascendant, 'equal');
  return {
    profile: chart.profile,
    instant: chart.instant,
    angles: chart.angles,
    wholeSignCusps: whole,
    equalCusps: equal,
    positions: chart.positions.map((p) => ({
      body: p.body,
      longitude: p.longitude,
      wholeSignHouse: houseAt(p.longitude, whole),
      equalHouse: houseAt(p.longitude, equal),
    })),
  };
}

exports.calculateWesternChart = calculateWesternChart;
exports.compareWesternHouses = compareWesternHouses;
const { readWesternChart } = require('./readings.cjs');
const { sampleForId } = require('./edition.cjs');
const { listWesternPatterns, detectWesternPatterns, explainWesternPattern } = require('./patterns.cjs');
exports.listWesternPatterns = listWesternPatterns;
exports.detectWesternPatterns = detectWesternPatterns;
exports.explainWesternPattern = explainWesternPattern;
exports.readWesternChart = readWesternChart;
exports.readWesternSample = function readWesternSample(id) {
  const sample = sampleForId(id);
  return { id:sample.id, ...readWesternChart(calculateWesternChart(sample.input)) };
};
