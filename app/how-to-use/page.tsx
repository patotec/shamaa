'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  User,
  Store,
  Wallet,
  Ticket,
  Trophy,
  ShieldCheck,
  Gamepad2,
  QrCode,
  Printer,
  Coins,
  Banknote,
  CheckCircle2,
  ArrowRight,
  Clock,
  HelpCircle,
  AlertTriangle,
  Search,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

type GuideTab = 'user' | 'vendor';

const USER_STEPS = [
  {
    step: '01',
    icon: User,
    accent: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    title: 'Create Your Account & Sign In',
    summary: 'Register in under a minute to get your personal Shamaa Lottery wallet.',
    bullets: [
      'Go to Sign Up (/register) and enter your full name, email address, phone number, country, and state/city.',
      'Choose a strong password (minimum 10 characters) and submit to create your account.',
      'Your personal wallet is automatically created and ready as soon as you sign in.',
    ],
    cta: { label: 'Create Account', href: '/register' },
  },
  {
    step: '02',
    icon: Wallet,
    accent: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    title: 'Fund Your Wallet',
    summary: 'Add funds securely before purchasing lottery tickets or playing mini-games.',
    bullets: [
      'Open Profile & Wallet (/profile) from the sidebar or tap your balance chip in the top header.',
      'Deposit via Card / Stripe Checkout or send USDT on the Tron (TRC-20) network to your unique self-custody deposit address.',
      'Your balance updates automatically once payment confirms, and every credit or debit is logged in Recent Wallet Activity.',
    ],
    cta: { label: 'Open Wallet', href: '/profile' },
  },
  {
    step: '03',
    icon: Ticket,
    accent: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    title: 'Pick Your 6/49 Numbers & Choose Stake (Min ₦500)',
    summary: 'Enter the live 6/49 draw manually or with Quick Pick.',
    bullets: [
      'Go to Dashboard (/play) to view the active 6/49 draw and live countdown timer.',
      'Pick 6 unique lucky numbers between 1 and 49, or click Quick Pick to generate a random set instantly.',
      'Select your ticket stake starting from ₦500 minimum (₦500, ₦1,000, ₦2,000, ₦5,000, ₦10,000, or any custom amount ≥ ₦500).',
      'Click Submit Ticket to lock in your entry. Your unique ticket code and numbers are saved immediately.',
    ],
    cta: { label: 'Play 6/49 Now', href: '/play' },
  },
  {
    step: '04',
    icon: Trophy,
    accent: 'text-pink-400 bg-pink-400/10 border-pink-400/30',
    title: 'Track Tickets & Check Draw Results',
    summary: 'Follow every ticket and verify winning draws transparently.',
    bullets: [
      'Visit My Tickets (/my-tickets) to filter by All, Pending, Winners, or No Prize. Matched numbers are highlighted in green.',
      'Visit Results (/results) to view the next scheduled draw countdown, latest winning numbers, and full draw archive.',
      'Online winning tickets (3, 4, 5, or 6 matched numbers) are settled automatically once the draw closes.',
    ],
    cta: { label: 'View Results', href: '/results' },
  },
  {
    step: '05',
    icon: QrCode,
    accent: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    title: 'Verify Walk-In Shop Receipts (No Account Needed)',
    summary: 'Played with cash at a local vendor shop? Verify your paper ticket anytime.',
    bullets: [
      'Scan the QR code printed on your shop receipt, or visit Verify Ticket (/verify) on any browser.',
      'Enter your unique ticket code (e.g. SHM-8492-XK9) to confirm the ticket is genuine on Shamaa servers.',
      'Check your locked customer name, picked numbers, expected draw time, authorized vendor code, and win/payout status.',
    ],
    cta: { label: 'Verify a Ticket', href: '/verify' },
  },
  {
    step: '06',
    icon: Gamepad2,
    accent: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    title: 'Play Mini-Games & Withdraw Winnings',
    summary: 'Enjoy provably fair instant games and withdraw anytime.',
    bullets: [
      'Explore Mini Games (/games): Shamaa Aviator, Lucky Spin Wheel (up to 3.0x), Minesweeper Cashout, High-Low Dice, plus arcade Block Blaster and Road Runner.',
      'Every casino round is server-authoritative with provably fair seeds and instant wallet settlement.',
      'To cash out, open Profile & Wallet (/profile), enter your withdrawal amount, and submit your request.',
    ],
    cta: { label: 'Browse Mini Games', href: '/games' },
  },
];

