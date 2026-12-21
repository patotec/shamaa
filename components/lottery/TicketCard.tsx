import { cn } from '@/lib/utils';
import { Trophy, Clock, Circle as XCircle, CircleCheck as CheckCircle2 } from 'lucide-react';
import { WinningNumbers } from './WinningNumbers';
import type { LotteryTicket } from '@/types';

interface TicketCardProps {
  ticket: LotteryTicket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const draw = ticket.lottery_draws;
  const hasResult = draw?.winning_numbers && draw.winning_numbers.length > 0;
  const isWinner = ticket.is_winner;
  const matched = ticket.matched_count;

  const statusConfig = !hasResult
    ? { icon: Clock, label: 'Pending Draw', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' }
    : isWinner
    ? { icon: Trophy, label: 'JACKPOT!', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' }
    : matched >= 1
    ? { icon: CheckCircle2, label: `${matched} Match${matched > 1 ? 'es' : ''}`, color: 'text-green-400 bg-green-500/10 border-green-500/20' }
    : { icon: XCircle, label: 'No Match', color: 'text-gray-500 bg-white/5 border-white/10' };

  const { icon: StatusIcon, label, color } = statusConfig;

  return (
    <div className={cn(
      'rounded-2xl border p-5 transition-all',
      isWinner
        ? 'bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/30 shadow-lg shadow-yellow-500/10'
        : hasResult && matched >= 1
        ? 'bg-gradient-to-br from-green-500/5 to-transparent border-green-500/20'
        : 'bg-white/3 border-white/8'
    )}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs text-gray-500" suppressHydrationWarning>
            {new Date(ticket.created_at).toLocaleDateString('en-NG', {
              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </p>
          <p className="text-xs text-gray-600 mt-0.5 font-mono">#{String(ticket.id).padStart(8, '0')}</p>
        </div>
        <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold', color)}>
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
