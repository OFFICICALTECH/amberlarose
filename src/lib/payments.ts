import { supabase } from "@/integrations/supabase/client";
import type { DbPayment } from "@/lib/orders";

// ─────────────────────────────────────────────────────
// BANK ACCOUNT
// ─────────────────────────────────────────────────────

export interface BankAccount {
  id: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  transfer_instructions: string | null;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export async function getActiveBankAccount(): Promise<BankAccount | null> {
  try {
    const { data, error } = await supabase
      .from("bank_accounts").select("*").eq("is_active", true).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  } catch (err) { console.error("Error fetching bank account:", err); return null; }
}

export async function getAllBankAccounts(): Promise<BankAccount[]> {
  try {
    const { data, error } = await supabase
      .from("bank_accounts").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (err) { console.error("Error fetching bank accounts:", err); return []; }
}

export async function saveBankAccount(account: Partial<BankAccount>): Promise<{ success: boolean; error?: string }> {
  try {
    if (account.is_active) {
      const excludeId = account.id || "00000000-0000-0000-0000-000000000000";
      await supabase.from("bank_accounts").update({ is_active: false }).neq("id", excludeId);
    }
    if (account.id) {
      const { error } = await supabase.from("bank_accounts").update({
        bank_name: account.bank_name, account_name: account.account_name,
        account_number: account.account_number, transfer_instructions: account.transfer_instructions ?? null,
        currency: account.currency, is_active: account.is_active,
      }).eq("id", account.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("bank_accounts").insert({
        bank_name: account.bank_name!, account_name: account.account_name!,
        account_number: account.account_number!, transfer_instructions: account.transfer_instructions ?? null,
        currency: account.currency || "NGN", is_active: account.is_active ?? true,
      });
      if (error) throw error;
    }
    return { success: true };
  } catch (err) { return { success: false, error: err instanceof Error ? err.message : String(err) }; }
}

export async function deleteBankAccount(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from("bank_accounts").delete().eq("id", id);
    if (error) throw error;
    return { success: true };
  } catch (err) { return { success: false, error: err instanceof Error ? err.message : String(err) }; }
}

// ─────────────────────────────────────────────────────
// PAYMENT PROOF UPLOAD
// ─────────────────────────────────────────────────────

export async function uploadPaymentProof(
  file: File,
  orderId: string,
): Promise<{ url: string | null; error?: string }> {
  try {
    const ext = file.name.split(".").pop();
    const path = `${orderId}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from("payment-proofs").getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (err) { return { url: null, error: err instanceof Error ? err.message : String(err) }; }
}

// ─────────────────────────────────────────────────────
// PAYMENT SUBMISSION (customer)
// ─────────────────────────────────────────────────────

export interface SubmitPaymentInput {
  orderId: string;
  amount: number;
  bankUsed: string;
  transactionReference: string;
  proofUrl?: string | null;
  customerNote?: string;
}

export async function submitPaymentProof(
  input: SubmitPaymentInput,
): Promise<{ success: boolean; payment_code?: string; error?: string }> {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return { success: false, error: "You must be logged in." };

    const { data, error } = await supabase.functions.invoke("submit-bank-transfer", {
      body: {
        orderId: input.orderId,
        amount: input.amount,
        bankUsed: input.bankUsed,
        transactionReference: input.transactionReference,
        proofUrl: input.proofUrl || null,
        customerNote: input.customerNote || null,
      },
    });

    if (error) return { success: false, error: error.message || "Failed to submit payment." };
    if (data?.error) return { success: false, error: data.error };

    return { success: true, payment_code: data?.payment_code };
  } catch (err) { return { success: false, error: err instanceof Error ? err.message : String(err) }; }
}

// ─────────────────────────────────────────────────────
// ADMIN — PAYMENT MANAGEMENT
// ─────────────────────────────────────────────────────

export async function getAllPayments(): Promise<(DbPayment & { orders?: { order_number: string; customer_name: string; customer_phone: string | null; customer_whatsapp: string | null; total_amount: number; payment_reference: string | null } })[]> {
  try {
    const { data, error } = await supabase
      .from("payments")
      .select("*, orders(order_number, customer_name, customer_phone, customer_whatsapp, total_amount, payment_reference)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as any) || [];
  } catch (err) { console.error("Error fetching payments:", err); return []; }
}

export async function getOrderPayments(orderId: string): Promise<DbPayment[]> {
  try {
    const { data, error } = await supabase
      .from("payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
    if (error) throw error;
    return (data as unknown as DbPayment[]) || [];
  } catch (err) { console.error("Error fetching order payments:", err); return []; }
}

export async function adminVerifyPayment(
  paymentId: string,
  orderId: string,
  action: "confirm" | "reject",
  options?: { rejectionReason?: string; verificationMethod?: string },
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke("verify-payment", {
      body: {
        paymentId,
        orderId,
        action,
        rejectionReason: options?.rejectionReason || null,
        verificationMethod: options?.verificationMethod || "manual_bank_check",
      },
    });
    if (error) return { success: false, error: error.message };
    if (data?.error) return { success: false, error: data.error };
    return { success: true };
  } catch (err) { return { success: false, error: err instanceof Error ? err.message : String(err) }; }
}
