import React, { useState, useEffect } from 'react';
import { AppState, VehicleTier } from '../../types';
import { VehicleTierSelector } from './VehicleTierSelector';
// We don't need LaneCard anymore
import { TravelSimulation } from './TravelSimulation';
import { Popup } from '../shared/Popup';
import { RouteVisualization } from '../GodMode/RouteVisualization';
import { updateLane, checkKillSwitch } from '../../utils/dataManager';
import { updateConfidenceOnYes, updateConfidenceOnNo, updateConfidenceOnUTurn, calculateLaneConfidence } from '../../utils/calculations';
import './UserModeScreen.css';
import './LaneStatsPanel.css'; // Importing your new styles

interface UserModeScreenProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
  onBack: () => void;
}

export const UserModeScreen: React.FC<UserModeScreenProps> = ({
  state,
  onStateChange,
  onBack
}) => {
  const [selectedTier, setSelectedTier] = useState<VehicleTier | undefined>(state.selectedVehicleTier);
  const [isTraveling, setIsTraveling] = useState(false);
  const [activeLaneId, setActiveLaneId] = useState<string | undefined>(); // The lane currently being traveled
  const [focusedLaneId, setFocusedLaneId] = useState<string>(state.lanes[0]?.id || ''); // The lane selected in dropdown
  const [showFeedbackPopup, setShowFeedbackPopup] = useState(false);
  const [showPostFeedbackPopup, setShowPostFeedbackPopup] = useState(false);
  const [uTurnCount, setUTurnCount] = useState(0);

  // Initialize focused lane
  useEffect(() => {
    if (state.lanes.length > 0 && !focusedLaneId) {
      setFocusedLaneId(state.lanes[0].id);
    }
  }, [state.lanes, focusedLaneId]);

  const handleTierSelect = (tier: VehicleTier) => {
    setSelectedTier(tier);
    const newState: AppState = {
      ...state,
      selectedVehicleTier: tier
    };
    onStateChange(newState);
  };

  const handleStartJourney = () => {
    if (!selectedTier) {
      alert('Please select your vehicle tier first');
      return;
    }
    if (!focusedLaneId) return;

    setActiveLaneId(focusedLaneId);
    setIsTraveling(true);
  };

  const handleTravelComplete = () => {
    setIsTraveling(false);
    setShowFeedbackPopup(true);
  };

  const handleFeedback = (feedback: 'yes' | 'no' | 'u-turn') => {
    if (!activeLaneId || !selectedTier) return;

    let updatedLane = state.lanes.find(l => l.id === activeLaneId);
    if (!updatedLane) return;

    // Update confidence based on feedback
    if (feedback === 'yes') {
      updatedLane = updateConfidenceOnYes(updatedLane);
    } else if (feedback === 'no') {
      updatedLane = updateConfidenceOnNo(updatedLane);
      updatedLane.traversals[updatedLane.traversals.length - 1].vehicleTier = selectedTier;
    } else if (feedback === 'u-turn') {
      updatedLane = updateConfidenceOnUTurn(updatedLane, selectedTier);
      const newUTurnCount = uTurnCount + 1;
      setUTurnCount(newUTurnCount);

      // Simulate corroboration check
      if (newUTurnCount >= 3) {
        updatedLane = {
          ...updatedLane,
          delta_active: false,
          lockCooldownUntil: Date.now() + (60 * 1000)
        };
      }
    }

    updatedLane = checkKillSwitch(updatedLane);
    const newState = updateLane(state, activeLaneId, () => updatedLane!);
    onStateChange(newState);

    setShowFeedbackPopup(false);
    setShowPostFeedbackPopup(true);
  };

  const handlePostFeedbackAction = (action: 'try-again' | 'go-to-god') => {
    setShowPostFeedbackPopup(false);
    setActiveLaneId(undefined);
    if (action === 'go-to-god') {
      onBack();
    }
  };

  // Helper to get currently focused lane data
  const selectedLaneData = state.lanes.find(l => l.id === focusedLaneId);
  const confidence = selectedLaneData ? calculateLaneConfidence(selectedLaneData) : 0;

  return (
    <div className="user-mode-screen">
      <div className="user-mode-header">
        <button className="back-button" onClick={onBack}>
          ← Back to God Mode
        </button>
        <h1>User Mode - Route Selection</h1>
        <div className="mari-display">
          MARI Score: <strong>{state.mari.value.toFixed(2)}</strong>
        </div>
      </div>

      <div className="user-mode-content">
        {/* LEFT SIDE: MAP */}
        <div className="user-mode-map-container">
          <RouteVisualization 
            mari={state.mari} 
            lanes={state.lanes}
            onLaneClick={setFocusedLaneId} // Allow clicking map to select lane
          />
        </div>

        {/* RIGHT SIDE: CONTROLS */}
        <div className="user-mode-right-panel">
          
          {/* 1. Vehicle Tier Selector */}
          <div className="user-mode-tier-selector-container">
            {!selectedTier ? (
              <VehicleTierSelector
                selectedTier={selectedTier}
                onSelect={handleTierSelect}
              />
            ) : (
              <div className="selected-tier-info">
                <h3>Selected Vehicle Tier: {selectedTier}</h3>
                <button 
                  className="change-tier-button"
                  onClick={() => setSelectedTier(undefined)}
                >
                  Change Tier
                </button>
              </div>
            )}
          </div>

          {/* 2. Route Inspector (Replaces the List of Cards) */}
          <div className="routes-list-container">
            <div className="lane-stats-panel">
              
              {/* Dropdown Selector */}
              <div className="lane-select-container">
                <label className="lane-select-label">Select Route to Travel</label>
                <select 
                  className="lane-select-dropdown"
                  value={focusedLaneId}
                  onChange={(e) => setFocusedLaneId(e.target.value)}
                >
                  {state.lanes.map(lane => (
                    <option key={lane.id} value={lane.id}>
                      {lane.name} — {lane.delta_active ? 'Active' : 'Locked'} ({calculateLaneConfidence(lane).toFixed(0)}%)
                    </option>
                  ))}
                </select>
              </div>

              {/* Stats Grid */}
              {selectedLaneData && (
                <>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <span className="stat-label">Confidence</span>
                      <span className="stat-value" style={{ color: '#2196F3' }}>
                        {confidence.toFixed(1)}%
                      </span>
                    </div>
                    
                    <div className="stat-item">
                      <span className="stat-label">Detour</span>
                      <span className="stat-value">
                        {selectedLaneData.detourDistance.toFixed(2)} km
                      </span>
                    </div>

                    <div className="stat-item">
                      <span className="stat-label">Incentives</span>
                      <span className="stat-value" style={{ color: '#4CAF50' }}>
                        {(selectedLaneData.detourDistance * 2.5).toFixed(2)} CRU
                      </span>
                    </div>

                    <div className="stat-item">
                      <span className="stat-label">Traffic History</span>
                      <span className="stat-value">
                        {selectedLaneData.n_s + selectedLaneData.n_f} Vehicles
                      </span>
                    </div>
                  </div>

                  {/* Travel Button */}
                  <div className="lane-actions">
                    {selectedLaneData.delta_active ? (
                      <button 
                        className="unblock-button" // Reusing your green button style
                        onClick={handleStartJourney}
                        disabled={!selectedTier}
                        style={{ width: '100%', marginTop: '10px' }}
                      >
                        Start Journey on {selectedLaneData.name}
                      </button>
                    ) : (
                      <button 
                        className="block-button" // Reusing your red button style
                        disabled
                        style={{ width: '100%', opacity: 0.6, cursor: 'not-allowed' }}
                      >
                        Route Locked
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Popups & Simulation Overlay */}
      {isTraveling && activeLaneId && (
        <TravelSimulation
          laneId={activeLaneId}
          onComplete={handleTravelComplete}
        />
      )}

      {showFeedbackPopup && (
        <Popup
          title="Route Feedback"
          message="Was the lane suggested traversable?"
          options={[
            { label: 'Yes', onClick: () => handleFeedback('yes'), variant: 'primary' },
            { label: 'No', onClick: () => handleFeedback('no'), variant: 'danger' },
            { label: 'Took U-turn', onClick: () => handleFeedback('u-turn'), variant: 'secondary' }
          ]}
        />
      )}

      {showPostFeedbackPopup && (
        <Popup
          title="Feedback Recorded"
          message="Your feedback has been recorded and lane confidence has been updated."
          options={[
            { label: 'Try Again', onClick: () => handlePostFeedbackAction('try-again'), variant: 'primary' },
            { label: 'Go to God Mode', onClick: () => handlePostFeedbackAction('go-to-god'), variant: 'secondary' }
          ]}
        />
      )}
    </div>
  );
};