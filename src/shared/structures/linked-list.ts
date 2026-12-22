type DoublyNode<T> = {
  value: T;
  prev: DoublyNode<T> | null;
  next: DoublyNode<T> | null;
};

export class DoublyLinkedList<T> {
  #head: DoublyNode<T> | null = null;
  #tail: DoublyNode<T> | null = null;
  #size = 0;

  append(value: T): void {
    const node: DoublyNode<T> = { value, prev: this.#tail, next: null };
    if (this.#tail !== null) {
      this.#tail.next = node;
    } else {
      this.#head = node;
    }
    this.#tail = node;
    this.#size++;
  }

  prepend(value: T): void {
    const node: DoublyNode<T> = { value, prev: null, next: this.#head };
    if (this.#head !== null) {
      this.#head.prev = node;
    } else {
      this.#tail = node;
    }
    this.#head = node;
    this.#size++;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.#size || this.#head === null) {
      return undefined;
    }

    let current: DoublyNode<T> | null = this.#head;
    for (let i = 0; i < index && current !== null; i++) {
      current = current.next;
    }
    if (current === null) {
      return undefined;
    }

    const value = current.value;
    if (current.prev !== null) {
      current.prev.next = current.next;
    } else {
      this.#head = current.next;
    }

    if (current.next !== null) {
      current.next.prev = current.prev;
    } else {
      this.#tail = current.prev;
    }

    this.#size--;
    return value;
  }

  get size(): number {
    return this.#size;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.#head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}