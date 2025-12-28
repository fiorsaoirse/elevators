import { IScheduler } from '../common/IScheduler';

interface ScheduledCallback {
  callback: () => void;
  delay: number;
  scheduledAt: number;
}

export class FakeScheduler implements IScheduler {
  private callbacks: ScheduledCallback[] = [];
  private currentTime = 0;

  schedule(callback: () => void, delay: number): void {
    this.callbacks.push({
      callback,
      delay,
      scheduledAt: this.currentTime,
    });
  }

  tick(ms: number): void {
    this.currentTime += ms;

    const ready = this.callbacks.filter(
      (c) => c.scheduledAt + c.delay <= this.currentTime,
    );

    this.callbacks = this.callbacks.filter(
      (c) => c.scheduledAt + c.delay > this.currentTime,
    );

    ready.forEach((c) => c.callback());
  }

  reset(): void {
    this.callbacks = [];
    this.currentTime = 0;
  }

  get pendingCount(): number {
    return this.callbacks.length;
  }
}
