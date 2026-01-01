import React from 'react';
import { Lane, VehicleTier } from '../../types';
import { calculateLaneConfidence, calculateCRU, getEvidenceCount } from '../../utils/calculations';
import { isLaneActive } from '../../utils/laneSuggestivity';
import './LaneCard.css';

interface LaneCardProps {
  lane: Lane;
  mari: number;
  vehicleTier?: VehicleTier;
  onSelect: () => void;
}

// --- NEW HELPER COMPONENT FOR TOOLTIPS ---
const InfoTooltip: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div className="info-icon-inline">
    <span className="info-icon-text">i</span>
    <div className="tooltip-popup">
      <div className="tooltip-head">{title}</div>
      <div className="tooltip-body">{desc}</div>
    </div>
  </div>
);

export const LaneCard: React.FC<LaneCardProps> = ({
  lane,
  mari,
  vehicleTier,
  onSelect
}) => {
  const c_l = calculateLaneConfidence(lane);
  const cru = calculateCRU(lane, mari);
  const isActive = isLaneActive(lane.id, mari);
  
  const isDisabled = !lane.delta_active; 
  const showLowConfidenceWarning = c_l < 10;
  
  const evidenceCount = vehicleTier ? getEvidenceCount(lane, vehicleTier, 30) : 0;
  
  const getTierName = (tier: VehicleTier): string => {
    const names: Record<VehicleTier, string> = {
      1: 'Two-wheelers',
      2: 'Sedans',
      3: 'SUVs',
      4: 'Trucks',
      5: 'Emergency'
    };
    return names[tier] || `Tier ${tier}`;
  };

  return (
    <div 
      className={`lane-card ${isDisabled ? 'disabled' : ''} ${!lane.delta_active ? 'locked' : ''}`}
      onClick={!isDisabled ? onSelect : undefined}
    >
      <div className="lane-card-header">
        <h3>{lane.name}</h3>
        {!lane.delta_active && (
          <span className="locked-badge">LOCKED</span>
        )}
        {!isActive && (
          <span className="inactive-badge">Not Available</span>
        )}
      </div>
      
      <div className="lane-card-content">
        <div className="lane-metric">
          <div className="detail-label-group">
            <span className="metric-label">Confidence Score:</span>
            <InfoTooltip title="Confidence Score" desc="Calculated based on recent successful trips vs. failures. If this drops below 45%, the lane locks." />
          </div>
          <span className="metric-value">{c_l.toFixed(1)}%</span>
        </div>
        
        <div className="lane-metric">
          <div className="detail-label-group">
            <span className="metric-label">Detour Distance:</span>
            <InfoTooltip title="Detour Distance" desc="The extra distance added to your trip. Shorter detours are prioritized." />
          </div>
          <span className="metric-value">{lane.detourDistance.toFixed(2)} km</span>
        </div>
        
        <div className="lane-metric">
          <div className="detail-label-group">
             <span className="metric-label">Incentives (CRU):</span>
             <InfoTooltip title="CRU Rewards" desc="Crypto-credits earned for taking this route to relieve main road congestion." />
          </div>
          <span className="metric-value">{cru.toFixed(2)} CRU</span>
        </div>
        
        <div className="lane-metric">
          <div className="detail-label-group">
             <span className="metric-label">Suggested Vehicle Tiers:</span>
             <InfoTooltip title="Vehicle Suitability" desc="Routes are filtered based on road width and condition suitable for your vehicle type." />
          </div>
          <span className="metric-value">
            {lane.suggestedVehicleTiers.map(t => getTierName(t)).join(', ')}
          </span>
        </div>
        
        <div className="lane-metric">
          <div className="detail-label-group">
             <span className="metric-label">Total Vehicles Traveled:</span>
             <InfoTooltip title="Traffic History" desc="The total number of verified trips recorded on this lane." />
          </div>
          <span className="metric-value">{lane.n_s + lane.n_f}</span>
        </div>
        
        {vehicleTier && (
          <div className="lane-metric evidence">
            <div className="detail-label-group">
              <span className="metric-label">Evidence:</span>
              <InfoTooltip title="Recent Proof" desc="Real-time count of vehicles similar to yours that passed safely in the last 30 mins." />
            </div>
            <span className="metric-value">
              {evidenceCount} vehicles of your tier have passed in the last 30 minutes
            </span>
          </div>
        )}
      </div>
      
      {isDisabled && <div className="lane-disabled-message">Lane is currently locked (kill switch activated)</div>}
      {!isDisabled && showLowConfidenceWarning && <div className="lane-warning-message">⚠️ Confidence score too low, better to avoid</div>}
      {!isDisabled && !showLowConfidenceWarning && <div className="lane-good-message">✓ Good to go</div>}
      {!isDisabled && <button className="select-lane-button">Select This Route</button>}
    </div>
  );
};