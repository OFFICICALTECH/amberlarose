import { supabase } from "@/integrations/supabase/client";

export const ORDER_STATUS = {
  PENDING_PAYMENT: "pending_payment",
  AWAITING_PAYMENT_VERIFICATION: "awaiting_payment_verification",
  PAYMENT_CONFIRMED: "payment_confirmed",
  PAYMENT_ISSUE: "payment_issue",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
} as const;

export const PAYMENT_STATUS = {
  PENDING_PAYMENT: "pending_payment",
  PAYMENT_SUBMITTED: "payment_submitted_for_verification",
  AWAITING_VERIFICATION: "awaiting_payment_verification",
  PAID: "paid",
  REJECTED: "payment_rejected",
} as const;

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];
export type PaymentStatus = typeof PAYMENT_STATUS[keyof typeof PAYMENT_STATUS];

export interface OrderItemInput {
  productId?: string;
  productName: string;
  size: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface DbOrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  size: string | null;
  unit_price: number;
  quantity: number;
  total_price: number;
  created_at: string;
}

export interface DbPayment {
  id: string;
  order_id: string;
  user_id: string | null;
  payment_code: string;
  amount: number;
  currency: string;
  payment_status: string;
  bank_used: string | null;
  transaction_reference: string | null;
  proof_of_payment_url: string | null;
  customer_note: string | null;
  admin_note: string | null;
  verification_method: string | null;
  verified_by: string | null;
  verified_at: string | null;
  rejected_by: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbOrder {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_whatsapp: string | null;
  delivery_address: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  payment_reference: string | null;
  paystack_reference: string | null;
  discount_amount: number | null;
  promo_code: string | null;
  idempotency_key: string | null;
  engraving_text: string | null;
  created_at: string;
  updated_at: string;
  order_items?: DbOrderItem[];
  payments?: DbPayment[];
}

export function getOrderStatusLabel(status: string): string {
  switch (status) {
    case "pending_payment": return "Awaiting Your Payment";
    case "awaiting_payment_verification":
    case "payment_submitted_for_verification": return "Payment Submitted – Awaiting Verification";
    case "payment_confirmed": return "Payment Confirmed";
    case "payment_issue": return "Payment Issue – Contact Us";
    case "payment_rejected": return "Payment Rejected";
    case "processing": return "Processing Your Order";
    case "shipped": return "Shipped / Ready for Delivery";
    case "delivered": return "Delivered";
    default: return status;
  }
}

export function getOrderStatusColor(status: string): string {
  switch (status) {
    case "pending_payment": return "text-amber-600 bg-amber-50 border-amber-200";
    case "awaiting_payment_verification":
    case "payment_submitted_for_verification": return "text-blue-700 bg-blue-50 border-blue-200";
    case "payment_confirmed": return "text-emerald-700 bg-emerald-50 border-emerald-200";
    case "payment_issue":
    case "payment_rejected": return "text-red-700 bg-red-50 border-red-200";
    case "processing": return "text-purple-700 bg-purple-50 border-purple-200";
    case "shipped": return "text-sky-700 bg-sky-50 border-sky-200";
    case "delivered": return "text-green-700 bg-green-50 border-green-200";
    default: return "text-burgundy/70 bg-cream border-burgundy/20";
  }
}

export async function fetchUserOrders(userId: string): Promise<DbOrder[]> {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), payments(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) { console.error("Error fetching user orders:", error); return []; }
    return (data as unknown as DbOrder[]) || [];
  } catch (err) { console.error("Fetch user orders error:", err); return []; }
}

export async function fetchAllOrders(): Promise<DbOrder[]> {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*), payments(*)")
      .order("created_at", { ascending: false });
    if (error) { console.error("Error fetching all orders:", error); return []; }
    return (data as unknown as DbOrder[]) || [];
  } catch (err) { console.error("Fetch all orders error:", err); return []; }
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string,
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { data: updatedOrder, error } = await supabase
      .from("orders").update({ order_status: newStatus }).eq("id", orderId).select("*").single();
    if (error) return { success: false, error: error.message };
    if (updatedOrder) {
      try {
        await supabase.functions.invoke("send-whatsapp", {
          body: { type: "status_update", order: { order_number: updatedOrder.order_number, customer_name: updatedOrder.customer_name, customer_email: updatedOrder.customer_email, customer_phone: updatedOrder.customer_phone, customer_whatsapp: updatedOrder.customer_whatsapp, total_amount: updatedOrder.total_amount, delivery_address: updatedOrder.delivery_address, payment_method: updatedOrder.payment_method, order_status: newStatus } },
        });
      } catch (_) {}
    }
    return { success: true, error: null };
  } catch (err) { return { success: false, error: err instanceof Error ? err.message : String(err) }; }
}
