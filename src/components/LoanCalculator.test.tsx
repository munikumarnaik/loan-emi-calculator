import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LoanCalculator } from './LoanCalculator';

function setup() {
  const user = userEvent.setup();
  render(<LoanCalculator />);
  return {
    user,
    amount: screen.getByLabelText('Loan amount'),
    rate: screen.getByLabelText('Interest rate (per year)'),
    tenure: screen.getByLabelText('Tenure'),
  };
}

const text = (id: string) => screen.getByTestId(id).textContent;

describe('LoanCalculator', () => {
  it('updates the results as the user types', async () => {
    const { user, amount, rate, tenure } = setup();
    await user.clear(amount);
    await user.type(amount, '100000');
    await user.clear(rate);
    await user.type(rate, '12');
    await user.clear(tenure);
    await user.type(tenure, '1');

    expect(text('emi')).toBe('₹8,884.88');
    expect(text('interest')).toBe('₹6,618.55');
    expect(text('total')).toBe('₹1,06,618.55');
  });

  it('shows an accessible error after leaving an invalid field and hides the results', async () => {
    const { user, amount } = setup();
    await user.clear(amount);
    await user.tab();

    expect(amount).toHaveAttribute('aria-invalid', 'true');
    expect(amount).toHaveAccessibleDescription('Enter the loan amount.');
    expect(text('emi')).toBe('—');
    expect(text('principal')).toBe('—');
  });

  it('keeps the same loan when the tenure unit changes', async () => {
    const { user, tenure } = setup();
    const before = text('emi');
    await user.click(screen.getByRole('button', { name: 'Months' }));

    expect(tenure).toHaveValue('60');
    expect(text('emi')).toBe(before);
  });

  it('restores the defaults on reset', async () => {
    const { user, amount } = setup();
    await user.clear(amount);
    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(amount).toHaveValue('500000');
    expect(amount).not.toHaveAttribute('aria-invalid');
  });
});
