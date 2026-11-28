import React from 'react';

interface BrandLogoProps {
  logoImage?: string;
  logoText: string;
  businessName: string;
  className?: string;
  variant?: 'light' | 'dark' | 'footer';
  height?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoImage = '',
  logoText,
  businessName,
  className = '',
  variant = 'light',
  height = 50,
}) => {
  const effectiveBusinessName = businessName.trim() || 'Your business name';
  const displayText = logoText.trim() || effectiveBusinessName;
  const isDark = variant === 'dark';

  if (logoImage.trim()) {
    return (
      <div
        className={`logo-brand inline-flex items-center overflow-hidden select-none ${
          isDark ? 'rounded-xl bg-white px-2 py-1' : ''
        } ${className}`}
        style={{ height: `${height}px` }}
      >
        <img
          src={logoImage}
          alt={displayText}
          className="block h-full w-auto max-w-[190px] object-contain"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <span
      className={`logo-brand-text an ${isDark ? 'rounded-xl bg-white px-2 py-1 text-[#141414]' : ''} ${className}`}
      style={{
        fontSize: displayText.length > 26 ? 'clamp(16px, 1.5vw, 22px)' : 'clamp(20px, 2vw, 28px)',
        lineHeight: 1.02,
      }}
    >
      {displayText}
    </span>
  );
};
