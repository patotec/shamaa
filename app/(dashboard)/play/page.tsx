'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Ticket, RefreshCw, Sparkles, Trophy, Info, Copy, Check } from 'lucide-react';
import Image from 'next/image';
import { getActiveDraw, submitTicket } from '@/lib/api/lottery';
import { useAuth } from '@/hooks/useAuth';
import { NumberPicker } from '@/components/lottery/NumberPicker';
import { DrawCountdown } from '@/components/lottery/DrawCountdown';
import { WinningNumbers } from '@/components/lottery/WinningNumbers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatNgn } from '@/components/vendor/VendorTicketReceipt';
import type { LotteryDraw, LotteryTicket } from '@/types';

const MIN_STAKE_NGN = 500;
const QUICK_STAKES = [500, 1000, 2000, 5000, 10000];

export default function PlayPage() {
  const { profile, refreshProfile } = useAuth();
  const [activeDraw, setActiveDraw] = useState<LotteryDraw | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [stakeAmount, setStakeAmount] = useState<string>(String(MIN_STAKE_NGN));
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<LotteryTicket | null>(null);
  const [loadingDraw, setLoadingDraw] = useState(true);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const numericStake = Number(stakeAmount || 0);
  const effectiveStake = !Number.isNaN(numericStake) && numericStake >= MIN_STAKE_NGN ? numericStake : MIN_STAKE_NGN;

  useEffect(() => {
    loadActiveDraw();
  }, []);

  const loadActiveDraw = async () => {
    setLoadingDraw(true);
    try {
      const draw = await getActiveDraw();
      setActiveDraw(draw);
    } catch {
      toast.error('Failed to load active draw');
    } finally {
      setLoadingDraw(false);
    }
  };

  const handleQuickPick = () => {
    const numbers: number[] = [];
    while (numbers.length < 6) {
      const n = Math.floor(Math.random() * 49) + 1;
      if (!numbers.includes(n)) numbers.push(n);
    }
    setSelected(numbers);
  };

  const handleSubmit = async () => {
    if (selected.length !== 6) {
      toast.error('Please pick exactly 6 numbers');
      return;
    }
    if (Number.isNaN(numericStake) || numericStake < MIN_STAKE_NGN) {
      toast.error(`Minimum ticket stake is ${formatNgn(MIN_STAKE_NGN)}`);
      return;
    }
    if (!activeDraw) {
      toast.error('No active draw available');
      return;
    }
    setSubmitting(true);
    try {
      const ticket = await submitTicket(activeDraw.id, selected, numericStake);
      await refreshProfile();
      toast.success('Ticket submitted! Good luck!');
      setSubmittedTicket(ticket);
    } catch (err: any) {
      const data = err?.response?.data;
      const msg =
        (typeof data?.detail === 'string' && data.detail) ||
        (Array.isArray(data?.draw) && data.draw[0]) ||
        (Array.isArray(data?.picked_numbers) && data.picked_numbers[0]) ||
        (Array.isArray(data?.stake_amount) && data.stake_amount[0]) ||
        (err instanceof Error ? err.message : 'Submission failed');
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInvite = async () => {
    const ref = profile?.username || profile?.id || '';
    const inviteUrl = `${window.location.origin}/register${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      toast.success('Invitation link copied to clipboard!');
      setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      toast.error('Could not copy link. Please copy the page URL manually.');
    }
  };

  const handlePlayAgain = () => {
    setSelected([]);
    setStakeAmount(String(MIN_STAKE_NGN));
    setSubmittedTicket(null);
  };

  if (loadingDraw) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 border-pink-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-medium">Loading draw...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* 3D Banner */}
      <div className="relative overflow-hidden rounded-[2rem] gradient-pink-orange p-8 sm:p-12 text-white flex flex-col sm:flex-row items-center justify-between shadow-2xl">
        <div className="relative z-10 max-w-md">
          <h1 className="text-5xl sm:text-6xl font-black mb-4 tracking-tight leading-[1.1]">A Dream <br/> Chance</h1>
          <p className="text-white/90 text-lg mb-8 font-medium">Participate in the live lottery and make your dreams come true.</p>
          <div className="inline-flex flex-col bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-white/80 mb-1">
              {activeDraw?.title ? `${activeDraw.title} closes in:` : 'Draw closes in:'}
            </p>
            <DrawCountdown targetTime={activeDraw?.scheduled_draw_at} />
          </div>
        </div>
        
        <div className="relative z-10 w-72 h-72 mt-10 sm:mt-0">
          <Image 
            src="/images/lottery_balls_3d_1783785779854.png" 
            alt="3D Lottery Balls" 
            fill 
            className="object-contain animate-float drop-shadow-2xl"
            sizes="(max-width: 768px) 100vw, 300px"
          />
        </div>

        {/* Decorative background shapes */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-10%] w-64 h-64 bg-black/20 rounded-full blur-3xl" />
      </div>

      {!activeDraw ? (
        <div className="glass-panel text-center py-20">
          <Trophy className="w-20 h-20 text-gray-700 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-white mb-3">No Active Draw</h2>
          <p className="text-gray-400 mb-8 max-w-sm mx-auto">There is no active draw at the moment. Please check back later!</p>
          <Button onClick={loadActiveDraw} className="btn-premium gradient-cyan-blue px-8 h-12 rounded-xl">
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh Page
          </Button>
        </div>
      ) : submittedTicket ? (
        <div className="glass-panel p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center mx-auto mb-8 shadow-[0_0_20px_rgba(52,211,153,0.4)]">
            <Ticket className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Ticket Confirmed!</h2>
          <p className="text-gray-400 mb-2 text-lg">Your lucky numbers are securely recorded in the ledger.</p>
          <p className="text-sm text-gray-300 mb-8">
            {submittedTicket.ticket_code && (
              <>
                Ticket Code: <span className="font-mono font-bold text-amber-400">{submittedTicket.ticket_code}</span> ·{' '}
              </>
            )}
            Stake Paid: <span className="font-bold text-white">{formatNgn(submittedTicket.stake_amount ?? numericStake)}</span>
          </p>
          <div className="flex justify-center mb-10">
            <WinningNumbers numbers={[...selected].sort((a, b) => a - b)} size="lg" />
          </div>
          <Button
            onClick={handlePlayAgain}
            className="btn-premium gradient-cyan-blue px-10 h-14 rounded-2xl text-lg w-full sm:w-auto"
          >
            <Sparkles className="w-5 h-5 mr-2" /> Play Another Ticket
          </Button>
        </div>
      ) : (
        <div className="glass-panel p-8 sm:p-10 relative overflow-hidden">
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
              <Info className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Pick Your Numbers</h3>
              <p className="text-gray-400 mt-1">
                Minimum Stake: <span className="text-white font-bold">₦500.00</span> (NGN)
              </p>
            </div>
          </div>

          <NumberPicker selected={selected} onChange={setSelected} />

          {/* Stake Amount Selector (NGN >= ₦500) */}
          <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-sm font-semibold text-gray-300">
                Ticket Stake Amount <span className="text-amber-400">(Min ₦500)</span>
              </label>
              <span className="text-xs text-gray-400">
                Top Jackpot (6/6): <strong className="text-emerald-400">{formatNgn(effectiveStake * 1000)}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_STAKES.map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => setStakeAmount(String(amt))}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                    numericStake === amt
                      ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-md shadow-amber-400/25'
                      : 'bg-white/5 text-gray-300 border-white/10 hover:border-amber-400/50 hover:text-white'
                  }`}
                >
                  ₦{amt.toLocaleString('en-NG')}
                </button>
              ))}
            </div>
            <div className="relative max-w-xs">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 font-bold">₦</span>
              <Input
                type="number"
                min={MIN_STAKE_NGN}
                step={50}
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className="pl-9 h-12 bg-[#1e1f2b] border-white/10 text-white font-bold text-base rounded-xl"
              />
            </div>
            {numericStake > 0 && numericStake < MIN_STAKE_NGN && (
              <p className="text-xs text-red-400">Minimum ticket stake is ₦500.00.</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8">
            <Button
              variant="outline"
              onClick={handleQuickPick}
              className="w-full sm:w-1/3 bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20 h-14 rounded-2xl text-lg font-medium shadow-inner"
            >
              <Sparkles className="w-5 h-5 mr-2 text-cyan-400" /> Quick Pick
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={selected.length !== 6 || numericStake < MIN_STAKE_NGN || submitting}
              className="w-full sm:w-2/3 btn-premium gradient-cyan-blue h-14 rounded-2xl text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <RefreshCw className="w-5 h-5 animate-spin mr-2" />
              ) : (
                <Ticket className="w-5 h-5 mr-2" />
              )}
              {submitting ? 'Submitting...' : `Submit Ticket — ${formatNgn(effectiveStake)}`}
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="glass-panel p-8 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />
          <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
            <Trophy className="w-6 h-6 text-pink-400" /> Prize Structure
          </h3>
          <p className="text-xs text-gray-400 mb-6">
            Payouts for a <span className="text-white font-semibold">{formatNgn(effectiveStake)}</span> stake (min ₦500)
          </p>
          <div className="space-y-4 relative z-10">
            {[
              { match: '6/6 Matches (1000x)', prize: formatNgn(effectiveStake * 1000), glow: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
              { match: '5/6 Matches (100x)', prize: formatNgn(effectiveStake * 100), glow: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
              { match: '4/6 Matches (10x)', prize: formatNgn(effectiveStake * 10), glow: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
              { match: '3/6 Matches (2x)', prize: formatNgn(effectiveStake * 2), glow: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
            ].map(({ match, prize, glow, bg }) => (
              <div key={match} className={`flex items-center justify-between p-4 rounded-2xl border ${bg}`}>
                <span className="text-gray-200 font-medium">{match}</span>
                <span className={`font-black text-lg ${glow}`}>{prize}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] gradient-cyan-blue p-8 relative overflow-hidden flex flex-col justify-center shadow-2xl">
          <div className="relative z-10 max-w-[220px]">
            <h3 className="text-3xl font-black text-white mb-3 tracking-tight leading-tight">Invite Your Friends</h3>
            <p className="text-white/90 text-base mb-8 font-medium">Earn income and increase your lottery chances.</p>
            <Button
              type="button"
              onClick={handleCopyInvite}
              className="bg-white text-blue-600 hover:bg-white/90 rounded-2xl font-bold shadow-xl h-12 px-6"
            >
              {copiedInvite ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copiedInvite ? 'Link Copied!' : 'Get Invitation Link'}
            </Button>
          </div>
          
          <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-64 h-64 mix-blend-screen opacity-90 drop-shadow-2xl">
             <Image 
                src="/images/wallet_3d_1783785788557.png" 
                alt="3D Wallet" 
                fill 
                className="object-contain animate-float-delayed drop-shadow-2xl"
                sizes="(max-width: 768px) 100vw, 256px"
              />
          </div>
        </div>
      </div>
    </div>
  );
}
