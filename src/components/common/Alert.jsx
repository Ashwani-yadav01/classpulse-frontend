import React from 'react';

export const Alert = ({ type = 'info', message, details, onClose, style }) => {
  if (!message) return null;

  const config = {
    info: {
      iconName: 'info',
      bg: '#EEF7F9',
      border: '#B8DCE5',
      text: '#0F4C5C',
      iconColor: '#0F4C5C',
    },
    success: {
      iconName: 'check_circle',
      bg: '#ECFBF4',
      border: '#B3E8D3',
      text: '#0A6345',
      iconColor: '#0E9A6A',
    },
    warning: {
      iconName: 'warning',
      bg: '#FFF8EB',
      border: '#FADBA3',
      text: '#855209',
      iconColor: '#D98A1A',
    },
    error: {
      iconName: 'error',
      bg: '#FEF1F1',
      border: '#F7CACA',
      text: '#922323',
      iconColor: '#D64545',
    },
  }[type] || {
    iconName: 'info',
    bg: '#EEF7F9',
    border: '#B8DCE5',
    text: '#0F4C5C',
    iconColor: '#0F4C5C',
  };

  return (
    <div
      role="alert"
      className="animate-fade-in flex items-start gap-2.5 p-3.5 rounded-xl border mb-3 font-body-sm text-body-sm leading-relaxed shadow-xs"
      style={{
        backgroundColor: config.bg,
        borderColor: config.border,
        color: config.text,
        ...style,
      }}
    >
      <span
        className="material-symbols-outlined text-[18px] shrink-0 mt-0.5"
        style={{ color: config.iconColor }}
      >
        {config.iconName}
      </span>
      <div className="flex-1 font-medium min-w-0">
        <div>{message}</div>
        {details && (
          <div className="font-label-sm text-label-sm mt-1 opacity-80 font-normal">
            {typeof details === 'string' ? details : JSON.stringify(details)}
          </div>
        )}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-current opacity-60 hover:opacity-100 p-1 rounded-md transition-opacity"
          aria-label="Dismiss alert"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      )}
    </div>
  );
};
