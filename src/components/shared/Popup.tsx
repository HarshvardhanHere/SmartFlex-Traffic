import React from 'react';
import './Popup.css';

interface PopupProps {
  title: string;
  message: string;
  options: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  }>;
  onClose?: () => void;
}

export const Popup: React.FC<PopupProps> = ({ title, message, options, onClose }) => {
  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="popup-title">{title}</h2>
        <p className="popup-message">{message}</p>
        <div className="popup-buttons">
          {options.map((option, index) => (
            <button
              key={index}
              className={`popup-button popup-button-${option.variant || 'primary'}`}
              onClick={option.onClick}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};


