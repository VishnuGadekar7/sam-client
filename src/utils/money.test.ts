import { describe, expect, it } from 'vitest'
import {
  decimalToMinorUnits,
  formatMoney,
  minorUnitsToDecimal,
} from './money'

describe('money helpers', () => {
  it('converts decimal prices to minor units without floating point math', () => {
    expect(decimalToMinorUnits('1299.50')).toBe(129950)
    expect(decimalToMinorUnits('10')).toBe(1000)
  })

  it('rejects invalid prices', () => {
    expect(() => decimalToMinorUnits('1299.999')).toThrow()
    expect(() => decimalToMinorUnits('0')).toThrow()
  })

  it('formats INR and USD minor units', () => {
    expect(minorUnitsToDecimal(129950, 'INR')).toBe('1,299.50')
    expect(formatMoney(129950, 'USD')).toBe('$1,299.50')
  })
})
