type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {
  #head: QueueNode<T> | null = null;
  #tail: QueueNode<T> | null = null;
  #size = 0;

  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };
    if (this.#tail !== null) {
      this.#tail.next = node;
    } else {
      this.#head = node;
    }
    this.#tail = node;
    this.#size++;
  }

  dequeue(): T | undefined {
    if (this.#head === null) {
      return undefined;
    }
    const value = this.#head.value;
    this.#head = this.#head.next;
    if (this.#head === null) {
      this.#tail = null;
    }
    this.#size--;
    return value;
  }

  peek(): T | undefined {
    return this.#head?.value;
  }

  get size(): number {
    return this.#size;
  }
}