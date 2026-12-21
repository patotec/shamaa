'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ChartBar as BarChart2, RefreshCw, Calendar, Trophy } from 'lucide-react';
import { getCompletedDraws, getActiveDraw } from '@/lib/api/lottery';
import { DrawCountdown } from '@/components/lottery/DrawCountdown';
import { WinningNumbers } from '@/components/lottery/WinningNumbers';
import { Button } from '@/components/ui/button';
import type { LotteryDraw } from '@/types';

export default function ResultsPage() {
  const [draws, setDraws] = useState<LotteryDraw[]>([]);
  const [activeDraw, setActiveDraw] = useState<LotteryDraw | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [completed, active] = await Promise.all([
        getCompletedDraws(),
        getActiveDraw(),
      ]);
      setDraws(completed);
      setActiveDraw(active);
    } catch {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const latest = draws[0];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Results</h1>
          <p className="text-gray-400 mt-1">Latest winning numbers and draw history</p>
        </div>
        <Button
          onClick={load}
          variant="outline"
          size="sm"
          className="border-white/20 text-gray-400 hover:text-white"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-yellow-400 uppercase tracking-wide mb-4">Next Draw</h2>
          {activeDraw ? (
            <div className="space-y-4">
              <DrawCountdown targetTime={activeDraw.scheduled_draw_at} />
              <p className="text-xs text-gray-500">
                {activeDraw.title ? `${activeDraw.title} • ` : ''}Draw #{String(activeDraw.id).padStart(8, '0')} • {activeDraw.draw_type} draw
              </p>
            </div>
          ) : (
            <p className="text-gray-400">No active draw scheduled</p>
          )}
        </div>

        {latest && (
          <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/30 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-green-400" />
              <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wide">Latest Draw</h2>
            </div>
            <WinningNumbers numbers={[...(latest.winning_numbers ?? [])].sort((a, b) => a - b)} size="lg" />
            <p className="text-xs text-gray-500 mt-3" suppressHydrationWarning>
              {latest.drawn_at
                ? new Date(latest.drawn_at).toLocaleDateString('en-NG', {
                    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })
                : 'Date unknown'}
            </p>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-yellow-400" />
          Draw Archive
        </h2>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-white/8 p-4 animate-pulse flex items-center gap-4">
                <div className="h-4 bg-white/10 rounded w-32" />
                <div className="flex gap-2 flex-1">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div key={j} className="w-10 h-10 rounded-full bg-white/10" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : draws.length === 0 ? (
          <div className="text-center py-16 bg-white/3 border border-white/8 rounded-2xl">
            <BarChart2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No draw results yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {draws.map((draw, idx) => (
              <div
                key={draw.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-xl border transition-all ${
                  idx === 0
                    ? 'bg-yellow-500/5 border-yellow-500/20'
                    : 'bg-white/3 border-white/8 hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-3 sm:min-w-[180px]">
                  <div className={`p-2 rounded-lg ${idx === 0 ? 'bg-yellow-500/20' : 'bg-white/5'}`}>
                    <Calendar className={`w-4 h-4 ${idx === 0 ? 'text-yellow-400' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white">
                      {idx === 0 && <span className="text-yellow-400 mr-1">Latest</span>}
                      {draw.title ? `${draw.title} · ` : ''}Draw #{String(draw.id).padStart(8, '0')}
                    </p>
                    <p className="text-xs text-gray-500" suppressHydrationWarning>
                      {draw.drawn_at
                        ? new Date(draw.drawn_at).toLocaleDateString('en-NG', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })
                        : '–'}
                    </p>
                  </div>
                </div>
                <div className="flex-1">
                  {draw.winning_numbers ? (
                    <WinningNumbers
                      numbers={[...draw.winning_numbers].sort((a, b) => a - b)}
                      size="md"
                    />
                  ) : (
                    <span className="text-sm text-gray-500">Pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
