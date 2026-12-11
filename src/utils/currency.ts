import type { CurrencyCode } from '../types/trip';

// Standard reference FX rate for USD -> INR hotel pricing display
export const USD_TO_INR_RATE = 85;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function convertFromUsd(usdAmount: number, currency: CurrencyCode): number {
  if (currency === 'INR') {
    return Math.round(usdAmount * USD_TO_INR_RATE);
  }
  return Math.round(usdAmount);
}

export function formatPrice(usdAmount: number, currency: CurrencyCode): string {
  const converted = convertFromUsd(usdAmount, currency);
  return currency === 'INR' ? inrFormatter.format(converted) : usdFormatter.format(converted);
}
