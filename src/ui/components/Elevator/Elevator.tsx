import classNames from 'classnames';
import { ElevatorState } from '../../../domain/entities/elevator/contracts';
import { ElevatorSnapshot } from '../../hooks/useHouseState';
import './Elevator.scss';

interface ElevatorComponentProps {
  elevator: ElevatorSnapshot;
  step: number;
}

export const ElevatorComponent = ({
  elevator,
  step,
}: ElevatorComponentProps) => {
  const isMoving = elevator.state !== ElevatorState.Stopped;

  const names = classNames('elevator_container__item', {
    animated: isMoving,
    'elevator_container__item--moving': isMoving,
  });

  const targetPosition =
    isMoving && elevator.targetFloor !== null
      ? (elevator.targetFloor - 1) * step
      : (elevator.floor - 1) * step;

  const containerStyles: Record<string, string> = {
    bottom: `${targetPosition}%`,
    height: `${step}%`,
    transition:
      isMoving && elevator.time !== null
        ? `bottom ${elevator.time}ms ease-in-out`
        : 'none',
  };

  return (
    <div className="elevator_container" data-testid="elevator">
      <div className={names} style={containerStyles}>
        <div className="elevator_car">
          <div className="elevator_car__roof" />
          <div className="elevator_car__body">
            <div className="elevator_car__doors">
              <div className="elevator_car__door elevator_car__door--left" />
              <div className="elevator_car__door elevator_car__door--right" />
            </div>
            <div className="elevator_car__indicator">{elevator.floor}</div>
          </div>
          <div className="elevator_car__cables">
            <div className="elevator_car__cable" />
            <div className="elevator_car__cable" />
          </div>
        </div>
      </div>
    </div>
  );
};
