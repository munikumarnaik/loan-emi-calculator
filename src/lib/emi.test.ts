import { describe, expect, it } from 'vitest';
import { calculateLoan } from './emi';

describe('calculateLoan', () => {
  it('matches the standard EMI for 1 lakh at 12% over 12 months', () => {
    const { emi, totalInterest, totalPayment } = calculateLoan(100_000, 12, 12);
    expect(emi).toBeCloseTo(8884.88, 2);
    expect(totalInterest).toBeCloseTo(6618.55, 2);
    expect(totalPayment).toBeCloseTo(106618.55, 2);
  });

  it('splits a 0% loan evenly with no interest', () => {
    expect(calculateLoan(120_000, 0, 12)).toEqual({ emi: 10_000, totalInterest: 0, totalPayment: 120_000 });
  });

  it('stays accurate for a tiny rate', () => {
    expect(calculateLoan(120_000, 1e-9, 12).emi).toBeCloseTo(10_000, 4);
  });

  it('charges one month of interest on a single instalment', () => {
    expect(calculateLoan(100_000, 12, 1).emi).toBeCloseTo(101_000, 6);
  });
});
