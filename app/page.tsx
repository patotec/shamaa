'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { useAuth } from '@/hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, Trophy, Clock, PlayCircle, ArrowRight, Lock, 
  Award, HeadphonesIcon, Star, ChevronDown, CheckCircle2, 
  Sparkles, Zap, Users, DollarSign, Globe, HelpCircle, Mail, 
  MessageSquare, Send, Sparkle, CircleDollarSign, Check
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<'all' | 'jackpot' | 'daily'>('all');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    // Trigger festive confetti on mount
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFB800', '#FF0055', '#00E5FF']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FFB800', '#FF0055', '#00E5FF']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const winnersList = [
    {
      id: 1,
      name: 'Elena Rostova',
      location: 'Spain',
      prize: '$250,000.00',
      game: '6/49 Mega Jackpot',
      date: '2 hours ago',
      numbers: [7, 14, 21, 33, 42, 49],
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      type: 'jackpot'
    },
    {
      id: 2,
      name: 'Marcus Vance',
      location: 'United Kingdom',
      prize: '$85,400.00',
      game: 'EuroMillions',
      date: '5 hours ago',
      numbers: [4, 12, 19, 28, 36],
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      type: 'jackpot'
    },
    {
      id: 3,
      name: 'Sophia Chen',
      location: 'Canada',
      prize: '$15,000.00',
      game: 'Daily 3 Lucky Draw',
      date: '1 day ago',
      numbers: [3, 7, 9],
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      type: 'daily'
    },
    {
      id: 4,
      name: 'David K.',
      location: 'Germany',
      prize: '$120,000.00',
      game: 'PowerBall Special',
      date: '2 days ago',
      numbers: [11, 24, 31, 45, 48, 50],
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      type: 'jackpot'
    },
    {
      id: 5,
      name: 'Amara Okafor',
      location: 'Nigeria',
      prize: '$5,000.00',
      game: 'Daily 3 Lucky Draw',
      date: '2 days ago',
      numbers: [1, 5, 8],
      avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80',
      type: 'daily'
    }
  ];

  const filteredWinners = activeTab === 'all' 
    ? winnersList 
    : winnersList.filter(w => w.type === activeTab);

  const faqs = [
    {
      q: 'How does the Shamaa online lottery draw work?',
      a: 'Shamaa uses a provably fair automated draw system verified on-chain and through audited random number algorithms. Players purchase tickets by selecting their numbers, and when the draw countdown ends, winning numbers are generated and matched automatically against all active tickets.'
    },
    {
      q: 'How do I receive my winnings?',
      a: 'Winnings are credited instantly to your secure in-app wallet balance as soon as a draw concludes. From your wallet, you can request an immediate payout directly via Stripe, Bank Transfer, or Crypto.'
    },
    {
      q: 'Can I play from anywhere in the world?',
      a: 'Yes! Shamaa is a globally accessible lottery platform. As long as you are of legal gambling age in your jurisdiction and have an internet connection, you can register and play online.'
    },
    {
      q: 'Are my transactions and personal details secure?',
      a: 'Security is our highest priority. All transactions are encrypted with enterprise-grade SSL technology. We utilize tokenized authentication and Stripe processing to guarantee your funds and personal information remain protected.'
    },
    {
      q: 'What is Quick Pick and how does it work?',
      a: 'Quick Pick is an automated tool that instantly selects a set of randomized lucky numbers for you with a single tap. It is great if you want fast ticket purchases without choosing numbers manually.'
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.email || !contactForm.message) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#090C1F] text-white overflow-x-hidden font-sans scroll-smooth">
      
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#090C1F]/80 backdrop-blur-xl border-b border-[#2A3166]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 sm:h-24">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <Image 
                src="/images/shamaa-logo.png" 
                alt="Shamaa Lottery" 
                width={180} 
                height={60} 
                className="h-12 w-auto object-contain group-hover:scale-105 transition-transform" 
                priority
              />
            </Link>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-8 text-sm font-bold text-gray-300">
              <Link href="#top" className="hover:text-white transition-colors">HOME</Link>
              <Link href="#about" className="hover:text-white transition-colors">ABOUT</Link>
              <Link href="/how-to-use" className="hover:text-white transition-colors text-[#FFB800]">HOW TO USE</Link>
              <Link href="#winners" className="hover:text-white transition-colors">WINNERS</Link>
              <Link href="/verify" className="hover:text-white transition-colors">VERIFY TICKET</Link>
              <Link href="#faq" className="hover:text-white transition-colors">FAQ</Link>
              <Link href="#contact" className="hover:text-white transition-colors">CONTACT</Link>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              {user ? (
                <Link 
                  href="/play"
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center gap-2"
                >
                  <span>DASHBOARD</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link 
                    href="/login"
                    className="hidden sm:block px-6 py-2.5 rounded-full border border-[#2A3166] hover:bg-[#2A3166]/50 text-white font-bold text-sm transition-all"
                  >
                    LOGIN
                  </Link>
                  <Link 
                    href="/register"
                    className="px-6 py-2.5 rounded-full bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-sm transition-all shadow-[0_0_15px_rgba(255,184,0,0.3)] hover:scale-105"
                  >
                    SIGN UP
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      {/* Hero Section */}
      <main id="top" className="relative pt-32 lg:pt-40 pb-20 overflow-hidden">
        
        {/* Background Decorative Glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#21245E] rounded-full blur-[160px] opacity-50"></div>
          <div className="absolute top-[20%] right-[-10%] w-[50%] h-[60%] bg-[#401C66] rounded-full blur-[160px] opacity-40"></div>
          <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-[#00E5FF]/10 rounded-full blur-[140px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Left Column */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-sm font-semibold tracking-wider">
                <Star className="w-4 h-4 fill-yellow-400" />
                OFFICIAL PROVABLY FAIR LOTTERY
              </div>

              <div className="space-y-2 leading-tight">
                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white drop-shadow-md">
                  DREAM BIG.
                </h1>
                <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-[#FFB800] drop-shadow-lg">
                  WIN BIGGER!
                </h1>
              </div>

              <p className="text-lg sm:text-xl text-gray-300 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Play the world&apos;s most transparent online lottery. Instant automated draws, transparent odds, and direct wallet payouts.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2 justify-center lg:justify-start">
                <Link 
                  href={user ? '/play' : '/register'}
                  className="inline-flex justify-center items-center gap-2 px-8 py-4 rounded-full bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-lg transition-transform hover:scale-105 shadow-[0_0_25px_rgba(255,184,0,0.4)]"
                >
                  PLAY NOW
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  href="#how-it-works"
                  className="inline-flex justify-center items-center gap-2 px-8 py-4 rounded-full bg-transparent border-2 border-[#2A3166] hover:bg-[#2A3166]/50 text-white font-bold text-lg transition-all"
                >
                  HOW IT WORKS
                  <PlayCircle className="w-5 h-5" />
                </Link>
              </div>

              {/* 3 Quick Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#2A3166]/50">
                <div className="flex items-center gap-3 justify-center lg:justify-start">
                  <div className="w-12 h-12 rounded-xl bg-[#2A3166]/50 border border-[#2A3166] flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">100% Secure</h3>
                    <p className="text-xs text-gray-400">Encrypted & Audited</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 justify-center lg:justify-start">
                  <div className="w-12 h-12 rounded-xl bg-[#2A3166]/50 border border-[#2A3166] flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Big Jackpots</h3>
                    <p className="text-xs text-gray-400">Up to $1,000,000</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 justify-center lg:justify-start">
                  <div className="w-12 h-12 rounded-xl bg-[#2A3166]/50 border border-[#2A3166] flex items-center justify-center flex-shrink-0">
                    <Zap className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Instant Payouts</h3>
                    <p className="text-xs text-gray-400">Straight to your wallet</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column 3D Showcase */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="relative w-full h-[450px] sm:h-[550px] lg:h-[600px] flex items-center justify-center"
            >
              {/* Neon Jackpot Banner Card */}
              <div className="absolute top-0 z-20 w-full max-w-sm mx-auto left-0 right-0">
                <div className="bg-[#1A1147]/90 backdrop-blur-md border-4 border-indigo-500/80 rounded-3xl p-5 shadow-[0_0_40px_rgba(99,102,241,0.6)] relative overflow-hidden">
                  <div className="absolute inset-0 border-[3px] border-dotted border-indigo-400/40 rounded-3xl pointer-events-none m-1"></div>
                  
                  <div className="text-center relative z-10 space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold tracking-widest uppercase">
                      <Sparkle className="w-3 h-3 fill-indigo-300" />
                      FEATURED JACKPOT
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-black text-[#FFB800] drop-shadow-[0_0_20px_rgba(255,184,0,0.8)] pt-1">
                      $1,250,000
                    </h2>
                    <p className="text-xs text-gray-300 font-mono tracking-wider">NEXT DRAWING IN 05:24:18</p>
                  </div>
                </div>
              </div>

              {/* 3D Stage Image */}
              <div className="absolute inset-0 mt-16">
                <Image
                  src="/images/jackpot_stage_3d_1783791279661.png"
                  alt="Jackpot Stage 3D"
                  fill
                  className="object-contain filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.6)]"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Banner Counter Stats Bar */}
      <section className="bg-[#131633] border-y border-[#2A3166] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1 border-r border-[#2A3166]/60 last:border-0">
              <h3 className="text-3xl sm:text-4xl font-black text-[#FFB800]">$4,850,000+</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Paid Out</p>
            </div>
            <div className="space-y-1 border-r border-[#2A3166]/60 last:border-0">
              <h3 className="text-3xl sm:text-4xl font-black text-cyan-400">185,000+</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Players</p>
            </div>
            <div className="space-y-1 border-r border-[#2A3166]/60 last:border-0">
              <h3 className="text-3xl sm:text-4xl font-black text-purple-400">100%</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Provably Fair</p>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl sm:text-4xl font-black text-emerald-400">&lt; 1 Min</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Instant Cashout</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 relative bg-[#090C1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-bold tracking-widest uppercase">
              ABOUT SHAMAA LOTTERY
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              REDEFINING ONLINE LOTTERY GAMES
            </h2>
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
              Shamaa Lottery combines cutting-edge web technology with traditional lottery thrill. We built a platform where fairness, security, and instant gratification are standard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-[#131633]/80 border border-[#2A3166] rounded-3xl p-8 space-y-4 shadow-xl relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Global Reach</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Play anytime from anywhere. Enjoy global games including 6/49, EuroMillions, and PowerBall with localized currency deposits.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-[#131633]/80 border border-[#2A3166] rounded-3xl p-8 space-y-4 shadow-xl relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Provably Fair</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                No rigged draws. Every draw result is generated using cryptographic random seeds that anyone can verify on our open ledger.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-[#131633]/80 border border-[#2A3166] rounded-3xl p-8 space-y-4 shadow-xl relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CircleDollarSign className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Zero Commission</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                When you win, you keep 100% of your prize money. We never deduct hidden fees or surprise service commissions on jackpot wins.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How to Play Section */}
      <section id="how-it-works" className="py-24 bg-[#0D102A] border-t border-[#2A3166]/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs font-bold tracking-widest uppercase">
              SIMPLE 4-STEP GUIDE
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              HOW TO PLAY & WIN
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              Getting started takes less than 2 minutes. Follow these simple steps to claim your shot at the jackpot!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Step 1 */}
            <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 relative flex flex-col justify-between hover:border-[#FFB800]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-[#FFB800] text-[#090C1F] font-black text-lg flex items-center justify-center">01</span>
                  <Users className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Create Account</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Sign up in seconds with your email. Your secure personal wallet is automatically generated.
                </p>
              </div>
              <div className="pt-6 border-t border-[#2A3166]/50 mt-6">
                <span className="text-xs text-yellow-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Instant Signup
                </span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 relative flex flex-col justify-between hover:border-indigo-500/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-indigo-500 text-white font-black text-lg flex items-center justify-center">02</span>
                  <Sparkles className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Pick Lucky Numbers</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Choose your numbers manually or use Quick-Pick for auto-generated lucky choices.
                </p>
              </div>
              <div className="pt-6 border-t border-[#2A3166]/50 mt-6">
                <span className="text-xs text-indigo-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> 6/49 & Custom Picks
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 relative flex flex-col justify-between hover:border-purple-500/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-purple-500 text-white font-black text-lg flex items-center justify-center">03</span>
                  <DollarSign className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Confirm & Buy</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Pay securely using Stripe, Card, or your wallet balance. Your digital ticket is issued instantly.
                </p>
              </div>
              <div className="pt-6 border-t border-[#2A3166]/50 mt-6">
                <span className="text-xs text-purple-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> 100% Encrypted Payment
                </span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 relative flex flex-col justify-between hover:border-emerald-500/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-emerald-500 text-[#090C1F] font-black text-lg flex items-center justify-center">04</span>
                  <Trophy className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Win & Payout</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Match winning numbers during the live draw and withdraw your winnings straight to your account.
                </p>
              </div>
              <div className="pt-6 border-t border-[#2A3166]/50 mt-6">
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Instant Wallet Payout
                </span>
              </div>
            </div>

          </div>

          <div className="mt-16 text-center">
            <Link 
              href={user ? '/play' : '/register'}
              className="inline-flex items-center gap-3 px-10 py-4 rounded-full bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-lg shadow-[0_0_25px_rgba(255,184,0,0.4)] transition-transform hover:scale-105"
            >
              START PLAYING NOW
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Winners Section */}
      <section id="winners" className="py-24 bg-[#090C1F] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs font-bold tracking-widest uppercase mb-3">
                HALL OF FAME
              </div>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                RECENT BIG WINNERS
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 bg-[#131633] p-1.5 rounded-full border border-[#2A3166]">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'all' ? 'bg-[#FFB800] text-[#090C1F]' : 'text-gray-400 hover:text-white'
                }`}
              >
                ALL WINNERS
              </button>
              <button
                onClick={() => setActiveTab('jackpot')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'jackpot' ? 'bg-[#FFB800] text-[#090C1F]' : 'text-gray-400 hover:text-white'
                }`}
              >
                JACKPOTS
              </button>
              <button
                onClick={() => setActiveTab('daily')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'daily' ? 'bg-[#FFB800] text-[#090C1F]' : 'text-gray-400 hover:text-white'
                }`}
              >
                DAILY DRAWS
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWinners.map((winner) => (
              <motion.div 
                key={winner.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="bg-[#131633] border border-[#2A3166] hover:border-yellow-500/40 rounded-3xl p-6 space-y-6 shadow-xl relative overflow-hidden group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-yellow-500/50">
                      <Image
                        src={winner.avatar}
                        alt={winner.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">{winner.name}</h4>
                      <p className="text-xs text-gray-400">{winner.location}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-400 bg-[#1A1F48] px-3 py-1 rounded-full font-mono">
                    {winner.date}
                  </span>
                </div>

                <div className="bg-[#0D102A] rounded-2xl p-4 border border-[#2A3166]/60 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{winner.game}</p>
                    <h3 className="text-2xl font-black text-[#FFB800]">{winner.prize}</h3>
                  </div>
                  <Trophy className="w-8 h-8 text-yellow-500/40 group-hover:text-yellow-400 transition-colors" />
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-gray-400 font-semibold">Winning Combination:</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {winner.numbers.map((num, idx) => (
                      <span 
                        key={idx} 
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-xs flex items-center justify-center shadow-md"
                      >
                        {num}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-[#0D102A] border-t border-[#2A3166]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-bold tracking-widest uppercase">
              GOT QUESTIONS?
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              FREQUENTLY ASKED QUESTIONS
            </h2>
            <p className="text-gray-300 text-base">
              Everything you need to know about playing, security, and claiming prizes on Shamaa.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div 
                  key={index}
                  className="bg-[#131633] border border-[#2A3166] rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-white hover:text-yellow-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180 text-yellow-400' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-6 pb-6 text-sm text-gray-300 leading-relaxed border-t border-[#2A3166]/40 pt-4">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-[#090C1F] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs font-bold tracking-widest uppercase">
                WE ARE HERE FOR YOU
              </div>
              
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                NEED HELP OR HAVE QUESTIONS?
              </h2>

              <p className="text-gray-300 text-base leading-relaxed">
                Our 24/7 dedicated support team is available around the clock to assist you with ticket purchases, wallet deposits, or general inquiries.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-[#131633] p-4 rounded-2xl border border-[#2A3166]">
                  <div className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Email Support</h4>
                    <p className="text-xs text-gray-400">support@luckywin.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#131633] p-4 rounded-2xl border border-[#2A3166]">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <HeadphonesIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Live Chat Assistance</h4>
                    <p className="text-xs text-gray-400">Available 24/7 in your player dashboard</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form Card */}
            <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-8 shadow-2xl relative">
              <h3 className="text-2xl font-bold text-white mb-6">Send Us a Message</h3>

              {contactSubmitted ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl p-6 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400" />
                  <h4 className="font-bold text-lg">Message Sent!</h4>
                  <p className="text-xs text-gray-300">Thank you for reaching out. Our support team will reply shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase mb-2">Your Name</label>
                    <input 
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Alex Smith"
                      className="w-full px-4 py-3 rounded-xl bg-[#090C1F] border border-[#2A3166] text-white text-sm focus:outline-none focus:border-[#FFB800] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase mb-2">Email Address</label>
                    <input 
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="alex@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#090C1F] border border-[#2A3166] text-white text-sm focus:outline-none focus:border-[#FFB800] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase mb-2">Message</label>
                    <textarea 
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="How can we help you?"
                      className="w-full px-4 py-3 rounded-xl bg-[#090C1F] border border-[#2A3166] text-white text-sm focus:outline-none focus:border-[#FFB800] transition-colors"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 rounded-xl bg-[#FFB800] hover:bg-[#FFC933] text-[#090C1F] font-bold text-base transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Send className="w-5 h-5" />
                    SEND MESSAGE
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050716] border-t border-[#2A3166]/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-[#2A3166]/40 pb-8">
            <Link href="#top" className="flex items-center">
              <Image 
                src="/images/shamaa-logo.png" 
                alt="Shamaa Lottery" 
                width={160} 
                height={50} 
                className="h-10 w-auto object-contain hover:scale-105 transition-transform" 
              />
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-400 font-semibold">
              <Link href="#top" className="hover:text-white transition-colors">HOME</Link>
              <Link href="#about" className="hover:text-white transition-colors">ABOUT</Link>
              <Link href="/how-to-use" className="hover:text-white transition-colors text-[#FFB800]">HOW TO USE (USERS &amp; VENDORS)</Link>
              <Link href="/verify" className="hover:text-white transition-colors">VERIFY TICKET</Link>
              <Link href="#winners" className="hover:text-white transition-colors">WINNERS</Link>
              <Link href="#faq" className="hover:text-white transition-colors">FAQ</Link>
              <Link href="#contact" className="hover:text-white transition-colors">CONTACT</Link>
              <Link href="/privacy" className="hover:text-white transition-colors text-yellow-400">PRIVACY POLICY</Link>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
            <p>&copy; {new Date().getFullYear()} Shamaa Lottery. All rights reserved. Play Responsibly 18+.</p>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="hover:underline text-gray-400 hover:text-white">Privacy Policy</Link>
              <span>•</span>
              <span>SSL 256-Bit Encryption</span>
              <span>•</span>
              <span>Provably Fair Gaming</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

