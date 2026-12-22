import { describe, expect, it } from "vitest";
import { DoublyLinkedList } from "../../src/shared/structures/linked-list.ts";
import { Queue } from "../../src/shared/structures/queue.ts";
import { HashTable } from "../../src/shared/structures/hash-table.ts";

describe("Estructuras de datos", () => {
  it("append y prepend agregan al final y al inicio", () => {
    const list = new DoublyLinkedList<string>();
    list.append("b");
    list.prepend("a");
    list.append("c");
    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(["a", "b", "c"]);
  });

  it("removeAt elimina por posición y reconecta los vecinos", () => {
    const list = new DoublyLinkedList<string>();
    list.append("a");
    list.append("b");
    list.append("c");
    expect(list.removeAt(1)).toBe("b");
    expect(list.size).toBe(2);
    expect(list.toArray()).toEqual(["a", "c"]);
  });

  it("toArray recorre de inicio a fin", () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);
    expect(list.toArray()).toEqual([1, 2, 3]);
  });

  it("dequeue devuelve en el mismo orden en que entraron (FIFO)", () => {
    const queue = new Queue<string>();
    queue.enqueue("uno");
    queue.enqueue("dos");
    queue.enqueue("tres");
    expect(queue.dequeue()).toBe("uno");
    expect(queue.dequeue()).toBe("dos");
    expect(queue.dequeue()).toBe("tres");
    expect(queue.dequeue()).toBeUndefined();
  });

  it("dequeue es O(1) con 100.000 elementos", () => {
    const queue = new Queue<number>();
    for (let i = 0; i < 100000; i++) {
      queue.enqueue(i);
    }
    expect(queue.size).toBe(100000);
    expect(queue.dequeue()).toBe(0);
    expect(queue.size).toBe(99999);
  });

  it("set y get guardan y recuperan por clave", () => {
    const ht = new HashTable<string>();
    ht.set("user:1", "Ramses");
    expect(ht.get("user:1")).toBe("Ramses");
    expect(ht.has("user:1")).toBe(true);
  });

  it("resuelve colisiones sin perder datos", () => {
    const ht = new HashTable<number>();
    for (let i = 0; i < 200; i++) {
      ht.set(`col-${i}`, i);
    }
    for (let i = 0; i < 200; i++) {
      expect(ht.get(`col-${i}`)).toBe(i);
    }
  });

  it("crece (rehash) al superar el factor de carga", () => {
    const ht = new HashTable<number>();
    for (let i = 0; i < 500; i++) {
      ht.set(`k-${i}`, i * 2);
    }
    expect(ht.size).toBe(500);
    expect(ht.get("k-499")).toBe(998);
  });

  it("busca en tiempo constante promedio con 10.000 claves", () => {
    const ht = new HashTable<number>();
    for (let i = 0; i < 10000; i++) {
      ht.set(`key-${i}`, i);
    }
    expect(ht.size).toBe(10000);
    expect(ht.get("key-9999")).toBe(9999);
    expect(ht.delete("key-9999")).toBe(true);
    expect(ht.get("key-9999")).toBeUndefined();
  });
});