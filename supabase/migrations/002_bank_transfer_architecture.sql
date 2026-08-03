-- ==========================================
-- 002_bank_transfer_architecture.sql
-- ==========================================

-- 1. Create bank_accounts table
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

-- Ensure only one active bank account at a time (Optional but recommended)
-- CREATE UNIQUE INDEX single_active_bank_account ON public.bank_accounts (is_active) WHERE is_active = true;

-- Setup RLS for bank_accounts
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to active bank accounts"
    ON public.bank_accounts FOR SELECT
    USING (is_active = true);

CREATE POLICY "Allow admin full access to bank accounts"
    ON public.bank_accounts FOR ALL
    USING (
      auth.uid() IN (
        SELECT id FROM profiles WHERE role = 'admin'
      )
    );

-- 2. Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    payment_method TEXT NOT NULL DEFAULT 'direct_bank_transfer',
    amount NUMERIC NOT NULL,
    currency TEXT DEFAULT 'NGN',
    status TEXT NOT NULL DEFAULT 'awaiting_verification', -- awaiting_verification, paid, rejected
    transfer_reference TEXT,
    sender_name TEXT,
    sender_bank TEXT,
    proof_url TEXT,
    customer_note TEXT,
    admin_note TEXT,
    verified_by UUID REFERENCES auth.users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    rejected_by UUID REFERENCES auth.users(id),
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Unique constraint on transfer reference to prevent duplicate submissions
CREATE UNIQUE INDEX payments_transfer_reference_idx ON public.payments (transfer_reference) WHERE transfer_reference IS NOT NULL AND transfer_reference != '';

-- Setup RLS for payments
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
      auth.uid() IN (
        SELECT id FROM profiles WHERE role = 'admin'
      )
    );

CREATE POLICY "Admins can update payments"
    ON public.payments FOR UPDATE
    USING (
      auth.uid() IN (
        SELECT id FROM profiles WHERE role = 'admin'
      )
    );
