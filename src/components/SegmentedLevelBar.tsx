import React from 'react';

interface SegmentedLevelBarProps {
  level: number;
  maxLevel?: number;
  accentColor?: string;
  showNumbers?: boolean;
  compact?: boolean;
}

export const SegmentedLevelBar: React.FC<SegmentedLevelBarProps> = ({
  level,
  maxLevel = 5,
  accentColor = '#7ee259',
  showNumbers = true,
  compact = false,
}) => {
  const safeMax = Math.max(1, maxLevel);
  const clamped = Math.max(0, Math.min(safeMax, Math.round(level)));
  const steps = Array.from({ length: safeMax }, (_, i) => i + 1);

  return (
    <div className="w-full select-none">
      <div className={`grid gap-1.5`} style={{ gridTemplateColumns: `repeat(${safeMax}, minmax(0, 1fr))` }}>
        {steps.map((step) => {
          const isFilled = step <= clamped;
          return (
            <div key={step} className="flex flex-col items-center gap-1">
              <div
                className={`w-full rounded-full transition-colors ${
                  compact ? 'h-1.5' : 'h-2'
                }`}
                style={{
                  backgroundColor: isFilled ? accentColor : 'rgba(255, 255, 255, 0.09)',
                  boxShadow: isFilled ? `0 0 10px ${accentColor}44` : undefined,
                }}
              />
              {showNumbers && (
                <span
                  className={`font-mono tabular-nums leading-none ${
                    compact ? 'text-[9px]' : 'text-[10px]'
                  } ${isFilled ? 'text-slate-200 font-bold' : 'text-slate-500 font-medium'}`}
                >
                  {step}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
