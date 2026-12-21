'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Users, Search, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { getAllUsers, promoteToAdmin } from '@/lib/api/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Profile } from '@/types';
import { useAuth } from '@/hooks/useAuth';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { profile: currentProfile } = useAuth();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId: string, name: string) => {
    if (!confirm(`Promote ${name} to admin?`)) return;
    try {
      await promoteToAdmin(userId);
      toast.success(`${name} is now an admin`);
      await load();
    } catch {
      toast.error('Failed to promote user');
    }
  };

  const filtered = users.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-400" /> Users
          <span className="text-sm font-normal text-gray-500">({users.length})</span>
        </h1>
        <Button onClick={load} variant="outline" size="sm" className="border-white/20 text-gray-400">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-white/5 border border-white/8 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/3 border border-white/8 hover:border-white/15 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {u.full_name?.[0]?.toUpperCase() ?? '?'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white text-sm">{u.full_name || '(No name)'}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      u.role === 'admin'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{u.email}</p>
                  <p className="text-xs text-gray-600">{u.country}{u.state_city ? ` · ${u.state_city}` : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <p className="text-xs text-gray-600 hidden sm:block">
                  {new Date(u.created_at).toLocaleDateString()}
                </p>
                {u.role !== 'admin' && u.id !== currentProfile?.id && (
                  <Button
                    onClick={() => handlePromote(u.id, u.full_name)}
                    variant="outline"
                    size="sm"
                    className="text-xs border-green-500/30 text-green-400 hover:bg-green-500/10"
                  >
                    <ShieldCheck className="w-3 h-3 mr-1" /> Promote
                  </Button>
                )}
                {u.id === currentProfile?.id && (
                  <span className="text-xs text-yellow-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> You
                  </span>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-gray-500">No users found</div>
          )}
        </div>
      )}
    </div>
  );
}
