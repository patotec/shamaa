'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Coins, Copy, Check, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  getCryptoDepositAddress,
  listCryptoDeposits,
  isCryptoUnavailable,
  type CryptoDepositAddress,
  type CryptoDeposit,
} from '@/lib/api/wallet';

const POLL_INTERVAL_MS = 15000;

const STATUS_STYLES: Record<CryptoDeposit['status'], string> = {
  credited: 'bg-green-500/20 text-green-400 border-green-500/30',
  confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  failed: 'bg-red-500/20 text-red-400 border-red-500/30',
};

interface CryptoDepositCardProps {
  /** Called when a NEW deposit becomes credited, so the parent can refresh the
   *  wallet balance and transaction ledger. */
  onCredited?: () => void;
}

export function CryptoDepositCard({ onCredited }: CryptoDepositCardProps) {
  const [address, setAddress] = useState<CryptoDepositAddress | null>(null);
  const [deposits, setDeposits] = useState<CryptoDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Remember which deposits we've already seen as credited so we only fire
  // onCredited (and the toast) for genuinely new credits, not on every poll.
  const creditedIds = useRef<Set<number>>(new Set());
  const firstLoad = useRef(true);

  const loadAddress = async () => {
    try {
      const data = await getCryptoDepositAddress();
      setAddress(data);
    } catch (err: any) {
      if (isCryptoUnavailable(err)) {
        setUnavailable(true);
      } else {
        toast.error('Could not load your crypto deposit address.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDeposits = async () => {
    try {
      const list = await listCryptoDeposits();
      setDeposits(list);

      const newlyCredited = list.filter(
        (d) => d.status === 'credited' && !creditedIds.current.has(d.id)
      );
      list.forEach((d) => {
        if (d.status === 'credited') creditedIds.current.add(d.id);
      });

      // Don't announce pre-existing credits on the very first load.
      if (!firstLoad.current && newlyCredited.length > 0) {
        const total = newlyCredited.reduce((sum, d) => sum + parseFloat(d.amount_usd || '0'), 0);
        toast.success(`Crypto deposit credited: +$${total.toFixed(2)}`);
        onCredited?.();
      }
      firstLoad.current = false;
    } catch {
      // Silent: a transient poll failure shouldn't spam the user.
    }
  };

  useEffect(() => {
    loadAddress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll for deposit status only once we actually have an address.
  useEffect(() => {
    if (!address) return;
    loadDeposits();
    const id = setInterval(loadDeposits, POLL_INTERVAL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  const handleCopy = async () => {
    if (!address?.address) return;
    try {
      await navigator.clipboard.writeText(address.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Copy failed — select and copy the address manually.');
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadDeposits();
    setRefreshing(false);
  };

  if (unavailable) return null; // Feature not configured on the backend.

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-5">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <Coins className="w-5 h-5 text-yellow-400" />
        <h3 className="font-bold text-white">Deposit with Crypto</h3>
        <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-white/5 border border-white/10 rounded-full px-2.5 py-0.5">
          USDT · TRC-20
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6 text-gray-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading your address...
        </div>
      ) : address ? (
        <>
          <div className="space-y-2">
            <label className="text-xs text-gray-300 font-semibold">
              Your unique {address.network} deposit address
            </label>
            <div className="flex items-stretch gap-2">
              <code className="flex-1 break-all rounded-lg bg-[#131628] border border-[#2A3166] px-3 py-2.5 text-sm text-yellow-300 font-mono">
                {address.address}
              </code>
              <Button
                onClick={handleCopy}
                variant="outline"
                className="shrink-0 border-white/10 hover:bg-white/10 text-white px-3"
                aria-label="Copy deposit address"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-red-500/10 border border-red-500/20 p-3">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-red-200/90 leading-relaxed">
              Send only <span className="font-bold">USDT on the Tron (TRC-20)</span> network to this
              address. Sending any other coin or network will result in permanent loss.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-white/5 border border-white/10 p-3">
              <p className="text-gray-500 uppercase tracking-wider">Minimum</p>
              <p className="text-white font-bold mt-0.5">${address.min_deposit_usd}</p>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-3">
              <p className="text-gray-500 uppercase tracking-wider">Credited</p>
              <p className="text-white font-bold mt-0.5">After on-chain confirmation</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed">
            Your balance tops up automatically once the transfer is confirmed on the Tron network
            (usually about a minute). This page checks for you.
          </p>

          <div className="pt-1 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-300">Recent crypto deposits</span>
              <button
                onClick={handleManualRefresh}
                disabled={refreshing}
                className="text-xs text-yellow-400 hover:text-yellow-300 flex items-center gap-1 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
            {deposits.length === 0 ? (
              <p className="text-xs text-gray-500 py-2">No crypto deposits yet.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {deposits.slice(0, 4).map((d) => (
                  <div key={d.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-mono text-gray-300 truncate">{d.tx_hash}</p>
                      <p className="text-gray-500">{new Date(d.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-white font-bold">${parseFloat(d.amount_usd || '0').toFixed(2)}</span>
                      <span className={`mt-0.5 px-2 py-0.5 rounded-full border capitalize ${STATUS_STYLES[d.status]}`}>
                        {d.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="py-4 text-center space-y-3">
          <p className="text-sm text-gray-400">Could not load your deposit address.</p>
          <Button
            onClick={() => { setLoading(true); loadAddress(); }}
            variant="outline"
            className="border-white/10 hover:bg-white/10 text-white"
          >
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
