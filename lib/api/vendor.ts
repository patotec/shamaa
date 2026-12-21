import apiClient from '@/lib/apiClient';
import type {
  LotteryDraw,
  LotteryTicket,
  VendorLedgerEntry,
  VendorPayoutRequest,
  VendorProfile,
} from '@/types';

export interface VendorDashboardData {
  vendor: VendorProfile;
  rules: {
    currency: string;
    min_stake_ngn: string;
    commission_per_ticket_ngn: string;
    big_win_threshold_ngn: string;
    prize_multipliers: Record<string, string>;
  };
  stats: {
    tickets_sold_today: number;
    sales_today_ngn: string;
    total_tickets_sold: number;
    total_sales_ngn: string;
    unclaimed_winners: number;
    pending_payouts: number;
  };
  active_draw: LotteryDraw | null;
  recent_tickets: LotteryTicket[];
  recent_ledger: VendorLedgerEntry[];
}

export async function getVendorDashboard(): Promise<VendorDashboardData> {
  const res = await apiClient.get('/vendor/dashboard/');
  return res.data;
}

export async function sellVendorTicket(payload: {
  customer_name: string;
  customer_phone?: string;
  draw_id?: string | number;
  picked_numbers: number[];
  stake_amount: number;
}): Promise<{ detail: string; ticket: LotteryTicket; vendor: VendorProfile }> {
  const res = await apiClient.post('/vendor/sell-ticket/', payload);
  return res.data;
}

export async function getVendorTickets(params?: {
  q?: string;
  winners_only?: boolean;
  payout_status?: string;
}): Promise<LotteryTicket[]> {
  const res = await apiClient.get('/vendor/tickets/', { params });
  return res.data;
}

export async function verifyTicketByCode(ticketCode: string): Promise<LotteryTicket> {
  const res = await apiClient.get(`/tickets/verify/${encodeURIComponent(ticketCode.trim().toUpperCase())}/`);
  return res.data;
}

export async function getVendorPayoutRequests(): Promise<VendorPayoutRequest[]> {
  const res = await apiClient.get('/vendor/payout-requests/');
  return res.data;
}

export async function submitVendorPayoutRequest(payload: {
  ticket_code: string;
  customer_phone: string;
  customer_id_type?: string;
  customer_id_number?: string;
  payout_method: 'bank_transfer_to_customer' | 'cash_via_vendor';
  bank_name?: string;
  account_number?: string;
  account_name?: string;
  notes?: string;
}): Promise<{ detail: string; payout_request: VendorPayoutRequest }> {
  const res = await apiClient.post('/vendor/payout-requests/', payload);
  return res.data;
}

// Admin Vendor & Payout APIs
export async function getAdminVendors(): Promise<VendorProfile[]> {
  const res = await apiClient.get('/admin/vendors/');
  return res.data;
}

export async function registerVendorShop(payload: {
  user_id: string | number;
  shop_name: string;
  shop_address?: string;
  phone?: string;
  initial_float_ngn?: number;
  commission_per_ticket_ngn?: number;
}): Promise<VendorProfile> {
  const res = await apiClient.post('/admin/vendors/', payload);
  return res.data;
}

export async function fundVendorFloat(
  vendorId: number,
  amount_ngn: number,
  reference?: string
): Promise<{ detail: string; vendor: VendorProfile }> {
  const res = await apiClient.post(`/admin/vendors/${vendorId}/fund-float/`, {
    amount_ngn,
    reference,
  });
  return res.data;
}

export async function toggleVendorActive(vendorId: number): Promise<VendorProfile> {
  const res = await apiClient.post(`/admin/vendors/${vendorId}/toggle-active/`);
  return res.data;
}

export async function getAdminPayoutRequests(status?: string): Promise<VendorPayoutRequest[]> {
  const res = await apiClient.get('/admin/payout-requests/', {
    params: status && status !== 'all' ? { status } : undefined,
  });
  return res.data;
}

export async function processAdminPayoutRequest(
  requestId: number,
  payload: {
    action: 'approve' | 'paid' | 'reject';
    payment_reference?: string;
    admin_notes?: string;
    reimburse_vendor_float?: boolean;
  }
): Promise<{ detail: string; payout_request: VendorPayoutRequest }> {
  const res = await apiClient.post(`/admin/payout-requests/${requestId}/process/`, payload);
  return res.data;
}
