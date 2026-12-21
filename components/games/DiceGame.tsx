'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { playDice, gameErrorMessage } from '@/lib/api/casino';
import { Dices, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';

export function DiceGame() {
  const { profile, refreshProfile } = useAuth();
  const [betAmount, setBetAmount] = useState(5.0);
  const [targetNumber, setTargetNumber] = useState(50.0);
  const [rollType, setRollType] = useState<'over' | 'under'>('over');
  const [rolling, setRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [isWin, setIsWin] = useState<boolean | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const walletBalance = parseFloat(profile?.wallet?.balance_usd || '0.00');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Win chance & multiplier PREVIEW only — the authoritative multiplier/payout
  // is decided by the server (mirrors game_engine.dice_multiplier: 0.97 / chance).
  const winChance = rollType === 'over' ? (100 - targetNumber) : targetNumber;
  const multiplier = winChance > 0 ? parseFloat((97 / winChance).toFixed(2)) : 0;

  const rollDice = async () => {
    if (betAmount <= 0) return;
    if (betAmount > walletBalance) {
      toast.error('Insufficient wallet balance');
      return;
    }

    try {
      setRolling(true);
      setIsWin(null);

      // The server rolls the dice, applies the house edge, debits the bet and
      // credits any winnings atomically. The client never decides the outcome.
      const result = await playDice(betAmount, Math.round(targetNumber), rollType);

      // Brief suspense before revealing the server-decided roll.
      timerRef.current = setTimeout(async () => {
        const roll = parseFloat(result.roll);
        setLastRoll(roll);
        setIsWin(result.won);
        setRolling(false);
        await refreshProfile();
        if (result.won) {
          toast.success(`🎲 ROLLED ${roll.toFixed(2)}! WON $${result.payout} (${result.multiplier}x)`);
        } else {
          toast.error(`🎲 ROLLED ${roll.toFixed(2)}! Lost roll.`);
        }
      }, 800);
    } catch (err) {
      setRolling(false);
      toast.error(gameErrorMessage(err, 'Failed to roll dice.'));
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6 rounded-3xl bg-gradient-to-r from-[#181A28] to-[#121422] border border-[#2A3166]/50 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <Dices className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              HIGH-LOW DICE <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-bold uppercase border border-purple-500/30">PROVABLY FAIR</span>
            </h1>
            <p className="text-xs text-gray-400 font-medium">Predict if the roll will land OVER or UNDER your target number!</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-[#090C1F] border border-emerald-500/30 px-4 py-2 rounded-2xl">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-black tabular-nums">${walletBalance.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 bg-[#090C1F] border border-[#2A3166] px-4 py-2 rounded-2xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-300 font-bold">SHA-256 Verified</span>
          </div>
        </div>
      </div>

      {/* Main Stage & Slider */}
      <div className="glass-panel p-8 rounded-3xl bg-[#080A18] border border-[#2A3166] shadow-2xl space-y-8 text-center">
        
        {/* Dice Result Display */}
        <div className="space-y-2">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Dice Outcome</p>
          <div className="w-36 h-36 mx-auto rounded-3xl bg-[#131628] border-2 border-[#2A3166] flex items-center justify-center shadow-2xl">
            <span className={`text-5xl font-black ${
              rolling ? 'animate-pulse text-yellow-400' : isWin === true ? 'text-emerald-400' : isWin === false ? 'text-red-500' : 'text-white'
            }`}>
              {lastRoll !== null ? lastRoll.toFixed(2) : '50.00'}
            </span>
          </div>
        </div>

        {/* Target Slider & Odds Panel */}
        <div className="space-y-4 max-w-xl mx-auto">
          <div className="flex items-center justify-between text-sm font-bold text-gray-300">
            <span>Roll Target: {targetNumber.toFixed(2)}</span>
            <span className="text-purple-400">Win Chance: {winChance.toFixed(1)}%</span>
            <span className="text-emerald-400">Multiplier: {multiplier}x</span>
          </div>

          <input
            type="range"
            min="5"
            max="95"
            value={targetNumber}
            onChange={(e) => setTargetNumber(parseFloat(e.target.value))}
            disabled={rolling}
            className="w-full h-3 bg-[#1C1E28] rounded-lg appearance-none cursor-pointer accent-[#FFB800]"
          />

          <div className="flex justify-center gap-4 pt-2">
            <button
              onClick={() => setRollType('over')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                rollType === 'over'
                  ? 'bg-[#FFB800] text-black shadow-md'
                  : 'bg-[#1C1E28] text-gray-400 border border-[#2A3166]'
              }`}
            >
              ROLL OVER &gt; {targetNumber.toFixed(2)}
            </button>
            <button
              onClick={() => setRollType('under')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
                rollType === 'under'
                  ? 'bg-[#FFB800] text-black shadow-md'
                  : 'bg-[#1C1E28] text-gray-400 border border-[#2A3166]'
              }`}
            >
              ROLL UNDER &lt; {targetNumber.toFixed(2)}
            </button>
          </div>
        </div>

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
                  disabled={rolling}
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
              onClick={rollDice}
              disabled={rolling}
              className="w-full py-4 rounded-2xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-black text-xl transition-all shadow-[0_0_20px_rgba(255,184,0,0.4)] transform hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <Dices className={`w-5 h-5 ${rolling ? 'animate-spin' : ''}`} />
              <span>{rolling ? 'ROLLING...' : `ROLL DICE ($${betAmount.toFixed(2)})`}</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
