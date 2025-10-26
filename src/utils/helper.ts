/**
 * Builds an inclusive range of integers.
 * @param start Starting value of the range.
 * @param end Ending value of the range.
 * @param step Increment between values (defaults to 1).
 */
export function buildRange(start: number, end: number, step = 1): number[] {
  const values: number[] = [];

  for (let i = start; i <= end; i += step) {
    values.push(i);
  }

  return values;
}
