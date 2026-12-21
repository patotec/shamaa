import { cn } from '@/lib/utils';
import { Trophy, Clock, Circle as XCircle, CircleCheck as CheckCircle2 } from 'lucide-react';
import { WinningNumbers } from './WinningNumbers';
import type { LotteryTicket } from '@/types';

interface TicketCardProps {
  ticket: LotteryTicket;
}

function formatWinAmount(amount?: string, currency?: string): string | null {
  const num = Number(amount || 0);
  if (!num || Number.isNaN(num)) return null;
  if (currency === 'NGN') {
    return `₦${num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const draw = ticket.lottery_draws ?? ticket.draw_details;
  const hasResult = draw?.winning_numbers && draw.winning_numbers.length > 0;
  const isWinner = ticket.is_winner;
  const matched = ticket.matched_count;
  const isJackpot = isWinner && matched >= 6;
  const formattedWin = formatWinAmount(ticket.win_amount, ticket.currency);
  const formattedStake = formatWinAmount(ticket.stake_amount, ticket.currency);

  const statusConfig = !hasResult
    ? { icon: Clock, label: 'Pending Draw', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' }
    : isJackpot
    ? { icon: Trophy, label: formattedWin ? `JACKPOT! ${formattedWin}` : 'JACKPOT!', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' }
    : isWinner
    ? { icon: Trophy, label: formattedWin ? `Won ${formattedWin} (${matched}/6)` : `Winner (${matched}/6)`, color: 'text-green-400 bg-green-500/10 border-green-500/20' }
    : matched >= 1
    ? { icon: CheckCircle2, label: `${matched} Match${matched > 1 ? 'es' : ''} · No Prize`, color: 'text-gray-400 bg-white/5 border-white/10' }
    : { icon: XCircle, label: 'No Match', color: 'text-gray-500 bg-white/5 border-white/10' };

  const { icon: StatusIcon, label, color } = statusConfig;

  return (
    <div className={cn(
      'rounded-2xl border p-5 transition-all',
      isJackpot
        ? 'bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/30 shadow-lg shadow-yellow-500/10'
        : isWinner
        ? 'bg-gradient-to-br from-green-500/10 to-transparent border-green-500/30 shadow-lg shadow-green-500/10'
        : 'bg-white/3 border-white/8'
    )}>
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <p className="text-xs text-gray-500" suppressHydrationWarning>
            {new Date(ticket.created_at).toLocaleDateString('en-NG', {
              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </p>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">
            {ticket.ticket_code || `#${String(ticket.id).padStart(8, '0')}`}
            {draw?.title ? ` · ${draw.title}` : ''}
            {formattedStake ? ` · Stake: ${formattedStake}` : ''}
          </p>
        </div>
        <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold shrink-0', color)}>
          <StatusIcon className="w-3.5 h-3.5" />
          {label}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-xs text-gray-500 mb-2">Your Numbers</p>
          <WinningNumbers
            numbers={[...ticket.picked_numbers].sort((a, b) => a - b)}
            userNumbers={draw?.winning_numbers ?? undefined}
            size="sm"
          />
        </div>

        {hasResult && draw?.winning_numbers && (
          <div>
            <p className="text-xs text-gray-500 mb-2">Winning Numbers</p>
            <WinningNumbers
              numbers={[...draw.winning_numbers].sort((a, b) => a - b)}
              size="sm"
            />
          </div>
        )}
      </div>
    </div>
  );
}
