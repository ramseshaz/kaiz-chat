import type { Compare } from "./sort.ts";

export function binarySearch<T>(
  sorted: readonly T[],
  target: T,
  compare: Compare<T>,
): number {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const cmp = compare(sorted[mid], target);
    if (cmp === 0) {
      return mid;
    }
    if (cmp < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}