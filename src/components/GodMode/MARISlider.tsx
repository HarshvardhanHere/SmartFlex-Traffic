import React from 'react';
import './MARISlider.css';

interface MARISliderProps {
  currentValue: number; // 0-100
  onValueChange: (newValue: number) => void;
}

export const MARISlider: React.FC<MARISliderProps> = ({ 
  currentValue, 
  onValueChange 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onValueChange(newValue);
  };

  const getStateFromValue = (value: number): string => {
    if (value <= 25) return 'Dormant';
    if (value <= 50) return 'Moderate';
    if (value <= 75) return 'Aggressive';
    return 'Emergency';
  };

  return (
    <div className="mari-slider-container">
      <div className="mari-slider-header">
        <h3>Traffic Stress Control (MARI)</h3>
        <div className="mari-current-value">{currentValue.toFixed(0)}%</div>
      </div>
      
      <div className="mari-slider-wrapper">
        <input
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={currentValue}
          onChange={handleChange}
          className="mari-slider"
        />
        <div className="mari-slider-labels">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>
      
      <div className="mari-state-display">
        <div className="mari-state-label">Current State:</div>
        <div className="mari-state-value">{getStateFromValue(currentValue)}</div>
      </div>
      
      <div className="mari-state-descriptions">
        <div className={`state-desc ${currentValue <= 25 ? 'active' : ''}`}>
          <strong>Dormant (0-25%)</strong>: Low traffic, minimal routing
        </div>
        <div className={`state-desc ${currentValue > 25 && currentValue <= 50 ? 'active' : ''}`}>
          <strong>Moderate (25-50%)</strong>: Moderate traffic, some alternatives
        </div>
        <div className={`state-desc ${currentValue > 50 && currentValue <= 75 ? 'active' : ''}`}>
          <strong>Aggressive (50-75%)</strong>: High traffic, multiple routes active
        </div>
        <div className={`state-desc ${currentValue > 75 ? 'active' : ''}`}>
          <strong>Emergency (75-100%)</strong>: Maximum routing, all lanes active
        </div>
      </div>
    </div>
  );
};


