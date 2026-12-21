'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { startMines, revealMine, cashoutMines, gameErrorMessage } from '@/lib/api/casino';
import { Bomb, Gem, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';

interface Tile {
  isMine: boolean;
  revealed: boolean;
}

export function MinesGame() {
  const { profile, refreshProfile } = useAuth();
  const [minesCount, setMinesCount] = useState(3);
  const [betAmount, setBetAmount] = useState(5.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [grid, setGrid] = useState<Tile[]>([]);
  const [gemsFound, setGemsFound] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [potentialPayout, setPotentialPayout] = useState('0.00');
  const [gameOver, setGameOver] = useState(false);
  const [roundId, setRoundId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const walletBalance = parseFloat(profile?.wallet?.balance_usd || '0.00');

  const startMinesGame = async () => {
    if (betAmount <= 0) return;
    if (betAmount > walletBalance) {
      toast.error('Insufficient wallet balance');
      return;
    }
    if (busy) return;

    try {
      setBusy(true);
      // The server debits the bet and secretly places the mines. The layout is
      // NEVER sent to the browser — tiles are only resolved as we reveal them.
      const res = await startMines(betAmount, minesCount);
      setRoundId(res.round_id);
      setGrid(Array.from({ length: res.total_tiles }, () => ({ isMine: false, revealed: false })));
      setGemsFound(0);
      setMultiplier(parseFloat(res.current_multiplier));
      setPotentialPayout('0.00');
      setIsPlaying(true);
      setGameOver(false);
      await refreshProfile();
    } catch (err) {
      toast.error(gameErrorMessage(err, 'Failed to start Mines game.'));
    } finally {
      setBusy(false);
    }
  };

  const clickTile = async (index: number) => {
    if (!isPlaying || gameOver || busy || roundId === null) return;
    if (grid[index]?.revealed) return;

    try {
      setBusy(true);
      const res = await revealMine(roundId, index);

      if (res.busted) {
        // Hit a mine: the server settled the round as a loss and now reveals the
        // full mine layout so the player can verify it.
        const mines = new Set(res.mine_positions ?? []);
        setGrid((prev) =>
          prev.map((t, i) => ({
            isMine: mines.has(i),
            revealed: mines.has(i) || i === index || t.revealed,
          }))
        );
        setIsPlaying(false);
        setGameOver(true);
        setRoundId(null);
        await refreshProfile();
        toast.error('💥 BOOM! You hit a mine!');
      } else {
        // Safe gem.
        setGrid((prev) => prev.map((t, i) => (i === index ? { isMine: false, revealed: true } : t)));
        setGemsFound(res.gems ?? 0);
        setMultiplier(parseFloat(res.current_multiplier ?? '1.00'));
        setPotentialPayout(res.potential_payout ?? '0.00');
        toast.success(`💎 Safe Gem! Multiplier: ${res.current_multiplier}x`);
      }
    } catch (err) {
      toast.error(gameErrorMessage(err, 'Failed to reveal tile.'));
    } finally {
      setBusy(false);
    }
  };

  const cashOutMines = async () => {
    if (!isPlaying || gemsFound === 0 || roundId === null || busy) return;

    try {
      setBusy(true);
      // The server computes the payout from the revealed gems and credits the
      // wallet atomically; the client only asks to cash out.
      const res = await cashoutMines(roundId);
      const mines = new Set(res.mine_positions ?? []);
      setGrid((prev) => prev.map((t, i) => (mines.has(i) ? { isMine: true, revealed: true } : t)));
      setMultiplier(parseFloat(res.multiplier));
      setIsPlaying(false);
      setGameOver(true);
      setRoundId(null);
      await refreshProfile();
      toast.success(`🎉 CASHED OUT @ ${parseFloat(res.multiplier).toFixed(2)}x! Won $${res.payout}`);
    } catch (err) {
      toast.error(gameErrorMessage(err, 'Failed to cash out.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6 rounded-3xl bg-gradient-to-r from-[#181A28] to-[#121422] border border-[#2A3166]/50 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <Gem className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              MINES CASHOUT <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 font-bold uppercase border border-cyan-500/30">RISK GAME</span>
            </h1>
            <p className="text-xs text-gray-400 font-medium">Uncover safe gems to multiply your payout! Avoid the hidden bombs.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-[#090C1F] border border-emerald-500/30 px-4 py-2 rounded-2xl">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-black tabular-nums">${walletBalance.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 bg-[#090C1F] border border-[#2A3166] px-4 py-2 rounded-2xl">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-300 font-bold">Provably Fair Grid</span>
          </div>
        </div>
      </div>

      {/* Main Grid & Stats Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Control Column */}
        <div className="glass-panel p-6 rounded-3xl bg-[#131628] border border-[#2A3166] space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bet Amount ($ USD)</label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 5, 10, 25].map((amt) => (
                  <button
                    key={amt}
                    disabled={isPlaying}
                    onClick={() => setBetAmount(amt)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      betAmount === amt
                        ? 'bg-[#FFB800] text-[#090C1F]'
                        : 'bg-[#090C1F] border border-[#2A3166] text-gray-300'
                    }`}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Mines Count</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 3, 5, 10].map((count) => (
                  <button
                    key={count}
                    disabled={isPlaying}
                    onClick={() => setMinesCount(count)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      minesCount === count
                        ? 'bg-red-500 text-white'
                        : 'bg-[#090C1F] border border-[#2A3166] text-gray-300'
                    }`}
                  >
                    💣 {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#090C1F] border border-[#2A3166] p-4 rounded-2xl space-y-1">
              <p className="text-[10px] text-gray-400 font-bold uppercase">Current Multiplier</p>
              <p className="text-3xl font-black text-cyan-400">{multiplier.toFixed(2)}x</p>
              <p className="text-xs text-emerald-400 font-semibold">Gems Found: {gemsFound}</p>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            {isPlaying ? (
              <button
                onClick={cashOutMines}
                disabled={gemsFound === 0 || busy}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-black text-lg transition-all shadow-[0_0_20px_rgba(46,204,113,0.4)] disabled:opacity-50"
              >
                CASH OUT (${potentialPayout})
              </button>
            ) : (
              <button
                onClick={startMinesGame}
                disabled={busy}
                className="w-full py-4 rounded-2xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-black text-lg transition-all shadow-[0_0_20px_rgba(255,184,0,0.4)] disabled:opacity-50"
              >
                {busy ? 'STARTING...' : `START GAME ($${betAmount.toFixed(2)})`}
              </button>
            )}
          </div>
        </div>

        {/* Right 5x5 Mines Grid */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl bg-[#080A18] border border-[#2A3166] shadow-2xl flex items-center justify-center min-h-[380px]">
          {grid.length === 0 ? (
            <div className="text-center space-y-2">
              <Gem className="w-12 h-12 text-cyan-400 mx-auto animate-pulse" />
              <p className="text-white font-bold">Press Start Game to reveal the grid</p>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-3 w-full max-w-sm">
              {grid.map((tile, idx) => (
                <button
                  key={idx}
                  onClick={() => clickTile(idx)}
                  disabled={!isPlaying || tile.revealed || busy}
                  className={`aspect-square rounded-2xl flex items-center justify-center border text-lg transition-all transform active:scale-95 ${
                    !tile.revealed
                      ? 'bg-[#181A28] border-[#2A3166] hover:border-[#FFB800]'
                      : tile.isMine
                      ? 'bg-red-500/20 border-red-500 text-red-400'
                      : 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                  }`}
                >
                  {tile.revealed ? (
                    tile.isMine ? <Bomb className="w-6 h-6 text-red-400" /> : <Gem className="w-6 h-6 text-cyan-400" />
                  ) : (
                    <span className="text-xs text-gray-600 font-bold">?</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
