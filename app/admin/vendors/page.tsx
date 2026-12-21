'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Store, Plus, Wallet, RefreshCw, Power, Coins, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAllUsers } from '@/lib/api/admin';
import {
  fundVendorFloat,
  getAdminVendors,
  registerVendorShop,
  toggleVendorActive,
} from '@/lib/api/vendor';
import { formatNgn } from '@/components/vendor/VendorTicketReceipt';
import type { Profile, VendorProfile } from '@/types';

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Register vendor form
  const [selectedUserId, setSelectedUserId] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [initialFloat, setInitialFloat] = useState('10000');
  const [commissionPerTicket, setCommissionPerTicket] = useState('50');
  const [registering, setRegistering] = useState(false);

  // Fund float modal/inline state
  const [fundingVendorId, setFundingVendorId] = useState<number | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundRef, setFundRef] = useState('');
  const [funding, setFunding] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [v, u] = await Promise.all([getAdminVendors(), getAllUsers()]);
      setVendors(v);
      setUsers(u);
    } catch {
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !shopName.trim()) {
      toast.error('Select a user and enter a shop name.');
      return;
    }
    setRegistering(true);
    try {
      await registerVendorShop({
        user_id: selectedUserId,
        shop_name: shopName.trim(),
        shop_address: shopAddress.trim(),
        phone: phone.trim(),
        initial_float_ngn: Number(initialFloat || 0),
        commission_per_ticket_ngn: Number(commissionPerTicket || 50),
      });
      toast.success(`Vendor shop "${shopName}" activated!`);
      setSelectedUserId('');
      setShopName('');
      setShopAddress('');
      setPhone('');
      setInitialFloat('10000');
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to register vendor');
    } finally {
      setRegistering(false);
    }
  };

  const handleFundFloat = async (vendorId: number) => {
    const amt = Number(fundAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error('Enter a valid NGN amount to credit.');
      return;
    }
    setFunding(true);
    try {
      const res = await fundVendorFloat(vendorId, amt, fundRef.trim() || undefined);
      toast.success(res.detail);
      setFundingVendorId(null);
      setFundAmount('');
      setFundRef('');
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to fund float');
    } finally {
      setFunding(false);
    }
  };

  const handleToggleActive = async (v: VendorProfile) => {
    try {
      await toggleVendorActive(v.id);
      toast.success(`${v.shop_name} is now ${v.is_active ? 'suspended' : 'active'}`);
      await load();
    } catch {
      toast.error('Failed to update vendor status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Store className="w-6 h-6 text-amber-400" /> Local Shop Vendors
          <span className="text-sm font-normal text-gray-500">({vendors.length})</span>
        </h1>
        <Button onClick={load} variant="outline" size="sm" className="border-white/20 text-gray-400">
          <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Register / Activate Vendor Shop Form */}
      <form onSubmit={handleRegisterVendor} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Activate New Vendor Shop
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Select User Account *</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
              className="w-full h-10 rounded-md bg-[#090C1F] border border-white/15 px-3 text-sm text-white"
            >
              <option value="">-- Choose Registered User --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name || u.username} ({u.email}) [{u.role}]
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Shop Name *</label>
            <Input
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Musa Lucky Spot"
              required
              className="bg-[#090C1F] border-white/15 text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Shop Phone</label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 123 4567"
              className="bg-[#090C1F] border-white/15 text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Shop Address / Location</label>
            <Input
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="14 Broad Street, Lagos"
              className="bg-[#090C1F] border-white/15 text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Initial Float Credit (₦ NGN)</label>
            <Input
              type="number"
              min={0}
              value={initialFloat}
              onChange={(e) => setInitialFloat(e.target.value)}
              className="bg-[#090C1F] border-white/15 text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Flat Commission / Ticket (₦)</label>
            <Input
              type="number"
              min={0}
              value={commissionPerTicket}
              onChange={(e) => setCommissionPerTicket(e.target.value)}
              className="bg-[#090C1F] border-white/15 text-white"
            />
          </div>
        </div>

        <Button type="submit" disabled={registering} className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold">
          {registering ? 'Activating...' : 'Activate Vendor Shop'}
        </Button>
      </form>

      {/* Vendors List */}
      <div className="space-y-3">
        {vendors.map((v) => (
          <div key={v.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30">
                    {v.vendor_code}
                  </span>
                  <h3 className="text-base font-bold text-white">{v.shop_name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    v.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {v.is_active ? 'Active' : 'Suspended'}
                  </span>
                </div>
                <p className="text-xs text-gray-400">
                  Owner: <strong className="text-white">{v.full_name}</strong> ({v.email})
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                  {v.phone && (
                    <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" /> {v.phone}</span>
                  )}
                  {v.shop_address && (
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {v.shop_address}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3.5 py-2 text-right">
                  <p className="text-[10px] font-bold text-emerald-400 uppercase flex items-center gap-1 justify-end">
                    <Wallet className="w-3 h-3" /> Float Balance
                  </p>
                  <p className="text-base font-black text-white">{formatNgn(v.float_balance_ngn)}</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2 text-right">
                  <p className="text-[10px] font-bold text-amber-400 uppercase flex items-center gap-1 justify-end">
                    <Coins className="w-3 h-3" /> Commission (₦{v.commission_per_ticket_ngn}/tix)
                  </p>
                  <p className="text-base font-black text-white">{formatNgn(v.commission_balance_ngn)}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
              <Button
                size="sm"
                onClick={() => setFundingVendorId(fundingVendorId === v.id ? null : v.id)}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
              >
                <Wallet className="w-3.5 h-3.5 mr-1" /> Fund Float (NGN)
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleToggleActive(v)}
                className="border-white/15 text-gray-300 text-xs"
              >
                <Power className="w-3.5 h-3.5 mr-1" /> {v.is_active ? 'Suspend Shop' : 'Re-Activate Shop'}
              </Button>
            </div>

            {fundingVendorId === v.id && (
              <div className="bg-[#090C1F] border border-emerald-500/30 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs text-gray-400 mb-1">Amount to Credit (₦ NGN)</label>
                  <Input
                    type="number"
                    min={500}
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="e.g. 50000"
                    className="bg-white/5 border-white/15 text-white"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs text-gray-400 mb-1">Payment Reference (Optional)</label>
                  <Input
                    value={fundRef}
                    onChange={(e) => setFundRef(e.target.value)}
                    placeholder="Bank transfer ref / cash receipt"
                    className="bg-white/5 border-white/15 text-white"
                  />
                </div>
                <Button
                  disabled={funding}
                  onClick={() => handleFundFloat(v.id)}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold"
                >
                  {funding ? 'Crediting...' : 'Credit Float'}
                </Button>
              </div>
            )}
          </div>
        ))}

        {!loading && vendors.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-white/5 rounded-2xl border border-white/10">
            No vendor shops registered yet. Use the form above to activate your first vendor!
          </div>
        )}
      </div>
    </div>
  );
}
