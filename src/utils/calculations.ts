import { Lane, TraversalEvent, VehicleTier } from '../types';

const K_S = 5; // Constant for C_trav calculation
const C_CAP = 90; // Hard cap for confidence
const P_BASE = 5; // Base penalty value
const CRU_BASE_RATE = 10; // Base rate for CRU calculation
const KILL_SWITCH_THRESHOLD = 55; // C_L threshold for kill switch
const USABILITY_THRESHOLD_SHOW = 10; // Show lane at C_L >= 10%

/**
 * Calculate MARI value from scroll position
 */
export function calculateMARI(scrollPosition: number): number {
  // Map 25%, 50%, 75%, 100% to 0.25, 0.50, 0.75, 1.0
  return scrollPosition / 100;
}

/**
 * Get MARI state name from value
 */
export function getMARIState(mari: number): 'Dormant' | 'Moderate' | 'Aggressive' | 'Emergency' {
  if (mari <= 0.25) return 'Dormant';
  if (mari <= 0.50) return 'Moderate';
  if (mari <= 0.75) return 'Aggressive';
  return 'Emergency';
}

/**
 * Calculate C_trav using harmonic sum: Σ(k_s/i) for i=1 to N_s
 */
export function calculateC_trav(n_s: number): number {
  let sum = 0;
  for (let i = 1; i <= n_s; i++) {
    sum += K_S / i;
  }
  return sum;
}

/**
 * Calculate P_fail: Σ(P_base × D_severity) with multipliers
 * Only counts recent failures (last 24 hours) to prevent excessive penalty accumulation
 */
export function calculateP_fail(traversals: TraversalEvent[]): number {
  const now = Date.now();
  const twentyFourHoursAgo = now - (24 * 60 * 60 * 1000);
  let totalPenalty = 0;
  
  traversals.forEach(event => {
    if (!event.success && event.timestamp >= twentyFourHoursAgo) {
      const severity = event.severity || 1.0;
      totalPenalty += P_BASE * severity;
    }
  });
  
  // Cap P_fail to prevent it from completely overwhelming confidence
  return Math.min(totalPenalty, 30); // Cap at 30 points
}

/**
 * Calculate C_user: min(30, Σ(W_u · S_j)) capped at 30
 * Simplified: for now, we'll track positive user feedback
 */
export function calculateC_user(lane: Lane): number {
  // This would be calculated from user feedback history
  // For MVP, we'll use a simplified version based on positive feedback ratio
  const positiveRatio = lane.n_s / (lane.n_s + lane.n_f);
  return Math.min(30, positiveRatio * 30 * lane.userReliabilityWeight);
}

/**
 * Calculate lane confidence score: C_L(t) = δ_active(t) · min(C_cap, C_base + C_trav + C_user - P_fail - P_auth)
 */
