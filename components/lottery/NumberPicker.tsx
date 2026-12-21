'use client';

import { cn } from '@/lib/utils';

interface NumberPickerProps {
  selected: number[];
  onChange: (numbers: number[]) => void;
  maxPicks?: number;
  disabled?: boolean;
}

export function NumberPicker({ selected, onChange, maxPicks = 6, disabled = false }: NumberPickerProps) {
  const toggle = (num: number) => {
    if (disabled) return;
    if (selected.includes(num)) {
      onChange(selected.filter((n) => n !== num));
    } else if (selected.length < maxPicks) {
      onChange([...selected, num]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          Pick <span className="text-yellow-400 font-semibold">6 different numbers</span> from 1 to 49
        </p>
        <span className={cn(
          'text-sm font-semibold px-3 py-1 rounded-full transition-colors',
          selected.length === maxPicks
            ? 'bg-green-500/20 text-green-400'
            : 'bg-white/5 text-gray-400'
        )}>
          {selected.length} / {maxPicks}
        </span>
      </div>

      <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
        {Array.from({ length: 49 }, (_, i) => i + 1).map((num) => {
          const isSelected = selected.includes(num);
          return (
            <button
              key={num}
              onClick={() => toggle(num)}
              disabled={disabled || (!isSelected && selected.length >= maxPicks)}
              className={cn(
                'number-cell h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold border transition-all',
                isSelected
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black border-yellow-400 shadow-lg shadow-yellow-500/40 scale-105 glow-gold'
                  : selected.length >= maxPicks
                  ? 'bg-white/3 border-white/5 text-gray-600 cursor-not-allowed'
                  : 'bg-white/5 border-white/10 text-gray-300 hover:bg-yellow-500/10 hover:border-yellow-500/40 hover:text-yellow-300 active:scale-95'
              )}
            >
              {num}
            </button>
          );
        })}
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
          <span className="text-xs text-gray-500 self-center mr-1">Selected:</span>
          {[...selected].sort((a, b) => a - b).map((num) => (
            <span
              key={num}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 text-black text-sm font-bold flex items-center justify-center shadow-md shadow-yellow-500/30 cursor-pointer hover:scale-110 transition-transform"
              onClick={() => !disabled && toggle(num)}
            >
              {num}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
