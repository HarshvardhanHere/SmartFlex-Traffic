import React from 'react';
import { LoadingBar } from '../shared/LoadingBar';
import './TravelSimulation.css';

interface TravelSimulationProps {
  laneId: string;
  onComplete: () => void;
}

export const TravelSimulation: React.FC<TravelSimulationProps> = ({ laneId, onComplete }) => {
  return (
    <div className="travel-simulation-overlay">
      <LoadingBar
        message={`Travelling on ${laneId}`}
        duration={5000} // 5 seconds
        onComplete={onComplete}
      />
    </div>
  );
};


