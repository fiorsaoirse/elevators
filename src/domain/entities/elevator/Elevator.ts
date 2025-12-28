import { logger } from '../../../utils/logger';
import { IScheduler, DefaultScheduler } from '../../common';
import { ElevatorEventType, ElevatorState, IElevatorEvent } from './contracts';

const FIRST_FLOOR = 1;

interface ElevatorProps {
  id: string;
  speed: number;
  publish: (event: IElevatorEvent) => void;
  scheduler?: IScheduler;
}

export class Elevator {
  private _state: ElevatorState;
  private _targetFloor: number | null = null;
  private _time: number | null = null;

  public floor: number;
  public readonly id: string;
  public readonly speed: number;
  public readonly publish: (event: IElevatorEvent) => void;
  public readonly scheduler: IScheduler;

  constructor({
    id,
    speed,
    publish,
    scheduler = new DefaultScheduler(),
  }: ElevatorProps) {
    this.id = id;
    this._state = ElevatorState.Stopped;
    this.floor = FIRST_FLOOR;
    this.speed = speed;
    this.publish = publish;
    this.scheduler = scheduler;
  }

  public get state(): ElevatorState {
    return this._state;
  }

  public get targetFloor(): number | null {
    return this._targetFloor;
  }

  public get time(): number | null {
    return this._time;
  }

  public get isMoving(): boolean {
    return this._state !== ElevatorState.Stopped;
  }

  public calculateTimeToTheFloor(targetFloor: number): number {
    const delta = Math.abs(this.floor - targetFloor);

    return delta * this.speed;
  }

  public call(targetFloor: number): void {
    if (this.floor === targetFloor) {
      return;
    }

    const isMovingUp = this.floor < targetFloor;

    this._state = isMovingUp
      ? ElevatorState.MovingUp
      : ElevatorState.MovingDown;
    this._targetFloor = targetFloor;
    this._time = this.calculateTimeToTheFloor(targetFloor);

    this.publish({
      elevatorId: this.id,
      type: ElevatorEventType.Called,
    });

    this.scheduler.schedule(() => {
      this._state = ElevatorState.Stopped;
      this.floor = targetFloor;
      this._targetFloor = null;
      this._time = null;

      this.publish({
        elevatorId: this.id,
        type: ElevatorEventType.Arrived,
      });

      logger.info(`Elevator ${this.id} arrived at floor ${targetFloor}`);
    }, this._time);

    logger.info(
      `Elevator ${this.id} starts ${this._state} to floor ${targetFloor}, ETA: ${this._time}ms`,
    );
  }
}
