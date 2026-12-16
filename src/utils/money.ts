import type { Currency } from '../api/wishes'

export function decimalToMinorUnits(value: string): number {
  const normalized = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    throw new Error('Enter a valid price with up to two decimal places.')
  }

  const [whole, fraction = ''] = normalized.split('.')
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(minor) || minor <= 0) {
    throw new Error('Enter a price greater than zero.')
  }
  return minor
}

export function minorUnitsToDecimal(amount: number): string {
  const whole = Math.floor(amount / 100)
  const fraction = String(amount % 100).padStart(2, '0')
  return `${whole}.${fraction}`
}

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount / 100)
}
