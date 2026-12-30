import React from 'react';

export const Badge = ({ variant = 'neutral', children, style, className = '' }) => {
  const variantStyles = {
    primary: 'bg-[#DFF1F5] text-[#0F4C5C] border-[#B2DCE6]',
    secondary: 'bg-[#FFE6DF] text-[#9E311D] border-[#FFC3B5]',
    success: 'bg-[#ECFBF4] text-[#0A6345] border-[#B3E8D3]',
    warning: 'bg-[#FFF8EB] text-[#855209] border-[#FADBA3]',
    error: 'bg-[#FEF1F1] text-[#922323] border-[#F7CACA]',
    neutral: 'bg-[#EFECE4] text-[#52666F] border-[#E6E2D8]',
    tertiary: 'bg-[#FEF2DA] text-[#8A5207] border-[#FCDFA8]',
  }[variant] || 'bg-[#EFECE4] text-[#52666F] border-[#E6E2D8]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border ${variantStyles} ${className}`}
      style={style}
    >
      {children}
    </span>
  );
};

export const Spinner = ({ size = 20, color = '#E85D43', style, className = '' }) => {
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
    <div className="p-10 text-center flex flex-col items-center justify-center border-2 border-dashed border-[#E6E2D8] rounded-2xl bg-white/90 my-6 shadow-xs">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#DFF1F5] text-[#0F4C5C] flex items-center justify-center mb-4 shadow-xs">
          {typeof icon === 'string' ? (
            <span className="material-symbols-outlined text-[28px]">{icon}</span>
          ) : IconComponent ? (
            <IconComponent size={28} />
          ) : null}
        </div>
      )}
      <h3 className="font-headline text-lg font-bold text-[#0F1E24] mb-1.5">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[#52666F] max-w-md leading-relaxed mb-5">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};
