import { FakeScheduler } from '../../utils';
import { House } from './House';

describe('House', () => {
  describe('creation', () => {
    it('should create house with default values', () => {
      const house = new House();

      expect(house.floors).toBe(3);
      expect(house.elevators).toEqual([]);
    });

    it('should create house with custom floors', () => {
      const house = new House(House.WithFloors(10));

      expect(house.floors).toBe(10);
    });

    it('should create house with elevators', () => {
      const house = new House(
        House.WithFloors(5),
        House.WithElevators(3, 1000),
      );

      expect(house.floors).toBe(5);
      expect(house.elevators.length).toBe(3);
      expect(house.elevators[0].id).toBe('1');
      expect(house.elevators[1].id).toBe('2');
      expect(house.elevators[2].id).toBe('3');
    });
  });

  describe('validation', () => {
    it('should throw error for floors less than 2', () => {
      expect(() => House.WithFloors(1)).toThrow(
        'Count of floors must be at least 2',
      );
    });

    it('should throw error for elevators less than 1', () => {
      expect(() => House.WithElevators(0, 1000)).toThrow(
        'Count of elevators must be at least 1',
      );
    });

    it('should throw error for invalid speed', () => {
      expect(() => House.WithElevators(1, 0)).toThrow(
        'Speed must be greater than 0',
      );
      expect(() => House.WithElevators(1, -100)).toThrow(
        'Speed must be greater than 0',
      );
    });

    it('should throw error for invalid floor call', () => {
      const house = new House(
        House.WithFloors(5),
        House.WithElevators(1, 1000),
      );

      expect(() => house.callElevatorToTheFloor(0)).toThrow(
        'Invalid floor: 0. Must be between 1 and 5',
      );
      expect(() => house.callElevatorToTheFloor(6)).toThrow(
        'Invalid floor: 6. Must be between 1 and 5',
      );
    });
  });

  describe('elevator coordination', () => {
    it('should call closest elevator', () => {
      const scheduler = new FakeScheduler();
      const house = new House(
        House.WithFloors(10),
        House.WithElevators(2, 1000),
      );

      // Override schedulers for testing
      house.elevators[0].scheduler.schedule =
        scheduler.schedule.bind(scheduler);
      house.elevators[1].scheduler.schedule =
        scheduler.schedule.bind(scheduler);

      // Move elevator 2 to floor 5
      house.elevators[1].call(5);
      scheduler.tick(4000);

      // Now elevator 1 is at floor 1, elevator 2 is at floor 5
      // Call to floor 4 should use elevator 2 (closer)
      house.callElevatorToTheFloor(4);

      expect(house.elevators[1].isMoving).toBe(true);
      expect(house.elevators[1].targetFloor).toBe(4);
    });

    it('should add to queue when all elevators busy', () => {
      const house = new House(
        House.WithFloors(10),
        House.WithElevators(1, 1000),
      );

      house.callElevatorToTheFloor(5);
      expect(house.elevators[0].isMoving).toBe(true);

      // Second call should go to queue
      house.callElevatorToTheFloor(8);
      // Elevator is still moving to 5
      expect(house.elevators[0].targetFloor).toBe(5);
    });
  });

  describe('observable', () => {
    it('should notify subscribers on elevator events', () => {
      const scheduler = new FakeScheduler();
      const house = new House(
        House.WithFloors(5),
        House.WithElevators(1, 1000),
      );
      house.elevators[0].scheduler.schedule =
        scheduler.schedule.bind(scheduler);

      const listener = jest.fn();
      house.subscribe(listener);

      house.callElevatorToTheFloor(3);
      expect(listener).toHaveBeenCalledTimes(1);

      scheduler.tick(2000);
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('should allow unsubscribe', () => {
      const house = new House(
        House.WithFloors(5),
        House.WithElevators(1, 1000),
      );

      const listener = jest.fn();
      const unsubscribe = house.subscribe(listener);

      unsubscribe();

      house.callElevatorToTheFloor(3);
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('dispose', () => {
    it('should clear all listeners on dispose', () => {
      const house = new House(
        House.WithFloors(5),
        House.WithElevators(1, 1000),
      );

      const listener = jest.fn();
      house.subscribe(listener);

      house.dispose();

      house.callElevatorToTheFloor(3);
      expect(listener).not.toHaveBeenCalled();
    });
  });
});
