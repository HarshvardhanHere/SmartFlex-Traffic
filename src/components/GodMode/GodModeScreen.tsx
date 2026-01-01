import React, { useState } from 'react';
import { AppState, MARIState } from '../../types';
import { RouteVisualization } from './RouteVisualization';
import { MARISlider } from './MARISlider';
import { Popup } from '../shared/Popup';
import { WhitepaperModal } from './WhitepaperModal'; // Import the new modal
import { calculateMARI, getMARIState } from '../../utils/calculations';
import './GodModeScreen.css';

interface GodModeScreenProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
  onNavigateToAuthority: () => void;
  onNavigateToUser: () => void;
}

export const GodModeScreen: React.FC<GodModeScreenProps> = ({
  state,
  onStateChange,
  onNavigateToAuthority,
  onNavigateToUser
}) => {
  const [showUserModePopup, setShowUserModePopup] = useState(false);
  const [isWhitepaperOpen, setIsWhitepaperOpen] = useState(false); // State for Whitepaper
  const [lastMARIValue, setLastMARIValue] = useState(state.mari.scrollPosition);

  const handleMARIChange = (newValue: number) => {
    const newMARI = calculateMARI(newValue);
    const newMARIState: MARIState = {
      value: newMARI,
      scrollPosition: newValue,
      state: getMARIState(newMARI)
    };

    const newState: AppState = {
      ...state,
      mari: newMARIState,
      lastMARIIncrement: Date.now()
    };

    onStateChange(newState);
    setLastMARIValue(newValue);

    // Show popup when crossing thresholds (25%, 50%, 75%)
    if ((lastMARIValue < 25 && newValue >= 25) || 
        (lastMARIValue < 50 && newValue >= 50) || 
        (lastMARIValue < 75 && newValue >= 75)) {
      setShowUserModePopup(true);
    }
  };

  const handlePopupYes = () => {
    setShowUserModePopup(false);
    onNavigateToUser();
  };

  const handlePopupNo = () => {
    setShowUserModePopup(false);
    // User wants to continue increasing traffic
  };

  return (
    <div className="god-mode-screen">
      <div className="god-mode-header">
        <h1>God Mode - Main Artery Visualization</h1>
        
        <div className="header-actions">
          {/* New System Architecture Button */}
          <button 
            className="whitepaper-button"
            onClick={() => setIsWhitepaperOpen(true)}
          >
            📜 System Architecture
          </button>
          
          <button className="authority-mode-button" onClick={onNavigateToAuthority}>
            Authority Mode
          </button>
        </div>
      </div>

      <div className="god-mode-content">
        <div className="god-mode-map-container">
          <RouteVisualization 
            mari={state.mari} 
            lanes={state.lanes}
          />
        </div>
        
        <div className="god-mode-slider-container">
          <MARISlider
            currentValue={state.mari.scrollPosition}
            onValueChange={handleMARIChange}
          />
        </div>
      </div>

      {/* Traffic Alert Popup */}
      {showUserModePopup && (
        <Popup
          title="Traffic Alert"
          message="Traffic has increased on the main route, want to de-route? (User Mode)"
          options={[
            {
              label: 'Yes',
              onClick: handlePopupYes,
              variant: 'primary'
            },
            {
              label: 'No, more traffic needs to be increased',
              onClick: handlePopupNo,
              variant: 'secondary'
            }
          ]}
          onClose={handlePopupNo}
        />
      )}

      {/* System Architecture Whitepaper Modal */}
      <WhitepaperModal 
        isOpen={isWhitepaperOpen} 
        onClose={() => setIsWhitepaperOpen(false)} 
      />
    </div>
  );
};