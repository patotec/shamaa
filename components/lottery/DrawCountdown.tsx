'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface DrawCountdownProps {
  targetTime?: string | null;
}

function getTimeUntilNext(targetTime?: string | null) {
  if (targetTime) {
    const targetMs = new Date(targetTime).getTime();
    if (!Number.isNaN(targetMs)) {
      return Math.max(0, targetMs - Date.now());
    }
  }
  const now = new Date();
  const next = new Date(now);
  next.setHours(20, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function DrawCountdown({ targetTime }: DrawCountdownProps) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setRemaining(getTimeUntilNext(targetTime));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  const hours = remaining !== null ? Math.floor(remaining / 3600000) : null;
  const minutes = remaining !== null ? Math.floor((remaining % 3600000) / 60000) : null;
  const seconds = remaining !== null ? Math.floor((remaining % 60000) / 1000) : null;

  const pad = (n: number | null) => (n === null ? '--' : String(n).padStart(2, '0'));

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
              <div className="text-2xl font-mono font-bold text-white tabular-nums min-w-[3rem] px-1.5 bg-white/10 rounded-lg py-1 text-center">
                {value}
              </div>
              <div className="text-[10px] text-white/70 mt-0.5">{label}</div>
            </div>
            {idx < 2 && <span className="text-yellow-400 font-bold text-xl mb-4">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
