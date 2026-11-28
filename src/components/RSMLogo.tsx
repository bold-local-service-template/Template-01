import React from 'react';

interface RSMLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'footer';
  height?: number;
}

// Artwork bounds inside /assets/aistudio/rsm-logo_4d392ec7.svg (500x500):
// x: 0..499, y: 148..421 -> tight crop y: 145..425 (280px tall)
const NATURAL_SIZE = 500;
const CROP_TOP = 145;
const CROP_HEIGHT = 280;
const ASPECT_RATIO = NATURAL_SIZE / CROP_HEIGHT;
const TOP_OFFSET_PCT = (CROP_TOP / NATURAL_SIZE) * 100;

export const RSMLogo: React.FC<RSMLogoProps> = ({
  className = '',
  variant = 'light',
  height = 50,
}) => {
  const width = Math.round(height * ASPECT_RATIO);
  const isDark = variant === 'dark';

  return (
    <div
      className={`logo-brand inline-block overflow-hidden select-none ${
        isDark ? 'rounded-xl bg-white px-2 py-1' : ''
      } ${className}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      <img
        src="/assets/aistudio/rsm-logo_4d392ec7.svg"
        alt="RSM Plumbing & Heating Ltd"
        className="block w-full max-w-none"
        style={{
          height: 'auto',
          marginTop: `-${TOP_OFFSET_PCT.toFixed(4)}%`,
        }}
        draggable={false}
      />
    </div>
  );
};
