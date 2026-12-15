import { describe, expect, it } from 'vitest';
import { convertTenure, validateAmount, validateRate, validateTenure } from './validation';

describe('validateAmount', () => {
  it.each([
    ['500000', 500_000],
    ['500,000', 500_000],
    ['5,00,000', 500_000],
    [' 1000 ', 1_000],
    ['100000000', 100_000_000],
  ])('accepts %j', (input, value) => {
    expect(validateAmount(input)).toEqual({ value });
  });

  it.each(['', 'abc', '-5000', '1e6', '5,5', '5000.50', '999', '100000001'])('rejects %j', (input) => {
    expect(validateAmount(input).error).toBeDefined();
  });
});

describe('validateRate', () => {
  it.each(['0', '8.5', '.5', '12.', '50'])('accepts %j', (input) => {
    expect(validateRate(input).value).toBe(Number(input));
  });

  it.each(['', 'abc', '-1', '50.1', '8,5', '.'])('rejects %j', (input) => {
    expect(validateRate(input).error).toBeDefined();
  });
});

describe('validateTenure', () => {
  it('returns months for either unit', () => {
    expect(validateTenure('1.5', 'years')).toEqual({ value: 18 });
    expect(validateTenure('18', 'months')).toEqual({ value: 18 });
    expect(validateTenure('30', 'years')).toEqual({ value: 360 });
  });

  it.each([
    ['', 'years'],
    ['0', 'years'],
    ['30.01', 'years'],
    ['361', 'months'],
    ['1.5', 'months'],
  ] as const)('rejects %j %s', (input, unit) => {
    expect(validateTenure(input, unit).error).toBeDefined();
  });
});

describe('convertTenure', () => {
  it('keeps every month count unchanged through a round trip', () => {
    for (let months = 1; months <= 360; months++) {
      expect(convertTenure(convertTenure(String(months), 'years'), 'months')).toBe(String(months));
    }
  });

  it('leaves unreadable input alone', () => {
    expect(convertTenure('abc', 'months')).toBe('abc');
  });
});
