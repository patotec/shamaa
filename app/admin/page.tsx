'use client';

import { useEffect, useState } from 'react';
import { Users, Ticket, Trophy, Shuffle, RefreshCw, Store, Banknote } from 'lucide-react';
import { getAdminStats } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import type { AdminStats } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAdminStats();
      setStats(data);
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats
    ? [
        { icon: Users, label: 'Total Users', value: stats.total_users, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
        { icon: Store, label: 'Active Vendors', value: stats.total_vendors ?? 0, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
        { icon: Banknote, label: 'Pending Payouts', value: stats.pending_payouts ?? 0, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
        { icon: Ticket, label: 'Total Tickets', value: stats.total_tickets, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
        { icon: Trophy, label: 'Total Draws', value: stats.total_draws, color: 'text-green-400 bg-green-500/10 border-green-500/20' },
        {
          icon: Shuffle,
          label: 'Active Draw',
          value: stats.active_draw ? '1 Active' : 'None',
          color: stats.active_draw ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' : 'text-gray-500 bg-white/5 border-white/10',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <Button onClick={load} variant="outline" size="sm" className="border-white/20 text-gray-400">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-xl bg-white/5 border border-white/8 animate-pulse" />
            ))
          : statCards.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className={`rounded-xl border p-5 ${color}`}>
                <Icon className="w-6 h-6 mb-3" />
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs opacity-70 mt-1">{label}</p>
              </div>
            ))}
      </div>

      {stats?.active_draw && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wide mb-2">Active Draw</h2>
          <p className="text-white font-mono text-sm">ID: {stats.active_draw.id}</p>
          <p className="text-gray-400 text-sm mt-1">
            Created: {new Date(stats.active_draw.created_at).toLocaleString()}
          </p>
          <p className="text-gray-400 text-sm">Type: {stats.active_draw.draw_type}</p>
          <p className="text-yellow-400 text-sm font-medium mt-2">
            Accepting tickets now
          </p>
        </div>
      )}
    </div>
  );
}
