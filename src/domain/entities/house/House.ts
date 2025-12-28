import { EventBus } from '../../../utils/event-bus';
import { logger } from '../../../utils/logger';
import { Queue } from '../../../utils/queue';

import { IObservable } from '../../common';
import { ElevatorEventType, IElevatorEvent } from '../elevator/contracts';

import { Elevator } from '../elevator/Elevator';

type HouseOption = (h: House) => void;

const DEFAULT_FLOORS_COUNT = 3;

const MIN_FLOOR = 1;

export class House implements IObservable {
  public floors: number;
  public elevators: Elevator[];
  private readonly floorsQueue: Queue<number>;
  private readonly events: EventBus<IElevatorEvent>;
  private readonly listeners: Set<() => void> = new Set();

  constructor(...options: Array<HouseOption>) {
    this.floors = DEFAULT_FLOORS_COUNT;
    this.elevators = [];

    this.floorsQueue = new Queue<number>();
    this.events = new EventBus<IElevatorEvent>();

    options.forEach((option) => {
      option(this);
    });

    this.events.subscribe(
      ElevatorEventType.Arrived,
      this.processQueue.bind(this),
    );

    this.events.subscribe(ElevatorEventType.Called, () => this.notify());
    this.events.subscribe(ElevatorEventType.Arrived, () => this.notify());
  }

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  static WithFloors(count: number): HouseOption {
    if (count < 2) {
      throw new Error('Count of floors must be at least 2');
    }

    return (h: House): void => {
      h.floors = count;
    };
  }

  static WithElevators(count: number, speed: number): HouseOption {
    if (count < 1) {
      throw new Error('Count of elevators must be at least 1');
    }

    if (speed <= 0) {
      throw new Error('Speed must be greater than 0');
    }

    return (h: House): void => {
      const bindPublish = (event: IElevatorEvent) => {
        h.events.publish(event.type, event);
      };

      h.elevators = [...new Array(count)].map((_, index) => {
        const id = `${index + 1}`;
        return new Elevator({
          id,
          speed,
          publish: bindPublish,
        });
      });
    };
  }

  public callElevatorToTheFloor(floor: number): void {
    if (floor < MIN_FLOOR || floor > this.floors) {
      throw new Error(
        `Invalid floor: ${floor}. Must be between ${MIN_FLOOR} and ${this.floors}`,
      );
    }

    const elevator = this.findClosestElevator(floor);

    if (elevator) {
      elevator.call(floor);
    } else if (!this.floorsQueue.contains(floor)) {
      this.floorsQueue.enqueue(floor);
    }
  }

  private findClosestElevator(floor: number): Elevator | undefined {
    const [first] = this.elevators
      .filter((e) => !e.isMoving)
      .sort(
        (a, b) =>
          a.calculateTimeToTheFloor(floor) - b.calculateTimeToTheFloor(floor),
      );

    return first;
  }

  private processQueue(): void {
    while (!this.floorsQueue.isEmpty()) {
      const floor = this.floorsQueue.peek()!;
      const elevator = this.findClosestElevator(floor);

      if (!elevator) {
        break;
      }

      this.floorsQueue.dequeue();
      elevator.call(floor);
    }

    if (this.floorsQueue.isEmpty()) {
      logger.debug('Floors queue is empty');
    }
  }

  public dispose(): void {
    this.events.clear();
    this.listeners.clear();
  }
}
