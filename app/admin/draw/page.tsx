'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Shuffle, Zap, RefreshCw, CircleCheck as CheckCircle2, CircleAlert as AlertCircle, Plus, Clock } from 'lucide-react';
import { createNewDraw, getActiveDraw, getCompletedDraws, resolveDraw } from '@/lib/api/lottery';
import { WinningNumbers } from '@/components/lottery/WinningNumbers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LotteryDraw } from '@/types';

export default function AdminDrawPage() {
  const [activeDraw, setActiveDraw] = useState<LotteryDraw | null>(null);
  const [completedDraws, setCompletedDraws] = useState<LotteryDraw[]>([]);
  const [loading, setLoading] = useState(true);
  const [performing, setPerforming] = useState(false);
  const [manualNumbers, setManualNumbers] = useState<string[]>(['', '', '', '', '', '']);
  const [mode, setMode] = useState<'random' | 'manual'>('random');
  const [newDrawTitle, setNewDrawTitle] = useState('Evening 6/49 Draw');
  const [newDrawType, setNewDrawType] = useState<'auto' | 'manual'>('auto');
  const [newScheduledAt, setNewScheduledAt] = useState('');
  const [creatingDraw, setCreatingDraw] = useState(false);

  const handleCreateDraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingDraw(true);
    try {
      const iso = newScheduledAt ? new Date(newScheduledAt).toISOString() : undefined;
      await createNewDraw(newDrawType, newDrawTitle.trim() || 'Daily 6/49 Draw', iso);
      toast.success('New active 6/49 draw opened!');
      setNewScheduledAt('');
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to create draw');
    } finally {
      setCreatingDraw(false);
    }
  };

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [active, completed] = await Promise.all([getActiveDraw(), getCompletedDraws()]);
      setActiveDraw(active);
      setCompletedDraws(completed);
      // Auto draws are always settled server-side with provably-fair numbers;
      // manual entry would be ignored, so default to random for them.
      if (active?.draw_type === 'auto') setMode('random');
    } finally {
      setLoading(false);
    }
  };

  const handleDraw = async () => {
    if (!activeDraw) {
      toast.error('No active draw');
      return;
    }

    // Only pass numbers for a manual draw; the server generates provably-fair
    // numbers for random mode (and for any auto draw, regardless of input).
    let numbers: number[] | undefined;
    if (mode === 'manual' && activeDraw.draw_type === 'manual') {
      const parsed = manualNumbers.map((n) => parseInt(n));
      if (parsed.some((n) => isNaN(n) || n < 1 || n > 49)) {
        toast.error('All 6 numbers must be between 1 and 49');
        return;
      }
      if (new Set(parsed).size !== 6) {
        toast.error('All 6 numbers must be different');
        return;
      }
      numbers = parsed;
    }

    setPerforming(true);
    try {
      // The server draws (or validates) the numbers, pays winners atomically,
      // and closes the draw. We display whatever numbers it actually settled on.
      const resolved = await resolveDraw(activeDraw.id, numbers);
      const settled = resolved.winning_numbers?.length
        ? [...resolved.winning_numbers].sort((a, b) => a - b).join(', ')
        : '—';
      toast.success(`Draw resolved! Winning numbers: ${settled}`);
      await load();
      setManualNumbers(['', '', '', '', '', '']);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Draw failed');
    } finally {
      setPerforming(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Manage Draws</h1>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          {activeDraw ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <h2 className="font-semibold text-white">Active Draw Ready</h2>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-yellow-400" />
              <h2 className="font-semibold text-white">No Active Draw</h2>
            </>
          )}
        </div>

        {activeDraw && (
          <div className="space-y-1">
            <p className="text-sm text-gray-400">
              <strong className="text-white">{activeDraw.title || 'Daily 6/49 Draw'}</strong>{' '}
              (ID: <span className="font-mono text-white">#{String(activeDraw.id)}</span>)
              {' · '}Created: {new Date(activeDraw.created_at).toLocaleString()}
            </p>
            {activeDraw.scheduled_draw_at && (
              <p className="text-xs text-amber-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Expected Draw / Win Time: {new Date(activeDraw.scheduled_draw_at).toLocaleString()}
              </p>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setMode('random')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              mode === 'random'
                ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            <Shuffle className="w-4 h-4" /> Random Draw
          </button>
          <button
            onClick={() => setMode('manual')}
            disabled={activeDraw?.draw_type === 'auto'}
            title={activeDraw?.draw_type === 'auto' ? 'Auto draws are settled with provably-fair numbers' : undefined}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              mode === 'manual'
                ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" /> Manual Entry
          </button>
        </div>

        {mode === 'random' && (
          <p className="text-xs text-gray-500">
            The server will draw provably-fair winning numbers from its committed
            seed and pay out winners automatically.
          </p>
        )}

        {mode === 'manual' && activeDraw?.draw_type === 'manual' && (
          <div>
            <p className="text-sm text-gray-400 mb-3">Enter 6 winning numbers (1–49):</p>
            <div className="flex gap-3">
              {manualNumbers.map((val, idx) => (
                <Input
                  key={idx}
                  type="number"
                  min={1}
                  max={49}
                  value={val}
                  onChange={(e) => {
                    const next = [...manualNumbers];
                    next[idx] = e.target.value;
                    setManualNumbers(next);
                  }}
                  className="w-16 text-center bg-white/5 border-white/20 text-white text-lg font-bold"
                  placeholder="–"
                />
              ))}
            </div>
          </div>
        )}

        <Button
          onClick={handleDraw}
          disabled={performing || !activeDraw}
          className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold h-11 px-8 shadow-lg shadow-green-500/20"
        >
          {performing ? (
            <RefreshCw className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Shuffle className="w-4 h-4 mr-2" />
          )}
          {performing ? 'Processing...' : 'Perform Draw'}
        </Button>

        {!activeDraw && (
          <form onSubmit={handleCreateDraw} className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Open Next Active 6/49 Draw
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Draw Title</label>
                <Input
                  value={newDrawTitle}
                  onChange={(e) => setNewDrawTitle(e.target.value)}
                  placeholder="Evening 6/49 Draw"
                  className="bg-white/5 border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Expected Draw / Win Time</label>
                <Input
                  type="datetime-local"
                  value={newScheduledAt}
                  onChange={(e) => setNewScheduledAt(e.target.value)}
                  className="bg-white/5 border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Draw Type</label>
                <select
                  value={newDrawType}
                  onChange={(e) => setNewDrawType(e.target.value as 'auto' | 'manual')}
                  className="w-full h-10 rounded-md bg-[#090C1F] border border-white/15 px-3 text-sm text-white"
                >
                  <option value="auto">Auto (Provably Fair)</option>
                  <option value="manual">Manual</option>
                </select>
              </div>
            </div>
            <Button type="submit" disabled={creatingDraw} className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold">
              {creatingDraw ? 'Opening Draw...' : 'Create Active Draw'}
            </Button>
          </form>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Draw History</h2>
          <Button onClick={load} variant="ghost" size="sm" className="text-gray-400">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-white/5 border border-white/8 animate-pulse" />
            ))}
          </div>
        ) : completedDraws.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No draws completed yet</div>
        ) : (
          <div className="space-y-3">
            {completedDraws.map((draw, idx) => (
              <div key={draw.id} className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
                idx === 0 ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-white/3 border-white/8'
              }`}>
                <div className="sm:w-48">
                  <p className="text-xs font-medium text-white">#{draw.id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">
                    {draw.drawn_at ? new Date(draw.drawn_at).toLocaleString() : '–'}
                  </p>
                </div>
                {draw.winning_numbers && (
                  <WinningNumbers numbers={[...draw.winning_numbers].sort((a, b) => a - b)} size="sm" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
