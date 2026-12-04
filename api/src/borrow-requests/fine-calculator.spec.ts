import { calculateFine, DEFAULT_DAILY_FINE_RATE } from './fine-calculator';

describe('calculateFine', () => {
  describe('on-time and early returns', () => {
    it('returns 0 when the book is returned before the due date', () => {
      const dueDate = new Date('2026-12-15T17:00:00.000Z');
      const returnDate = new Date('2026-12-12T10:30:00.000Z');

      expect(calculateFine(dueDate, returnDate)).toBe(0);
    });

    it('returns 0 when the book is returned at the exact due date timestamp', () => {
      const dueDate = new Date('2026-12-15T17:00:00.000Z');
      const returnDate = new Date('2026-12-15T17:00:00.000Z');

      expect(calculateFine(dueDate, returnDate)).toBe(0);
    });
  });

  describe('late returns', () => {
    it('calculates the overdue fine using DEFAULT_DAILY_FINE_RATE for whole overdue days', () => {
      const dueDate = new Date('2026-12-10T12:00:00.000Z');
      const returnDate = new Date('2026-12-14T12:00:00.000Z'); // 4 days late

      expect(calculateFine(dueDate, returnDate)).toBe(
        4 * DEFAULT_DAILY_FINE_RATE,
      );
    });

    it('rounds partial overdue days up to a full day', () => {
      const dueDate = new Date('2026-12-10T12:00:00.000Z');
      const returnDate = new Date('2026-12-10T12:01:00.000Z'); // 1 minute late -> 1 day

      expect(calculateFine(dueDate, returnDate, 2.5)).toBe(2.5);
    });

    it('supports custom daily rates and ISO string dates with two-decimal rounding', () => {
      const fine = calculateFine(
        '2026-12-01T00:00:00.000Z',
        '2026-12-04T00:00:00.000Z', // 3 days late
        1.15,
      );

      expect(fine).toBe(3.45);
    });
  });

  describe('edge cases and validation', () => {
    it('returns 0 when dueDate is null or undefined, or when ratePerDay is 0', () => {
      const returnDate = new Date('2026-12-20T12:00:00.000Z');
      const dueDate = new Date('2026-12-10T12:00:00.000Z');

      expect(calculateFine(null, returnDate)).toBe(0);
      expect(calculateFine(undefined, returnDate)).toBe(0);
      expect(calculateFine(dueDate, returnDate, 0)).toBe(0);
    });

    it('does not mutate input Date instances', () => {
      const dueDate = new Date('2026-12-10T12:00:00.000Z');
      const returnDate = new Date('2026-12-13T12:00:00.000Z');

      calculateFine(dueDate, returnDate);

      expect(dueDate.toISOString()).toBe('2026-12-10T12:00:00.000Z');
      expect(returnDate.toISOString()).toBe('2026-12-13T12:00:00.000Z');
    });

    it('throws RangeError for negative rates or invalid date strings', () => {
      const validDate = new Date('2026-12-10T12:00:00.000Z');

      expect(() => calculateFine(validDate, validDate, -1)).toThrow(RangeError);
      expect(() => calculateFine('not-a-date', validDate)).toThrow(RangeError);
      expect(() => calculateFine(validDate, 'not-a-date')).toThrow(RangeError);
    });
  });
});