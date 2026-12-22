import { describe, expect, it } from "vitest";
import { mergeSort, quickSort } from "../../src/shared/algorithms/sort.ts";
import { binarySearch } from "../../src/shared/algorithms/search.ts";

type TaggedItem = {
  key: number;
  tag: string;
};

describe("Ordenamiento y búsqueda", () => {
  it("ordena números de menor a mayor", () => {
    const input = [42, 7, 19, 3, 100, -5];
    const asc = (a: number, b: number) => a - b;
    expect(mergeSort(input, asc)).toEqual([-5, 3, 7, 19, 42, 100]);
  });

  it("es estable: los elementos iguales conservan su orden original", () => {
    const items: TaggedItem[] = [
      { key: 2, tag: "a" },
      { key: 1, tag: "b" },
      { key: 2, tag: "c" },
      { key: 1, tag: "d" },
    ];
    const sorted = mergeSort(items, (a, b) => a.key - b.key);
    expect(sorted).toEqual([
      { key: 1, tag: "b" },
      { key: 1, tag: "d" },
      { key: 2, tag: "a" },
      { key: 2, tag: "c" },
    ]);
  });

  it("da el mismo resultado que Array.prototype.sort con 10.000 números al azar", () => {
    const asc = (a: number, b: number) => a - b;
    const data = Array.from({ length: 10000 }, (_, i) => (i * 7919) % 100000);
    const expected = [...data].sort(asc);
    expect(mergeSort(data, asc)).toEqual(expected);
  });

  it("no se degrada con un arreglo ya ordenado de 10.000 elementos", () => {
    const asc = (a: number, b: number) => a - b;
    const sortedInput = Array.from({ length: 10000 }, (_, i) => i);
    const result = quickSort(sortedInput, asc);
    expect(result[0]).toBe(0);
    expect(result[9999]).toBe(9999);
    expect(result.length).toBe(10000);
  });

  it("ordena números de menor a mayor con quickSort", () => {
    const asc = (a: number, b: number) => a - b;
    expect(quickSort([9, 1, 5, 2, 8], asc)).toEqual([1, 2, 5, 8, 9]);
  });

  it("encuentra el índice de un elemento existente", () => {
    const asc = (a: number, b: number) => a - b;
    const sorted = [10, 20, 30, 40, 50, 60];
    expect(binarySearch(sorted, 40, asc)).toBe(3);
  });

  it("devuelve -1 si el elemento no está", () => {
    const asc = (a: number, b: number) => a - b;
    const sorted = [10, 20, 30, 40, 50, 60];
    expect(binarySearch(sorted, 99, asc)).toBe(-1);
  });
});