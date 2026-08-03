-- ============================================================
-- 003_payment_system_v2.sql
-- Complete Bank-Transfer Payment & WhatsApp Notification System
-- Run this in the Supabase SQL Editor
-- ============================================================

-- ============================================================
-- 1. ADD MISSING COLUMNS TO EXISTING ORDERS TABLE
-- ============================================================

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_reference TEXT,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS promo_code TEXT,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT,
  ADD COLUMN IF NOT EXISTS engraving_text TEXT;

-- Add unique index on idempotency_key if not already present
CREATE UNIQUE INDEX IF NOT EXISTS orders_idempotency_key_idx
  ON public.orders(idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- ============================================================
-- 2. DROP AND RECREATE PAYMENTS TABLE (FULLY ENHANCED)
-- ============================================================

DROP TABLE IF EXISTS public.payments CASCADE;

CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

    -- Unique identifier for this payment submission (e.g. PAY-7K92X4)
    payment_code TEXT NOT NULL UNIQUE,

    -- Amount
    amount NUMERIC NOT NULL,
    currency TEXT DEFAULT 'NGN',

    -- Status: payment_submitted_for_verification | awaiting_payment_verification | paid | payment_rejected
    payment_status TEXT NOT NULL DEFAULT 'payment_submitted_for_verification',

    -- Customer-provided transfer details
    bank_used TEXT,
    transaction_reference TEXT,
    proof_of_payment_url TEXT,
    customer_note TEXT,

    -- Admin verification fields
    admin_note TEXT,
    verification_method TEXT,
    verified_by UUID REFERENCES auth.users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    rejected_by UUID REFERENCES auth.users(id),
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Prevent a second active payment submission per order
CREATE UNIQUE INDEX payments_order_active_idx
  ON public.payments(order_id)
  WHERE payment_status NOT IN ('payment_rejected');

-- ============================================================
-- 3. RLS FOR PAYMENTS
-- ============================================================

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own payments"
    ON public.payments FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own payments"
    ON public.payments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all payments"
    ON public.payments FOR SELECT
    USING (
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "Admins can update payments"
    ON public.payments FOR UPDATE
    USING (
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- ============================================================
-- 4. WHATSAPP NOTIFICATIONS TABLE
-- ============================================================

DROP TABLE IF EXISTS public.whatsapp_notifications CASCADE;

CREATE TABLE public.whatsapp_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
    recipient_number TEXT NOT NULL,
    recipient_type TEXT NOT NULL,
    message_type TEXT NOT NULL,
    message_status TEXT DEFAULT 'sent',
    provider_message_id TEXT,
    error_message TEXT,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.whatsapp_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read notifications"
    ON public.whatsapp_notifications FOR SELECT
    USING (
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "Service role can insert notifications"
    ON public.whatsapp_notifications FOR INSERT
    WITH CHECK (true);

-- ============================================================
-- 5. BANK ACCOUNTS TABLE (create if not exists)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.bank_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_name TEXT NOT NULL,
    account_name TEXT NOT NULL,
    account_number TEXT NOT NULL,
    transfer_instructions TEXT,
    currency TEXT DEFAULT 'NGN',
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to active bank accounts" ON public.bank_accounts;
DROP POLICY IF EXISTS "Allow admin full access to bank accounts" ON public.bank_accounts;
DROP POLICY IF EXISTS "Public can read active bank accounts" ON public.bank_accounts;
DROP POLICY IF EXISTS "Admins have full access to bank accounts" ON public.bank_accounts;

CREATE POLICY "Public can read active bank accounts"
    ON public.bank_accounts FOR SELECT
    USING (is_active = true);

CREATE POLICY "Admins have full access to bank accounts"
    ON public.bank_accounts FOR ALL
    USING (
      EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- ============================================================
-- 6. UPDATED_AT AUTO-TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bank_accounts_updated_at ON public.bank_accounts;
CREATE TRIGGER trg_bank_accounts_updated_at
  BEFORE UPDATE ON public.bank_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 7. STORAGE BUCKET FOR PAYMENT PROOFS
-- Run this separately if the bucket does not yet exist:
-- INSERT INTO storage.buckets (id, name, public)
--   VALUES ('payment-proofs', 'payment-proofs', false)
--   ON CONFLICT (id) DO NOTHING;
-- ============================================================
