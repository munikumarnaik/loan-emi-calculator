import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { calculateLoan } from '../lib/emi';
import {
  convertTenure,
  validateAmount,
  validateRate,
  validateTenure,
  type TenureUnit,
} from '../lib/validation';
import './LoanCalculator.css';

export interface LoanCalculatorProps {
  /** ISO 4217 currency code used to format results. */
  currency?: string;
  /** BCP 47 locale used to format results. */
  locale?: string;
}

type FieldName = 'amount' | 'rate' | 'tenure';

const DEFAULTS = { amount: '500000', rate: '8.5', tenure: '5' };
const UNTOUCHED = { amount: false, rate: false, tenure: false };

export function LoanCalculator({ currency = 'INR', locale = 'en-IN' }: LoanCalculatorProps) {
  const [values, setValues] = useState(DEFAULTS);
  const [unit, setUnit] = useState<TenureUnit>('years');
  const [touched, setTouched] = useState(UNTOUCHED);
  const titleId = useId();

  const amount = validateAmount(values.amount);
  const rate = validateRate(values.rate);
  const tenure = validateTenure(values.tenure, unit);

  const summary =
    amount.value !== undefined && rate.value !== undefined && tenure.value !== undefined
      ? calculateLoan(amount.value, rate.value, tenure.value)
      : null;

  const money = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const format = (n: number | undefined) => (n === undefined ? '—' : money.format(n));
  const principalShare = summary ? ((amount.value as number) / summary.totalPayment) * 100 : 0;

  const fieldProps = (name: FieldName) => ({
    value: values[name],
    onChange: (value: string) => setValues((v) => ({ ...v, [name]: value })),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  });

  function changeUnit(next: TenureUnit) {
    if (next === unit) return;
    setValues((v) => ({ ...v, tenure: convertTenure(v.tenure, next) }));
    setUnit(next);
  }

  function reset() {
    setValues(DEFAULTS);
    setUnit('years');
    setTouched(UNTOUCHED);
  }

  // Pressing Enter reveals every error at once instead of reloading the page.
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched({ amount: true, rate: true, tenure: true });
  }

  return (
    <section className="emi" aria-labelledby={titleId}>
      <form className="emi__form" onSubmit={handleSubmit} noValidate>
        <header>
          <h1 id={titleId} className="emi__title">
            Loan EMI Calculator
          </h1>
          <p className="emi__subtitle">Estimate your monthly instalment in seconds.</p>
        </header>

        <Field
          label="Loan amount"
          affix={currency}
          inputMode="numeric"
          error={touched.amount ? amount.error : undefined}
          {...fieldProps('amount')}
        />

        <Field
          label="Interest rate (per year)"
          affix="%"
          inputMode="decimal"
          error={touched.rate ? rate.error : undefined}
          {...fieldProps('rate')}
        />

        <Field
          label="Tenure"
          inputMode="decimal"
          error={touched.tenure ? tenure.error : undefined}
          hint={unit === 'years' && tenure.value !== undefined ? `${tenure.value} monthly payments` : undefined}
          {...fieldProps('tenure')}
        >
          <div className="emi__toggle" role="group" aria-label="Tenure unit">
            {(['years', 'months'] as const).map((option) => (
              <button key={option} type="button" aria-pressed={unit === option} onClick={() => changeUnit(option)}>
                {option === 'years' ? 'Years' : 'Months'}
              </button>
            ))}
          </div>
        </Field>

        {/* Lets Enter submit the form; visually hidden because results update live. */}
        <button type="submit" className="emi__sr-only" tabIndex={-1} aria-hidden="true" />
        <button type="button" className="emi__reset" onClick={reset}>
          Reset
        </button>
      </form>

      <div className="emi__results" aria-live="polite" aria-atomic="true">
        <dl>
          <div className="emi__headline">
            <dt>Monthly EMI</dt>
            <dd data-testid="emi">{format(summary?.emi)}</dd>
          </div>
          <div className="emi__row">
            <dt>
              <span className="emi__dot emi__dot--principal" aria-hidden="true" />
              Principal
            </dt>
            <dd data-testid="principal">{format(summary ? amount.value : undefined)}</dd>
          </div>
          <div className="emi__row">
            <dt>
              <span className="emi__dot emi__dot--interest" aria-hidden="true" />
              Total interest
            </dt>
            <dd data-testid="interest">{format(summary?.totalInterest)}</dd>
          </div>
          <div className="emi__row emi__row--total">
            <dt>Total payment</dt>
            <dd data-testid="total">{format(summary?.totalPayment)}</dd>
          </div>
        </dl>

        {summary ? (
          <div
            className="emi__bar"
            role="img"
            aria-label={`Principal ${principalShare.toFixed(1)}%, interest ${(100 - principalShare).toFixed(1)}% of total payment`}
          >
            <span style={{ width: `${principalShare}%` }} />
          </div>
        ) : (
          <p className="emi__empty">Enter valid loan details to see your EMI.</p>
        )}
      </div>
    </section>
  );
}

interface FieldProps {
  label: string;
  value: string;
  inputMode: 'numeric' | 'decimal';
  onChange: (value: string) => void;
  onBlur: () => void;
  affix?: string;
  hint?: string;
  error?: string;
  children?: ReactNode;
}

function Field({ label, value, inputMode, onChange, onBlur, affix, hint, error, children }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="emi__field">
      <label htmlFor={id}>{label}</label>
      <div className="emi__control">
        <div className="emi__input" data-invalid={error ? true : undefined}>
          <input
            id={id}
            type="text"
            inputMode={inputMode}
            autoComplete="off"
            maxLength={15}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
          />
          {affix && <span aria-hidden="true">{affix}</span>}
        </div>
        {children}
      </div>
      <p id={messageId} className={error ? 'emi__message emi__message--error' : 'emi__message'}>
        {message}
      </p>
    </div>
  );
}
