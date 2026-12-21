import apiClient from '@/lib/apiClient';
import type { LotteryDraw, LotteryTicket } from '@/types';

function normalizeTicket(ticket: LotteryTicket): LotteryTicket {
  return {
    ...ticket,
    lottery_draws: ticket.lottery_draws ?? ticket.draw_details,
  };
}

export async function getActiveDraw(): Promise<LotteryDraw | null> {
  try {
    const res = await apiClient.get('/lottery/draws/active-draw/');
    return res.data;
  } catch (error) {
    return null;
  }
}

export async function getAllDraws(): Promise<LotteryDraw[]> {
  const res = await apiClient.get('/lottery/draws/');
  return res.data;
}

export async function getCompletedDraws(): Promise<LotteryDraw[]> {
  const res = await apiClient.get('/lottery/draws/');
  return res.data.filter((d: any) => !d.is_active);
}

export async function submitTicket(
  drawId: string,
  pickedNumbers: number[],
  stakeAmount: number = 500
): Promise<LotteryTicket> {
  const res = await apiClient.post('/lottery/tickets/', {
    draw: drawId,
    picked_numbers: pickedNumbers,
    stake_amount: stakeAmount,
  });
  return normalizeTicket(res.data);
}

export async function getMyTickets(): Promise<LotteryTicket[]> {
  const res = await apiClient.get('/lottery/tickets/');
  return res.data.map(normalizeTicket);
}

export async function getAllTickets(): Promise<LotteryTicket[]> {
  // Assuming admins fetch all tickets from the same endpoint based on role
  const res = await apiClient.get('/lottery/tickets/');
  return res.data.map(normalizeTicket);
}

/**
 * Settle a draw on the server. The server owns the outcome:
 *  - auto draws ignore any numbers and derive provably-fair winning numbers
 *    from the committed server seed;
 *  - manual draws may accept admin-entered real-world numbers, which the
 *    server re-validates.
 *
 * The old client-side PATCH that set winning_numbers / is_active / drawn_at
 * directly is gone — those fields are now read-only on the API, so the client
 * can no longer tamper with results or force a draw closed.
 */
export async function resolveDraw(
  drawId: string,
  winningNumbers?: number[]
): Promise<LotteryDraw & { result?: string }> {
  const payload = winningNumbers ? { winning_numbers: winningNumbers } : {};
  const res = await apiClient.post(`/lottery/draws/${drawId}/resolve/`, payload);
  return res.data;
}

export async function createNewDraw(
  drawType: 'manual' | 'auto' = 'auto',
  title?: string,
  scheduledDrawAt?: string
): Promise<LotteryDraw> {
  const res = await apiClient.post('/lottery/draws/', {
    draw_type: drawType,
    is_active: true,
    ...(title ? { title } : {}),
    ...(scheduledDrawAt ? { scheduled_draw_at: scheduledDrawAt } : {}),
  });
  return res.data;
}
