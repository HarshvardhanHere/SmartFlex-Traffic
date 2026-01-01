# Traffic Route Management MVP - Detailed User Guide

## Table of Contents
1. [Initial Setup](#initial-setup)
2. [Starting the Application](#starting-the-application)
3. [Screen 1: God Mode](#screen-1-god-mode)
4. [Screen 2: User Mode](#screen-2-user-mode)
5. [Screen 3: Authority Mode](#screen-3-authority-mode)
6. [Understanding the Features](#understanding-the-features)

---

## Initial Setup

### Step 1: Open Terminal/Command Prompt
- **Windows**: Press `Win + R`, type `cmd` or `powershell`, press Enter
- **Mac**: Press `Cmd + Space`, type `Terminal`, press Enter
- **Linux**: Press `Ctrl + Alt + T`

### Step 2: Navigate to Project Directory
```bash
cd C:\Users\Admin\Desktop\MVP
```
*(Adjust the path if your project is in a different location)*

### Step 3: Verify Node.js Installation
```bash
node --version
npm --version
```
- If you see version numbers, you're good to go
- If not, download and install Node.js from [nodejs.org](https://nodejs.org/)

### Step 4: Install Dependencies
```bash
npm install
```
- Wait for the installation to complete (may take 1-2 minutes)
- You should see "added X packages" message when done

---

## Starting the Application

### Step 5: Start Development Server
```bash
npm run dev
```

### Step 6: Open Browser
- The terminal will display a message like:
  ```
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ```
- Open your web browser (Chrome, Firefox, Edge, etc.)
- Navigate to: `http://localhost:5173`
- You should see the **God Mode** screen

### Step 7: Keep Terminal Open
- **Important**: Keep the terminal window open while using the app
- Closing it will stop the development server
- To stop the server: Press `Ctrl + C` in the terminal

---

## Screen 1: God Mode

### Step 8: Understanding the Initial View
- You'll see:
  - **Source Point A** (blue pin, top-left)
  - **Destination Point B** (blue pin, bottom-right)
  - **Main S-curve route** (light red line connecting A to B)
  - **4 Alternative lanes** (L1, L2, L3, L4) - initially gray/inactive
  - **MARI Scroll Control** panel at the bottom
  - **"Authority Mode"** button in the top-right

### Step 9: Check Current State
- Look at the **MARI State Indicator** below the map
- Initially shows: **"Current State: Dormant"** and **"MARI: 0.25"**
- Only **Lane 1 (L1)** should be barely visible/active

### Step 10: Increase MARI to 50% (Moderate State)
- In the **MARI Scroll Control** panel, click the **"Increment to 50%"** button
- **Observe changes**:
  - Main route color becomes slightly darker red
  - **Lanes L1 and L2** become active (blue color, more visible)
  - MARI State changes to **"Moderate"**
  - MARI value updates to **0.50**

### Step 11: Popup Appears
- A popup will appear asking: **"Traffic has increased on the main route, want to de-route? (User Mode)"**
- **Options**:
  - **"Yes"** - Proceeds to User Mode (see Section 4)
  - **"No, more traffic needs to be increased"** - Closes popup, allows you to continue increasing MARI

### Step 12: Continue Increasing MARI (Optional)
- If you clicked "No", click **"Increment to 75%"** button
- **Observe**:
  - Main route becomes **medium red**
  - **Lanes L1, L2, and L3** become active
  - State changes to **"Aggressive"**
  - Popup appears again

### Step 13: Increase to Maximum (100% - Emergency)
- Click **"Increment to 100%"** button
- **Observe**:
  - Main route becomes **dark red**
  - **All 4 lanes (L1-L4)** become active
  - State changes to **"Emergency"**
  - Popup appears again

### Step 14: Access Authority Mode
- Click the **"Authority Mode"** button in the top-right corner
- This takes you to Authority Mode (see Section 5)

---

## Screen 2: User Mode

### Step 15: Enter User Mode
- From God Mode, after increasing MARI, click **"Yes"** on the popup
- OR navigate back from Authority Mode and click "Yes" on a popup

### Step 16: Select Vehicle Tier
- You'll see a **Vehicle Tier Selector** on the left side
- **5 Options**:
  - **Tier 1**: Two-wheelers, three-wheelers, hatchbacks
  - **Tier 2**: Sedans and similar
  - **Tier 3**: SUVs, large sedans, small trucks
  - **Tier 4**: Large trucks, trolleys
  - **Tier 5**: Emergency vehicles
- **Click on a radio button** to select your vehicle tier
- Example: Click **"Tier 1"** if you're driving a motorcycle

### Step 17: View Available Lanes
- On the right side, you'll see **4 lane cards** (Lane 1, Lane 2, Lane 3, Lane 4)
- Each card shows:
  - **Confidence Score**: Percentage (e.g., 82.5%)
  - **Detour Distance**: Kilometers (e.g., 3.46 km)
  - **Incentives (CRU)**: Reward points (e.g., 12.50 CRU)
  - **Suggested Vehicle Tiers**: Which vehicle types can use this lane
  - **Evidence**: "X vehicles of your tier have passed in the last 30 minutes"

### Step 18: Understand Lane Availability
- **Active lanes** (blue border, clickable):
  - Available at current MARI level
  - Confidence score ≥ 70%
  - Not locked by kill switch
- **Inactive lanes** (grayed out, disabled):
  - Show message: "Not available at current traffic level"
  - Or: "Lane confidence too low (below 70%)"
  - Or: "Lane is currently locked (kill switch activated)"

### Step 19: Select a Route
- **Click on an available lane card**
- Example: Click on **"Lane 1"** card
- A loading screen appears

### Step 20: Travel Simulation
- You'll see a **loading bar** with message: **"Travelling on L1"**
- The bar fills up over **5 seconds**
- Percentage counter shows progress (0% → 100%)
- Wait for it to complete

### Step 21: Provide Feedback
- After travel completes, a popup appears: **"Was the lane suggested traversable?"**
- **Three options**:
  - **"Yes"** - Lane was successful
    - Increases lane confidence score
    - Adds to successful traversal count
  - **"No"** - Lane had issues
    - Decreases lane confidence score
    - Applies penalty with 1.5× multiplier
  - **"Took U-turn"** - Had to turn back
    - Decreases confidence significantly
    - Applies 1.5× penalty
    - Decreases your user reliability weight
    - After 3-4 U-turn reports, lane gets locked for 60 seconds

### Step 22: Observe Confidence Changes
- After selecting feedback, the lane card updates
- **Confidence score changes** based on your feedback
- If confidence drops below 55%, the lane becomes **locked** (grayed out with "LOCKED" badge)
- Locked lanes have a **15-second cooldown** (accelerated time)

### Step 23: Try Another Route (Optional)
- Select a different vehicle tier (click "Change Tier" button)
- Or select another available lane
- Repeat Steps 19-22

### Step 24: Return to God Mode
- Click the **"← Back to God Mode"** button in the top-left
- Returns you to the main visualization screen

---

## Screen 3: Authority Mode

### Step 25: Enter Authority Mode
- From God Mode, click the **"Authority Mode"** button (top-right)
- OR from User Mode, go back to God Mode first, then click Authority Mode

### Step 26: View Authority Dashboard
- You'll see:
  - **Route visualization** (same as God Mode)
  - **MARI Score** displayed in header
  - **Instruction text**: "Click on a lane to view its statistics and manage blocking"

### Step 27: Click on a Lane
- **Click on any lane** (L1, L2, L3, or L4) in the visualization
- Example: Click on **Lane 1 (L1)**
- A **Lane Statistics Panel** appears on the right side

### Step 28: Review Lane Statistics
- The panel shows:
  - **Current C_L**: Lane confidence score (e.g., 82.50%)
  - **Current MARI**: Current MARI value
  - **N_s (Successful)**: Number of successful traversals
  - **N_f (Failures)**: Number of failures
  - **δ_active State**: Active or Locked
  - **Cooldown Timer**: If locked, shows remaining seconds
  - **C_base, C_trav, C_user**: Confidence components
  - **P_fail, P_auth**: Penalty values
  - **Total Distance**: Lane distance in km
  - **Detour Distance**: Calculated detour distance

### Step 29: Block a Lane
- If lane is currently active, you'll see a **"Block Lane"** button (red)
- **Click "Block Lane"**
- **Observe changes**:
  - Lane becomes **locked** (delta_active = false)
  - Confidence score (C_L) becomes **0**
  - Authority penalty (P_auth) is set to previous C_L value
  - Lane shows "LOCKED" badge in visualization
  - Button changes to **"Unblock Lane"** (green)

### Step 30: Unblock a Lane
- If lane is blocked, click **"Unblock Lane"** button (green)
- **Observe changes**:
  - Lane becomes **active** again
  - Authority penalty (P_auth) resets to **0**
  - Confidence score resumes from pre-block value
  - Lane becomes visible and usable

### Step 31: Check Other Lanes
- **Click on different lanes** to view their statistics
- Compare confidence scores, traversal counts, etc.
- Block/unblock lanes as needed

### Step 32: Return to God Mode
- Click **"← Back to God Mode"** button
- Returns to main screen

---

## Understanding the Features

### MARI (Main Artery Relief Index)
- **0.25 (25%)**: Dormant state - Only L1 active
- **0.50 (50%)**: Moderate state - L1, L2 active
- **0.75 (75%)**: Aggressive state - L1, L2, L3 active
- **1.0 (100%)**: Emergency state - All lanes active

### Lane Confidence Score (C_L)
- **Formula**: C_L = δ_active × min(90, C_base + C_trav + C_user - P_fail - P_auth)
- **≥ 70%**: Lane is shown and usable
- **< 55%**: Kill switch activates, lane locks for 15 seconds
- **0%**: Lane is blocked by authority or locked

### Kill Switch
- Automatically activates when C_L < 55%
- Lane becomes locked for **15 seconds** (accelerated time)
- During lock: Lane is grayed out, C_L = 0, not selectable
- After cooldown: Lane reactivates if confidence recovers

### User Feedback Impact
- **"Yes"**: Increases C_trav (harmonic sum), boosts confidence
- **"No"**: Applies P_fail penalty (1.5× multiplier), decreases confidence
- **"U-turn"**: Applies P_fail (1.5×), decreases user reliability, may trigger 60-second lock after 3-4 reports

### Authority Blocking
- **On Block**: P_auth = current C_L, forces C_L to 0
- **On Unblock**: P_auth = 0, confidence resumes from pre-block value
- Authority has full control over lane availability

### Data Persistence
- All changes are saved to **browser localStorage**
- Refresh the page - your data persists
- To reset: Clear browser localStorage or use incognito mode

---

## Troubleshooting

### Application Won't Start
1. Check if terminal shows any errors
2. Verify Node.js is installed: `node --version`
3. Try reinstalling: `npm install`
4. Check if port 5173 is already in use

### No Data Showing
1. Clear browser localStorage
2. Refresh the page (F5)
3. Check browser console for errors (F12)

### Lanes Not Appearing
1. Increase MARI level (click increment buttons)
2. Check if lanes are locked (grayed out)
3. Verify lane confidence is ≥ 70%

### Changes Not Saving
1. Check browser console for errors
2. Verify localStorage is enabled in browser
3. Try in a different browser

---

## Quick Reference

### Keyboard Shortcuts
- **F5**: Refresh page
- **F12**: Open browser developer console
- **Ctrl + C**: Stop development server (in terminal)

### Color Coding
- **Light Red → Dark Red**: Main route (MARI intensity)
- **Blue**: Active alternative lanes
- **Gray**: Inactive or locked lanes
- **Green Buttons**: Positive actions (Yes, Unblock)
- **Red Buttons**: Negative actions (No, Block)

### Important Numbers
- **Main Route Distance**: 64 km
- **Detour Distances**: 2.45 - 3.87 km (varies by lane)
- **Kill Switch Threshold**: 55% confidence
- **Usability Threshold**: 70% confidence
- **Cooldown Times**: 15 seconds (kill switch), 60 seconds (U-turn lock)

---

## Next Steps for Portfolio

1. **Deploy to Vercel/Netlify**:
   - Push code to GitHub
   - Connect repository to Vercel or Netlify
   - Get a live URL to share

2. **Add Screenshots**:
   - Capture screenshots of each mode
   - Document the features

3. **Write Project Description**:
   - Explain the mathematical model
   - Highlight the real-time adjustments
   - Showcase the interactive features

---

**Enjoy exploring the Traffic Route Management MVP!**


