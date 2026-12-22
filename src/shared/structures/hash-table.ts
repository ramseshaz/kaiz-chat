type HashEntry<V> = {
  key: string;
  value: V;
};

const INITIAL_CAPACITY = 64;
const MAX_LOAD_FACTOR = 0.75;

export class HashTable<V> {
  #buckets: HashEntry<V>[][] = Array.from({ length: INITIAL_CAPACITY }, () => []);
  #size = 0;

  #hash(key: string, capacity: number): number {
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % capacity;
  }

  #resize(newCapacity: number): void {
    const oldBuckets = this.#buckets;
    this.#buckets = Array.from({ length: newCapacity }, () => []);
    this.#size = 0;

    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        this.set(entry.key, entry.value);
      }
    }
  }

  set(key: string, value: V): void {
    const index = this.#hash(key, this.#buckets.length);
    const bucket = this.#buckets[index];

    for (const entry of bucket) {
      if (entry.key === key) {
        entry.value = value;
        return;
      }
    }

    bucket.push({ key, value });
    this.#size++;

    if (this.#size / this.#buckets.length > MAX_LOAD_FACTOR) {
      this.#resize(this.#buckets.length * 2);
    }
  }

  get(key: string): V | undefined {
    const index = this.#hash(key, this.#buckets.length);
    const bucket = this.#buckets[index];
    for (const entry of bucket) {
      if (entry.key === key) {
        return entry.value;
      }
    }
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const index = this.#hash(key, this.#buckets.length);
    const bucket = this.#buckets[index];
    const pos = bucket.findIndex((entry) => entry.key === key);
    if (pos === -1) {
      return false;
    }
    bucket.splice(pos, 1);
    this.#size--;
    return true;
  }

  get size(): number {
    return this.#size;
  }
}