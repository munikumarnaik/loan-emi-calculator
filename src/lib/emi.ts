export interface LoanSummary {
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

/**
 * Reducing-balance EMI:  P·r / (1 − (1 + r)^−n)
 *
 * @param principal  loan amount
 * @param annualRate yearly interest rate in percent (8.5 means 8.5%)
 * @param months     number of monthly instalments
 */
export function calculateLoan(principal: number, annualRate: number, months: number): LoanSummary {
  const r = annualRate / 12 / 100;

  // expm1/log1p keep precision when the rate is very small.
  // A 0% loan would divide by zero, so it is split evenly instead.
  const emi = r === 0 ? principal / months : (principal * r) / -Math.expm1(-months * Math.log1p(r));

  const totalPayment = emi * months;

  return {
    emi,
    totalPayment,
    // Clamp floating point noise such as -0.0000000001 on 0% loans.
    totalInterest: Math.max(0, totalPayment - principal),
  };
}
