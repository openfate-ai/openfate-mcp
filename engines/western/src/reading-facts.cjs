'use strict';

const signs = [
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
// Truncate within the sign so a displayed position never rounds across a sign boundary.
const longitude = (x) => Math.floor(x * 10000) / 10000;
function readingFacts(chart) {
  if (chart?.profile !== 'openfate-western-natal/1' || !chart.angles)
    throw new RangeError(
      'Thirteen reading chapters need a natal chart with both geographic coordinates.',
    );
  const point = (x) => ({ sign: signs[Math.floor(x / 30)], longitude: longitude(x) });
  return {
    ascendant: point(chart.angles.ascendant),
    midheaven: point(chart.angles.midheaven),
    houseSystem: chart.policy.houseSystem,
    orb: chart.policy.orbDegrees,
    positions: chart.positions.map((p) => ({
      body: p.body,
      sign: p.sign,
      longitude: longitude(p.longitude),
      house: p.house,
      motion: p.motion,
    })),
    aspects: [...chart.aspects]
      .sort((a, b) => a.orb - b.orb)
      .map((a) => ({
        bodies: a.bodies,
        type: a.type,
        separation: Number(a.separation.toFixed(4)),
        orb: Number(a.orb.toFixed(4)),
      })),
  };
}

module.exports = { readingFacts };
