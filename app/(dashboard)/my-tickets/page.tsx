'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Ticket, Trophy, Circle as XCircle, Clock, RefreshCw } from 'lucide-react';
import { getMyTickets } from '@/lib/api/lottery';
import { useAuth } from '@/hooks/useAuth';
import { TicketCard } from '@/components/lottery/TicketCard';
import { Button } from '@/components/ui/button';
import type { LotteryTicket } from '@/types';

type Filter = 'all' | 'pending' | 'won' | 'lost';

export default function MyTicketsPage() {
  const { profile } = useAuth();
  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await getMyTickets();
      // Keep only the signed-in user's own online tickets (admins receive all tickets from /lottery/tickets/)
      const mine = profile?.id
        ? data.filter((t) => {
            const ownerId = t.profiles?.id ?? t.user_id ?? (t as any).user;
            return ownerId == null || String(ownerId) === String(profile.id);
          })
        : data;
      setTickets(mine);
    } catch {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const filtered = tickets.filter((t) => {
    const draw = t.lottery_draws ?? t.draw_details;
    const hasResult = Boolean(draw?.winning_numbers?.length);
    if (filter === 'pending') return !hasResult;
    if (filter === 'won') return t.is_winner;
    if (filter === 'lost') return hasResult && !t.is_winner;
    return true;
  });

  const stats = {
    total: tickets.length,
    won: tickets.filter((t) => t.is_winner).length,
    pending: tickets.filter((t) => !(t.lottery_draws ?? t.draw_details)?.winning_numbers?.length).length,
    jackpots: tickets.filter((t) => t.is_winner && t.matched_count >= 6).length,
  };

  const filters: { key: Filter; label: string; icon: React.ElementType; color: string }[] = [
    { key: 'all', label: 'All', icon: Ticket, color: 'text-gray-300' },
    { key: 'pending', label: 'Pending', icon: Clock, color: 'text-yellow-400' },
    { key: 'won', label: 'Winners', icon: Trophy, color: 'text-green-400' },
    { key: 'lost', label: 'No Prize', icon: XCircle, color: 'text-gray-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">My Tickets</h1>
          <p className="text-gray-400 mt-1">Track your lottery entries</p>
        </div>
        <Button
          onClick={loadTickets}
          variant="outline"
          size="sm"
          className="border-white/20 text-gray-400 hover:text-white"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Tickets', value: stats.total, color: 'text-white' },
          { label: 'Winners', value: stats.won, color: 'text-green-400' },
          { label: 'Jackpots (6/6)', value: stats.jackpots, color: 'text-yellow-400' },
          { label: 'Pending', value: stats.pending, color: 'text-yellow-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map(({ key, label, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
              filter === key
                ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400'
                : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
            }`}
          >
            <Icon className={`w-4 h-4 ${filter === key ? 'text-yellow-400' : color}`} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/8 p-5 animate-pulse">
              <div className="h-4 bg-white/10 rounded mb-4 w-2/3" />
              <div className="flex gap-2">
                {Array.from({ length: 6 }).map((_, j) => (
                  <div key={j} className="w-8 h-8 rounded-full bg-white/10" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Ticket className="w-14 h-14 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            {filter === 'all' ? 'No tickets yet' : `No ${filter} tickets`}
          </h3>
          <p className="text-gray-500">
            {filter === 'all' ? 'Play the lottery to see your tickets here.' : 'Try a different filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  );
}
