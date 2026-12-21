import apiClient from '@/lib/apiClient';

/**
 * Server-authoritative casino API.
 *
 * Every outcome (dice roll, wheel slot, mine layout, crash point) and every
 * payout is decided by the Django backend inside an atomic, wallet-locked
 * transaction. The browser only sends the player's action and renders the
 * verified response — it never computes a result or a payout itself.
 */

export interface ProvablyFair {
  round_id: number;
  hashed_server_seed: string;
  client_seed: string;
  nonce: number;
  server_seed: string | null; // revealed only once the round is settled
}

export interface DiceResult {
  won: boolean;
  roll: string;
  target: number;
  direction: 'over' | 'under';
  multiplier: string;
  payout: string;
  balance_usd: string;
  provably_fair: ProvablyFair;
}

export interface WheelResult {
  won: boolean;
  slot_index: number;
  slots: string[];
  multiplier: string;
  payout: string;
  balance_usd: string;
  provably_fair: ProvablyFair;
}

export interface MinesStart {
  round_id: number;
  mines_count: number;
  total_tiles: number;
  gems: number;
  current_multiplier: string;
  next_multiplier: string;
  balance_usd: string;
  provably_fair: ProvablyFair;
}

export interface MinesReveal {
  busted: boolean;
  tile: number;
  gems?: number;
  current_multiplier?: string;
  next_multiplier?: string | null;
  potential_payout?: string;
  safe_tiles_left?: number;
  mine_positions?: number[]; // present only on bust
  payout?: string;
  provably_fair?: ProvablyFair;
}

export interface MinesCashout {
  cashed_out: boolean;
  gems: number;
  multiplier: string;
  payout: string;
  balance_usd: string;
  mine_positions: number[];
  provably_fair: ProvablyFair;
}

export interface AviatorBet {
  round_id: number;
  growth_k: number;
  balance_usd: string;
  provably_fair: ProvablyFair;
}

export interface AviatorCashout {
  cashed_out: boolean;
  busted: boolean;
  multiplier?: string;
  crash_point: string;
  payout: string;
  balance_usd: string;
  provably_fair: ProvablyFair;
}

export async function playDice(
  bet: number,
  target: number,
  direction: 'over' | 'under'
): Promise<DiceResult> {
  const res = await apiClient.post('/games/dice/play/', { bet, target, direction });
  return res.data;
}

export async function playWheel(bet: number): Promise<WheelResult> {
  const res = await apiClient.post('/games/wheel/play/', { bet });
  return res.data;
}

export async function startMines(bet: number, mines: number): Promise<MinesStart> {
  const res = await apiClient.post('/games/mines/start/', { bet, mines });
  return res.data;
}

export async function revealMine(roundId: number, tile: number): Promise<MinesReveal> {
  const res = await apiClient.post('/games/mines/reveal/', { round_id: roundId, tile });
  return res.data;
}

export async function cashoutMines(roundId: number): Promise<MinesCashout> {
  const res = await apiClient.post('/games/mines/cashout/', { round_id: roundId });
  return res.data;
}

export async function betAviator(bet: number): Promise<AviatorBet> {
  const res = await apiClient.post('/games/aviator/bet/', { bet });
  return res.data;
}

export async function cashoutAviator(roundId: number): Promise<AviatorCashout> {
  const res = await apiClient.post('/games/aviator/cashout/', { round_id: roundId });
  return res.data;
}

/** Pull a human-readable message out of a DRF error response. */
export function gameErrorMessage(err: any, fallback: string): string {
  const data = err?.response?.data;
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  for (const key of ['bet', 'mines', 'target', 'direction', 'tile', 'round_id']) {
    const v = data[key];
    if (Array.isArray(v) && v.length) return String(v[0]);
    if (typeof v === 'string') return v;
  }
  return fallback;
}
