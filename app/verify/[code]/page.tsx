'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck, AlertTriangle, Trophy, Clock, Store, ArrowLeft, RefreshCw, CheckCircle2,
} from 'lucide-react';
import { verifyTicketByCode } from '@/lib/api/vendor';
import { formatNgn } from '@/components/vendor/VendorTicketReceipt';
import type { LotteryTicket } from '@/types';

export default function VerifyTicketDetailPage() {
  const params = useParams();
  const code = decodeURIComponent(String(params?.code || ''));
  const [ticket, setTicket] = useState<LotteryTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await verifyTicketByCode(code);
        if (!cancelled) setTicket(data);
      } catch (err: any) {
        if (!cancelled) setError(err?.response?.data?.detail || 'Ticket not found on Shamaa servers.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [code]);

  const draw = ticket?.draw_details || ticket?.lottery_draws;
  const vendor = ticket?.vendor_details;
  const expectedTime = draw?.scheduled_draw_at
    ? new Date(draw.scheduled_draw_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Scheduled Draw';

  return (
    <div className="min-h-screen bg-[#090C1F] text-white flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-[#131633] border border-[#2A3166] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <Link href="/verify" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Check Another Ticket
          </Link>
          <span className="text-xs font-mono text-amber-400 font-bold">{code.toUpperCase()}</span>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
            <p className="text-sm text-gray-400">Verifying ticket authenticity...</p>
          </div>
        ) : error || !ticket ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>
            <h1 className="text-xl font-black text-red-400">Ticket Not Found</h1>
            <p className="text-sm text-gray-400">{error}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Authenticity Banner */}
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0" />
              <div>
                <h1 className="text-base font-black text-emerald-400">GENUINE SHAMAA TICKET</h1>
                <p className="text-xs text-gray-300">
                  Recorded on Shamaa Lottery servers on {new Date(ticket.created_at).toLocaleString('en-NG')}.
                </p>
              </div>
            </div>

            {/* Win / Pending Status Banner */}
            {draw?.is_active ? (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3">
                <Clock className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-amber-300">Draw Pending</p>
                  <p className="text-xs text-gray-300">Expected Draw Time: <strong>{expectedTime}</strong></p>
                </div>
              </div>
            ) : ticket.is_winner ? (
              <div className="bg-gradient-to-r from-emerald-500/20 to-amber-500/20 border border-emerald-400/40 rounded-2xl p-5 text-center space-y-1">
                <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="text-xs uppercase font-bold tracking-widest text-emerald-300">
                  CONGRATULATIONS · {ticket.matched_count}/6 MATCHED!
                </p>
                <p className="text-3xl font-black text-white">
                  {ticket.currency === 'NGN' ? formatNgn(ticket.win_amount) : `$${ticket.win_amount}`}
                </p>
                <p className="text-xs text-gray-300">
                  Payout Status:{' '}
                  <span className="font-bold uppercase text-amber-300">{ticket.payout_status || 'unclaimed'}</span>
                </p>
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <p className="text-sm font-bold text-gray-300">Draw Completed · {ticket.matched_count}/6 Matched</p>
                <p className="text-xs text-gray-500">Not a winning ticket this round. Better luck next draw!</p>
              </div>
            )}

            {/* Picked Numbers */}
            <div className="bg-[#090C1F] border border-[#2A3166] rounded-2xl p-4 space-y-3">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Game: <strong className="text-white">{draw?.title || 'Daily 6/49'} (#{draw?.id})</strong></span>
                <span>Stake: <strong className="text-amber-400">{ticket.currency === 'NGN' ? formatNgn(ticket.stake_amount) : `$${ticket.stake_amount}`}</strong></span>
              </div>
              <div className="flex justify-between gap-2">
                {[...ticket.picked_numbers].sort((a, b) => a - b).map((num) => {
                  const matched = draw?.winning_numbers?.includes(num);
                  return (
                    <div
                      key={num}
                      className={`w-11 h-11 rounded-full font-black text-sm flex items-center justify-center border ${
                        matched
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-500/30'
                          : 'bg-[#1A1F48] text-amber-400 border-[#2A3166]'
                      }`}
                    >
                      {String(num).padStart(2, '0')}
                    </div>
                  );
                })}
              </div>
              {draw?.winning_numbers && (
                <div className="pt-2 border-t border-[#2A3166]/60 text-xs text-gray-400">
                  Winning Numbers:{' '}
                  <span className="font-mono font-bold text-emerald-400">
                    {[...draw.winning_numbers].sort((a, b) => a - b).join(', ')}
                  </span>
                </div>
              )}
            </div>

            {/* Customer & Vendor Audit Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#090C1F] border border-[#2A3166] rounded-2xl p-4 space-y-1">
                <p className="text-[10px] font-bold uppercase text-gray-500">Player</p>
                <p className="font-bold text-white text-sm">{ticket.customer_name || ticket.profiles?.full_name || 'Player'}</p>
                {ticket.customer_phone && <p className="text-gray-400">{ticket.customer_phone}</p>}
              </div>
              <div className="bg-[#090C1F] border border-[#2A3166] rounded-2xl p-4 space-y-1">
                <p className="text-[10px] font-bold uppercase text-gray-500 flex items-center gap-1">
                  <Store className="w-3 h-3 text-amber-400" /> Authorized Vendor
                </p>
                <p className="font-bold text-white text-sm">{vendor?.shop_name || 'Online Purchase'}</p>
                {vendor?.vendor_code && (
                  <p className="text-amber-400 font-mono font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {vendor.vendor_code}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
