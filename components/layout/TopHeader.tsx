'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Search, Wallet, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';
import { SidebarContent } from '@/components/layout/Sidebar';

const QUICK_SEARCH_ITEMS = [
  { label: 'Play 6/49 Lottery', keywords: 'play lottery draw numbers ticket', href: '/play', category: 'Lottery' },
  { label: 'My Tickets', keywords: 'my tickets entries history wins', href: '/my-tickets', category: 'Lottery' },
  { label: 'Draw Results', keywords: 'results winning numbers archive', href: '/results', category: 'Lottery' },
  { label: 'Profile & Wallet', keywords: 'wallet deposit withdraw balance crypto profile', href: '/profile', category: 'Account' },
  { label: 'How to Use (User & Vendor Guide)', keywords: 'help guide how to use instructions tutorial vendor player', href: '/how-to-use', category: 'Help' },
  { label: 'Verify Play Ticket', keywords: 'verify qr receipt ticket code check', href: '/verify', category: 'Lottery' },
  { label: 'Mini Games Hub', keywords: 'games casino arcade', href: '/games', category: 'Games' },
  { label: 'Shamaa Aviator', keywords: 'aviator crash plane multiplier', href: '/games/aviator', category: 'Game' },
  { label: 'Lucky Spin Wheel', keywords: 'wheel spin fortune multiplier', href: '/games/wheel', category: 'Game' },
  { label: 'Minesweeper Cashout', keywords: 'mines bombs gems grid', href: '/games/mines', category: 'Game' },
  { label: 'High-Low Dice', keywords: 'dice roll odds provably fair', href: '/games/dice', category: 'Game' },
  { label: 'Block Blaster (Tetris)', keywords: 'tetris block blaster puzzle arcade', href: '/games/tetris', category: 'Game' },
  { label: 'Road Runner (Driving)', keywords: 'driving car runner road arcade', href: '/games/driving', category: 'Game' },
];

function getRoleLabel(role?: string): string {
  if (role === 'admin') return 'Administrator';
  if (role === 'vendor') return 'Vendor';
  return 'Player';
}

export function TopHeader() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const balance = parseFloat(profile?.wallet?.balance_usd || '0');

  const searchableItems =
    profile?.role === 'vendor' || profile?.role === 'admin'
      ? [
          ...QUICK_SEARCH_ITEMS,
          { label: 'Vendor POS Terminal', keywords: 'vendor shop pos walk-in ngn float', href: '/vendor', category: 'Vendor' },
        ]
      : QUICK_SEARCH_ITEMS;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? searchableItems.filter(
        (item) =>
          item.label.toLowerCase().includes(trimmed) ||
          item.keywords.includes(trimmed) ||
          item.category.toLowerCase().includes(trimmed)
      )
    : [];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectResult = (href: string) => {
    setQuery('');
    setSearchOpen(false);
    router.push(href);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-20 md:h-24 px-4 sm:px-6 md:px-8 flex items-center justify-between gap-3 glass-panel rounded-none border-x-0 border-t-0 backdrop-blur-3xl bg-[#1e1f2b]/90 shadow-sm">
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div ref={searchRef} className="relative flex-1 group">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-focus-within:text-pink-400 transition-colors" />
            <Input
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSearchOpen(false);
                if (e.key === 'Enter' && matches.length > 0) {
                  e.preventDefault();
                  handleSelectResult(matches[0].href);
                }
              }}
              placeholder="Search draws, tickets, or games..."
              className="w-full pl-10 sm:pl-12 h-11 sm:h-12 bg-[#262837] border-white/5 rounded-2xl text-sm text-white focus-visible:ring-1 focus-visible:ring-pink-500 shadow-inner"
            />

            {searchOpen && trimmed.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-[#1e1f2b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                {matches.length > 0 ? (
                  <ul className="divide-y divide-white/5 max-h-72 overflow-y-auto">
                    {matches.map((item) => (
                      <li key={item.href}>
                        <button
                          type="button"
                          onClick={() => handleSelectResult(item.href)}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                        >
                          <div>
                            <p className="text-sm font-semibold text-white">{item.label}</p>
                            <p className="text-[11px] text-gray-400">{item.category}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-500" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-3 text-xs text-gray-400">No matching pages or games.</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 ml-2">
          <Link
            href="/profile"
            title="Manage wallet funds"
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/15 transition-colors"
          >
            <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-black text-emerald-400 tabular-nums">
              ${isNaN(balance) ? '0.00' : balance.toFixed(2)}
            </span>
          </Link>

          <div className="hidden sm:block h-8 w-px bg-white/10" />

          <Link href="/profile" className="flex items-center gap-3 group cursor-pointer hover:bg-white/5 p-1.5 sm:p-2 rounded-2xl transition-colors">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-white group-hover:text-pink-400 transition-colors">
                {profile?.full_name || user?.email}
              </p>
              <p className="text-xs text-gray-400 font-medium">
                {getRoleLabel(profile?.role)}
              </p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl gradient-cyan-blue flex items-center justify-center group-hover:scale-105 transition-transform">
              <User className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
          </Link>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#1e1f2b] border-r border-white/10 flex flex-col shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-5 right-4 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent
              onNavigate={() => setMobileMenuOpen(false)}
              layoutIdPrefix="mobile-sidebar"
            />
          </aside>
        </div>
      )}
    </>
  );
}
