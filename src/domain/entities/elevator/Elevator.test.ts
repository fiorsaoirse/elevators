import { FakeScheduler } from '../../utils';
import { Elevator } from './Elevator';
import { ElevatorEventType } from './contracts';

describe('Elevator', () => {
  let scheduler: FakeScheduler;
  let publish: jest.Mock;

  beforeEach(() => {
    scheduler = new FakeScheduler();
    publish = jest.fn();
  });

  it('should be created with default state', () => {
    const elevator = new Elevator({
      id: '1',
      speed: 1000,
      publish,
      scheduler,
    });

    expect(elevator).toBeTruthy();
    expect(elevator.id).toBe('1');
    expect(elevator.floor).toBe(1);
    expect(elevator.isMoving).toBe(false);
    expect(elevator.targetFloor).toBeNull();
    expect(elevator.time).toBeNull();
  });

  it('should start moving when called to different floor', () => {
    const elevator = new Elevator({
      id: '1',
      speed: 1000,
      publish,
      scheduler,
    });

    elevator.call(5);

    expect(elevator.isMoving).toBe(true);
    expect(elevator.targetFloor).toBe(5);
    expect(elevator.time).toBe(4000);
    expect(publish).toHaveBeenCalledWith({
      elevatorId: '1',
      type: ElevatorEventType.Called,
    });
  });

  it('should arrive at destination after time passes', () => {
    const elevator = new Elevator({
      id: '1',
      speed: 1000,
      publish,
      scheduler,
    });

    elevator.call(5);
    expect(elevator.floor).toBe(1);
    expect(elevator.isMoving).toBe(true);

    scheduler.tick(4000);

    expect(elevator.floor).toBe(5);
    expect(elevator.isMoving).toBe(false);
    expect(elevator.targetFloor).toBeNull();
    expect(publish).toHaveBeenCalledWith({
      elevatorId: '1',
      type: ElevatorEventType.Arrived,
    });
  });

  it('should not move when called to same floor', () => {
    const elevator = new Elevator({
      id: '1',
      speed: 1000,
      publish,
      scheduler,
    });

    elevator.call(1);

    expect(elevator.isMoving).toBe(false);
    expect(publish).not.toHaveBeenCalled();
  });

  it('should calculate correct time to floor', () => {
    const elevator = new Elevator({
      id: '1',
      speed: 500,
      publish,
      scheduler,
    });

    expect(elevator.calculateTimeToTheFloor(5)).toBe(2000);
    expect(elevator.calculateTimeToTheFloor(1)).toBe(0);
    expect(elevator.calculateTimeToTheFloor(10)).toBe(4500);
  });
});
