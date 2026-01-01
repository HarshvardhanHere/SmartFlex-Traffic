import React from 'react';
import './MARIScrollControl.css';

interface MARIScrollControlProps {
  currentPosition: number; // 25, 50, 75, 100
  onIncrement: (newPosition: number) => void;
}

export const MARIScrollControl: React.FC<MARIScrollControlProps> = ({ 
  currentPosition, 
  onIncrement 
}) => {
  const positions = [25, 50, 75, 100];
  const currentIndex = positions.indexOf(currentPosition);
  
  const handleIncrement = () => {
    if (currentIndex < positions.length - 1) {
      onIncrement(positions[currentIndex + 1]);
    }
  };
  
  return (
    <div className="mari-scroll-control">
      <div className="mari-scroll-label">Increase Traffic Stress (MARI)</div>
      <div className="mari-scroll-steps">
        {positions.map((pos, index) => (
          <div
            key={pos}
            className={`mari-step ${index <= currentIndex ? 'active' : ''} ${index === currentIndex ? 'current' : ''}`}
            onClick={() => index <= currentIndex && onIncrement(pos)}
          >
            <div className="mari-step-indicator">{pos}%</div>
            <div className="mari-step-label">
              {pos === 25 && 'Dormant'}
              {pos === 50 && 'Moderate'}
              {pos === 75 && 'Aggressive'}
              {pos === 100 && 'Emergency'}
            </div>
          </div>
        ))}
      </div>
      {currentIndex < positions.length - 1 && (
        <button 
          className="mari-increment-button"
          onClick={handleIncrement}
        >
          Increment to {positions[currentIndex + 1]}%
        </button>
      )}
    </div>
  );
};


