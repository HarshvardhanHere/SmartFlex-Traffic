# Traffic Route Management MVP

A React + TypeScript web application demonstrating a traffic routing system with MARI-based lane suggestivity, confidence scoring, and real-time adjustments.

## Features

### Screen 1: God Mode
- Visualizes main S-curve route between Source (A) and Destination (B)
- MARI scroll control with 4 discrete states (25%, 50%, 75%, 100%)
- Lane suggestivity based on MARI thresholds
- Color intensity changes for main route (light red → dark red)
- Alternative lanes (L1-L4) with dynamic visibility

### Screen 2: User Mode
- Vehicle tier selection (5 tiers)
- 4 lane cards displaying:
  - Lane confidence score (C_L)
  - Detour distance
  - Incentives (CRU)
  - Suggested vehicle tiers
  - Evidence: "X vehicles of your tier passed in last 30 minutes"
- Route selection and travel simulation
- Feedback system (Yes/No/U-turn) with confidence adjustments

### Screen 3: Authority Mode
- MARI display
- Clickable lanes to view statistics
- Lane blocking/unblocking functionality
- Real-time stats display (C_L, MARI, N_s, N_f, δ_active, cooldown timer)

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Build

```bash
npm run build
```

## Data Persistence

The application uses browser localStorage to persist state. On first load, it initializes from `src/data/seedData.json` with realistic 12-hour traffic history.

## Key Features

- **MARI-based Routing**: Main Artery Relief Index controls lane suggestivity
- **Confidence Scoring**: Complex formula calculating lane confidence (C_L)
- **Kill Switch**: Automatic lane locking when confidence drops below 55%
- **User Feedback Loop**: Real-time confidence adjustments based on user feedback
- **Authority Controls**: Lane blocking with penalty system
- **Accelerated Time**: 15-minute cooldowns = 15 seconds for demo purposes

## Technology Stack

- React 18
- TypeScript
- Vite
- CSS3


