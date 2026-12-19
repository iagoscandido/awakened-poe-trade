/**
 * Returns the greatest bracket value less than or equal to `value`
 * (or the first bracket when `value` is smaller than all brackets).
 * @param value - Input numeric value.
 * @param brackets - Ascending list of bracket thresholds.
 * @returns Matched lower bracket threshold.
 */
export function floorToBracket (value: number, brackets: readonly number[]): number {
  let prev = brackets[0]
  for (const num of brackets) {
    if (num > value) {
      return prev
    } else {
      prev = num
    }
  }
  return prev
}

/**
 * Returns the smallest bracket value greater than or equal to `value`
 * (or the first bracket when `value` exceeds all brackets).
 * @param value - Input numeric value.
 * @param brackets - Descending list of bracket thresholds.
 * @returns Matched upper bracket threshold.
 */
export function ceilToBracket (value: number, brackets: readonly number[]): number {
  let prev = brackets[0]
  for (const num of brackets) {
    if (num < value) {
      return prev
    } else {
      prev = num
    }
  }
  return prev
}
