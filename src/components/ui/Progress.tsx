import React from 'react';
interface ProgressProps {
  value: number;
  max?: number;
  color?: 'primary' | 'success' | 'warning' | 'destructive';
  showLabel?: boolean;
  className?: string;
}
export function Progress({
  value,
  max = 100,
  color = 'primary',
  showLabel = false,
  className = ''
}: ProgressProps) {
  const percentage = Math.min(Math.max(value / max * 100, 0), 100);
  const colors = {
    primary: 'bg-primary',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    destructive: 'bg-red-500'
  };
  return <div className={`w-full ${className}`}>
      {showLabel && <div className="flex justify-between mb-1 text-xs text-gray-600">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div className={`h-full transition-all duration-500 ease-in-out ${colors[color]}`} style={{
        width: `${percentage}%`
      }} />
      </div>
    </div>;
}