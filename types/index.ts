export type UserRole = 'user' | 'vendor' | 'admin';

export interface VendorProfile {
  id: number;
  user: number;
  username?: string;
  email?: string;
  full_name?: string;
  vendor_code: string;
  shop_name: string;
  shop_address: string;
  phone: string;
  currency: string;
  float_balance_ngn: string;
  commission_balance_ngn: string;
  commission_per_ticket_ngn: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VendorLedgerEntry {
  id: number;
  vendor: number;
  vendor_code: string;
  shop_name: string;
  entry_type: 'float_topup' | 'ticket_sale_debit' | 'commission_credit' | 'commission_withdraw' | 'payout_reimbursement';
  amount_ngn: string;
  balance_after_ngn: string;
  reference: string;
  created_at: string;
}

export interface Profile {
  id: string;
  username?: string;
  full_name: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone: string;
  country: string;
  state_city: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  wallet?: {
    balance_usd: string;
  };
  vendor_profile?: VendorProfile | null;
}

export interface LotteryDraw {
  id: string;
  title?: string;
  scheduled_draw_at?: string | null;
  winning_numbers: number[] | null;
  drawn_at: string | null;
  draw_type: 'manual' | 'auto';
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface TicketVendorDetails {
  id?: number;
  user_id?: number;
  vendor_code: string;
  shop_name: string;
  shop_address?: string;
  phone?: string;
  vendor_name: string;
}

export interface LotteryTicket {
  id: string;
  user_id?: string;
  draw_id?: string;
  draw?: string | number;
  picked_numbers: number[];
  is_winner: boolean;
  matched_count: number;
  created_at: string;
  ticket_code?: string;
  is_vendor_ticket?: boolean;
  sold_by?: number | null;
  customer_name?: string;
  customer_phone?: string;
  stake_amount?: string;
  currency?: string;
  potential_win_amount?: string;
  win_amount?: string;
  payout_status?: 'none' | 'unclaimed' | 'requested' | 'approved' | 'paid' | 'rejected';
  has_payout_request?: boolean;
  payout_request_status?: string | null;
  payout_request_id?: number | null;
  vendor_details?: TicketVendorDetails | null;
  draw_details?: LotteryDraw;
  lottery_draws?: LotteryDraw;
  profiles?: Profile;
}

export interface VendorPayoutRequest {
  id: number;
  ticket: number;
  ticket_code: string;
  draw_id: number;
  draw_title: string;
  picked_numbers: number[];
  winning_numbers: number[] | null;
  matched_count: number;
  stake_amount: string;
  vendor: number;
  vendor_code_snapshot: string;
  vendor_shop_name_snapshot: string;
  vendor_name_snapshot: string;
  vendor_phone_snapshot: string;
  customer_name: string;
  customer_phone: string;
  customer_id_type: string;
  customer_id_number: string;
  payout_method: 'bank_transfer_to_customer' | 'cash_via_vendor';
  bank_name: string;
  account_number: string;
  account_name: string;
  amount_ngn: string;
  currency: string;
  requires_direct_admin_payout: boolean;
  notes: string;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  payment_reference: string;
  admin_notes: string;
  reimbursed_to_vendor_float: boolean;
  reviewed_by: number | null;
  reviewed_by_username: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GameScore {
  id: string;
  user_id: string;
  game_type: 'tetris' | 'driving';
  score: number;
  created_at: string;
  profiles?: Profile;
}

export type GameType = 'tetris' | 'driving';

export interface AdminStats {
  total_users: number;
  total_tickets: number;
  total_draws: number;
  total_vendors?: number;
  pending_payouts?: number;
  active_draw: LotteryDraw | null;
}
