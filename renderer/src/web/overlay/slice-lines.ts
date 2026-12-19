/**
 * Returns the trailing `numLines` newline-delimited lines from a log buffer.
 * @param text - Full accumulated log string.
 * @param numLines - Maximum number of lines to return from the end.
 * @returns Sliced log tail.
 */
export function sliceLastLines (text: string, numLines: number): string {
  let lfIndex = text.length - 1
  for (let i = 0; i < numLines; i++) {
    lfIndex = text.lastIndexOf('\n', lfIndex - 1)
    if (lfIndex === -1) return text
  }
  return text.slice(lfIndex + 1)
}
