'use client';

import Link from 'next/link';
import { User, Search, Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';

export function TopHeader() {
  const { user, profile } = useAuth();

  return (
    <header className="sticky top-0 z-40 h-24 px-8 flex items-center justify-between glass-panel rounded-none border-x-0 border-t-0 backdrop-blur-3xl bg-[#1e1f2b]/90 shadow-sm">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-pink-400 transition-colors" />
          <Input 
            type="text" 
            placeholder="Search draws, tickets, or games..." 
            className="w-full pl-12 h-12 bg-[#262837] border-white/5 rounded-2xl text-white focus-visible:ring-1 focus-visible:ring-pink-500 shadow-inner"
          />
        </div>
      </div>

      <div className="flex items-center gap-6 ml-4">
        <button className="relative text-gray-400 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5">
          <Bell className="w-6 h-6" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-pink-500 rounded-full shadow-[0_0_10px_#ec4899]" />
        </button>

        <div className="h-8 w-px bg-white/10" />

        <Link href="/profile" className="flex items-center gap-4 group cursor-pointer hover:bg-white/5 p-2 rounded-2xl transition-colors">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-white group-hover:text-pink-400 transition-colors">
              {profile?.full_name || user?.email}
            </p>
            <p className="text-xs text-gray-400 font-medium">
              {profile?.role === 'admin' ? 'Administrator' : 'Player'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl gradient-cyan-blue flex items-center justify-center group-hover:scale-105 transition-transform">
            <User className="w-6 h-6 text-white" />
          </div>
        </Link>
      </div>
    </header>
  );
}
