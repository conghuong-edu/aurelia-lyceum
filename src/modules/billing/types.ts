export type MembershipTier = 'free' | 'member' | 'pro';

export interface ServicePlanItem {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  price_vnd: number;
  credits_granted: number;
  duration_days: number;
  features_vi: string[];
  features_en: string[];
  is_active?: boolean;
}

export interface PaymentTransactionItem {
  id: string;
  user_id: string;
  plan_id: string;
  plan_code?: string;
  plan_name_vi?: string;
  provider_tx_id: string;
  amount_vnd: number;
  vat_included: boolean;
  invoice_requested: boolean;
  buyer_tax_code: string | null;
  status: 'pending' | 'paid' | 'refunded' | 'failed';
  paid_at: string | null;
  created_at: string;
}

export interface CreditsLedgerEntry {
  id: string;
  user_id: string;
  delta: number;
  reason: 'plan_purchase' | 'escrow_lock' | 'escrow_refund' | 'request_reward' | 'ai_tool_usage' | 'admin_adjust';
  ref_id: string | null;
  created_at: string;
}

export interface TaxSummaryReport {
  paidCount: number;
  pendingCount: number;
  grossPaidVnd: number;
  totalTaxVnd: number;
  netRevenueVnd: number;
  invoiceRequestedCount: number;
  byMonth: Array<{
    month: string;
    orders: number;
    grossVnd: number;
    taxVnd: number;
    netVnd: number;
  }>;
}
