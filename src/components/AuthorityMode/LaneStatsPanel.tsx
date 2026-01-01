import React, { useState, useEffect } from 'react';
import { Lane, MARIState } from '../../types';
import { calculateLaneConfidence } from '../../utils/calculations';
import '../UserMode/LaneStatsPanel.css';

interface LaneStatsPanelProps {
  lanes: Lane[];
  mari: MARIState;
  onBlock: (laneId: string) => void;
  onUnblock: (laneId: string) => void;
}

// --- NEW HELPER COMPONENT FOR TOOLTIPS ---
const InfoTooltip: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div className="info-icon-wrapper">
    <span className="info-icon">i</span>
    <div className="tooltip-card">
      <div className="tooltip-header">{title}</div>
      <div className="tooltip-desc">{desc}</div>
    </div>
  </div>
);

export const LaneStatsPanel: React.FC<LaneStatsPanelProps> = ({
  lanes,
  mari,
  onBlock,
  onUnblock
}) => {
  const [selectedLaneId, setSelectedLaneId] = useState<string>('');

  useEffect(() => {
    if (lanes && lanes.length > 0 && !selectedLaneId) {
      setSelectedLaneId(lanes[0].id);
    }
  }, [lanes, selectedLaneId]);

  // --- SAFETY GUARD START ---
  if (!lanes || lanes.length === 0) {
    return (
      <div className="lane-stats-panel">
        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
          Waiting for lane data...
        </div>
      </div>
    );
  }

  const selectedLane = lanes.find(l => l.id === selectedLaneId) || lanes[0];

  if (!selectedLane) {
    return (
        <div className="lane-stats-panel">
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            Loading lane details...
          </div>
        </div>
      );
  }
  // --- SAFETY GUARD END ---

  const c_l = calculateLaneConfidence(selectedLane);
  
  const formatTime = (timestamp?: number): string => {
    if (!timestamp) return 'N/A';
    const remaining = Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
    return `${remaining}s`;
  };

  return (
    <div className="lane-stats-panel">
      
      {/* Dropdown Selector */}
      <div className="lane-select-container">
        <label className="lane-select-label">Select Route to Inspect</label>
        <select 
          className="lane-select-dropdown"
          value={selectedLane.id}
          onChange={(e) => setSelectedLaneId(e.target.value)}
        >
          {lanes.map(lane => (
            <option key={lane.id} value={lane.id}>
              {lane.name} — {lane.delta_active ? 'Active' : 'Locked'} ({calculateLaneConfidence(lane).toFixed(0)}%)
            </option>
          ))}
        </select>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        
        {/* Row 1 */}
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">Confidence Score</span>
            <InfoTooltip 
              title="C_L = Base + History - Penalties" 
              desc="The overall trust rating. If this drops below 45%, the Kill Switch activates immediately." 
            />
          </div>
          <span className="stat-value" style={{ color: '#2196F3' }}>
            {c_l.toFixed(2)}%
          </span>
        </div>
        
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">MARI Impact</span>
            <InfoTooltip 
              title="Multiplier = Scroll %" 
              desc="Measures congestion on the main highway. Higher MARI increases the rewards (CRU) for taking detours." 
            />
          </div>
          <span className="stat-value">{mari.value.toFixed(2)}</span>
        </div>

        {/* Row 2 */}
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">Status</span>
            <InfoTooltip 
              title="State = Active | Locked" 
              desc="A lane locks automatically if Confidence < 45% or manually by Authority." 
            />
          </div>
          <span className={`stat-value ${selectedLane.delta_active ? 'active' : 'locked'}`}>
            {selectedLane.delta_active ? 'OPEN' : 'LOCKED'}
          </span>
        </div>

        {!selectedLane.delta_active && selectedLane.lockCooldownUntil ? (
          <div className="stat-item">
            <span className="stat-label">Reopening In</span>
            <span className="stat-value cooldown">
              {formatTime(selectedLane.lockCooldownUntil)}
            </span>
          </div>
        ) : (
          <div className="stat-item">
             <div className="stat-header">
               <span className="stat-label">Detour</span>
               <InfoTooltip 
                  title="D = √(Total Distance)" 
                  desc="The extra effort required. Shorter detours are preferred by the algorithm." 
               />
             </div>
             <span className="stat-value">{selectedLane.detourDistance.toFixed(2)} km</span>
          </div>
        )}

        {/* Row 3 */}
        <div className="stat-item">
          <div className="stat-header">
             <span className="stat-label">Traversals (Success / Fail)</span>
             <InfoTooltip 
                title="History Bonus vs. Risk" 
                desc="Successful trips add small bonuses (capped at 20). Failures trigger massive penalties." 
             />
          </div>
          <span className="stat-value">
            {selectedLane.n_s} <span style={{color:'#ccc', fontSize:'14px'}}>/</span> {selectedLane.n_f}
          </span>
        </div>

        <div className="stat-item">
          <div className="stat-header">
             <span className="stat-label">Penalties</span>
             <InfoTooltip 
                title="P = (Failures × 15) + Auth" 
                desc="Points subtracted from Confidence. A single U-turn or failure hurts the score significantly." 
             />
          </div>
          <span className="stat-value">
            {selectedLane.p_fail.toFixed(1)} / {selectedLane.p_auth.toFixed(1)}
          </span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="lane-actions">
        {selectedLane.authorityBlocked ? (
          <button 
            className="unblock-button" 
            onClick={() => onUnblock(selectedLane.id)}
          >
            Unblock {selectedLane.name}
          </button>
        ) : (
          <button 
            className="block-button" 
            onClick={() => onBlock(selectedLane.id)}
          >
            Block {selectedLane.name}
          </button>
        )}
      </div>
    </div>
  );
};