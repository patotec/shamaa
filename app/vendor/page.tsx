'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Store, Wallet, Coins, Ticket, Trophy, Shuffle, Search, RefreshCw,
  CheckCircle2, Clock, Send, AlertTriangle, Receipt, History, ArrowLeft, ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopHeader } from '@/components/layout/TopHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VendorTicketReceipt, formatNgn } from '@/components/vendor/VendorTicketReceipt';
import {
  getVendorDashboard,
  getVendorPayoutRequests,
  getVendorTickets,
  sellVendorTicket,
  submitVendorPayoutRequest,
  verifyTicketByCode,
  type VendorDashboardData,
} from '@/lib/api/vendor';
import type { LotteryTicket, VendorPayoutRequest } from '@/types';

const QUICK_STAKES = [500, 1000, 2000, 5000, 10000];
const BIG_WIN_THRESHOLD = 50000;

export default function VendorDashboardPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();

  const [dashboard, setDashboard] = useState<VendorDashboardData | null>(null);
  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<VendorPayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'sell' | 'tickets' | 'payout' | 'ledger'>('sell');

  // Sell 6/49 Ticket form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [stakeAmount, setStakeAmount] = useState('500');
  const [pickedNumbers, setPickedNumbers] = useState<number[]>([]);
  const [selling, setSelling] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState<LotteryTicket | null>(null);

  // Ticket Search & Receipt preview
  const [ticketQuery, setTicketQuery] = useState('');
  const [winnersOnly, setWinnersOnly] = useState(false);
  const [previewTicket, setPreviewTicket] = useState<LotteryTicket | null>(null);

  // Winner Lookup & Payout Request form state
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifiedTicket, setVerifiedTicket] = useState<LotteryTicket | null>(null);
  const [payoutPhone, setPayoutPhone] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<'bank_transfer_to_customer' | 'cash_via_vendor'>('bank_transfer_to_customer');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [idType, setIdType] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');
  const [submittingPayout, setSubmittingPayout] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else {
        loadAll();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  const loadAll = async () => {
    setLoading(true);
    setAccessError(null);
    try {
      const [dash, tix, reqs] = await Promise.all([
        getVendorDashboard(),
        getVendorTickets(),
        getVendorPayoutRequests(),
      ]);
      setDashboard(dash);
      setTickets(tix);
      setPayoutRequests(reqs);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Could not load Vendor Dashboard.';
      setAccessError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleNumber = (num: number) => {
    if (pickedNumbers.includes(num)) {
      setPickedNumbers(pickedNumbers.filter((n) => n !== num));
    } else {
      if (pickedNumbers.length >= 6) {
        toast.error('Maximum 6 numbers for 6/49 game.');
        return;
      }
      setPickedNumbers([...pickedNumbers, num].sort((a, b) => a - b));
    }
  };

  const handleQuickPick = () => {
    const nums = new Set<number>();
    while (nums.size < 6) {
      nums.add(Math.floor(Math.random() * 49) + 1);
    }
    setPickedNumbers(Array.from(nums).sort((a, b) => a - b));
  };

  const handleSellTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericStake = Number(stakeAmount);
    if (!customerName.trim()) {
      toast.error("Please enter the customer's full name.");
      return;
    }
    if (isNaN(numericStake) || numericStake < 500) {
      toast.error('Minimum stake amount is ₦500.');
      return;
    }
    if (pickedNumbers.length !== 6) {
      toast.error('Please pick exactly 6 numbers (1–49).');
      return;
    }
    if (!dashboard?.active_draw) {
      toast.error('No active 6/49 draw available right now.');
      return;
    }

    setSelling(true);
    try {
      const res = await sellVendorTicket({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        draw_id: dashboard.active_draw.id,
        picked_numbers: pickedNumbers,
        stake_amount: numericStake,
      });
      toast.success(res.detail);
      setIssuedTicket(res.ticket);
      setCustomerName('');
      setCustomerPhone('');
      setStakeAmount('500');
      setPickedNumbers([]);
      await loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to generate ticket.');
    } finally {
      setSelling(false);
    }
  };

  const handleSearchTickets = async () => {
    try {
      const res = await getVendorTickets({
        q: ticketQuery || undefined,
        winners_only: winnersOnly || undefined,
      });
      setTickets(res);
    } catch {
      toast.error('Search failed');
    }
  };

  const handleVerifyForPayout = async (codeOverride?: string) => {
    const codeToCheck = (codeOverride ?? verifyCode).trim().toUpperCase();
    if (!codeToCheck) {
      toast.error('Enter a Ticket Code to verify');
      return;
    }
    setVerifyCode(codeToCheck);
    setVerifying(true);
    setVerifiedTicket(null);
    try {
      const ticket = await verifyTicketByCode(codeToCheck);
      setVerifiedTicket(ticket);
      setPayoutPhone(ticket.customer_phone || '');
      setAccountName(ticket.customer_name || '');
      const winAmt = Number(ticket.win_amount || 0);
      if (winAmt >= BIG_WIN_THRESHOLD) {
        setPayoutMethod('bank_transfer_to_customer');
      }
      setActiveTab('payout');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Ticket not found');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmitPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedTicket?.ticket_code) return;

    const winAmt = Number(verifiedTicket.win_amount || 0);
    const isBigWin = winAmt >= BIG_WIN_THRESHOLD;
    const effectiveMethod = isBigWin ? 'bank_transfer_to_customer' : payoutMethod;

    if (!payoutPhone.trim()) {
      toast.error('Customer phone number is required.');
      return;
    }
    if (effectiveMethod === 'bank_transfer_to_customer' && (!bankName.trim() || !accountNumber.trim() || !accountName.trim())) {
      toast.error('Customer Bank Name, Account Number, and Account Name are required.');
      return;
    }

    setSubmittingPayout(true);
    try {
      const res = await submitVendorPayoutRequest({
        ticket_code: verifiedTicket.ticket_code,
        customer_phone: payoutPhone.trim(),
        customer_id_type: idType.trim(),
        customer_id_number: idNumber.trim(),
        payout_method: effectiveMethod,
        bank_name: bankName.trim(),
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),
        notes: payoutNotes.trim(),
      });
      toast.success(res.detail);
      setVerifiedTicket(null);
      setVerifyCode('');
      setBankName('');
      setAccountNumber('');
      setIdType('');
      setIdNumber('');
      setPayoutNotes('');
      await loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to submit payout request');
    } finally {
      setSubmittingPayout(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090C1F]">
        <div className="w-12 h-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (accessError || !dashboard) {
    return (
      <div className="min-h-screen flex bg-background">
        <Sidebar />
        <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
          <TopHeader />
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-[#131633] border border-[#2A3166] rounded-3xl p-8 text-center space-y-4">
              <Store className="w-12 h-12 text-amber-400 mx-auto" />
              <h1 className="text-xl font-black text-white">Vendor Shop Not Activated</h1>
              <p className="text-sm text-gray-400">{accessError}</p>
              <div className="flex flex-col gap-2 pt-2">
                {profile?.role === 'admin' && (
                  <Link href="/admin/vendors">
                    <Button className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold">
                      Register Your Shop in Admin Panel
                    </Button>
                  </Link>
                )}
                <Link href="/play">
                  <Button variant="outline" className="w-full border-white/15 text-gray-300">
                    <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Player Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const vendor = dashboard.vendor;
  const activeDraw = dashboard.active_draw;
  const numericStake = Number(stakeAmount || 0);
  const commissionPerTicket = Number(vendor.commission_per_ticket_ngn || 50);
  const verifiedWinAmt = Number(verifiedTicket?.win_amount || 0);
  const isVerifiedBigWin = verifiedWinAmt >= BIG_WIN_THRESHOLD;

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <TopHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#161938] to-[#111428] border border-amber-500/20 rounded-2xl p-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                <Store className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-white">{vendor.shop_name}</h1>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30">
                    {vendor.vendor_code}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  6/49 Walk-In POS Terminal · Min Stake ₦500 · Flat ₦{commissionPerTicket} Commission/Ticket
                </p>
              </div>
            </div>
            <Button onClick={loadAll} variant="outline" size="sm" className="border-white/15 text-gray-300 self-start sm:self-center">
              <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh Balances
            </Button>
          </div>

          {/* KPI Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
                <Wallet className="w-4 h-4" /> VENDOR FLOAT (NGN)
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">{formatNgn(vendor.float_balance_ngn)}</p>
              <p className="text-[11px] text-emerald-300/80 mt-1">Debited on each ticket sold</p>
            </div>

            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold mb-1">
                <Coins className="w-4 h-4" /> COMMISSION EARNED
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">{formatNgn(vendor.commission_balance_ngn)}</p>
              <p className="text-[11px] text-amber-300/80 mt-1">₦{commissionPerTicket} flat per ticket</p>
            </div>

            <div className="rounded-2xl bg-blue-500/10 border border-blue-500/25 p-4">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold mb-1">
                <Ticket className="w-4 h-4" /> SOLD TODAY
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">{dashboard.stats.tickets_sold_today} tickets</p>
              <p className="text-[11px] text-blue-300/80 mt-1">{formatNgn(dashboard.stats.sales_today_ngn)} cash collected</p>
            </div>

            <div className="rounded-2xl bg-purple-500/10 border border-purple-500/25 p-4">
              <div className="flex items-center gap-2 text-purple-400 text-xs font-bold mb-1">
                <Trophy className="w-4 h-4" /> WINNERS / PAYOUTS
              </div>
              <p className="text-xl sm:text-2xl font-black text-white">{dashboard.stats.unclaimed_winners} Unclaimed</p>
              <p className="text-[11px] text-purple-300/80 mt-1">{dashboard.stats.pending_payouts} pending review</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
            {[
              { id: 'sell', label: 'Sell 6/49 Ticket', icon: Ticket },
              { id: 'tickets', label: `Sold Tickets (${tickets.length})`, icon: Receipt },
              { id: 'payout', label: `Verify & Request Payout (${payoutRequests.length})`, icon: Trophy },
              { id: 'ledger', label: 'Float & Commission Ledger', icon: History },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeTab === id
                    ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20'
                    : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: SELL 6/49 TICKET */}
          {activeTab === 'sell' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {issuedTicket ? (
                <div className="lg:col-span-12 bg-[#131633] border border-emerald-500/30 rounded-3xl p-6">
                  <div className="text-center mb-5">
                    <h2 className="text-xl font-black text-emerald-400">Ticket Generated & Float Debited!</h2>
                    <p className="text-xs text-gray-400">Print or share this proof-of-play receipt and hand it to your customer.</p>
                  </div>
                  <VendorTicketReceipt
                    ticket={issuedTicket}
                    onSellAnother={() => setIssuedTicket(null)}
                  />
                </div>
              ) : (
                <>
                  {/* Left: Customer & Stake + Number Grid */}
                  <form onSubmit={handleSellTicket} className="lg:col-span-8 bg-[#131633] border border-[#2A3166] rounded-2xl p-5 sm:p-6 space-y-6">
                    {/* Active Draw Banner */}
                    {activeDraw ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase text-emerald-400">Active 6/49 Draw</p>
                          <p className="text-base font-black text-white">
                            {activeDraw.title || 'Daily 6/49 Draw'} <span className="font-mono text-amber-400">#{activeDraw.id}</span>
                          </p>
                        </div>
                        <div className="text-xs text-gray-300 flex items-center gap-1.5 bg-[#090C1F] px-3 py-2 rounded-lg border border-white/10">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>
                            Expected Win Time:{' '}
                            <strong className="text-white">
                              {activeDraw.scheduled_draw_at
                                ? new Date(activeDraw.scheduled_draw_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
                                : 'Scheduled'}
                            </strong>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 text-red-300 text-sm">
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                        No active 6/49 draw right now. Ask an Admin to open the next draw.
                      </div>
                    )}

                    {/* Walk-In Customer Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">
                          Customer Full Name *
                        </label>
                        <Input
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Chinedu Okafor"
                          required
                          className="bg-[#090C1F] border-[#2A3166] text-white h-11"
                        />
                        <p className="text-[11px] text-gray-500 mt-1">Locked on ticket for winner verification.</p>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">
                          Customer Phone (Optional)
                        </label>
                        <Input
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="e.g. 0803 123 4567"
                          className="bg-[#090C1F] border-[#2A3166] text-white h-11"
                        />
                      </div>
                    </div>

                    {/* Stake Amount (NGN >= 500) */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold uppercase text-gray-400">
                        Cash Stake Received (NGN · Minimum ₦500) *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {QUICK_STAKES.map((amt) => (
                          <button
                            type="button"
                            key={amt}
                            onClick={() => setStakeAmount(String(amt))}
                            className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-all ${
                              Number(stakeAmount) === amt
                                ? 'bg-amber-400 text-slate-950 border-amber-400'
                                : 'bg-[#090C1F] text-gray-300 border-[#2A3166] hover:border-amber-400/50'
                            }`}
                          >
                            ₦{amt.toLocaleString()}
                          </button>
                        ))}
                      </div>
                      <Input
                        type="number"
                        min={500}
                        step={50}
                        value={stakeAmount}
                        onChange={(e) => setStakeAmount(e.target.value)}
                        className="bg-[#090C1F] border-[#2A3166] text-white font-bold text-base h-11"
                      />
                    </div>

                    {/* 6/49 Number Picker */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <label className="text-xs font-bold uppercase text-gray-400">
                          Pick 6 Lucky Numbers (1 – 49) · Selected: <span className="text-amber-400">{pickedNumbers.length}/6</span>
                        </label>
                        <div className="flex gap-2">
                          <Button type="button" onClick={handleQuickPick} variant="outline" size="sm" className="border-amber-400/40 text-amber-400 hover:bg-amber-400/10">
                            <Shuffle className="w-3.5 h-3.5 mr-1.5" /> Quick Pick
                          </Button>
                          <Button type="button" onClick={() => setPickedNumbers([])} variant="ghost" size="sm" className="text-gray-400">
                            Clear
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: 49 }, (_, i) => i + 1).map((num) => {
                          const selected = pickedNumbers.includes(num);
                          return (
                            <button
                              type="button"
                              key={num}
                              onClick={() => toggleNumber(num)}
                              className={`h-10 sm:h-11 rounded-xl font-black text-sm transition-all border ${
                                selected
                                  ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-md shadow-amber-400/25'
                                  : 'bg-[#090C1F] text-gray-300 border-[#2A3166] hover:border-amber-400/40'
                              }`}
                            >
                              {String(num).padStart(2, '0')}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={selling || !activeDraw || pickedNumbers.length !== 6 || numericStake < 500}
                      className="w-full h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-base"
                    >
                      {selling ? 'Generating Ticket...' : `GENERATE TICKET & DEBIT ${formatNgn(numericStake)}`}
                    </Button>
                  </form>

                  {/* Right: Live Transaction Summary */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 space-y-4">
                      <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">Live Sale Summary</h3>
                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Customer:</span>
                          <span className="font-bold text-white">{customerName || '—'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Selected Numbers:</span>
                          <span className="font-mono font-bold text-amber-400">
                            {pickedNumbers.length ? pickedNumbers.map((n) => String(n).padStart(2, '0')).join(', ') : '—'}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-white/10">
                          <span className="text-gray-400">Cash from Customer:</span>
                          <span className="font-black text-white">{formatNgn(numericStake)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Debited from Your Float:</span>
                          <span className="font-black text-rose-400">-{formatNgn(numericStake)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Your Flat Commission:</span>
                          <span className="font-black text-emerald-400">+{formatNgn(commissionPerTicket)}</span>
                        </div>
                      </div>

                      <div className="bg-[#090C1F] border border-[#2A3166] rounded-xl p-3.5 space-y-1.5 text-xs">
                        <p className="font-bold text-white uppercase">6/49 Prize Payouts for {formatNgn(numericStake)}</p>
                        <div className="flex justify-between text-gray-300">
                          <span>3 Matches (2x):</span>
                          <span className="font-bold">{formatNgn(numericStake * 2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-300">
                          <span>4 Matches (10x):</span>
                          <span className="font-bold">{formatNgn(numericStake * 10)}</span>
                        </div>
                        <div className="flex justify-between text-amber-300">
                          <span>5 Matches (100x):</span>
                          <span className="font-bold">{formatNgn(numericStake * 100)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-400 font-black">
                          <span>6 Matches Jackpot (1000x):</span>
                          <span>{formatNgn(numericStake * 1000)}</span>
                        </div>
                      </div>

                      <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3 text-[11px] text-amber-200">
                        <strong>Payout Policy:</strong> Wins from <strong>₦50,000+</strong> require Admin approval & direct transfer to the customer&apos;s bank account.
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: SOLD TICKETS */}
          {activeTab === 'tickets' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={ticketQuery}
                    onChange={(e) => setTicketQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchTickets()}
                    placeholder="Search by ticket code, customer name, or phone..."
                    className="pl-10 bg-[#131633] border-[#2A3166] text-white"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 bg-[#131633] border border-[#2A3166] rounded-xl px-4 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={winnersOnly}
                    onChange={(e) => setWinnersOnly(e.target.checked)}
                    className="accent-amber-400"
                  />
                  Winners Only
                </label>
                <Button onClick={handleSearchTickets} className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold">
                  Filter
                </Button>
              </div>

              {previewTicket && (
                <div className="bg-[#131633] border border-amber-400/30 rounded-2xl p-6">
                  <VendorTicketReceipt ticket={previewTicket} onClose={() => setPreviewTicket(null)} />
                </div>
              )}

              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#131633] border border-[#2A3166] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-amber-400 text-sm">{t.ticket_code}</span>
                        <span className="text-white font-bold text-sm">{t.customer_name}</span>
                        {t.is_winner ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            WINNER · {formatNgn(t.win_amount)} ({t.payout_status})
                          </span>
                        ) : t.draw_details?.is_active ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300">
                            Pending Draw
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/5 text-gray-400">
                            No Win ({t.matched_count}/6)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">
                        Numbers:{' '}
                        <span className="font-mono text-white font-bold">
                          {[...t.picked_numbers].sort((a, b) => a - b).join(', ')}
                        </span>
                        {' · '}Stake: <strong className="text-white">{formatNgn(t.stake_amount)}</strong>
                        {' · '}Issued: {new Date(t.created_at).toLocaleString('en-NG')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewTicket(t)}
                        className="border-white/15 text-gray-200 text-xs"
                      >
                        <Receipt className="w-3.5 h-3.5 mr-1" /> Receipt
                      </Button>
                      {t.is_winner && (t.payout_status === 'unclaimed' || t.payout_status === 'rejected') && (
                        <Button
                          size="sm"
                          onClick={() => handleVerifyForPayout(t.ticket_code)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
                        >
                          <Trophy className="w-3.5 h-3.5 mr-1" /> Request Payout
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {tickets.length === 0 && (
                  <div className="text-center py-12 text-gray-500 bg-[#131633] rounded-2xl border border-[#2A3166]">
                    No walk-in tickets sold yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: VERIFY WINNER & REQUEST PAYOUT */}
          {activeTab === 'payout' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Lookup & Form */}
              <div className="lg:col-span-7 space-y-5">
                <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 space-y-4">
                  <h2 className="text-base font-black text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" /> Step 1: Verify Customer&apos;s Winning Ticket
                  </h2>
                  <div className="flex gap-2">
                    <Input
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value)}
                      placeholder="Enter Ticket Code (e.g. SHM-8492-XK9)"
                      className="bg-[#090C1F] border-[#2A3166] text-white uppercase font-mono"
                    />
                    <Button
                      onClick={() => handleVerifyForPayout()}
                      disabled={verifying}
                      className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold"
                    >
                      {verifying ? 'Checking...' : 'Verify'}
                    </Button>
                  </div>

                  {verifiedTicket && (
                    <div className="rounded-xl p-4 bg-[#090C1F] border border-[#2A3166] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-amber-400 text-sm">{verifiedTicket.ticket_code}</span>
                        {verifiedTicket.is_winner ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-black">
                            CONFIRMED WINNER · {formatNgn(verifiedTicket.win_amount)}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 font-bold">
                            NOT A WINNER
                          </span>
                        )}
                      </div>
                      <p className="text-gray-300">
                        Customer: <strong className="text-white">{verifiedTicket.customer_name}</strong> · Sold By:{' '}
                        <strong className="text-amber-300">
                          {verifiedTicket.vendor_details?.shop_name} ({verifiedTicket.vendor_details?.vendor_code})
                        </strong>
                      </p>
                      <p className="text-gray-400">
                        Status: <strong className="uppercase text-white">{verifiedTicket.payout_status}</strong>
                      </p>
                    </div>
                  )}
                </div>

                {/* Payout Form when verified ticket is eligible */}
                {verifiedTicket && verifiedTicket.is_winner && (verifiedTicket.payout_status === 'unclaimed' || verifiedTicket.payout_status === 'rejected') && (
                  <form onSubmit={handleSubmitPayout} className="bg-[#131633] border border-emerald-500/30 rounded-2xl p-5 space-y-4">
                    <h2 className="text-base font-black text-emerald-400 flex items-center gap-2">
                      <Send className="w-4 h-4" /> Step 2: Submit Payout Request Form
                    </h2>

                    {isVerifiedBigWin && (
                      <div className="bg-amber-500/15 border border-amber-400/40 rounded-xl p-3 text-xs text-amber-200">
                        <strong>Big Win Rule (₦50,000+):</strong> Because this prize is {formatNgn(verifiedWinAmt)}, payout MUST be sent via Direct Bank Transfer to the customer&apos;s bank account after Admin verification.
                      </div>
                    )}

                    {/* Locked Customer + Vendor Snapshot */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#090C1F] border border-[#2A3166] rounded-xl p-3.5">
                      <div>
                        <p className="text-gray-500 uppercase font-bold text-[10px]">Customer (Locked from Ticket)</p>
                        <p className="text-white font-black text-sm">{verifiedTicket.customer_name}</p>
                        <p className="text-emerald-400 font-bold mt-0.5">Prize: {formatNgn(verifiedTicket.win_amount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 uppercase font-bold text-[10px]">Sold By Vendor (Auto-Attached)</p>
                        <p className="text-white font-black text-sm">{verifiedTicket.vendor_details?.shop_name}</p>
                        <p className="text-amber-400 font-mono font-bold mt-0.5">{verifiedTicket.vendor_details?.vendor_code}</p>
                      </div>
                    </div>

                    {/* Payout Method */}
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-400 mb-1.5">Payout Method</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPayoutMethod('bank_transfer_to_customer')}
                          className={`p-3 rounded-xl text-left text-xs border transition-all ${
                            payoutMethod === 'bank_transfer_to_customer' || isVerifiedBigWin
                              ? 'bg-emerald-500/15 border-emerald-400 text-white'
                              : 'bg-[#090C1F] border-[#2A3166] text-gray-400'
                          }`}
                        >
                          <p className="font-bold">Direct Bank Transfer to Customer</p>
                          <p className="text-[11px] opacity-75 mt-0.5">Required for wins ₦50,000+</p>
                        </button>
                        <button
                          type="button"
                          disabled={isVerifiedBigWin}
                          onClick={() => setPayoutMethod('cash_via_vendor')}
                          className={`p-3 rounded-xl text-left text-xs border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                            payoutMethod === 'cash_via_vendor' && !isVerifiedBigWin
                              ? 'bg-amber-500/15 border-amber-400 text-white'
                              : 'bg-[#090C1F] border-[#2A3166] text-gray-400'
                          }`}
                        >
                          <p className="font-bold">Cash Paid via Vendor Shop</p>
                          <p className="text-[11px] opacity-75 mt-0.5">Only for wins under ₦50,000</p>
                        </button>
                      </div>
                    </div>

                    {/* Customer Contact & ID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Customer Phone *</label>
                        <Input
                          value={payoutPhone}
                          onChange={(e) => setPayoutPhone(e.target.value)}
                          placeholder="0803 123 4567"
                          required
                          className="bg-[#090C1F] border-[#2A3166] text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Customer ID Type (Optional)</label>
                        <Input
                          value={idType}
                          onChange={(e) => setIdType(e.target.value)}
                          placeholder="NIN / Voter Card / Driver License"
                          className="bg-[#090C1F] border-[#2A3166] text-white"
                        />
                      </div>
                    </div>

                    {idType && (
                      <div>
                        <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Customer ID Number</label>
                        <Input
                          value={idNumber}
                          onChange={(e) => setIdNumber(e.target.value)}
                          placeholder="Enter ID number"
                          className="bg-[#090C1F] border-[#2A3166] text-white"
                        />
                      </div>
                    )}

                    {/* Customer Bank Details */}
                    {(payoutMethod === 'bank_transfer_to_customer' || isVerifiedBigWin) && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Bank Name *</label>
                          <Input
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            placeholder="e.g. GTBank / OPay"
                            required
                            className="bg-[#090C1F] border-[#2A3166] text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Account Number *</label>
                          <Input
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            placeholder="0123456789"
                            required
                            className="bg-[#090C1F] border-[#2A3166] text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Account Name *</label>
                          <Input
                            value={accountName}
                            onChange={(e) => setAccountName(e.target.value)}
                            placeholder="Customer Account Name"
                            required
                            className="bg-[#090C1F] border-[#2A3166] text-white"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Notes (Optional)</label>
                      <Input
                        value={payoutNotes}
                        onChange={(e) => setPayoutNotes(e.target.value)}
                        placeholder="Any verification note for admin"
                        className="bg-[#090C1F] border-[#2A3166] text-white"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={submittingPayout}
                      className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black"
                    >
                      {submittingPayout ? 'Submitting...' : `SUBMIT PAYOUT REQUEST (${formatNgn(verifiedWinAmt)})`}
                    </Button>
                  </form>
                )}
              </div>

              {/* Right: Payout Request History */}
              <div className="lg:col-span-5 bg-[#131633] border border-[#2A3166] rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-black uppercase text-white">Submitted Payout Requests</h3>
                <div className="space-y-3">
                  {payoutRequests.map((pr) => (
                    <div key={pr.id} className="bg-[#090C1F] border border-[#2A3166] rounded-xl p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-amber-400">{pr.ticket_code}</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          pr.status === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : pr.status === 'rejected'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          {pr.status}
                        </span>
                      </div>
                      <p className="text-white font-bold">{pr.customer_name} · {formatNgn(pr.amount_ngn)}</p>
                      <p className="text-gray-400">
                        Method: {pr.payout_method === 'bank_transfer_to_customer' ? `Bank (${pr.bank_name} ${pr.account_number})` : 'Cash via Vendor'}
                      </p>
                      {pr.payment_reference && (
                        <p className="text-emerald-400 font-mono">Ref: {pr.payment_reference}</p>
                      )}
                      {pr.admin_notes && (
                        <p className="text-gray-400 italic">Admin: {pr.admin_notes}</p>
                      )}
                    </div>
                  ))}
                  {payoutRequests.length === 0 && (
                    <p className="text-center py-8 text-xs text-gray-500">No payout requests submitted yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LEDGER */}
          {activeTab === 'ledger' && (
            <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-black text-white">NGN Float & Commission Audit Ledger</h2>
              {dashboard.recent_ledger.map((entry) => {
                const isPos = Number(entry.amount_ngn) >= 0;
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#090C1F] border border-[#2A3166] text-xs"
                  >
                    <div>
                      <p className="font-bold text-white uppercase">{entry.entry_type.replace(/_/g, ' ')}</p>
                      <p className="text-gray-400 mt-0.5">{entry.reference}</p>
                      <p className="text-[11px] text-gray-500">{new Date(entry.created_at).toLocaleString('en-NG')}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-black text-sm ${isPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPos ? '+' : ''}{formatNgn(entry.amount_ngn)}
                      </p>
                      <p className="text-[11px] text-gray-500">Bal: {formatNgn(entry.balance_after_ngn)}</p>
                    </div>
                  </div>
                );
              })}
              {dashboard.recent_ledger.length === 0 && (
                <p className="text-center py-8 text-xs text-gray-500">No ledger entries yet.</p>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