const VENDOR_STEPS = [
  {
    step: '01',
    icon: Store,
    accent: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    title: 'Activate Your Vendor Shop Account',
    summary: 'Become an authorized local Shamaa POS shop for walk-in cash players.',
    bullets: [
      'First create a standard Shamaa account at /register using your email and phone number.',
      'Contact Shamaa HQ to register your shop details (Shop Name, Address, Phone). Once approved, your account receives a unique Vendor Code (VND-XXXX).',
      'Sign in and open Vendor POS (/vendor) from the left sidebar (or mobile menu).',
    ],
  },
  {
    step: '02',
    icon: Wallet,
    accent: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    title: 'Fund & Monitor Your NGN Float & Commission',
    summary: 'Two separate NGN balances keep your shop accounting crystal clear.',
    bullets: [
      'Vendor Float (NGN): Pre-funded balance with Shamaa HQ. When a walk-in customer pays you cash (e.g. ₦1,000), you keep the cash and your Float is debited by ₦1,000.',
      'Commission Earned (NGN): Every 6/49 ticket you sell automatically credits a flat ₦50 commission into your separate commission balance.',
      'Check the Float & Commission Ledger tab inside /vendor to review every top-up, ticket debit, commission credit, and payout reimbursement.',
    ],
  },
  {
    step: '03',
    icon: Ticket,
    accent: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    title: 'Sell a 6/49 Walk-In Ticket',
    summary: 'Issue verifiable cash tickets in seconds from the Sell 6/49 Ticket tab.',
    bullets: [
      'Confirm an Active 6/49 Draw is open at the top of the POS form and note the Expected Win Time.',
      'Enter the walk-in customer’s Full Name (required and permanently locked on the ticket to prevent fraud) and optional phone number.',
      'Collect cash from the customer and select or enter the stake (minimum ₦500; quick options: ₦500, ₦1,000, ₦2,000, ₦5,000, ₦10,000).',
      'Pick 6 unique numbers (1–49) with the customer or tap Quick Pick, check the Live Sale Summary, and tap Generate Ticket & Debit.',
    ],
  },
  {
    step: '04',
    icon: Printer,
    accent: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    title: 'Print Thermal/PDF Receipt or Share on WhatsApp',
    summary: 'Hand every customer official proof of play immediately.',
    bullets: [
      'Right after generation, the Proof-of-Play Receipt opens automatically with the unique SHM-XXXX-XXX ticket code and scannable QR code.',
      'Click Print / Save PDF (formatted for 58mm thermal receipt printers or PDF download) or tap WhatsApp to send the receipt digitally.',
      'Need a reprint later? Go to the Sold Tickets tab, search by ticket code, customer name, or phone, and click Receipt.',
    ],
  },
  {
    step: '05',
    icon: Search,
    accent: 'text-pink-400 bg-pink-400/10 border-pink-400/30',
    title: 'Verify Winning Tickets After the Draw',
    summary: 'Confirm every winning claim directly against Shamaa servers.',
    bullets: [
      'Open the Sold Tickets tab and check Winners Only to see all winning tickets sold at your shop.',
      'Or open Verify & Request Payout, type the customer’s Ticket Code (SHM-XXXX-XXX), and click Verify.',
      'Confirm the ticket shows CONFIRMED WINNER, the exact NGN prize amount, and that the customer matches the locked name on the ticket.',
    ],
  },
  {
    step: '06',
    icon: Banknote,
    accent: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    title: 'Submit Winner Payout Requests (Dual-Tier Policy)',
    summary: 'Follow the payout threshold rules for fast, auditable winner settlements.',
    bullets: [
      'Wins under ₦50,000: Choose either Cash Paid via Vendor Shop (HQ can reimburse your NGN float after review) or Direct Bank Transfer to Customer.',
      'Big Wins (₦50,000 and above): Strictly routed for Direct Bank Transfer to the Customer after HQ approval. Collect the customer’s phone, optional ID details, Bank Name, Account Number, and Account Name.',
      'Your shop snapshot (Shop Name & VND-XXXX code) and the customer’s locked ticket name are attached automatically. Track status (pending → approved → paid) on the right-hand panel.',
    ],
  },
];

const PRIZE_TIERS = [
  { matches: '3 / 6 Matches', multiplier: '2× Stake', sample500: '₦1,000.00', sample2000: '₦4,000.00', color: 'text-emerald-400' },
  { matches: '4 / 6 Matches', multiplier: '10× Stake', sample500: '₦5,000.00', sample2000: '₦20,000.00', color: 'text-cyan-400' },
  { matches: '5 / 6 Matches', multiplier: '100× Stake', sample500: '₦50,000.00', sample2000: '₦200,000.00', color: 'text-amber-400' },
  { matches: '6 / 6 Jackpot', multiplier: '1,000× Stake', sample500: '₦500,000.00', sample2000: '₦2,000,000.00', color: 'text-pink-400' },
];

