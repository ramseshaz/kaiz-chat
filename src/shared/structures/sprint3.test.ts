import { describe, expect, it } from "vitest";
import { DoublyLinkedList } from "./linked-list.ts";
import { Stack } from "./stack.ts";
import { HashTable } from "./hash-table.ts";

describe("Sprint 3 - estructuras reales", () => {
  it("lista doblemente enlazada mantiene orden y tamaño", () => {
    const list = new DoublyLinkedList<string>();
    list.append("a");
    list.append("b");
    list.prepend("inicio");
    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(["inicio", "a", "b"]);
    expect(list.removeAt(0)).toBe("inicio");
    expect(list.removeAt(list.size - 1)).toBe("b");
  });

  it("pila (Stack) cumple LIFO para undo/redo", () => {
    const undoStack = new Stack<string>();
    undoStack.push("v1");
    undoStack.push("v2");
    expect(undoStack.peek()).toBe("v2");
    expect(undoStack.pop()).toBe("v2");
    expect(undoStack.pop()).toBe("v1");
    expect(undoStack.isEmpty()).toBe(true);
  });

  it("tabla hash soporta inserción, búsqueda y eliminación", () => {
    const ht = new HashTable<number>();
    for (let i = 0; i < 1000; i++) {
      ht.set(`k-${i}`, i);
    }
    expect(ht.size).toBe(1000);
    expect(ht.get("k-500")).toBe(500);
    expect(ht.delete("k-500")).toBe(true);
    expect(ht.get("k-500")).toBeUndefined();
  });
});