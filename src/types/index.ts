export type VehicleTier = 1 | 2 | 3 | 4 | 5;

export interface TraversalEvent {
  timestamp: number; // Unix timestamp in milliseconds
  vehicleTier: VehicleTier;
  success: boolean;
  severity?: number; // For failures: 1.0 (normal), 1.5 (U-turn/Not usable), 2.0 (Standstill)
  type?: 'normal' | 'u-turn' | 'standstill' | 'abandonment';
}

export interface Lane {
  id: string; // 'L1', 'L2', 'L3', 'L4'
  name: string;
  totalDistance: number; // km
  detourDistance: number; // km (calculated from totalDistance)
  c_base: number; // Base confidence (60-90)
  c_trav: number; // Travel confidence component
  c_user: number; // User feedback component (capped at 30)
  p_fail: number; // Failure penalty
  p_auth: number; // Authority penalty
  n_s: number; // Number of successful traversals
  n_f: number; // Number of failures
  delta_active: boolean; // Active state (false when locked)
  lockCooldownUntil?: number; // Timestamp when lock expires
  traversals: TraversalEvent[];
  userReliabilityWeight: number; // W_u for C_user calculation
  suggestedVehicleTiers: VehicleTier[]; // Which tiers can use this lane
  authorityBlocked: boolean;
  authorityBlockedAt?: number;
  preBlockConfidence?: number; // C_L value before authority block
}

export interface MARIState {
  value: number; // 0.25, 0.50, 0.75, 1.0
  scrollPosition: number; // 25, 50, 75, 100
  state: 'Dormant' | 'Moderate' | 'Aggressive' | 'Emergency';
}

export interface AppState {
  mari: MARIState;
  lanes: Lane[];
  currentScreen: 'god' | 'user' | 'authority';
  selectedVehicleTier?: VehicleTier;
  selectedLaneId?: string;
  isTraveling: boolean;
  lastMARIIncrement?: number; // Timestamp of last MARI increment
}

export interface SeedData {
  lanes: Lane[];
  mainRouteDistance: number; // 64 km
}


