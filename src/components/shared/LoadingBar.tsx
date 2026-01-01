import React, { useEffect, useState } from 'react';
import './LoadingBar.css';

interface LoadingBarProps {
  message: string;
  duration: number; // in milliseconds
  onComplete: () => void;
}

export const LoadingBar: React.FC<LoadingBarProps> = ({ message, duration, onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min(100, (elapsed / duration) * 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        clearInterval(interval);
        onComplete();
      }
    }, 16); // ~60fps updates

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return (
    <div className="loading-bar-container">
      <div className="loading-bar-message">{message}</div>
      <div className="loading-bar-track">
        <div 
          className="loading-bar-fill" 
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="loading-bar-percentage">{Math.round(progress)}%</div>
    </div>
  );
};