function HowToUseContent() {
  const { user, profile } = useAuth();
  const searchParams = useSearchParams();
  const initialTab: GuideTab = searchParams.get('tab') === 'vendor' ? 'vendor' : 'user';
  const [activeTab, setActiveTab] = useState<GuideTab>(initialTab);

  return (
    <div className="min-h-screen bg-[#090C1F] text-white">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 bg-[#090C1F]/85 backdrop-blur-xl border-b border-[#2A3166]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center group">
            <Image
              src="/images/shamaa-logo.png"
              alt="Shamaa Lottery"
              width={160}
              height={52}
              className="h-10 sm:h-11 w-auto object-contain group-hover:scale-105 transition-transform"
              priority
            />
          </Link>

          <div className="hidden md:flex items-center gap-6 text-xs font-bold text-gray-300 uppercase tracking-wider">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/how-to-use" className="text-[#FFB800]">How to Use</Link>
            <Link href="/verify" className="hover:text-white transition-colors">Verify Ticket</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          </div>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                {(profile?.role === 'vendor' || profile?.role === 'admin') && (
                  <Link
                    href="/vendor"
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400/25 font-bold text-xs transition-all"
                  >
                    <Store className="w-3.5 h-3.5" /> Vendor POS
                  </Link>
                )}
                <Link
                  href="/play"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-xs sm:text-sm transition-all"
                >
                  Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full border border-[#2A3166] hover:bg-[#2A3166]/50 text-white font-bold text-xs sm:text-sm transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 rounded-full bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-xs sm:text-sm transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 text-amber-300 text-xs font-bold uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5" />
            Shamaa Help &amp; Platform Guide
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            How to Use <span className="text-[#FFB800]">Shamaa Lottery</span>
          </h1>
          <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
            Step-by-step instructions for online players, walk-in ticket holders, and authorized local shop vendors.
          </p>

          {/* Role Switcher */}
          <div className="inline-flex p-1.5 rounded-2xl bg-[#131633] border border-[#2A3166] shadow-xl mt-2">
            <button
              type="button"
              onClick={() => setActiveTab('user')}
              className={`flex items-center gap-2 px-5 sm:px-7 py-3 rounded-xl text-sm font-black transition-all ${
                activeTab === 'user'
                  ? 'bg-[#FFB800] text-[#090C1F] shadow-lg shadow-amber-400/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              Normal Users (Players)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vendor')}
              className={`flex items-center gap-2 px-5 sm:px-7 py-3 rounded-xl text-sm font-black transition-all ${
                activeTab === 'vendor'
                  ? 'bg-[#FFB800] text-[#090C1F] shadow-lg shadow-amber-400/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Store className="w-4 h-4" />
              Local Shop Vendors
            </button>
          </div>
        </section>

        {/* TAB 1: NORMAL USERS */}
        {activeTab === 'user' && (
          <div className="space-y-10">
            {/* Quick Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">Minimum Stake</p>
                  <p className="text-lg font-black text-white">₦500.00 (NGN)</p>
                </div>
              </div>
              <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">6/49 Top Jackpot</p>
                  <p className="text-lg font-black text-emerald-400">Up to 1,000× Stake</p>
                </div>
              </div>
              <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">Fairness</p>
                  <p className="text-lg font-black text-white">SHA-256 Provably Fair</p>
                </div>
              </div>
            </div>

            {/* Step-by-Step Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {USER_STEPS.map(({ step, icon: Icon, accent, title, summary, bullets, cta }) => (
                <article
                  key={step}
                  className="bg-[#131633] border border-[#2A3166] hover:border-amber-400/40 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-black px-3 py-1 rounded-full bg-white/5 border border-white/10 text-amber-400">
                        STEP {step}
                      </span>
                      <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${accent}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-white">{title}</h2>
                      <p className="text-sm text-gray-400 mt-1">{summary}</p>
                    </div>
                    <ul className="space-y-2.5 text-sm text-gray-300">
                      {bullets.map((line, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {cta && (
                    <div className="pt-4 border-t border-white/10">
                      <Link
                        href={cta.href}
                        className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        {cta.label} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Prize Payout Table */}
            <section className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
                    <Trophy className="w-6 h-6 text-amber-400" />
                    6/49 Lottery Prize Multipliers
                  </h2>
                  <p className="text-sm text-gray-400 mt-1">
                    Prizes scale directly with your chosen stake amount (starting from ₦500 minimum).
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 self-start">
                  Pick 6 Numbers (1–49)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase text-gray-400">
                      <th className="py-3 pr-4">Matched Numbers</th>
                      <th className="py-3 px-4">Multiplier</th>
                      <th className="py-3 px-4">On ₦500 Stake</th>
                      <th className="py-3 pl-4">On ₦2,000 Stake</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {PRIZE_TIERS.map((tier) => (
                      <tr key={tier.matches} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 pr-4 font-bold text-white">{tier.matches}</td>
                        <td className={`py-3.5 px-4 font-black ${tier.color}`}>{tier.multiplier}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-gray-200">{tier.sample500}</td>
                        <td className="py-3.5 pl-4 font-mono font-bold text-gray-200">{tier.sample2000}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: VENDORS */}
        {activeTab === 'vendor' && (
          <div className="space-y-10">
            {/* Vendor Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-[#131633] border border-amber-500/25 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase mb-1">
                  <Ticket className="w-4 h-4" /> Min Stake
                </div>
                <p className="text-xl font-black text-white">₦500.00</p>
                <p className="text-xs text-gray-400 mt-1">Cash walk-in 6/49 play</p>
              </div>
              <div className="bg-[#131633] border border-emerald-500/25 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase mb-1">
                  <Coins className="w-4 h-4" /> Commission
                </div>
                <p className="text-xl font-black text-white">₦50 Flat</p>
                <p className="text-xs text-gray-400 mt-1">Auto-credited per ticket</p>
              </div>
              <div className="bg-[#131633] border border-cyan-500/25 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase mb-1">
                  <QrCode className="w-4 h-4" /> Proof of Play
                </div>
                <p className="text-xl font-black text-white">58mm + QR</p>
                <p className="text-xs text-gray-400 mt-1">Thermal print, PDF &amp; WhatsApp</p>
              </div>
              <div className="bg-[#131633] border border-pink-500/25 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-pink-400 text-xs font-bold uppercase mb-1">
                  <Banknote className="w-4 h-4" /> Big Win Rule
                </div>
                <p className="text-xl font-black text-white">₦50,000+</p>
                <p className="text-xs text-gray-400 mt-1">Direct bank transfer by HQ</p>
              </div>
            </div>

            {/* Vendor Step-by-Step Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {VENDOR_STEPS.map(({ step, icon: Icon, accent, title, summary, bullets }) => (
                <article
                  key={step}
                  className="bg-[#131633] border border-[#2A3166] hover:border-amber-400/40 rounded-3xl p-6 sm:p-7 space-y-4 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-black px-3 py-1 rounded-full bg-white/5 border border-white/10 text-amber-400">
                      STEP {step}
                    </span>
                    <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{title}</h2>
                    <p className="text-sm text-gray-400 mt-1">{summary}</p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-gray-300">
                    {bullets.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{line}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Dual-Tier Payout Policy Callout */}
            <section className="bg-amber-500/10 border border-amber-400/30 rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                <h2 className="text-xl font-black text-white">Winner Payout Policy for Vendor Tickets</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-[#090C1F] border border-[#2A3166] rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-black uppercase text-emerald-400">Small Wins — Under ₦50,000</p>
                  <p className="text-gray-300 leading-relaxed">
                    Can be paid as <strong>Cash via Vendor Shop</strong> (eligible for NGN float reimbursement from Shamaa HQ once approved) or via <strong>Direct Bank Transfer</strong> to the customer.
                  </p>
                </div>
                <div className="bg-[#090C1F] border border-[#2A3166] rounded-2xl p-5 space-y-2">
                  <p className="text-xs font-black uppercase text-amber-400">Big Wins — ₦50,000 and Above</p>
                  <p className="text-gray-300 leading-relaxed">
                    Must be paid via <strong>Direct Bank Transfer to the Customer</strong> after HQ verification. Never pay big wins out of shop cash—submit the customer&apos;s verified bank details in the POS Payout tab.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/vendor"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-sm transition-all"
                >
                  <Store className="w-4 h-4" /> Open Vendor POS Terminal
                </Link>
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-sm transition-all"
                >
                  <QrCode className="w-4 h-4" /> Public Ticket Verification
                </Link>
              </div>
            </section>
          </div>
        )}

        {/* Helpful Info Footer Box */}
        <section className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Need Extra Help or Want to Become a Vendor?</h3>
              <p className="text-sm text-gray-400 mt-1">
                Reach out to Shamaa support at{' '}
                <a href="mailto:support@shamaa.site" className="text-amber-400 hover:underline font-semibold">
                  support@shamaa.site
                </a>
                . Must be 18+ to play. Please play responsibly.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/play"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-black text-sm transition-all"
            >
              <Clock className="w-4 h-4" /> Play Next Draw
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#050716] border-t border-[#2A3166]/80 py-8 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} Shamaa Lottery. Play Responsibly 18+.</p>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/verify" className="hover:text-white transition-colors">Verify Ticket</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function HowToUsePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090C1F] flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
      }
    >
      <HowToUseContent />
    </Suspense>
  );
}
