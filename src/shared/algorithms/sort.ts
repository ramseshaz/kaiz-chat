export type Compare<T> = (a: T, b: T) => number;

export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i], result[i + 1]) > 0) {
        [result[i], result[i + 1]] = [result[i + 1], result[i]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

function mergeArrays<T>(
  left: readonly T[],
  right: readonly T[],
  compare: Compare<T>,
): T[] {
  const merged: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) {
      merged.push(left[i]);
      i++;
    } else {
      merged.push(right[j]);
      j++;
    }
  }

  while (i < left.length) {
    merged.push(left[i]);
    i++;
  }
  while (j < right.length) {
    merged.push(right[j]);
    j++;
  }

  return merged;
}

export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);
  return mergeArrays(left, right, compare);
}

export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const pivot = items[Math.floor(items.length / 2)];
  const less: T[] = [];
  const equal: T[] = [];
  const greater: T[] = [];

  for (const item of items) {
    const cmp = compare(item, pivot);
    if (cmp < 0) {
      less.push(item);
    } else if (cmp > 0) {
      greater.push(item);
    } else {
      equal.push(item);
    }
  }

  return [
    ...quickSort(less, compare),
    ...equal,
    ...quickSort(greater, compare),
  ];
}