'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { User, Phone, MapPin, Mail, Save, Loader as Loader2, Wallet, ArrowDownCircle, ArrowUpCircle, History, ShieldCheck } from 'lucide-react';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/components/auth/AuthProvider';
import { CryptoDepositCard } from '@/components/wallet/CryptoDepositCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT – Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

const schema = z.object({
  full_name: z.string().min(2, 'Required'),
  phone: z.string().min(10, 'Valid phone required'),
  country: z.string().min(2, 'Required'),
  state_city: z.string().min(2, 'Required'),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [country, setCountry] = useState(profile?.country || 'Nigeria');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [depositAmount, setDepositAmount] = useState('50');
  const [withdrawAmount, setWithdrawAmount] = useState('20');
  const [depositing, setDepositing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [showAllTx, setShowAllTx] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name,
        phone: profile.phone,
        country: profile.country,
        state_city: profile.state_city,
      });
      setCountry(profile.country);
    }
    fetchTransactions();
  }, [profile, reset]);

  // Handle the redirect back from Stripe Checkout. The webhook credits the
  // wallet asynchronously, so we refresh and let the user know it may lag.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      toast.success('Payment received — your wallet will update once confirmed.');
      refreshProfile();
      fetchTransactions();
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('canceled') === 'true') {
      toast.error('Deposit canceled.');
      window.history.replaceState({}, '', window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoadingTx(true);
      const res = await apiClient.get('/users/transactions/');
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTx(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await apiClient.patch('/users/me/', {
        full_name: data.full_name,
        first_name: data.full_name.split(' ')[0],
        last_name: data.full_name.split(' ').slice(1).join(' '),
        phone: data.phone,
        country: data.country,
        state_city: data.state_city,
      });
      await refreshProfile();
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeposit = async () => {
    try {
      setDepositing(true);
      const amount = parseFloat(depositAmount);
      if (isNaN(amount) || amount <= 0) {
        toast.error('Invalid deposit amount');
        return;
      }
      // Deposits go through Stripe Checkout. The wallet is credited server-side
      // by the Stripe webhook once payment succeeds — never instantly on the
      // client (that was the old self-credit hole).
      const res = await apiClient.post('/wallet/create-checkout-session/', { amount });
      const url = res.data?.url;
      if (!url) {
        toast.error('Could not start checkout. Please try again.');
        return;
      }
      toast.success('Redirecting to secure checkout...');
      window.location.href = url;
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.response?.data?.detail || 'Deposit failed');
    } finally {
      setDepositing(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      setWithdrawing(true);
      const amount = parseFloat(withdrawAmount);
      if (isNaN(amount) || amount <= 0) {
        toast.error('Invalid withdrawal amount');
        return;
      }
      await apiClient.post('/users/withdraw/', { amount, payout_method: 'Bank Transfer' });
      await refreshProfile();
      await fetchTransactions();
      toast.success(`Withdrawal request for $${amount.toFixed(2)} submitted!`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Withdrawal failed. Check balance.');
    } finally {
      setWithdrawing(false);
    }
  };

  const inputClass = 'bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-yellow-500';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">My Profile & Wallet</h1>
        <p className="text-gray-400 mt-1">Manage your account credentials, wallet balance, and transaction ledger</p>
      </div>

      {/* Top Banner Card */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-2xl font-black text-black shadow-lg shadow-yellow-500/20">
            {profile?.full_name?.[0]?.toUpperCase() ?? 'S'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile?.full_name || profile?.username}</h2>
            <p className="text-gray-400 text-sm flex items-center gap-1.5 mt-0.5">
              <Mail className="w-4 h-4 text-yellow-400" /> {profile?.email}
            </p>
            <span className={`text-xs px-2.5 py-0.5 rounded-full mt-2 inline-block font-bold uppercase tracking-wider ${
              profile?.role === 'admin'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : profile?.role === 'vendor'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            }`}>
              {profile?.role === 'admin' ? 'Administrator' : profile?.role === 'vendor' ? 'Vendor' : 'Player'}
            </span>
          </div>
        </div>

        {/* Balance Display */}
        <div className="bg-[#131628] border border-[#2A3166] rounded-2xl p-5 text-right flex flex-col items-end min-w-[200px]">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Wallet Balance</p>
          <p className="text-3xl font-black text-green-400 mt-1 tabular-nums">
            ${parseFloat(profile?.wallet?.balance_usd || '0').toFixed(2)}
          </p>
          <span className="text-[10px] text-gray-500 mt-1">Available for lottery &amp; games</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Wallet Deposit & Withdrawal Card */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <Wallet className="w-5 h-5 text-yellow-400" />
              <h3 className="font-bold text-white">Manage Funds</h3>
            </div>

            {/* Deposit Box */}
            <div className="space-y-2">
              <label className="text-xs text-gray-300 font-semibold">Deposit Funds ($ USD)</label>
              <Input 
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className={inputClass}
              />
              <Button
                onClick={handleDeposit}
                disabled={depositing}
                className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold hover:from-yellow-500 hover:to-yellow-700"
              >
                {depositing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowDownCircle className="w-4 h-4 mr-2" />}
                {depositing ? 'Depositing...' : 'Deposit Funds'}
              </Button>
            </div>

            {/* Withdraw Box */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs text-gray-300 font-semibold">Withdraw Funds ($ USD)</label>
              <Input 
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className={inputClass}
              />
              <Button
                onClick={handleWithdraw}
                disabled={withdrawing}
                variant="outline"
                className="w-full border-white/10 hover:bg-white/10 text-white font-bold"
              >
                {withdrawing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowUpCircle className="w-4 h-4 mr-2 text-yellow-400" />}
                {withdrawing ? 'Processing...' : 'Request Withdrawal'}
              </Button>
            </div>
          </div>

          <CryptoDepositCard
            onCredited={() => {
              refreshProfile();
              fetchTransactions();
            }}
          />

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-yellow-400 shrink-0" />
            <p className="text-xs text-gray-400 leading-relaxed">
              All payment transactions are encrypted with SSL enterprise security and provably fair audit hashes.
            </p>
          </div>
        </div>

        {/* Profile Form Column */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-5">
            <h3 className="font-bold text-white text-lg border-b border-white/10 pb-4">Edit Personal Information</h3>

            <div className="space-y-2">
              <Label className="text-gray-300">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input className={`pl-10 ${inputClass}`} {...register('full_name')} />
              </div>
              {errors.full_name && <p className="text-red-400 text-sm">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input type="tel" className={`pl-10 ${inputClass}`} {...register('phone')} />
              </div>
              {errors.phone && <p className="text-red-400 text-sm">{errors.phone.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300">Country</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 z-10" />
                  <select
                    className={`pl-10 flex h-10 w-full rounded-md border px-3 py-2 text-sm ${inputClass} appearance-none`}
                    {...register('country')}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setValue('country', e.target.value);
                      setValue('state_city', '');
                    }}
                  >
                    <option value="Nigeria" className="bg-gray-900">Nigeria</option>
                    <option value="Ghana" className="bg-gray-900">Ghana</option>
                    <option value="Kenya" className="bg-gray-900">Kenya</option>
                    <option value="South Africa" className="bg-gray-900">South Africa</option>
                    <option value="Other" className="bg-gray-900">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">State / City</Label>
                {country === 'Nigeria' ? (
                  <select
                    className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm ${inputClass} appearance-none`}
                    {...register('state_city')}
                  >
                    <option value="" className="bg-gray-900">Select</option>
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s} className="bg-gray-900">{s}</option>
                    ))}
                  </select>
                ) : (
                  <Input className={inputClass} {...register('state_city')} />
                )}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold hover:from-yellow-500 hover:to-yellow-700 px-6"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>

          {/* Transaction Ledger */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="font-bold text-white text-lg border-b border-white/10 pb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-yellow-400" /> Recent Wallet Activity
            </h3>

            {loadingTx ? (
              <p className="text-center py-4 text-gray-400 text-sm">Loading activity...</p>
            ) : transactions.length === 0 ? (
              <p className="text-center py-4 text-gray-400 text-sm">No activity recorded yet.</p>
            ) : (
              <>
                <div className="divide-y divide-white/5">
                  {(showAllTx ? transactions : transactions.slice(0, 5)).map((tx: any) => {
                    const amount = parseFloat(tx.amount_usd || '0');
                    const isPositive = amount >= 0;
                    return (
                      <div key={tx.id} className="py-3 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                          {isPositive ? <ArrowDownCircle className="w-4 h-4 text-green-400" /> : <ArrowUpCircle className="w-4 h-4 text-red-400" />}
                          <div>
                            <p className="font-bold text-white capitalize">{String(tx.transaction_type || '').replace(/_/g, ' ')}</p>
                            <p className="text-xs text-gray-500">{new Date(tx.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                        <p className={`font-bold tabular-nums ${isPositive ? 'text-green-400' : 'text-gray-300'}`}>
                          {isPositive ? '+' : '-'}${Math.abs(amount).toFixed(2)}
                        </p>
                      </div>
                    );
                  })}
                </div>
                {transactions.length > 5 && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllTx((prev) => !prev)}
                      className="text-xs font-semibold text-yellow-400 hover:text-yellow-300 transition-colors"
                    >
                      {showAllTx ? 'Show less' : `View all ${transactions.length} transactions`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
