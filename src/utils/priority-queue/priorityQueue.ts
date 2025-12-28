type CompareFn<T> = (a: T, b: T) => number;

class PriorityQueue<T> {
  private heap: T[] = [];

  private readonly compare: CompareFn<T>;

  constructor(compare: CompareFn<T>) {
    this.compare = compare;
  }

  public get size(): number {
    return this.heap.length;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  public enqueue(value: T): void {
    this.heap.push(value);

    this.bubbleUp(this.heap.length - 1);
  }

  public dequeue(): T | null {
    if (this.isEmpty()) {
      return null;
    }

    const min = this.heap[0];

    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;

      this.bubbleDown(0);
    }

    return min;
  }

  public peek(): T | null {
    return this.heap[0] ?? null;
  }

  public *[Symbol.iterator]() {
    const copy = [...this.heap];

    const tempQueue = new PriorityQueue<T>(this.compare);

    tempQueue.heap = copy;

    while (!tempQueue.isEmpty()) {
      yield tempQueue.dequeue()!;
    }
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);

      if (this.compare(this.heap[index], this.heap[parentIndex]) >= 0) {
        break;
      }

      this.swap(index, parentIndex);

      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    const length = this.heap.length;

    while (true) {
      const leftChild = 2 * index + 1;

      const rightChild = 2 * index + 2;

      let smallest = index;

      if (
        leftChild < length &&
        this.compare(this.heap[leftChild], this.heap[smallest]) < 0
      ) {
        smallest = leftChild;
      }

      if (
        rightChild < length &&
        this.compare(this.heap[rightChild], this.heap[smallest]) < 0
      ) {
        smallest = rightChild;
      }

      if (smallest === index) {
        break;
      }

      this.swap(index, smallest);

      index = smallest;
    }
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
}

export { PriorityQueue };

export type { CompareFn };
