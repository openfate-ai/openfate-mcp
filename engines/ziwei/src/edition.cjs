'use strict';
const profile = {
  slug: 'ziwei',
  repo: 'ziwei-engine',
  start: '1900-01-31',
  end: '2026-12-03',
  settings: {
    offset: '+08:00',
    clock: 'civil',
    dayBoundary: 'zi-23',
    leapMonth: 'split-halves',
    placement: 'zhongzhou',
    hours: 12,
    directions: ['female', 'male'],
  },
};
function sample(date, slot) {
  const datetime = date + 'T' + String(2 * Math.floor(slot / 2)).padStart(2, '0') + ':30:00+08:00';
  const gender = slot % 2 ? 'male' : 'female';
  return { id: datetime + '/' + gender, input: { datetime, gender } };
}
function sampleForId(id) {
  const match =
    typeof id === 'string' && /^(\d{4}-\d{2}-\d{2})T(\d{2}):30:00\+08:00\/(female|male)$/.exec(id);
  if (!match || match[1] < profile.start || match[1] > profile.end)
    throw new RangeError(
      'Use a sample ID in the published edition, 1900-01-31 through 2026-12-03.',
    );
  const hour = Number(match[2]);
  if (hour > 23 || hour % 2 !== 0) throw new RangeError('Hour outside the archived sampling grid.');
  const result = sample(match[1], hour + (match[3] === 'male' ? 1 : 0));
  if (id !== result.id)
    throw new RangeError('Use the canonical date, time and UTC offset for this edition.');
  return result;
}
module.exports = { profile, sample, sampleForId };
