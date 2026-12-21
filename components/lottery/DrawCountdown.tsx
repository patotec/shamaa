'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface DrawCountdownProps {
  targetTime?: string | null;
}

function getTimeUntilNext(targetTime?: string | null) {
  if (targetTime) {
    const diff = new Date(targetTime).getTime() - Date.now();
    if (diff > 0) {
      return diff;
    }
  }
  const now = new Date();
  const next = new Date(now);
  next.setHours(20, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function DrawCountdown({ targetTime }: DrawCountdownProps) {
  const [remaining, setRemaining] = useState(getTimeUntilNext(targetTime));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(getTimeUntilNext(targetTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-3">
      <Clock className="w-4 h-4 text-yellow-400" />
      <div className="flex items-center gap-1">
        {[
          { value: pad(hours), label: 'HRS' },
          { value: pad(minutes), label: 'MIN' },
          { value: pad(seconds), label: 'SEC' },
        ].map(({ value, label }, idx) => (
          <div key={label} className="flex items-center gap-1">
            <div className="text-center">
              <div className="text-2xl font-mono font-bold text-white tabular-nums w-12 bg-white/10 rounded-lg py-1 text-center">
                {value}
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
            </div>
            {idx < 2 && <span className="text-yellow-400 font-bold text-xl mb-4">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
