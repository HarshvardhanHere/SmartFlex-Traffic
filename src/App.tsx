import { useState, useEffect } from 'react';
import { AppState } from './types';
import { GodModeScreen } from './components/GodMode/GodModeScreen';
import { UserModeScreen } from './components/UserMode/UserModeScreen';
import { AuthorityModeScreen } from './components/AuthorityMode/AuthorityModeScreen';
import { loadInitialData, saveState, checkKillSwitch } from './utils/dataManager';
import './App.css';

function App() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    // Load initial data
    const initialState = loadInitialData();
    setState(initialState);
  }, []);

  // Periodically check kill switches and cooldowns
  useEffect(() => {
    if (!state) return;

    const interval = setInterval(() => {
      const updatedLanes = state.lanes.map(lane => checkKillSwitch(lane));
      const hasChanges = updatedLanes.some((lane, index) => 
        lane.delta_active !== state.lanes[index].delta_active ||
        lane.lockCooldownUntil !== state.lanes[index].lockCooldownUntil
      );

      if (hasChanges) {
        const newState = {
          ...state,
          lanes: updatedLanes
        };
        setState(newState);
        saveState(newState);
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [state]);

  const handleStateChange = (newState: AppState) => {
    setState(newState);
    saveState(newState);
  };

  const handleNavigateToUser = () => {
    if (!state) return;
    const newState: AppState = {
      ...state,
      currentScreen: 'user'
    };
    handleStateChange(newState);
  };

  const handleNavigateToAuthority = () => {
    if (!state) return;
    const newState: AppState = {
      ...state,
      currentScreen: 'authority'
    };
    handleStateChange(newState);
  };

  const handleBackToGod = () => {
    if (!state) return;
    const newState: AppState = {
      ...state,
      currentScreen: 'god'
    };
    handleStateChange(newState);
  };

  if (!state) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="app satellite-background">
      {state.currentScreen === 'god' && (
        <GodModeScreen
          state={state}
          onStateChange={handleStateChange}
          onNavigateToUser={handleNavigateToUser}
          onNavigateToAuthority={handleNavigateToAuthority}
        />
      )}
      
      {state.currentScreen === 'user' && (
        <UserModeScreen
          state={state}
          onStateChange={handleStateChange}
          onBack={handleBackToGod}
        />
      )}
      
      {state.currentScreen === 'authority' && (
        <AuthorityModeScreen
          state={state}
          onStateChange={handleStateChange}
          onBack={handleBackToGod}
        />
      )}
    </div>
  );
}

export default App;

