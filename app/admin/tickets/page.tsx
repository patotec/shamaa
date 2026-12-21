'use client';

import { useEffect, useState } from 'react';
import { Ticket, RefreshCw, Trophy, Search } from 'lucide-react';
import { getAllTickets } from '@/lib/api/lottery';
import { WinningNumbers } from '@/components/lottery/WinningNumbers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LotteryTicket } from '@/types';

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllTickets();
      setTickets(data);
    } finally {
      setLoading(false);
    }
  };

  const filtered = tickets.filter((t) => {
    const profile = t.profiles as { full_name?: string; email?: string } | undefined;
    const name = profile?.full_name?.toLowerCase() ?? '';
    const email = profile?.email?.toLowerCase() ?? '';
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q) || t.id.includes(q);
  });

  const winners = tickets.filter((t) => t.is_winner).length;
  const anyMatch = tickets.filter((t) => t.matched_count > 0 && !!t.lottery_draws?.winning_numbers).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Ticket className="w-6 h-6 text-yellow-400" /> All Tickets
          <span className="text-sm font-normal text-gray-500">({tickets.length})</span>
        </h1>
        <Button onClick={load} variant="outline" size="sm" className="border-white/20 text-gray-400">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-white">{tickets.length}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-yellow-400">{winners}</p>
          <p className="text-xs text-gray-500">Jackpots</p>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
          <p className="text-xl font-bold text-green-400">{anyMatch}</p>
          <p className="text-xs text-gray-500">Any Match</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          placeholder="Search by user or ticket ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-white/5 border border-white/8 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => {
            const profile = t.profiles as { full_name?: string; email?: string } | undefined;
            const draw = t.lottery_draws;
            const hasResult = !!draw?.winning_numbers;
            return (
              <div
                key={t.id}
                className={`p-4 rounded-xl border transition-all ${
                  t.is_winner
                    ? 'bg-yellow-500/5 border-yellow-500/20'
                    : t.matched_count > 0 && hasResult
                    ? 'bg-green-500/5 border-green-500/20'
                    : 'bg-white/3 border-white/8'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="sm:w-44 flex-shrink-0">
                    <p className="text-xs font-mono text-white">#{t.id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500">{profile?.full_name ?? '–'}</p>
                    <p className="text-xs text-gray-600">{new Date(t.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex-1">
                    <WinningNumbers
                      numbers={[...t.picked_numbers].sort((a, b) => a - b)}
                      userNumbers={draw?.winning_numbers ?? undefined}
                      size="sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {t.is_winner && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">
                        <Trophy className="w-3 h-3" /> Jackpot
                      </span>
                    )}
                    {!t.is_winner && t.matched_count > 0 && hasResult && (
                      <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
                        {t.matched_count} match
                      </span>
                    )}
                    {hasResult && t.matched_count === 0 && (
                      <span className="text-xs text-gray-500">No match</span>
                    )}
                    {!hasResult && (
                      <span className="text-xs text-yellow-400">Pending</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-gray-500">No tickets found</div>
          )}
        </div>
      )}
    </div>
  );
}
