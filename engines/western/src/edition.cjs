'use strict';
const profile = {
  slug: 'western',
  repo: 'astrology-engine',
  start: '1900-01-31',
  end: '2026-12-03',
  settings: {
    offset: '+08:00',
    latitude: 25.033,
    longitude: 121.5654,
    houseSystem: 'whole-sign',
    orb: 6,
    hours: 24,
  },
};
function sample(date, slot) {
  const datetime = date + 'T' + String(slot).padStart(2, '0') + ':30:00+08:00';
  return {
    id: datetime,
    input: { datetime, latitude: 25.033, longitude: 121.5654, houseSystem: 'whole-sign', orb: 6 },
  };
}
function sampleForId(id) {
  const match = typeof id === 'string' && /^(\d{4}-\d{2}-\d{2})T(\d{2}):30:00\+08:00$/.exec(id);
  if (!match || match[1] < profile.start || match[1] > profile.end)
    throw new RangeError(
      'Use a sample ID in the published edition, 1900-01-31 through 2026-12-03.',
    );
  const hour = Number(match[2]);
  if (hour > 23) throw new RangeError('Hour outside the archived sampling grid.');
  const result = sample(match[1], hour);
  if (id !== result.id)
    throw new RangeError('Use the canonical date, time and UTC offset for this edition.');
  return result;
}
module.exports = { profile, sample, sampleForId };
