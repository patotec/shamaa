'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { playWheel, gameErrorMessage } from '@/lib/api/casino';
import { RotateCcw, Trophy, Zap, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';

// These slots MUST mirror game_engine.WHEEL_SLOTS on the server, in order, so
// the visual wheel lands on the exact slot_index the server returns.
// Server: [0.0, 1.5, 2.0, 0.0, 3.0, 0.0, 1.2, 0.0]
const SLOTS = [
  { label: '0x', mult: 0.0, color: '#FF4D4D' },
  { label: '1.5x', mult: 1.5, color: '#2AE89C' },
  { label: '2.0x', mult: 2.0, color: '#8CE0FF' },
  { label: '0x', mult: 0.0, color: '#FF4D4D' },
  { label: '3.0x', mult: 3.0, color: '#FFB800' },
  { label: '0x', mult: 0.0, color: '#FF4D4D' },
  { label: '1.2x', mult: 1.2, color: '#2AE89C' },
  { label: '0x', mult: 0.0, color: '#FF4D4D' },
];

export function FortuneWheelGame() {
  const { profile, refreshProfile } = useAuth();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [betAmount, setBetAmount] = useState(5.0);
  const [lastWin, setLastWin] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const walletBalance = parseFloat(profile?.wallet?.balance_usd || '0.00');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const spinWheel = async () => {
    if (betAmount <= 0) return;
    if (betAmount > walletBalance) {
      toast.error('Insufficient wallet balance');
      return;
    }

    try {
      setSpinning(true);
      setLastWin(null);

      // The server picks the slot, debits the bet and credits any winnings
      // atomically, then tells us which slot_index to animate to.
      const result = await playWheel(betAmount);
      const targetIndex = result.slot_index;

      const segmentAngle = 360 / SLOTS.length;
      // Land the winning sector's centre under the top pointer, always spinning
      // forward at least five full turns from the current rotation.
      const pointerOffset = 360 - (targetIndex * segmentAngle + segmentAngle / 2);
      const base = Math.ceil(rotation / 360) * 360;
      const newRotation = base + 360 * 5 + pointerOffset;
      setRotation(newRotation);

      timerRef.current = setTimeout(async () => {
        setSpinning(false);
        const payout = parseFloat(result.payout);
        setLastWin(payout);
        await refreshProfile();
        if (result.won) {
          toast.success(`🎰 Wheel landed on ${SLOTS[targetIndex].label}! Won $${result.payout}`);
        } else {
          toast.error('Wheel landed on 0x! Better luck next spin.');
        }
      }, 4000);
    } catch (err) {
      setSpinning(false);
      toast.error(gameErrorMessage(err, 'Failed to spin wheel.'));
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6 rounded-3xl bg-gradient-to-r from-[#181A28] to-[#121422] border border-[#2A3166]/50 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFB800]/10 border border-[#FFB800]/30 flex items-center justify-center text-[#FFB800] shadow-[0_0_15px_rgba(255,184,0,0.3)]">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              LUCKY SPIN WHEEL <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold uppercase border border-amber-500/30">MULTIPLIER GAME</span>
            </h1>
            <p className="text-xs text-gray-400 font-medium">Spin the wheel to win up to 3x instant payouts!</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-[#090C1F] border border-emerald-500/30 px-4 py-2 rounded-2xl">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-black tabular-nums">${walletBalance.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 bg-[#090C1F] border border-[#2A3166] px-4 py-2 rounded-2xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-300 font-bold">Fair Random Generator</span>
          </div>
        </div>
      </div>

      {/* Wheel Stage Container */}
      <div className="relative w-full rounded-3xl bg-[#080A18] border border-[#2A3166]/80 p-8 shadow-2xl flex flex-col items-center justify-center space-y-6 overflow-hidden">
        
        {/* Wheel Pointer Indicator */}
        <div className="absolute top-4 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-[#FFB800] filter drop-shadow-[0_4px_10px_#FFB800]" />

        {/* Rotating Wheel Disc */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border-4 border-[#2A3166] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex items-center justify-center">
          <div 
            className="w-full h-full rounded-full transition-transform ease-out"
            style={{
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? '4000ms' : '0ms',
              background: 'conic-gradient(#FF4D4D 0deg 45deg, #2AE89C 45deg 90deg, #8CE0FF 90deg 135deg, #FF4D4D 135deg 180deg, #FFB800 180deg 225deg, #FF4D4D 225deg 270deg, #2AE89C 270deg 315deg, #FF4D4D 315deg 360deg)',
            }}
          >
            {/* Sector Labels */}
            {SLOTS.map((s, i) => {
              const angle = i * 45 + 22.5;
              return (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-xs text-white uppercase tracking-wider"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-110px) rotate(-${angle}deg)`,
                  }}
                >
                  {s.label}
                </div>
              );
            })}
          </div>

          {/* Center Wheel Hub */}
          <div className="absolute w-16 h-16 rounded-full bg-[#121422] border-4 border-[#FFB800] flex items-center justify-center text-white shadow-xl z-10">
            <Zap className="w-6 h-6 text-[#FFB800] fill-[#FFB800]" />
          </div>
        </div>

        {/* Result Announcement */}
        {lastWin !== null && (
          <div className="text-center animate-bounce">
            <p className="text-xs text-gray-400 font-bold uppercase">Spin Outcome</p>
            <p className={`text-2xl font-black ${lastWin > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {lastWin > 0 ? `+$${lastWin.toFixed(2)} WON!` : '0x NO WIN'}
            </p>
          </div>
        )}
      </div>

      {/* Control Panel */}
      <div className="glass-panel p-6 rounded-3xl bg-[#131628] border border-[#2A3166] shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-auto space-y-2">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bet Amount ($ USD)</label>
            <div className="flex items-center gap-2">
              {[1, 5, 10, 25, 50].map((amt) => (
                <button
                  key={amt}
                  disabled={spinning}
                  onClick={() => setBetAmount(amt)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    betAmount === amt
                      ? 'bg-[#FFB800] text-[#090C1F] shadow-md'
                      : 'bg-[#090C1F] border border-[#2A3166] text-gray-300 hover:text-white'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full sm:w-72">
            <button
              onClick={spinWheel}
              disabled={spinning}
              className="w-full py-4 rounded-2xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-black text-xl transition-all shadow-[0_0_20px_rgba(255,184,0,0.4)] transform hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <RotateCcw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'SPINNING...' : `SPIN ($${betAmount.toFixed(2)})`}</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
