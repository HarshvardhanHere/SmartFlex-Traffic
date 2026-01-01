import React from 'react';
import { VehicleTier } from '../../types';
import './VehicleTierSelector.css';

interface VehicleTierSelectorProps {
  selectedTier?: VehicleTier;
  onSelect: (tier: VehicleTier) => void;
}

const TIER_DESCRIPTIONS: Record<VehicleTier, string> = {
  1: 'Two-wheelers, three-wheelers, hatchbacks',
  2: 'Sedans and similar',
  3: 'SUVs, large sedans, small trucks',
  4: 'Large trucks, trolleys',
  5: 'Emergency vehicles'
};

export const VehicleTierSelector: React.FC<VehicleTierSelectorProps> = ({
  selectedTier,
  onSelect
}) => {
  return (
    <div className="vehicle-tier-selector">
      <h3>Select Your Vehicle Tier</h3>
      <div className="tier-options">
        {([1, 2, 3, 4, 5] as VehicleTier[]).map(tier => (
          <label key={tier} className="tier-option">
            <input
              type="radio"
              name="vehicleTier"
              value={tier}
              checked={selectedTier === tier}
              onChange={() => onSelect(tier)}
            />
            <div className="tier-info">
              <div className="tier-number">Tier {tier}</div>
              <div className="tier-description">{TIER_DESCRIPTIONS[tier]}</div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
};


