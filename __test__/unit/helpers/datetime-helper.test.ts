import { getDateNowUtc, toDate, toIsoUtc } from '../../../src/helpers/datetime-helper';
import { BadRequestError } from '../../../src/helpers/errors/bad-request-error';

describe('datetime-helper', () => {
  it('getDateNowUtc should return a valid Date instance', () => {
    const now = getDateNowUtc();
    expect(now).toBeInstanceOf(Date);
    expect(Number.isNaN(now.getTime())).toBe(false);
  });

  it('toDate should convert epoch milliseconds, epoch seconds, and ISO strings', () => {
    const fromMs = toDate(1700000000000);
    const fromSec = toDate(1700000000);
    const fromIso = toDate('2026-12-15T00:00:00.000Z');

    expect(fromMs.toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(fromSec.toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(fromIso.toISOString()).toBe('2026-12-15T00:00:00.000Z');
  });

  it('toDate should throw BadRequestError on invalid date string', () => {
    expect(() => toDate('not-a-valid-date')).toThrow(BadRequestError);
  });

  it('toIsoUtc should return ISO-8601 UTC string ending with Z', () => {
    const date = new Date('2026-12-15T07:00:00+07:00');
    expect(toIsoUtc(date)).toBe('2026-12-15T00:00:00.000Z');
  });
});
