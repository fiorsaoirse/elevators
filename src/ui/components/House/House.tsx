import { useCallback, useEffect, useMemo } from 'react';
import { House } from '../../../domain/entities/house/House';
import { callElevatorUseCase } from '../../../primary/callElevatorUseCase';
import { useHouseState } from '../../hooks/useHouseState';
import { ElevatorComponent } from '../Elevator/Elevator';
import { FloorComponent } from '../Floor/Floor';
import './House.scss';

export interface HouseComponentProps {
  floorsCount: number;
  elevatorsCount: number;
  elevatorsSpeed: number;
}

export const HouseComponent = ({
  floorsCount,
  elevatorsCount,
  elevatorsSpeed,
}: HouseComponentProps) => {
  const speed = elevatorsSpeed * 1000;

  const house = useMemo(() => {
    return new House(
      House.WithFloors(floorsCount),
      House.WithElevators(elevatorsCount, speed),
    );
  }, [floorsCount, elevatorsCount, speed]);

  useEffect(() => {
    return () => {
      house.dispose();
    };
  }, [house]);

  const houseState = useHouseState(house);

  const handleFloorClick = useCallback(
    (index: number) => {
      try {
        callElevatorUseCase(house, index);
      } catch (error) {
        console.error('Failed to call elevator:', error);
      }
    },
    [house],
  );

  const floors = useMemo(() => {
    return [...new Array(floorsCount)].map((_, index) => {
      const floor = floorsCount - index;
      return (
        <div key={floor} className="floor_container">
          <div className="floor_container__index">{floor}</div>
          <FloorComponent index={floor} onClick={handleFloorClick} />
        </div>
      );
    });
  }, [floorsCount, handleFloorClick]);

  const step = 100 / floorsCount;

  const elevators = useMemo(
    () =>
      houseState.elevators.map((elevator) => (
        <ElevatorComponent key={elevator.id} elevator={elevator} step={step} />
      )),
    [houseState.elevators, step],
  );

  return (
    <div className="house_container">
      <div className="house_container__elevators">{elevators}</div>
      <div className="house_container__floors">{floors}</div>
    </div>
  );
};
