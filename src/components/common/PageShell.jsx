import React from 'react';

export const PageShell = ({ children, className = '', wide = true }) => {
  return (
    <div className={`relative w-full flex-1 bg-background-primary px-4 md:px-6 lg:px-10 pt-4 pb-24 ${className}`}>
      <div className={`mx-auto w-full ${wide ? 'max-w-[1440px]' : 'max-w-xl'}`}>
        {children}
      </div>
    </div>
  );
};

export const initialsFromName = (name, fallback = 'CP') => {
  if (!name || !name.trim()) return fallback;
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};
