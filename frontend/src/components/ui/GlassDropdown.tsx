import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
}

interface GlassDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (val: string) => void;
  label?: string;
  icon?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const GlassDropdown: React.FC<GlassDropdownProps> = ({
  options,
  value,
  onChange,
  label,
  icon,
  className = '',
  size = 'md',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm font-semibold',
    xl: 'px-6 py-3 text-base font-semibold',
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {label && <span className="text-xs font-semibold text-stone-600 dark:text-stone-400 block mb-1">{label}</span>}
      
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between gap-2.5 rounded-lg bg-white hover:bg-stone-50 border border-stone-300 dark:bg-[#18181b] dark:hover:bg-[#27272a] dark:border-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs transition-all duration-150 cursor-pointer font-medium focus:outline-none ${sizeClasses[size]}`}
      >
        <div className="flex items-center gap-2.5 truncate">
          {icon && <span className="text-stone-700 dark:text-stone-300 shrink-0">{icon}</span>}
          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
          <span className="truncate font-bold">{selectedOption?.label}</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-400 dark:text-stone-400 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-stone-900 dark:text-white' : ''
          }`}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-1.5 min-w-[240px] max-w-[320px] rounded-lg bg-white dark:bg-[#18181b] border border-stone-300 dark:border-stone-700 shadow-xl z-50 p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-md text-xs flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-950 font-bold'
                    : 'text-stone-700 hover:bg-stone-100 hover:text-stone-950 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-white font-medium'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  {opt.icon && <span className={`shrink-0 ${isSelected ? 'text-white dark:text-stone-950' : 'text-stone-500 dark:text-stone-400'}`}>{opt.icon}</span>}
                  <div className="truncate">
                    <span className="block truncate">{opt.label}</span>
                    {opt.sublabel && (
                      <span className={`text-[10px] font-normal block truncate mt-0.5 ${
                        isSelected 
                          ? 'text-stone-300 dark:text-stone-700' 
                          : 'text-stone-400 dark:text-stone-500'
                      }`}>
                        {opt.sublabel}
                      </span>
                    )}
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-white dark:text-stone-950 shrink-0 font-bold" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
