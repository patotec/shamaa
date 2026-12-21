'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { betAviator, cashoutAviator, gameErrorMessage } from '@/lib/api/casino';
import { Plane, Zap, ArrowUpRight, ShieldCheck, History, DollarSign, RotateCcw, AlertTriangle, Trophy } from 'lucide-react';
import { toast } from 'sonner';

// Visual auto-cash-out ceiling. The client cannot know the secret crash point,
// so when the animation reaches this multiplier we ask the server to settle;
// the server decides win (pays the real elapsed multiplier) or bust. This only
// bounds the round — it never determines money.
const DISPLAY_CAP = 20;

export function AviatorGame() {
  const { profile, refreshProfile } = useAuth();

  // Game states: 'idle' | 'running' | 'crashed' | 'cashed_out'
  const [gameState, setGameState] = useState<'idle' | 'running' | 'crashed' | 'cashed_out'>('idle');
  const [multiplier, setMultiplier] = useState(1.0);
  const [betAmount, setBetAmount] = useState(5.0);
  const [winAmount, setWinAmount] = useState(0);
  const [history, setHistory] = useState<number[]>([1.45, 2.1, 1.15, 14.2, 3.8, 1.05, 5.4]);

  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const growthKRef = useRef<number>(0.09);
  const roundIdRef = useRef<number | null>(null);
  const settlingRef = useRef<boolean>(false);

  const walletBalance = parseFloat(profile?.wallet?.balance_usd || '0.00');

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Settle the current round on the server (manual cash-out, or auto at the cap).
  const settle = async () => {
    if (settlingRef.current || roundIdRef.current === null) return;
    settlingRef.current = true;
    if (animationRef.current) cancelAnimationFrame(animationRef.current);

    const roundId = roundIdRef.current;
    try {
      const res = await cashoutAviator(roundId);
      await refreshProfile();
      if (res.cashed_out) {
        const m = parseFloat(res.multiplier ?? '1.00');
        setMultiplier(m);
        setWinAmount(parseFloat(res.payout));
        setGameState('cashed_out');
        setHistory((prev) => [parseFloat(res.crash_point), ...prev.slice(0, 7)]);
        toast.success(`🎉 CASHED OUT @ ${m.toFixed(2)}x! Won $${res.payout}`);
      } else {
        const cp = parseFloat(res.crash_point);
        setMultiplier(cp);
        setGameState('crashed');
        setHistory((prev) => [cp, ...prev.slice(0, 7)]);
        toast.error(`💥 FLEW AWAY @ ${cp.toFixed(2)}x`);
      }
    } catch (err) {
      setGameState('idle');
      toast.error(gameErrorMessage(err, 'Failed to cash out.'));
    } finally {
      roundIdRef.current = null;
      settlingRef.current = false;
    }
  };

  const startRound = async () => {
    if (betAmount <= 0) {
      toast.error('Please enter a valid bet amount');
      return;
    }
    if (betAmount > walletBalance) {
      toast.error('Insufficient wallet balance');
      return;
    }
    if (gameState === 'running' || settlingRef.current) return;

    // Place the bet: the server debits the wallet and secretly fixes the crash
    // point. The browser NEVER learns it until the round settles.
    try {
      const res = await betAviator(betAmount);
      roundIdRef.current = res.round_id;
      growthKRef.current = res.growth_k || 0.09;
      await refreshProfile();
    } catch (err) {
      toast.error(gameErrorMessage(err, 'Failed to place bet. Check your balance.'));
      return;
    }

    setMultiplier(1.0);
    setWinAmount(0);
    setGameState('running');
    startTimeRef.current = Date.now();

    // Animate the multiplier in real time using the SAME growth curve the server
    // uses (exp(k * elapsed)), so the number on screen matches the server payout.
    const updateGame = () => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const current = Math.exp(growthKRef.current * elapsed);
      if (current >= DISPLAY_CAP) {
        setMultiplier(DISPLAY_CAP);
        settle(); // auto cash-out at the visual ceiling
        return;
      }
      setMultiplier(parseFloat(current.toFixed(2)));
      animationRef.current = requestAnimationFrame(updateGame);
    };
    animationRef.current = requestAnimationFrame(updateGame);
  };

  const cashOut = async () => {
    if (gameState !== 'running') return;
    await settle();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6 rounded-3xl bg-gradient-to-r from-[#181A28] to-[#121422] border border-[#2A3166]/50 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFB800]/10 border border-[#FFB800]/30 flex items-center justify-center text-[#FFB800] shadow-[0_0_15px_rgba(255,184,0,0.3)]">
            <Plane className="w-6 h-6 transform -rotate-45" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              SHAMAA AVIATOR <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 font-bold uppercase border border-red-500/30">CRASH GAME</span>
            </h1>
            <p className="text-xs text-gray-400 font-medium">Cash out before the plane flies away to win massive multipliers!</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#090C1F] border border-[#2A3166] px-4 py-2 rounded-2xl">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-gray-300 font-bold">Provably Fair Algorithm</span>
        </div>
      </div>

      {/* History Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
          <History className="w-3.5 h-3.5" /> Recent Crashes:
        </span>
        {history.map((val, idx) => (
          <span
            key={idx}
            className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 ${
              val >= 2.0
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {val.toFixed(2)}x
          </span>
        ))}
      </div>

      {/* Main Flight Stage Display */}
      <div className="relative w-full h-80 sm:h-96 rounded-3xl bg-[#080A18] border border-[#2A3166]/80 overflow-hidden shadow-2xl flex flex-col justify-between p-6">
        
        {/* Background Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#2A3166_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* Top Status Overlay */}
        <div className="relative z-10 flex justify-between items-start">
          <div className="bg-[#121424]/90 border border-[#2A3166] px-4 py-2 rounded-2xl backdrop-blur-md">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Current Bet</p>
            <p className="text-sm font-black text-white">${betAmount.toFixed(2)}</p>
          </div>

          <div className="bg-[#121424]/90 border border-[#2A3166] px-4 py-2 rounded-2xl backdrop-blur-md text-right">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Wallet Balance</p>
            <p className="text-sm font-black text-emerald-400">${walletBalance.toFixed(2)}</p>
          </div>
        </div>

        {/* Center Multiplier Indicator */}
        <div className="relative z-10 text-center my-auto">
          {gameState === 'idle' && (
            <div className="space-y-2">
              <p className="text-gray-400 text-sm font-medium">READY TO FLY?</p>
              <h2 className="text-6xl font-black text-white tracking-tight">1.00x</h2>
              <p className="text-xs text-yellow-400 font-bold">Set your bet & tap Take Off!</p>
            </div>
          )}

          {gameState === 'running' && (
            <div className="space-y-1">
              <h2 className="text-7xl sm:text-8xl font-black text-[#FFB800] tracking-tight drop-shadow-[0_0_30px_rgba(255,184,0,0.5)]">
                {multiplier.toFixed(2)}x
              </h2>
              <p className="text-sm font-bold text-emerald-400 animate-pulse">PLANE IS FLYING UP!</p>
            </div>
          )}

          {gameState === 'crashed' && (
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold">
                <AlertTriangle className="w-4 h-4" /> FLEW AWAY
              </div>
              <h2 className="text-6xl font-black text-red-500 tracking-tight">
                {multiplier.toFixed(2)}x
              </h2>
            </div>
          )}

          {gameState === 'cashed_out' && (
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                <Trophy className="w-4 h-4 text-yellow-400" /> CASHED OUT AT {multiplier.toFixed(2)}x!
              </div>
              <h2 className="text-6xl font-black text-emerald-400 tracking-tight">
                +${winAmount.toFixed(2)}
              </h2>
            </div>
          )}
        </div>

        {/* Animated Flying Plane Icon Graphic */}
        {gameState === 'running' && (
          <div 
            className="absolute z-10 transition-all duration-75 ease-out"
            style={{
              left: `${Math.min(80, (multiplier - 1) * 20 + 10)}%`,
              bottom: `${Math.min(70, (multiplier - 1) * 18 + 15)}%`,
            }}
          >
            <div className="w-12 h-12 rounded-full bg-[#FFB800] flex items-center justify-center text-black shadow-[0_0_25px_#FFB800] animate-bounce">
              <Plane className="w-6 h-6 transform -rotate-45" />
            </div>
          </div>
        )}

      </div>

      {/* Control Panel */}
      <div className="glass-panel p-6 rounded-3xl bg-[#131628] border border-[#2A3166] shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Bet Selector */}
          <div className="w-full sm:w-auto space-y-2">
            <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bet Amount ($ USD)</label>
            <div className="flex items-center gap-2">
              {[1, 5, 10, 25, 50].map((amt) => (
                <button
                  key={amt}
                  disabled={gameState === 'running'}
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

          {/* Action CTA Button */}
          <div className="w-full sm:w-72">
            {gameState === 'running' ? (
              <button
                onClick={cashOut}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xl transition-all shadow-[0_0_25px_rgba(46,204,113,0.5)] transform hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <span>CASH OUT</span>
                <span className="text-sm px-2 py-0.5 bg-black/20 rounded-lg">${(betAmount * multiplier).toFixed(2)}</span>
              </button>
            ) : (
              <button
                onClick={startRound}
                className="w-full py-4 rounded-2xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-black text-xl transition-all shadow-[0_0_20px_rgba(255,184,0,0.4)] transform hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5 fill-[#090C1F]" />
                <span>TAKE OFF (${betAmount.toFixed(2)})</span>
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
