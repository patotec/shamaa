'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Trophy, Ticket, ChartBar, Gamepad2, LogOut, ShieldCheck, Home, Store } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const navItems = [
  { href: '/play', label: 'Dashboard', icon: Home },
  { href: '/my-tickets', label: 'My Tickets', icon: Ticket },
  { href: '/results', label: 'Results', icon: ChartBar },
  { href: '/games', label: 'Mini Games', icon: Gamepad2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 glass-panel rounded-none border-y-0 border-l-0 z-50 flex flex-col hidden md:flex bg-[#1e1f2b] shadow-[10px_0_30px_rgba(0,0,0,0.2)]">
      <div className="p-6 border-b border-white/5">
        <Link href="/play" className="flex items-center justify-center group">
          <Image 
            src="/images/shamaa-logo.png" 
            alt="Shamaa Lottery" 
            width={180} 
            height={60} 
            className="h-12 w-auto object-contain group-hover:scale-105 transition-transform" 
            priority
          />
        </Link>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Menu</p>
        
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium transition-all relative group',
              pathname === href || pathname.startsWith(href + '/')
                ? 'text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            )}
          >
            {pathname === href || pathname.startsWith(href + '/') ? (
              <motion.div layoutId="sidebar-active" className="absolute inset-0 gradient-pink-orange rounded-2xl opacity-20" />
            ) : null}
            <Icon className={cn("w-5 h-5 relative z-10", pathname === href || pathname.startsWith(href + '/') ? "text-pink-400" : "")} />
            <span className="relative z-10">{label}</span>
          </Link>
        ))}

        {(profile?.role === 'vendor' || profile?.role === 'admin') && (
          <>
            <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-8 mb-3">Vendor Shop</p>
            <Link
              href="/vendor"
              className={cn(
                'flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium transition-all relative group',
                pathname.startsWith('/vendor')
                  ? 'text-white bg-amber-500/15 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              <Store className={cn("w-5 h-5", pathname.startsWith('/vendor') ? "text-amber-400" : "")} />
              <span>Vendor POS</span>
            </Link>
          </>
        )}

        {profile?.role === 'admin' && (
          <>
            <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mt-10 mb-4">Admin</p>
            <Link
              href="/admin"
              className={cn(
                'flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium transition-all relative group',
                pathname.startsWith('/admin')
                  ? 'text-white bg-cyan-500/10 border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              <ShieldCheck className={cn("w-5 h-5", pathname.startsWith('/admin') ? "text-cyan-400" : "")} />
              <span>Admin Panel</span>
            </Link>
          </>
        )}
      </div>

      <div className="p-6 mt-auto">
        <button
          onClick={handleSignOut}
          className="flex items-center justify-center gap-3 w-full px-4 py-3.5 rounded-2xl text-sm font-bold text-gray-400 bg-white/5 border border-white/5 hover:text-white hover:bg-red-500/10 hover:border-red-500/30 transition-all group"
        >
          <LogOut className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
