import { useCallback, useRef, useSyncExternalStore } from 'react';
import { House } from '../../domain/entities/house/House';
import { ElevatorState } from '../../domain/entities/elevator/contracts';

export interface ElevatorSnapshot {
  id: string;
  floor: number;
  state: ElevatorState;
  isMoving: boolean;
  targetFloor: number | null;
  time: number | null;
}

export interface HouseSnapshot {
  floors: number;
  elevators: ElevatorSnapshot[];
}

function snapshotsEqual(a: HouseSnapshot, b: HouseSnapshot): boolean {
  if (a.floors !== b.floors) return false;
  if (a.elevators.length !== b.elevators.length) return false;

  for (let i = 0; i < a.elevators.length; i++) {
    const ea = a.elevators[i];
    const eb = b.elevators[i];
    if (
      ea.id !== eb.id ||
      ea.floor !== eb.floor ||
      ea.state !== eb.state ||
      ea.isMoving !== eb.isMoving ||
      ea.targetFloor !== eb.targetFloor ||
      ea.time !== eb.time
    ) {
      return false;
    }
  }

  return true;
}

export function useHouseState(house: House): HouseSnapshot {
  const cache = useRef<HouseSnapshot | null>(null);

  const getSnapshot = useCallback(() => {
    const newSnapshot: HouseSnapshot = {
      floors: house.floors,
      elevators: house.elevators.map((e) => ({
        id: e.id,
        floor: e.floor,
        state: e.state,
        isMoving: e.isMoving,
        targetFloor: e.targetFloor,
        time: e.time,
      })),
    };

    if (!cache.current || !snapshotsEqual(cache.current, newSnapshot)) {
      cache.current = newSnapshot;
    }

    return cache.current;
  }, [house]);

  return useSyncExternalStore(house.subscribe, getSnapshot);
}
