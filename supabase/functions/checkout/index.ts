// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generateOrderNumber(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ALR-${dateStr}-${rand}`;
}

function generatePaymentReference(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let ref = "";
  for (let i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
  return `PAY-${ref}`;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { userId, customerDetails, items, promoCode, engravingText, idempotencyKey } = await req.json();
    if (!idempotencyKey) throw new Error("idempotencyKey is required");
    const { data: existingOrder } = await supabase.from("orders").select("*, order_items(*)").eq("idempotency_key", idempotencyKey).maybeSingle();
    if (existingOrder) {
      const { data: activeBank } = await supabase.from("bank_accounts").select("*").eq("is_active", true).limit(1).maybeSingle();
      return new Response(JSON.stringify({ order: existingOrder, bankDetails: activeBank || null }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    let subtotal = 0;
    const orderItemsPayload: any[] = [];
    for (const item of items) {
      let query = supabase.from("products").select("*");
      if (item.productId) query = query.eq("id", item.productId);
      else query = query.eq("name", item.productName);
      const { data: productData } = await query.limit(1).maybeSingle();
      const price = item.unitPrice || productData?.price || 0;
      subtotal += price * item.quantity;
      orderItemsPayload.push({ product_id: productData?.id || null, product_name: item.productName, size: item.size || null, unit_price: price, quantity: item.quantity, total_price: price * item.quantity });
    }
    let discountAmount = 0;
    if (promoCode === "AMBERCONNOISSEUR20") discountAmount = Math.round(subtotal * 0.20);
    const shippingFee = items.length > 0 ? 2500 : 0;
    const engravingFee = (engravingText && promoCode !== "GOLDENENGRAVE") ? 3500 : 0;
    const totalAmount = subtotal - discountAmount + shippingFee + engravingFee;
    const orderNumber = generateOrderNumber();
    const paymentReference = generatePaymentReference();
    const { data: orderData, error: orderError } = await supabase.from("orders").insert({ order_number: orderNumber, user_id: userId || null, customer_name: customerDetails.name, customer_email: customerDetails.email, customer_phone: customerDetails.phone || null, customer_whatsapp: customerDetails.whatsapp || customerDetails.phone || null, delivery_address: customerDetails.address, subtotal, delivery_fee: shippingFee, total_amount: totalAmount, payment_method: "bank_transfer", payment_status: "pending_payment", order_status: "pending_payment", payment_reference: paymentReference, idempotency_key: idempotencyKey, promo_code: promoCode || null, discount_amount: discountAmount, engraving_text: engravingText || null }).select("*").single();
    if (orderError) throw new Error(`Failed to create order: ${orderError.message}`);
    if (orderItemsPayload.length > 0) await supabase.from("order_items").insert(orderItemsPayload.map(item => ({ order_id: orderData.id, ...item })));
    try { await supabase.functions.invoke("send-whatsapp", { body: { type: "new_order", order: { ...orderData, items: orderItemsPayload.map(i => `${i.product_name} x${i.quantity}`).join(", ") } } }); } catch (_) {}
    const { data: activeBank } = await supabase.from("bank_accounts").select("*").eq("is_active", true).limit(1).maybeSingle();
    return new Response(JSON.stringify({ order: orderData, bankDetails: activeBank || null }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Checkout Error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
