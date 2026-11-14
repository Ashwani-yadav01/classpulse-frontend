import React from 'react';

export const Badge = ({ variant = 'neutral', children, style, className = '' }) => {
  const variantStyles = {
    primary: 'bg-[#FFDBCC] text-[#7A3000] border-transparent',
    secondary: 'bg-[#FFDBD0] text-[#793018] border-transparent',
    success: 'bg-[#F0F7F3] text-[#355643] border-[#C4DFD1]',
    warning: 'bg-[#FFF9EF] text-[#8F6217] border-[#FAE3B8]',
    error: 'bg-[#FDF2F1] text-[#8E332D] border-[#F5C9C6]',
    neutral: 'bg-[#F3EDE5] text-[#77736D] border-[#E8E2D8]',
    tertiary: 'bg-[#F5E6CF] text-[#644018] border-transparent',
  }[variant] || 'bg-[#F3EDE5] text-[#77736D] border-[#E8E2D8]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border ${variantStyles} ${className}`}
      style={style}
    >
      {children}
    </span>
  );
};

export const Spinner = ({ size = 20, color = '#D97745', style, className = '' }) => {
  return (
    <svg
      className={`spin ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'inline-block', verticalAlign: 'middle', ...style }}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
};

export const EmptyState = ({ icon, title, description, action }) => {
  const IconComponent = typeof icon === 'function' ? icon : null;
  return (
    <div className="p-10 text-center flex flex-col items-center justify-center border-2 border-dashed border-[#E8E2D8] rounded-2xl bg-white my-6 shadow-xs">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#FFDBCC]/50 text-[#994618] flex items-center justify-center mb-4 shadow-xs">
          {typeof icon === 'string' ? (
            <span className="material-symbols-outlined text-[28px]">{icon}</span>
          ) : IconComponent ? (
            <IconComponent size={28} />
          ) : null}
        </div>
      )}
      <h3 className="font-headline text-lg font-bold text-[#1D1B17] mb-1.5">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[#77736D] max-w-md leading-relaxed mb-5">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};
