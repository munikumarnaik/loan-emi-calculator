# Loan EMI Calculator

A small, accessible loan EMI calculator built as a React + TypeScript component.

**Run in the browser:** [StackBlitz](https://stackblitz.com/github/munikumarnaik/loan-emi-calculator) · [CodeSandbox](https://codesandbox.io/p/github/munikumarnaik/loan-emi-calculator)

![Loan EMI Calculator](docs/screenshot.png)

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit and component tests
npm run build    # type-check and production build
```

## Features

- Inputs for loan amount, yearly interest rate and tenure (years or months)
- Live monthly EMI, principal, total interest and total payment, with a split bar
- Inline validation with clear messages
- Accessible: labelled fields, `aria-invalid` and linked errors, keyboard friendly, announced results
- Responsive, with light and dark themes

## Validation rules

| Field         | Accepted                                                                   |
| ------------- | -------------------------------------------------------------------------- |
| Loan amount   | Whole number from 1,000 to 10,00,00,000. `500000`, `500,000`, `5,00,000`   |
| Interest rate | 0% to 50% per year, decimals allowed                                       |
| Tenure        | 1 to 360 months. Years may be decimal and are rounded to the nearest month |

An error appears once you leave a field (or press Enter). No result is shown while any input is invalid.

## Formula

Reducing-balance EMI, where `P` is the principal, `r` the monthly rate (yearly rate / 12 / 100) and `n` the number of months:

```
EMI            = P × r / (1 − (1 + r)^−n)
Total payment  = EMI × n
Total interest = Total payment − P
```

A 0% loan is simply `P / n`. Values are calculated unrounded and rounded only for display, so a lender's schedule may differ slightly because of its own rounding, fees or day-count rules.

## Use the component

```tsx
import { LoanCalculator } from './components/LoanCalculator';

<LoanCalculator />                                  // INR, en-IN
<LoanCalculator currency="USD" locale="en-US" />    // formats results in US dollars
```

## Structure

```
src/
  components/LoanCalculator.tsx   UI (styles in LoanCalculator.css)
  lib/emi.ts                      EMI maths
  lib/validation.ts               input parsing and validation
  *.test.ts(x)                    tests sit next to the code
```
