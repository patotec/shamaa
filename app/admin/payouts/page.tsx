'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Banknote, RefreshCw, CheckCircle2, XCircle, Store, User, ShieldAlert, Ticket,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAdminPayoutRequests, processAdminPayoutRequest } from '@/lib/api/vendor';
import { formatNgn } from '@/components/vendor/VendorTicketReceipt';
import type { VendorPayoutRequest } from '@/types';

export default function AdminPayoutsPage() {
  const [requests, setRequests] = useState<VendorPayoutRequest[]>([]);
  const [filter, setFilter] = useState<string>('pending');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [payRefs, setPayRefs] = useState<Record<number, string>>({});
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
  const [reimburseMap, setReimburseMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    load(filter);
  }, [filter]);

  const load = async (statusFilter: string) => {
    setLoading(true);
    try {
      const data = await getAdminPayoutRequests(statusFilter);
      setRequests(data);
    } catch {
      toast.error('Failed to load payout requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (pr: VendorPayoutRequest, action: 'approve' | 'paid' | 'reject') => {
    setProcessingId(pr.id);
    try {
      const res = await processAdminPayoutRequest(pr.id, {
        action,
        payment_reference: payRefs[pr.id] || '',
        admin_notes: adminNotes[pr.id] || '',
        reimburse_vendor_float: Boolean(reimburseMap[pr.id]),
      });
      toast.success(res.detail);
      await load(filter);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Action failed');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Banknote className="w-6 h-6 text-emerald-400" /> Vendor Winner Payout Requests
        </h1>
        <Button onClick={() => load(filter)} variant="outline" size="sm" className="border-white/20 text-gray-400">
          <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['pending', 'approved', 'paid', 'rejected', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
              filter === s
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Payout Requests Queue */}
      <div className="space-y-4">
        {requests.map((pr) => (
          <div
            key={pr.id}
            className={`rounded-2xl border p-5 space-y-4 ${
              pr.requires_direct_admin_payout
                ? 'bg-amber-500/5 border-amber-500/30'
                : 'bg-white/5 border-white/10'
            }`}
          >
            {/* Top Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Ticket className="w-4 h-4 text-amber-400" />
                <span className="font-mono font-black text-amber-400 text-base">{pr.ticket_code}</span>
                <span className="text-xs text-gray-400">
                  Draw #{pr.draw_id} ({pr.draw_title}) · {pr.matched_count}/6 matched
                </span>
                {pr.requires_direct_admin_payout && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    <ShieldAlert className="w-3 h-3" /> BIG WIN (₦50,000+ Direct Bank)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-black text-emerald-400">{formatNgn(pr.amount_ngn)}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  pr.status === 'paid'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : pr.status === 'rejected'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {pr.status}
                </span>
              </div>
            </div>

            {/* Dual Audit Columns: Customer Details + Selling Vendor Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#090C1F] border border-white/10 rounded-xl p-4 space-y-1.5">
                <p className="text-[10px] font-black uppercase text-cyan-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Winner (Walk-In Customer) Details
                </p>
                <p className="text-sm font-black text-white">{pr.customer_name}</p>
                <p className="text-gray-300">Phone: <strong>{pr.customer_phone}</strong></p>
                {pr.customer_id_type && (
                  <p className="text-gray-300">
                    ID: <strong>{pr.customer_id_type}</strong> — {pr.customer_id_number}
                  </p>
                )}
                <p className="text-gray-300">
                  Method:{' '}
                  <strong className="text-amber-300">
                    {pr.payout_method === 'bank_transfer_to_customer'
                      ? 'Direct Bank Transfer to Customer'
                      : 'Cash Paid via Vendor Shop (< ₦50,000)'}
                  </strong>
                </p>
                {pr.bank_name && (
                  <div className="mt-2 pt-2 border-t border-white/10 text-emerald-300">
                    <p>Bank: <strong>{pr.bank_name}</strong></p>
                    <p>Acct No: <strong className="font-mono text-sm">{pr.account_number}</strong></p>
                    <p>Acct Name: <strong>{pr.account_name}</strong></p>
                  </div>
                )}
              </div>

              <div className="bg-[#090C1F] border border-white/10 rounded-xl p-4 space-y-1.5">
                <p className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" /> Vendor Who Sold This Ticket
                </p>
                <p className="text-sm font-black text-white">{pr.vendor_shop_name_snapshot}</p>
                <p className="text-amber-400 font-mono font-bold">Vendor Code: {pr.vendor_code_snapshot}</p>
                <p className="text-gray-300">Vendor Name: <strong>{pr.vendor_name_snapshot}</strong></p>
                {pr.vendor_phone_snapshot && (
                  <p className="text-gray-300">Vendor Phone: <strong>{pr.vendor_phone_snapshot}</strong></p>
                )}
                <div className="mt-2 pt-2 border-t border-white/10 text-gray-400">
                  <p>Stake Paid: <strong className="text-white">{formatNgn(pr.stake_amount)}</strong></p>
                  <p>Picked: <span className="font-mono text-white">{pr.picked_numbers?.join(', ')}</span></p>
                  {pr.winning_numbers && (
                    <p>Winning: <span className="font-mono text-emerald-400">{pr.winning_numbers.join(', ')}</span></p>
                  )}
                </div>
              </div>
            </div>

            {pr.notes && (
              <p className="text-xs text-gray-300 bg-white/5 rounded-lg px-3 py-2">
                <strong>Vendor Note:</strong> {pr.notes}
              </p>
            )}

            {/* Admin Actions for pending/approved */}
            {(pr.status === 'pending' || pr.status === 'approved') && (
              <div className="bg-[#090C1F] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    value={payRefs[pr.id] || ''}
                    onChange={(e) => setPayRefs({ ...payRefs, [pr.id]: e.target.value })}
                    placeholder="Bank transfer / Payout reference (for Mark Paid)"
                    className="bg-white/5 border-white/15 text-white text-xs"
                  />
                  <Input
                    value={adminNotes[pr.id] || ''}
                    onChange={(e) => setAdminNotes({ ...adminNotes, [pr.id]: e.target.value })}
                    placeholder="Admin audit note / rejection reason"
                    className="bg-white/5 border-white/15 text-white text-xs"
                  />
                </div>

                {pr.payout_method === 'cash_via_vendor' && !pr.requires_direct_admin_payout && (
                  <label className="flex items-center gap-2 text-xs text-emerald-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(reimburseMap[pr.id])}
                      onChange={(e) => setReimburseMap({ ...reimburseMap, [pr.id]: e.target.checked })}
                      className="accent-emerald-400"
                    />
                    Reimburse {formatNgn(pr.amount_ngn)} back into {pr.vendor_shop_name_snapshot}&apos;s NGN float wallet when marking Paid
                  </label>
                )}

                <div className="flex flex-wrap gap-2">
                  {pr.status === 'pending' && (
                    <Button
                      size="sm"
                      disabled={processingId === pr.id}
                      onClick={() => handleAction(pr, 'approve')}
                      variant="outline"
                      className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10 text-xs font-bold"
                    >
                      Approve (Ready to Pay)
                    </Button>
                  )}
                  <Button
                    size="sm"
                    disabled={processingId === pr.id}
                    onClick={() => handleAction(pr, 'paid')}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Mark as PAID
                  </Button>
                  <Button
                    size="sm"
                    disabled={processingId === pr.id}
                    onClick={() => handleAction(pr, 'reject')}
                    variant="outline"
                    className="border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-bold"
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            )}

            {pr.status === 'paid' && (
              <div className="text-xs text-emerald-400 flex flex-wrap gap-4 pt-1">
                <span>✓ Paid & Locked</span>
                {pr.payment_reference && <span className="font-mono">Ref: {pr.payment_reference}</span>}
                {pr.reimbursed_to_vendor_float && <span>✓ Vendor float reimbursed</span>}
                {pr.reviewed_by_username && <span className="text-gray-400">By: {pr.reviewed_by_username}</span>}
              </div>
            )}
          </div>
        ))}

        {!loading && requests.length === 0 && (
          <div className="text-center py-12 text-gray-500 bg-white/5 rounded-2xl border border-white/10">
            No {filter === 'all' ? '' : filter} payout requests found.
          </div>
        )}
      </div>
    </div>
  );
}
