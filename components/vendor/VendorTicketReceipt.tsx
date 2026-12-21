'use client';

import { Printer, Share2, CheckCircle2, Clock, Store, Ticket as TicketIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { LotteryTicket } from '@/types';

interface VendorTicketReceiptProps {
  ticket: LotteryTicket;
  onClose?: () => void;
  onSellAnother?: () => void;
}

export function formatNgn(amount: string | number | undefined): string {
  const num = Number(amount || 0);
  return `₦${num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function VendorTicketReceipt({ ticket, onClose, onSellAnother }: VendorTicketReceiptProps) {
  const draw = ticket.draw_details || ticket.lottery_draws;
  const vendor = ticket.vendor_details;
  const code = ticket.ticket_code || `SHM-${ticket.id}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://shamaalottery.com';
  const verifyUrl = `${origin}/verify/${encodeURIComponent(code)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyUrl)}`;

  const expectedDrawTime = draw?.scheduled_draw_at
    ? new Date(draw.scheduled_draw_at).toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : draw?.drawn_at
    ? new Date(draw.drawn_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Next Scheduled Draw';

  const stake = Number(ticket.stake_amount || 500);
  const potentialWin = Number(ticket.potential_win_amount || stake * 1000);

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const numbersStr = [...ticket.picked_numbers].sort((a, b) => a - b).map((n) => String(n).padStart(2, '0')).join(' - ');
    const text = [
      `🎟️ *SHAMAA LOTTERY - OFFICIAL PLAY TICKET*`,
      `Ticket Code: *${code}*`,
      `Player: *${ticket.customer_name || 'Walk-in Player'}*`,
      `Game: *${draw?.title || '6/49 Lottery'} (Draw #${draw?.id || ticket.draw})*`,
      `Picked Numbers: *${numbersStr}*`,
      `Stake Paid: *${formatNgn(stake)}*`,
      `Max Potential Win (6/6): *${formatNgn(potentialWin)}*`,
      `Expected Draw Time: *${expectedDrawTime}*`,
      `Sold By: *${vendor?.shop_name || 'Verified Vendor'} (${vendor?.vendor_code || ''})*`,
      ``,
      `Verify ticket online: ${verifyUrl}`,
    ].join('\n');

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-vendor-ticket,
          #printable-vendor-ticket * {
            visibility: visible !important;
          }
          #printable-vendor-ticket {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 58mm !important;
            max-width: 58mm !important;
            padding: 8px !important;
            margin: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
            font-size: 11px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Printable Receipt Card */}
      <div
        id="printable-vendor-ticket"
        className="bg-white text-slate-900 rounded-2xl p-6 max-w-sm mx-auto border-2 border-dashed border-slate-300 shadow-2xl font-mono text-xs"
      >
        {/* Header */}
        <div className="text-center border-b-2 border-dashed border-slate-300 pb-3 mb-3">
          <p className="text-base font-black tracking-wider text-slate-950">SHAMAA LOTTERY</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
            Official Walk-In Proof of Play
          </p>
          <div className="mt-2 inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
            <CheckCircle2 className="w-3 h-3" /> CONFIRMED & PAID
          </div>
        </div>

        {/* Ticket Code & Timestamp */}
        <div className="space-y-1 border-b border-dashed border-slate-300 pb-3 mb-3">
          <div className="flex justify-between">
            <span className="text-slate-500">TICKET CODE:</span>
            <span className="font-black text-slate-950 text-sm">{code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">ISSUED AT:</span>
            <span className="font-semibold">
              {new Date(ticket.created_at).toLocaleString('en-NG', { dateStyle: 'short', timeStyle: 'short' })}
            </span>
          </div>
        </div>

        {/* Player Details */}
        <div className="space-y-1 border-b border-dashed border-slate-300 pb-3 mb-3">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Player Details</p>
          <div className="flex justify-between">
            <span className="text-slate-500">NAME:</span>
            <span className="font-bold text-slate-950">{ticket.customer_name || 'Walk-in Customer'}</span>
          </div>
          {ticket.customer_phone && (
            <div className="flex justify-between">
              <span className="text-slate-500">PHONE:</span>
              <span className="font-semibold">{ticket.customer_phone}</span>
            </div>
          )}
        </div>

        {/* Game Details */}
        <div className="space-y-2 border-b border-dashed border-slate-300 pb-3 mb-3">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <TicketIcon className="w-3 h-3" /> 6/49 Game Details
          </p>
          <div className="flex justify-between">
            <span className="text-slate-500">DRAW:</span>
            <span className="font-bold">{draw?.title || 'Daily 6/49 Draw'} (#{draw?.id || ticket.draw})</span>
          </div>
          <div>
            <span className="text-slate-500 block mb-1">LUCKY NUMBERS (6/49):</span>
            <div className="flex justify-between gap-1">
              {[...ticket.picked_numbers].sort((a, b) => a - b).map((num) => (
                <span
                  key={num}
                  className="w-9 h-9 rounded-full bg-slate-900 text-amber-400 font-black text-sm flex items-center justify-center border border-slate-700"
                >
                  {String(num).padStart(2, '0')}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-between pt-1">
            <span className="text-slate-500">STAKE PAID:</span>
            <span className="font-black text-sm text-slate-950">{formatNgn(stake)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">TOP WIN (6/6):</span>
            <span className="font-black text-emerald-700">{formatNgn(potentialWin)}</span>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 mt-1">
            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-900">
              <Clock className="w-3 h-3" /> EXPECTED DRAW / WIN TIME:
            </div>
            <p className="font-black text-amber-950 text-xs mt-0.5">{expectedDrawTime}</p>
          </div>
          <p className="text-[9px] text-slate-500 leading-tight">
            Prizes: 3 hits = {formatNgn(stake * 2)} · 4 hits = {formatNgn(stake * 10)} · 5 hits = {formatNgn(stake * 100)} · 6 hits = {formatNgn(stake * 1000)}
          </p>
        </div>

        {/* Vendor Details */}
        <div className="space-y-1 border-b border-dashed border-slate-300 pb-3 mb-3">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Store className="w-3 h-3" /> Sold By (Authorized Vendor)
          </p>
          <div className="flex justify-between">
            <span className="text-slate-500">SHOP:</span>
            <span className="font-bold">{vendor?.shop_name || 'Shamaa Shop'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">VENDOR ID:</span>
            <span className="font-bold">{vendor?.vendor_code || 'VERIFIED'}</span>
          </div>
          {vendor?.shop_address && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">LOCATION:</span>
              <span className="text-right">{vendor.shop_address}</span>
            </div>
          )}
        </div>

        {/* QR Code */}
        <div className="text-center space-y-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl}
            alt={`Verify ${code}`}
            className="w-28 h-28 mx-auto rounded-lg border border-slate-200 p-1"
          />
          <p className="text-[10px] font-bold text-slate-700">Scan QR or visit /verify to confirm ticket</p>
          <p className="text-[9px] text-slate-500">
            Keep this ticket safe! Wins ₦50,000+ are paid directly to customer&apos;s bank account.
          </p>
        </div>
      </div>

      {/* Action Buttons (Not Printed) */}
      <div className="no-print flex flex-wrap items-center justify-center gap-2 max-w-sm mx-auto">
        <Button onClick={handlePrint} className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold flex-1">
          <Printer className="w-4 h-4 mr-1.5" /> Print / Save PDF
        </Button>
        <Button onClick={handleShareWhatsApp} variant="outline" className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 flex-1">
          <Share2 className="w-4 h-4 mr-1.5" /> WhatsApp
        </Button>
        {onSellAnother && (
          <Button onClick={onSellAnother} variant="outline" className="border-white/20 text-white w-full">
            + Sell Next Ticket
          </Button>
        )}
        {onClose && !onSellAnother && (
          <Button onClick={onClose} variant="ghost" className="text-gray-400 w-full">
            <X className="w-4 h-4 mr-1" /> Close Receipt
          </Button>
        )}
      </div>
    </div>
  );
}
