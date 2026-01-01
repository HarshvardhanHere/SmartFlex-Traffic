
import React, { useState } from 'react';
import { AppState } from '../../types';
import { RouteVisualization } from '../GodMode/RouteVisualization';
import { LaneStatsPanel } from '../UserMode/LaneStatsPanel'; // Importing from UserMode
import { updateLane } from '../../utils/dataManager';
import { calculateLaneConfidence } from '../../utils/calculations';
import './AuthorityModeScreen.css';

interface AuthorityModeScreenProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
  onBack: () => void;
}

export const AuthorityModeScreen: React.FC<AuthorityModeScreenProps> = ({
  state,
  onStateChange,
  onBack
}) => {
  // We keep this state only to highlight the lane on the map when clicked
  const [highlightedLaneId, setHighlightedLaneId] = useState<string>('');

  const handleBlockLane = (laneId: string) => {
    const lane = state.lanes.find(l => l.id === laneId);
    if (!lane) return;

    const currentC_L = calculateLaneConfidence(lane);
    
    // On Lane Block: P_auth = C_L(current) → Forces C_L to 0
    const updatedLane = {
      ...lane,
      authorityBlocked: true,
      authorityBlockedAt: Date.now(),
      preBlockConfidence: currentC_L,
      p_auth: currentC_L, // This will force C_L to 0
      delta_active: false
    };

    const newState = updateLane(state, laneId, () => updatedLane);
    onStateChange(newState);
  };

  const handleUnblockLane = (laneId: string) => {
    const lane = state.lanes.find(l => l.id === laneId);
    if (!lane) return;

    // On Lane Unblock: P_auth = 0 → Score resumes from pre-ban value
    const updatedLane = {
      ...lane,
      authorityBlocked: false,
      authorityBlockedAt: undefined,
      p_auth: 0,
      delta_active: true,
    };

    const newState = updateLane(state, laneId, () => updatedLane);
    onStateChange(newState);
  };

  return (
    <div className="authority-mode-screen">
      <div className="authority-mode-header">
        <button className="back-button" onClick={onBack}>
          ← Back to God Mode
        </button>
        <h1>Authority Mode</h1>
        <div className="mari-display">
          MARI Score: <strong>{state.mari.value.toFixed(2)}</strong>
        </div>
      </div>

      <div className="authority-mode-content">
        {/* Left Side: Map */}
        <div className="authority-visualization">
          <RouteVisualization
            mari={state.mari}
            lanes={state.lanes}
            onLaneClick={setHighlightedLaneId} // Clicking map updates visual selection
          />
        </div>

        {/* Right Side: Shared Stats Panel */}
        <div className="authority-panel-container">
           <LaneStatsPanel
             lanes={state.lanes}
             mari={state.mari}
             onBlock={handleBlockLane}
             onUnblock={handleUnblockLane}
           />
        </div>
      </div>
    </div>
  );
};