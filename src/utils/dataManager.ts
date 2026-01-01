import { AppState, Lane, SeedData, TraversalEvent, VehicleTier } from '../types';
import seedData from '../data/seedData.json';
import { calculateC_trav, calculateP_fail, calculateLaneConfidence, shouldActivateKillSwitch } from './calculations';

const STORAGE_KEY = 'trafficRouteMVPState';

/**
 * Generate realistic traversal events for a lane based on seed data
 */
function generateTraversalEvents(lane: Lane): TraversalEvent[] {
  const events: TraversalEvent[] = [];
  const now = Date.now();
  const twelveHoursAgo = now - (12 * 60 * 60 * 1000);
  
  // Vehicle tier distribution: 65% Tier 1, 25% Tier 2, 8% Tier 3, 2% Tier 4
  const tierDistribution: { tier: VehicleTier; probability: number }[] = [
    { tier: 1, probability: 0.65 },
    { tier: 2, probability: 0.25 },
    { tier: 3, probability: 0.08 },
    { tier: 4, probability: 0.02 }
  ];
  
  // Peak hours: 8-10 AM and 6-8 PM (in 12-hour window, these are at start and end)
  const peakStart1 = twelveHoursAgo + (8 * 60 * 60 * 1000); // 8 AM
  const peakEnd1 = twelveHoursAgo + (10 * 60 * 60 * 1000); // 10 AM
  const peakStart2 = now - (2 * 60 * 60 * 1000); // 6 PM (2 hours before now)
  const peakEnd2 = now; // 8 PM (now)
  
  // Generate successful traversals
  for (let i = 0; i < lane.n_s; i++) {
    // Determine if this is during peak hours (higher probability)
    const random = Math.random();
    let timestamp: number;
    
    if (random < 0.4) {
      // 40% during first peak (8-10 AM)
      timestamp = peakStart1 + Math.random() * (peakEnd1 - peakStart1);
    } else if (random < 0.7) {
      // 30% during second peak (6-8 PM)
      timestamp = peakStart2 + Math.random() * (peakEnd2 - peakStart2);
    } else {
      // 30% distributed across rest of day
      timestamp = twelveHoursAgo + Math.random() * (now - twelveHoursAgo);
    }
    
    // Select vehicle tier based on distribution
    const tierRandom = Math.random();
    let cumulative = 0;
    let selectedTier: VehicleTier = 1;
    for (const dist of tierDistribution) {
      cumulative += dist.probability;
      if (tierRandom <= cumulative) {
        selectedTier = dist.tier;
        break;
      }
    }
    
    events.push({
      timestamp,
      vehicleTier: selectedTier,
      success: true
    });
  }
  
  // Generate failure events
  const failureTypes: Array<{ type: 'normal' | 'u-turn' | 'standstill' | 'abandonment'; severity: number }> = [
    { type: 'normal', severity: 1.0 },
    { type: 'u-turn', severity: 1.5 },
    { type: 'standstill', severity: 2.0 },
    { type: 'abandonment', severity: 0.5 }
  ];
  
  for (let i = 0; i < lane.n_f; i++) {
    const timestamp = twelveHoursAgo + Math.random() * (now - twelveHoursAgo);
    const failureType = failureTypes[Math.floor(Math.random() * failureTypes.length)];
    
    // Select vehicle tier (same distribution)
    const tierRandom = Math.random();
    let cumulative = 0;
    let selectedTier: VehicleTier = 1;
    for (const dist of tierDistribution) {
      cumulative += dist.probability;
      if (tierRandom <= cumulative) {
        selectedTier = dist.tier;
        break;
      }
    }
    
    events.push({
      timestamp,
      vehicleTier: selectedTier,
      success: false,
      severity: failureType.severity,
      type: failureType.type
    });
  }
  
  // Sort by timestamp
  events.sort((a, b) => a.timestamp - b.timestamp);
  
  return events;
}

/**
 * Initialize lanes with traversal events and calculated values
 */
function initializeLanes(seedData: SeedData): Lane[] {
  return seedData.lanes.map(lane => {
    const traversals = generateTraversalEvents(lane);
    const c_trav = calculateC_trav(lane.n_s);
    const p_fail = calculateP_fail(traversals);
    
    return {
      ...lane,
      traversals,
      c_trav,
      p_fail,
      detourDistance: Math.sqrt(lane.totalDistance) // Ensure detour distance is calculated
    };
  });
}

/**
 * Load initial data from localStorage or seed data
 */
export function loadInitialData(): AppState {
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (stored) {
    try {
      const state = JSON.parse(stored);
      // Ensure all lanes have calculated values
      state.lanes = state.lanes.map((lane: Lane) => ({
        ...lane,
        c_trav: calculateC_trav(lane.n_s),
        p_fail: calculateP_fail(lane.traversals || [])
      }));
      return state;
    } catch (e) {
      console.error('Error loading stored data:', e);
    }
  }
  
  // Initialize from seed data
  const lanes = initializeLanes(seedData as SeedData);
  
  const initialState: AppState = {
    mari: {
      value: 0.25,
      scrollPosition: 25,
      state: 'Dormant'
    },
    lanes,
    currentScreen: 'god',
    isTraveling: false
  };
  
  saveState(initialState);
  return initialState;
}

/**
 * Save state to localStorage
 */
export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Error saving state:', e);
  }
}

/**
 * Update lane in state
 */
export function updateLane(state: AppState, laneId: string, updater: (lane: Lane) => Lane): AppState {
  const updatedLanes = state.lanes.map(lane => 
    lane.id === laneId ? updater(lane) : lane
  );
  
  const newState = {
    ...state,
    lanes: updatedLanes
  };
  
  saveState(newState);
  return newState;
}

/**
 * Check and apply kill switch if needed
 */
export function checkKillSwitch(lane: Lane): Lane {
  const c_l = calculateLaneConfidence(lane);
  
  if (shouldActivateKillSwitch(c_l) && lane.delta_active) {
    // Activate kill switch: lock for 15 minutes (accelerated: 15 seconds)
    const cooldownMs = 15 * 1000; // 15 seconds in accelerated time
    return {
      ...lane,
      delta_active: false,
      lockCooldownUntil: Date.now() + cooldownMs
    };
  }
  
  // Check if cooldown has expired
  if (!lane.delta_active && lane.lockCooldownUntil && Date.now() >= lane.lockCooldownUntil) {
    return {
      ...lane,
      delta_active: true,
      lockCooldownUntil: undefined
    };
  }
  
  return lane;
}

