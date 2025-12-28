export enum ElevatorState {
  Stopped = 'STOPPED',
  MovingUp = 'MOVING_UP',
  MovingDown = 'MOVING_DOWN',
}

export enum ElevatorEventType {
  Called = 'ELEVATOR_CALLED',
  Arrived = 'ELEVATOR_ARRIVED',
}

export interface IElevatorEvent {
  elevatorId: string;
  type: ElevatorEventType;
}
