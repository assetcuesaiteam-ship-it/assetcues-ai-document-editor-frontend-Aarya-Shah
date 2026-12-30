import React from 'react';

interface AssetCuesLogoProps {
  compact?: boolean;
}

/**
 * Geometric dotted-diamond emblem inspired by the official AssetCues logo mark.
 * Gradient colors stay strictly inside the icon; rest of the UI remains calm and neutral.
 */
export const AssetCuesLogo: React.FC<AssetCuesLogoProps> = ({ compact = false }) => {
  const dots: Array<{ cx: number; cy: number; r: number; fill: string }> = [
    // Left warm coral-orange cluster
    { cx: 5, cy: 14, r: 1.5, fill: '#F05A28' },
    { cx: 8, cy: 17, r: 1.7, fill: '#EE502E' },
    { cx: 8, cy: 11, r: 1.5, fill: '#F26522' },
    { cx: 11, cy: 20, r: 1.8, fill: '#E8433E' },
    { cx: 11, cy: 14, r: 1.8, fill: '#DF3B57' },
    // Center magenta/purple transition
    { cx: 14, cy: 17, r: 1.8, fill: '#9A3180' },
    { cx: 14, cy: 11, r: 1.8, fill: '#6D2E8F' },
    { cx: 17, cy: 14, r: 1.8, fill: '#4A3A96' },
    // Upper-left cyan accent dots
    { cx: 11, cy: 8, r: 1.3, fill: '#00A9B5' },
    { cx: 14, cy: 5, r: 1.2, fill: '#00A9B5' },
    { cx: 8, cy: 8, r: 1.1, fill: '#00B4BF' },
    // Right royal blue to cyan/teal cluster
    { cx: 17, cy: 8, r: 1.8, fill: '#2B4E9E' },
    { cx: 20, cy: 11, r: 1.8, fill: '#1B66A8' },
    { cx: 20, cy: 17, r: 1.6, fill: '#0095A8' },
    { cx: 23, cy: 14, r: 1.6, fill: '#00A9B5' },
    { cx: 20, cy: 5, r: 1.4, fill: '#234E9E' },
    { cx: 17, cy: 20, r: 1.2, fill: '#00A9B5' },
    { cx: 23, cy: 8, r: 1.3, fill: '#0EA5A4' },
  ];

  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width="28"
        height="26"
        viewBox="0 0 28 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="AssetCues logo mark"
      >
        {dots.map((d, idx) => (
          <circle key={idx} cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} />
        ))}
      </svg>
      {!compact && (
        <span className="text-[17px] font-bold tracking-tight text-ac-teal">
          asset<span className="text-ac-ink">cues</span>
        </span>
      )}
    </div>
  );
};