export function calculateLaneConfidence(lane: Lane): number {
  if (!lane.delta_active) {
    return 0; // Lane is locked
  }
  
  const c_trav = calculateC_trav(lane.n_s);
  const c_user = calculateC_user(lane);
  const p_fail = calculateP_fail(lane.traversals);
  
  const rawConfidence = lane.c_base + c_trav + c_user - p_fail - lane.p_auth;
  const cappedConfidence = Math.min(C_CAP, Math.max(0, rawConfidence));
  
  return Math.round(cappedConfidence * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate detour distance: MaxDetour = √(TotalDistance)
 * For trips under 5km: flat 1km limit
 */
export function calculateDetourDistance(totalDistance: number): number {
  if (totalDistance < 5) {
    return 1;
  }
  return Math.sqrt(totalDistance);
}

/**
 * Calculate CRU (incentive): Reward = Base_Rate × Artery_Stress_Multiplier × Distance_Factor
 */
export function calculateCRU(lane: Lane, mari: number): number {
  // Artery_Stress_Multiplier comes from MARI value
  const arteryStressMultiplier = mari; // Linear mapping: MARI 0.25-1.0 maps to multiplier 0.25-1.0
  
  // Distance_Factor: longer detours get higher rewards
  const distanceFactor = 1 + (lane.detourDistance / 10); // Scale based on detour distance
  
  const cru = CRU_BASE_RATE * arteryStressMultiplier * distanceFactor;
  return Math.round(cru * 100) / 100; // Round to 2 decimal places
}

/**
 * Check if lane should be shown (Usability Band U1: C_L >= 70%)
 */
export function shouldShowLane(c_l: number): boolean {
  return c_l >= USABILITY_THRESHOLD_SHOW;
}

/**
 * Check if kill switch should be activated (C_L < 55%)
 */
export function shouldActivateKillSwitch(c_l: number): boolean {
  return c_l < KILL_SWITCH_THRESHOLD;
}

/**
 * Update confidence on "Yes" feedback: Increment C_trav using harmonic sum
 */
export function updateConfidenceOnYes(lane: Lane): Lane {
  const newN_s = lane.n_s + 1;
  const newC_trav = calculateC_trav(newN_s);
  
  return {
    ...lane,
    n_s: newN_s,
    c_trav: newC_trav
  };
}

/**
 * Update confidence on "No" feedback: Apply P_fail penalty with 1.5× multiplier
 */
export function updateConfidenceOnNo(lane: Lane): Lane {
  const newEvent: TraversalEvent = {
    timestamp: Date.now(),
    vehicleTier: 1, // Default, will be set by caller
    success: false,
    severity: 1.5, // "Not usable" multiplier
    type: 'normal'
  };
  
  const newTraversals = [...lane.traversals, newEvent];
  const newP_fail = calculateP_fail(newTraversals);
  
  return {
    ...lane,
    n_f: lane.n_f + 1,
    traversals: newTraversals,
    p_fail: newP_fail
  };
}

/**
 * Update confidence on "Took U-turn" feedback: Apply P_fail with 1.5×, decrement user reliability
 */
export function updateConfidenceOnUTurn(lane: Lane, vehicleTier: VehicleTier): Lane {
  const newEvent: TraversalEvent = {
    timestamp: Date.now(),
    vehicleTier,
    success: false,
    severity: 1.5, // U-turn multiplier
    type: 'u-turn'
  };
  
  const newTraversals = [...lane.traversals, newEvent];
  const newP_fail = calculateP_fail(newTraversals);
  const newUserReliabilityWeight = Math.max(0.1, lane.userReliabilityWeight - 0.1);
  
  return {
    ...lane,
    n_f: lane.n_f + 1,
    traversals: newTraversals,
    p_fail: newP_fail,
    userReliabilityWeight: newUserReliabilityWeight
  };
}

/**
 * Get main route color based on MARI value
 * Light red (rgb(255, 200, 200)) at 0.25 to dark red (rgb(139, 0, 0)) at 1.0
 */
export function getMainRouteColor(mari: number): string {
  // Stepwise color changes at 25%, 50%, 75%, 100%
  if (mari <= 0.25) return 'rgb(255, 200, 200)'; // Light red
  if (mari <= 0.50) return 'rgb(255, 150, 150)'; // Medium-light red
  if (mari <= 0.75) return 'rgb(200, 50, 50)';   // Medium red
  return 'rgb(139, 0, 0)'; // Dark red
}

/**
 * Get evidence count: X vehicles of tier Y in last 30 minutes
 */
export function getEvidenceCount(lane: Lane, vehicleTier: VehicleTier, minutesWindow: number = 30): number {
  const now = Date.now();
  const windowMs = minutesWindow * 60 * 1000;
  const cutoffTime = now - windowMs;
  
  return lane.traversals.filter(event => 
    event.success && 
    event.vehicleTier === vehicleTier && 
    event.timestamp >= cutoffTime
  ).length;
}

