import Link from 'next/link';
import { Gamepad2, ArrowRight, Zap, Trophy, ShieldCheck } from 'lucide-react';

const games = [
  {
    href: '/games/aviator',
    name: 'Shamaa Aviator',
    description: 'The famous Crash Game! Watch the multiplier rise, cash out before the plane flies away!',
    icon: '🛩️',
    color: 'from-amber-500/20 to-amber-600/5 border-amber-500/30',
    iconBg: 'bg-amber-500/20 text-amber-400',
    badge: 'Crash Multiplier',
  },
  {
    href: '/games/wheel',
    name: 'Lucky Spin Wheel',
    description: 'Spin the fortune disc to land on multipliers up to 3.0x instant payout!',
    icon: '🎰',
    color: 'from-[#FFB800]/20 to-amber-600/5 border-[#FFB800]/30',
    iconBg: 'bg-[#FFB800]/20 text-[#FFB800]',
    badge: 'Instant Win',
  },
  {
    href: '/games/mines',
    name: 'Minesweeper Cashout',
    description: 'Uncover safe gems on a 5x5 grid. Increase multipliers and cash out before hitting bombs!',
    icon: '💣',
    color: 'from-cyan-500/20 to-cyan-600/5 border-cyan-500/30',
    iconBg: 'bg-cyan-500/20 text-cyan-400',
    badge: 'Risk & Reward',
  },
  {
    href: '/games/dice',
    name: 'High-Low Dice',
    description: 'Roll a 1-100 provably fair dice. Bet on Roll Over or Roll Under target odds.',
    icon: '🎲',
    color: 'from-purple-500/20 to-purple-600/5 border-purple-500/30',
    iconBg: 'bg-purple-500/20 text-purple-400',
    badge: 'SHA-256 Odds',
  },
  {
    href: '/games/tetris',
    name: 'Block Blaster',
    description: 'Classic arcade block puzzle game. Clear lines, level up, and compete for global leaderboards!',
    icon: '🧱',
    color: 'from-blue-500/20 to-blue-600/5 border-blue-500/30',
    iconBg: 'bg-blue-500/20 text-blue-400',
    badge: 'Arcade Classic',
  },
  {
    href: '/games/driving',
    name: 'Road Runner',
    description: 'Endless 2D highway car runner. Dodge oncoming traffic and beat your personal best!',
    icon: '🚗',
    color: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/30',
    iconBg: 'bg-emerald-500/20 text-emerald-400',
    badge: 'Arcade Runner',
  },
];

export default function GamesPage() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#2A3166] pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/20">
            <Gamepad2 className="w-7 h-7 text-black" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">Shamaa Mini-Games & Casino</h1>
            <p className="text-gray-400 text-sm">Play real-time multiplier games and win instant wallet payouts!</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#131628] border border-[#2A3166] px-4 py-2 rounded-2xl text-xs font-bold text-emerald-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Provably Fair Gaming Hub</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <Link
            key={game.href}
            href={game.href}
            className={`group relative bg-gradient-to-br ${game.color} border rounded-3xl p-6 transition-all duration-200 hover:scale-[1.03] hover:shadow-2xl flex flex-col justify-between`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className={`w-14 h-14 rounded-2xl ${game.iconBg} flex items-center justify-center text-3xl shadow-inner border border-white/10`}>
                  {game.icon}
                </div>
                <span className="text-[10px] px-2.5 py-1 bg-white/10 text-gray-300 rounded-full font-bold uppercase tracking-wider border border-white/10">
                  {game.badge}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-black text-white group-hover:text-[#FFB800] transition-colors">{game.name}</h2>
                <p className="text-xs text-gray-400 leading-relaxed">{game.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-end mt-6 text-xs font-black text-yellow-400 group-hover:translate-x-1 transition-transform">
              <span>PLAY NOW</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
