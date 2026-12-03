'use strict';

const { astro } = require('../vendor/iztro/lib/index.js');
const { calculateMeeusEquationOfTime } = require('@openfate/true-solar-time');
const { readClock, coordinate } = require('./clock.cjs');

// This module runs inside a dedicated worker. iztro's school and locale are process-global.
astro.config({
  algorithm: 'zhongzhou',
  yearDivide: 'normal',
  horoscopeDivide: 'normal',
  ageDivide: 'normal',
  dayDivide: 'forward',
});
const levels = ['祿', '權', '科', '忌'];
const accepted = new Set(['datetime', 'gender', 'clock', 'longitude', 'dayBoundary', 'leapMonth']);
const mod12 = (i) => (i + 12) % 12;

function stars(items) {
  return items.map((item) => ({
    name: item.name,
    brightness: item.brightness || null,
    transformation: item.mutagen || null,
  }));
}

function natal(input) {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !accepted.has(key))
  ) {
    throw new RangeError('Expected a Ziwei input with documented fields.');
  }
  const {
    datetime,
    gender,
    clock = 'civil',
    longitude,
    dayBoundary = 'zi-23',
    leapMonth = 'split-halves',
  } = input;
  if (gender !== 'female' && gender !== 'male')
    throw new RangeError('gender must be female or male for the traditional cycle direction.');
  if (!['civil', 'apparent-solar'].includes(clock))
    throw new RangeError('Unknown clock convention.');
  if (!['zi-23', 'midnight'].includes(dayBoundary)) throw new RangeError('Unknown day boundary.');
  if (!['split-halves', 'same-month'].includes(leapMonth))
    throw new RangeError('Unknown leap-month convention.');
  if (longitude !== undefined) coordinate(longitude, 'longitude', 180);
  if (clock === 'apparent-solar' && longitude === undefined)
    throw new RangeError('Apparent solar time requires longitude.');

  const { civil, instant, offsetMinutes } = readClock(datetime);
  const equationOfTime = clock === 'apparent-solar' ? calculateMeeusEquationOfTime(instant) : null;
  const correctionSeconds =
    equationOfTime === null ? 0 : Math.round((4 * longitude + equationOfTime - offsetMinutes) * 60);
  const clockDate = new Date(civil.getTime() + correctionSeconds * 1000);
  const hour = clockDate.getUTCHours();
  const rolledDate = dayBoundary === 'zi-23' && hour === 23;
  const placement = new Date(clockDate.getTime() + (rolledDate ? 86400000 : 0));
  const placementDate = placement.toISOString().slice(0, 10);
  if (placementDate < '1900-01-31' || placementDate > '2099-12-31')
    throw new RangeError('Effective chart date is outside 1900-01-31 through 2099-12-31.');
  // iztro's late-Zi index would advance the day again. The date above already owns this decision.
  const hourIndex = mod12(Math.floor((hour + 1) / 2));
  const chart = astro.bySolar(
    placementDate,
    hourIndex,
    gender === 'female' ? '女' : '男',
    leapMonth === 'split-halves',
    'zh-TW'
  );
  const palaces = chart.palaces.map((palace) => ({
    index: palace.index,
    name: palace.name,
    stem: palace.heavenlyStem,
    branch: palace.earthlyBranch,
    isLife: palace.name === '命宮',
    isBody: palace.isBodyPalace,
    majorStars: stars(palace.majorStars),
    minorStars: stars(palace.minorStars),
    auxiliaryStars: stars(palace.adjectiveStars),
    decadeAges: [...palace.decadal.range],
    trines: [mod12(palace.index + 4), mod12(palace.index + 8)],
    opposite: mod12(palace.index + 6),
  }));
  const transformations = [];
  for (const palace of palaces) {
    for (const group of ['majorStars', 'minorStars', 'auxiliaryStars']) {
      palace[group].forEach((star, i) => {
        if (star.transformation)
          transformations.push({
            type: star.transformation,
            star: star.name,
            palaceIndex: palace.index,
            ref: '/palaces/' + palace.index + '/' + group + '/' + i + '/transformation',
          });
      });
    }
  }
  transformations.sort((a, b) => levels.indexOf(a.type) - levels.indexOf(b.type));
  const lunar = chart.rawDates.lunarDate;
  return {
    profile: 'openfate-ziwei-natal/1',
    input: { ...input },
    timing: {
      instant: instant.toISOString(),
      offsetMinutes,
      clock,
      clockDateTime: clockDate.toISOString().slice(0, 19),
      longitude: longitude ?? null,
      equationOfTimeMinutes: equationOfTime,
      correctionSeconds,
      dayBoundary,
      rolledDate,
      placementDate,
      hourIndex,
      leapMonth,
    },
    lunar: {
      year: lunar.lunarYear,
      month: lunar.lunarMonth,
      day: lunar.lunarDay,
      isLeap: lunar.isLeap,
    },
    lifePalaceIndex: palaces.find((p) => p.isLife).index,
    bodyPalaceIndex: palaces.find((p) => p.isBody).index,
    fiveElementsClass: chart.fiveElementsClass,
    transformations,
    palaces,
  };
}

module.exports = { natal };
