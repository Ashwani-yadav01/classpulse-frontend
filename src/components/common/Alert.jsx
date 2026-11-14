import React from 'react';

export const Alert = ({ type = 'info', message, details, onClose, style }) => {
  if (!message) return null;

  const config = {
    info: {
      iconName: 'info',
      bg: '#F9F3EB',
      border: '#DBC1B6',
      text: '#55433B',
      iconColor: '#994618',
    },
    success: {
      iconName: 'check_circle',
      bg: '#F0F7F3',
      border: '#C4DFD1',
      text: '#355643',
      iconColor: '#54866A',
    },
    warning: {
      iconName: 'warning',
      bg: '#FFF9EF',
      border: '#FAE3B8',
      text: '#8F6217',
      iconColor: '#D69A42',
    },
    error: {
      iconName: 'error',
      bg: '#FDF2F1',
      border: '#F5C9C6',
      text: '#8E332D',
      iconColor: '#C65C55',
    },
  }[type] || {
    iconName: 'info',
    bg: '#F9F3EB',
    border: '#DBC1B6',
    text: '#55433B',
    iconColor: '#994618',
  };

  return (
    <div
      role="alert"
      className="animate-fade-in flex items-start gap-2.5 p-3 rounded-xl border mb-3 font-body-sm text-body-sm leading-relaxed shadow-xs"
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
