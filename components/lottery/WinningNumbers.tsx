import { cn } from '@/lib/utils';

interface WinningNumbersProps {
  numbers: number[];
  userNumbers?: number[];
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

export function WinningNumbers({ numbers, userNumbers, size = 'md' }: WinningNumbersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {numbers.map((num) => {
        const isMatched = userNumbers?.includes(num);
        return (
          <div
            key={num}
            className={cn(
              'rounded-full flex items-center justify-center font-bold shadow-md',
              sizeMap[size],
              isMatched !== undefined
                ? isMatched
                  ? 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-green-500/40 glow-green'
                  : 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black shadow-yellow-500/40'
                : 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black shadow-yellow-500/40'
            )}
          >
            {num}
          </div>
        );
      })}
    </div>
  );
}
