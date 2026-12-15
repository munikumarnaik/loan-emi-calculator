export type TenureUnit = 'years' | 'months';

export const LIMITS = {
  amount: { min: 1_000, max: 100_000_000 },
  rate: { min: 0, max: 50 },
  months: { min: 1, max: 360 },
} as const;

export type Result = { value: number; error?: never } | { value?: never; error: string };

const PLAIN_NUMBER = /^(\d+(\.\d*)?|\.\d+)$/;
// Commas are only accepted where they are real digit separators:
// 500000, 500,000 (international) or 5,00,000 (Indian). "5,5" is rejected.
const GROUPED_NUMBER = /^(\d{1,3}(,\d{3})+|\d{1,2}(,\d{2})*,\d{3})$/;

export function validateAmount(input: string): Result {
  const text = input.trim();
  if (!text) return { error: 'Enter the loan amount.' };

  const digits = GROUPED_NUMBER.test(text) ? text.replaceAll(',', '') : text;
  if (!/^\d+$/.test(digits)) return { error: 'Use a whole number, for example 500000.' };

  const value = Number(digits);
  const { min, max } = LIMITS.amount;
  if (value < min || value > max) {
    return { error: `Amount must be between ${min.toLocaleString('en-IN')} and ${max.toLocaleString('en-IN')}.` };
  }
  return { value };
}

export function validateRate(input: string): Result {
  const text = input.trim();
  if (!text) return { error: 'Enter the interest rate.' };
  if (!PLAIN_NUMBER.test(text)) return { error: 'Use a number, for example 8.5.' };

  const value = Number(text);
  const { min, max } = LIMITS.rate;
  if (value < min || value > max) return { error: `Rate must be between ${min}% and ${max}%.` };
  return { value };
}

/** Returns the tenure in whole months, whichever unit it was typed in. */
export function validateTenure(input: string, unit: TenureUnit): Result {
  const text = input.trim();
  if (!text) return { error: 'Enter the loan tenure.' };
  if (!PLAIN_NUMBER.test(text)) return { error: 'Use a positive number.' };

  const typed = Number(text);
  if (unit === 'months' && !Number.isInteger(typed)) return { error: 'Months must be a whole number.' };

  const exact = unit === 'years' ? typed * 12 : typed;
  const value = Math.round(exact);
  const { min, max } = LIMITS.months;
  if (value < min || exact > max) {
    return {
      error: unit === 'years' ? `Tenure must be 1 month to ${max / 12} years.` : `Tenure must be ${min} to ${max} months.`,
    };
  }
  return { value };
}

/** Re-expresses the typed tenure in another unit, so switching units keeps the same loan. */
export function convertTenure(input: string, to: TenureUnit): string {
  const text = input.trim();
  if (!PLAIN_NUMBER.test(text)) return input;

  const n = Number(text);
  return String(to === 'years' ? Number((n / 12).toFixed(2)) : Math.round(n * 12));
}
