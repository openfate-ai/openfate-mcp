'use strict';

// Require the offset at birth so the same wall time can identify either side of a DST fold.
function readClock(datetime) {
  const pattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})$/;
  const match = typeof datetime === 'string' && pattern.exec(datetime);
  if (!match) throw new RangeError('Use YYYY-MM-DDTHH:mm[:ss] with Z or an explicit UTC offset.');
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map((value) => Number(value || 0));
  if (datetime.slice(0, 10) < '1900-01-31' || year > 2099 || hour > 23 || minute > 59 || second > 59) {
    throw new RangeError('Use a valid civil date from 1900-01-31 through 2099-12-31.');
  }
  const civil = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (
    civil.getUTCFullYear() !== year ||
    civil.getUTCMonth() + 1 !== month ||
    civil.getUTCDate() !== day
  ) {
    throw new RangeError('Invalid Gregorian calendar date.');
  }
  const zone = match[7];
  const hours = zone === 'Z' ? 0 : Number(zone.slice(1, 3));
  const mins = zone === 'Z' ? 0 : Number(zone.slice(4));
  if (mins > 59 || hours * 60 + mins > 14 * 60 || zone === '-00:00') {
    throw new RangeError('Supply a known offset within ±14:00.');
  }
  const offsetMinutes = (zone.startsWith('-') ? -1 : 1) * (hours * 60 + mins);
  return { civil, instant: new Date(civil.getTime() - offsetMinutes * 60000), offsetMinutes };
}

function coordinate(value, label, limit) {
  if (!Number.isFinite(value) || Math.abs(value) > limit)
    throw new RangeError(label + ' is outside its geographic range.');
  return value;
}

module.exports = { readClock, coordinate };
