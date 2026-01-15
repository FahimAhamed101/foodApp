import React from 'react';
import { Star } from 'lucide-react';
interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}
export function Rating({
  value,
  max = 5,
  size = 'md',
  interactive = false,
  onChange,
  className = ''
}: RatingProps) {
  const stars = Array.from({
    length: max
  }, (_, i) => i + 1);
  const sizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6'
  };
  return <div className={`flex items-center space-x-0.5 ${className}`}>
      {stars.map(star => <button key={star} type="button" disabled={!interactive} onClick={() => interactive && onChange?.(star)} className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}>
          <Star className={`
              ${sizes[size]} 
              ${star <= value ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}
            `} />
        </button>)}
    </div>;
}