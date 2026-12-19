/**
 * Computed trend direction and sparkline volatility summary for `PriceTrend.vue`.
 */
export interface ITrendDelta {
  graph: {
    points: number[]
    drawMin: number
    drawMax: number
  }
  forecast: 'up' | 'down' | 'const'
  text: string
}

/**
 * Computes sparkline bounds, forecast direction, and volatility percentage from 7-day price points.
 * @param graphPoints - Raw nullable delta series from `poe.ninja`.
 * @returns Trend summary, or `null` when fewer than two valid points are present.
 */
export function deltaFromGraph (graphPoints: Array<number | null>): ITrendDelta | null {
  const points = graphPoints.filter((p): p is number => p != null)
  if (points.length < 2) return null

  let forecast: ITrendDelta['forecast'] = 'const'
  if (points.length === 7) {
    if (
      points.filter(p => p > 0).length >= 4 ||
      points.slice(4).every(p => p > 0)
    ) {
      forecast = 'up'
    } else if (
      points.filter(p => p < 0).length >= 4 ||
      points.slice(4).every(p => p < 0)
    ) {
      forecast = 'down'
    }
  }

  const mean = points.reduce((a, b) => a + b) / points.length
  const changeVal = Math.sqrt(
    points.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / (points.length - 1)
  )

  return {
    graph: {
      points,
      drawMin: Math.min(...points) - (changeVal || 1),
      drawMax: Math.max(...points) + (changeVal || 1)
    },
    forecast,
    text: `${Math.round(changeVal * 2)}\u2009%`
  }
}
