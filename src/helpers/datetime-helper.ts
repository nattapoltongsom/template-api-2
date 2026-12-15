import { DateTime } from 'luxon';
import { ErrorCode } from './enum/error-code';
import { BadRequestError } from './errors/bad-request-error';

export const getDateNowUtc = (): Date => {
  return DateTime.utc().toJSDate();
};

export const toDate = (value: number | string | Date): Date => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: 'Invalid Date instance',
      });
    }
    return value;
  }

  if (typeof value === 'number') {
    // Values below 1e11 (~year 5138 in seconds / year 1973 in ms) are treated as Unix seconds
    const dt =
      Math.abs(value) < 1e11
        ? DateTime.fromSeconds(value, { zone: 'utc' })
        : DateTime.fromMillis(value, { zone: 'utc' });
    if (!dt.isValid) {
      throw new BadRequestError({
        code: ErrorCode.INVALID_INPUT,
        message: `Invalid timestamp: ${value}`,
      });
    }
    return dt.toJSDate();
  }

  const dt = DateTime.fromISO(value, { zone: 'utc' });
  if (!dt.isValid) {
    throw new BadRequestError({
      code: ErrorCode.INVALID_INPUT,
      message: `Invalid ISO date string: ${value}`,
    });
  }

  return dt.toJSDate();
};

export const toIsoUtc = (date: Date): string => {
  return DateTime.fromJSDate(date, { zone: 'utc' }).toISO() ?? date.toISOString();
};
