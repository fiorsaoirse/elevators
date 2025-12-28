export interface IScheduler {
  schedule(callback: () => void, delay: number): void;
  cancel?(): void;
}

export class DefaultScheduler implements IScheduler {
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  schedule(callback: () => void, delay: number): void {
    this.timeoutId = setTimeout(callback, delay);
  }

  cancel(): void {
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
