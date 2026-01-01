import { Lane } from '../types';

/**
 * Determine which lanes should be active based on MARI value
 * 25% → L1 only (Dormant)
 * 50% → L1-2 (Moderate)
 * 75% → L1-3 (Aggressive)
 * 100% → All 4 lanes (Emergency)
 */
export function getActiveLanes(mari: number): string[] {
  if (mari <= 0.25) {
    return ['L1']; // Dormant
  } else if (mari <= 0.50) {
    return ['L1', 'L2']; // Moderate
  } else if (mari <= 0.75) {
    return ['L1', 'L2', 'L3']; // Aggressive
  } else {
    return ['L1', 'L2', 'L3', 'L4']; // Emergency
  }
}

/**
 * Check if a lane is active based on current MARI
 */
export function isLaneActive(laneId: string, mari: number): boolean {
  const activeLanes = getActiveLanes(mari);
  return activeLanes.includes(laneId);
}

/**
 * Get lane visibility/opacity based on MARI and lane state
 */
export function getLaneOpacity(lane: Lane, mari: number): number {
  if (!lane.delta_active) {
    return 0.3; // Locked lanes are grayed out
  }
  
  const isActive = isLaneActive(lane.id, mari);
  if (!isActive) {
    return 0.4; // Inactive lanes are muted
  }
  
  // Active lanes get full opacity, with slight variation based on MARI
  if (mari <= 0.25) return 0.6; // Dormant: muted
  if (mari <= 0.50) return 0.7; // Moderate: moderate
  if (mari <= 0.75) return 0.85; // Aggressive: high
  return 1.0; // Emergency: full
}

/**
 * Get lane color based on state
 */
export function getLaneColor(lane: Lane, mari: number): string {
  if (!lane.delta_active) {
    return '#808080'; // Gray for locked lanes
  }
  
  const isActive = isLaneActive(lane.id, mari);
  if (!isActive) {
    return '#A0A0A0'; // Light gray for inactive lanes
  }
  
  // Active lanes are blue, with intensity based on MARI
  if (mari <= 0.25) return '#87CEEB'; // Sky blue (Dormant)
  if (mari <= 0.50) return '#4682B4'; // Steel blue (Moderate)
  if (mari <= 0.75) return '#1E90FF'; // Dodger blue (Aggressive)
  return '#0000CD'; // Medium blue (Emergency)
}

