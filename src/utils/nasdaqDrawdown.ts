// Yahoo 的 high 与现价均为拆股调整后的市价，不使用含分红再投资的 adjclose。
export function parseHistoricalHigh(body: any, symbol: string): number | null {
  const series = (body?.[symbol]?.chart ?? body?.chart)?.result?.[0]
  if (series?.meta?.symbol !== symbol) return null
  const highs = series?.indicators?.quote?.[0]?.high
  if (!Array.isArray(highs)) return null
  const valid = highs.filter((value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0)
  return valid.length ? Math.max(...valid) : null
}

export function drawdownPercent(price: number | undefined, high: number | undefined | null): number | null {
  if (price == null || high == null || !Number.isFinite(price) || !Number.isFinite(high) || price <= 0 || high <= 0) return null
  return Math.max(0, (1 - price / high) * 100)
}

export async function fetchHistoricalHigh(code: string): Promise<number> {
  const symbol = `${code}.${code.startsWith('5') ? 'SS' : 'SZ'}`
  const response = await fetch(`/api/yahoo-chart?${new URLSearchParams({ symbols: symbol, range: 'max' })}`, { signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new Error('历史高点获取失败')
  const high = parseHistoricalHigh(await response.json(), symbol)
  if (high == null) throw new Error('历史高点不可用')
  return high
}
