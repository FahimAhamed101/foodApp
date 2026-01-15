import React, { useEffect, useState, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';
interface Option {
  value: string;
  label: string;
}
interface SelectProps {
  label?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: string;
}
export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select option',
  className = '',
  error
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find(opt => opt.value === value);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  return <div className={`w-full ${className}`} ref={containerRef}>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>}
      <div className="relative">
        <button type="button" onClick={() => setIsOpen(!isOpen)} className={`
            relative w-full cursor-default rounded-lg bg-white py-2.5 pl-3 pr-10 text-left border shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm
            ${error ? 'border-red-500' : 'border-gray-300'}
          `}>
          <span className={`block truncate ${!selectedOption ? 'text-gray-400' : 'text-gray-900'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
            <ChevronDown className="h-4 w-4 text-gray-400" aria-hidden="true" />
          </span>
        </button>

        {isOpen && <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm animate-in fade-in zoom-in-95 duration-100">
            {options.map(option => <div key={option.value} className={`
                  relative cursor-default select-none py-2 pl-3 pr-9 hover:bg-orange-50 hover:text-primary
                  ${value === option.value ? 'bg-orange-50 text-primary font-medium' : 'text-gray-900'}
                `} onClick={() => {
          onChange(option.value);
          setIsOpen(false);
        }}>
                <span className="block truncate">{option.label}</span>
                {value === option.value && <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-primary">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>}
              </div>)}
          </div>}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>;
}