import React, { useState, useEffect } from 'react';
import { Lane, MARIState } from '../../types';
import { calculateLaneConfidence } from '../../utils/calculations';
import './LaneStatsPanel.css';

interface LaneStatsPanelProps {
  lanes: Lane[];
  mari: MARIState;
  onBlock: (laneId: string) => void;
  onUnblock: (laneId: string) => void;
}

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

  const c_l = calculateLaneConfidence(selectedLane);
  
  const formatTime = (timestamp?: number): string => {
    if (!timestamp) return 'N/A';
    const remaining = Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
    return `${remaining}s`;
  };

  return (
    <div className="lane-stats-panel">
      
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

      <div className="stats-grid">
        
        <div className="stat-item">
          <span className="stat-label">Confidence Score</span>
          <span className="stat-value" style={{ color: '#2196F3' }}>
            {c_l.toFixed(2)}%
          </span>
        </div>
        
        <div className="stat-item">
          <span className="stat-label">MARI Impact</span>
          <span className="stat-value">{mari.value.toFixed(2)}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Status</span>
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
             <span className="stat-label">Detour</span>
             <span className="stat-value">{selectedLane.detourDistance.toFixed(2)} km</span>
          </div>
        )}

        <div className="stat-item">
          <span className="stat-label">Traversals (S / F)</span>
          <span className="stat-value">
            {selectedLane.n_s} <span style={{color:'#ccc', fontSize:'14px'}}>/</span> {selectedLane.n_f}
          </span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Penalties (Fail / Auth)</span>
          <span className="stat-value">
            {selectedLane.p_fail.toFixed(1)} / {selectedLane.p_auth.toFixed(1)}
          </span>
        </div>
      </div>
      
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