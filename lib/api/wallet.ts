import apiClient from '@/lib/apiClient';

/**
 * Wallet / crypto-deposit API.
 *
 * Deposits are self-custodied and watch-only: the backend derives a unique
 * USDT-TRC20 (Tron) address per user from a public xpub and a Celery task
 * credits the wallet once an inbound transfer is confirmed on-chain. The
 * browser never sees a private key and never credits the wallet itself — it
 * only fetches the address and polls the resulting deposits.
 */

export interface CryptoDepositAddress {
  address: string;
  asset: string; // e.g. "USDT-TRC20"
  network: string; // e.g. "Tron (TRC-20)"
  min_deposit_usd: string;
  confirmations_required: number;
}

export type CryptoDepositStatus = 'pending' | 'confirmed' | 'credited' | 'failed';

export interface CryptoDeposit {
  id: number;
  tx_hash: string;
  to_address: string;
  from_address: string;
  amount_usd: string;
  status: CryptoDepositStatus;
  confirmations: number;
  created_at: string;
  credited_at: string | null;
}

/** Get (assigning on first use) this user's USDT-TRC20 deposit address. */
export async function getCryptoDepositAddress(): Promise<CryptoDepositAddress> {
  const res = await apiClient.get('/wallet/crypto/deposit-address/');
  return res.data;
}

/** List this user's crypto deposits (newest first) for status polling. */
export async function listCryptoDeposits(): Promise<CryptoDeposit[]> {
  const res = await apiClient.get('/wallet/crypto/deposits/');
  return res.data;
}

/** True when the crypto-deposit feature isn't configured on the backend. */
export function isCryptoUnavailable(err: any): boolean {
  return err?.response?.status === 503;
}
