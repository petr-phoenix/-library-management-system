export const DEFAULT_DAILY_FINE_RATE = 1.0;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function normalizeDate(value: Date | string, label: string): Date {
  const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new RangeError(`Invalid ${label} provided to calculateFine.`);
  }

  return parsed;
}

/**
 * Pure function that computes the overdue fine for a returned library book.
 * Any partial day past `dueDate` counts as one full overdue day.
 */
export function calculateFine(
  dueDate: Date | string | null | undefined,
  returnDate: Date | string = new Date(),
  ratePerDay: number = DEFAULT_DAILY_FINE_RATE,
): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a finite, non-negative number.');
  }

  if (dueDate == null || ratePerDay === 0) {
    return 0;
  }

  const due = normalizeDate(dueDate, 'dueDate');
  const returned = normalizeDate(returnDate, 'returnDate');

  const overdueMs = returned.getTime() - due.getTime();
  if (overdueMs <= 0) {
    return 0;
  }

  const daysLate = Math.ceil(overdueMs / MS_PER_DAY);
  const rawFine = daysLate * ratePerDay;

  return Math.round((rawFine + Number.EPSILON) * 100) / 100;
}