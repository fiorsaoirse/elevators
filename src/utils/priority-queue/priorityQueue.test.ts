import { PriorityQueue } from './priorityQueue';

describe('PriorityQueue (min-heap)', () => {
  it('should work with numbers', () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);

    expect(pq.size).toBe(0);
    expect(pq.isEmpty()).toBeTruthy();

    pq.enqueue(5);
    pq.enqueue(3);
    pq.enqueue(7);
    pq.enqueue(1);

    expect(pq.size).toBe(4);
    expect(pq.isEmpty()).toBeFalsy();
    expect(pq.peek()).toBe(1);

    expect(pq.dequeue()).toBe(1);
    expect(pq.dequeue()).toBe(3);
    expect(pq.dequeue()).toBe(5);
    expect(pq.dequeue()).toBe(7);
    expect(pq.dequeue()).toBeNull();
  });

  it('should work with custom compare function', () => {
    interface Task {
      priority: number;
      name: string;
    }

    const pq = new PriorityQueue<Task>((a, b) => a.priority - b.priority);

    pq.enqueue({ priority: 3, name: 'low' });
    pq.enqueue({ priority: 1, name: 'high' });
    pq.enqueue({ priority: 2, name: 'medium' });

    expect(pq.dequeue()?.name).toBe('high');
    expect(pq.dequeue()?.name).toBe('medium');
    expect(pq.dequeue()?.name).toBe('low');
  });

  it('should iterate in priority order', () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);

    pq.enqueue(4);
    pq.enqueue(2);
    pq.enqueue(5);
    pq.enqueue(1);
    pq.enqueue(3);

    const result = [...pq];
    expect(result).toEqual([1, 2, 3, 4, 5]);

    // Original queue should be unchanged
    expect(pq.size).toBe(5);
  });

  it('should handle duplicates', () => {
    const pq = new PriorityQueue<number>((a, b) => a - b);

    pq.enqueue(2);
    pq.enqueue(1);
    pq.enqueue(2);
    pq.enqueue(1);

    expect(pq.dequeue()).toBe(1);
    expect(pq.dequeue()).toBe(1);
    expect(pq.dequeue()).toBe(2);
    expect(pq.dequeue()).toBe(2);
  });
});
