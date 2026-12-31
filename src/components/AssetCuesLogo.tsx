import React from 'react';

interface AssetCuesLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Renders the official cropped AssetCues brand logo from /assetcues-logo.png.
 */
export const AssetCuesLogo: React.FC<AssetCuesLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <img
      src="/assetcues-logo.png"
      alt="AssetCues — Asset Management & Tracking Software"
      className={`select-none object-contain ${compact ? 'h-8 w-auto' : 'h-12 w-auto'} ${className}`}
      draggable={false}
    />
  );
};
