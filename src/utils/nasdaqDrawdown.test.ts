import { describe, expect, it } from 'vitest'
import { drawdownPercent, parseHistoricalHigh } from './nasdaqDrawdown'

describe('historical high drawdown', () => {
  it('uses the highest intraday price across the full series', () => {
    const body = { chart: { result: [{ meta: { symbol: '513100.SS' }, indicators: { quote: [{ high: [100, null, 80, 120, 0] }] } }] } }
    expect(parseHistoricalHigh(body, '513100.SS')).toBe(120)
    expect(parseHistoricalHigh(body, '159501.SZ')).toBeNull()
    expect(parseHistoricalHigh({}, '513100.SS')).toBeNull()
  })
  it('reports positive declines and zero at a new high', () => {
    expect(drawdownPercent(80, 100)).toBeCloseTo(20)
    expect(drawdownPercent(100, 100)).toBe(0)
    expect(drawdownPercent(110, 100)).toBe(0)
  })
  it('does not turn missing or invalid history into zero', () => {
    expect(drawdownPercent(80, null)).toBeNull()
    expect(drawdownPercent(undefined, 100)).toBeNull()
    expect(drawdownPercent(80, 0)).toBeNull()
    expect(drawdownPercent(NaN, 100)).toBeNull()
  })
})
