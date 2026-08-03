// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function generatePaymentCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `PAY-${code}`;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const { orderId, amount, bankUsed, transactionReference, proofUrl, customerNote } = await req.json();

    if (!orderId || !amount) {
      return new Response(JSON.stringify({ error: "orderId and amount are required." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400,
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401,
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Authentication failed." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401,
      });
    }

    // Verify order belongs to user
    const { data: order, error: orderError } = await userClient
      .from("orders").select("*").eq("id", orderId).eq("user_id", user.id).single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found or unauthorized." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404,
      });
    }

    // Block duplicate submission
    if (order.payment_status === "awaiting_payment_verification" || order.payment_status === "paid") {
      return new Response(JSON.stringify({ error: "A payment has already been submitted or confirmed for this order." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400,
      });
    }

    // Generate unique payment code
    const paymentCode = generatePaymentCode();

    // Insert payment record
    const { data: payment, error: paymentError } = await adminClient
      .from("payments")
      .insert({
        order_id: orderId,
        user_id: user.id,
        payment_code: paymentCode,
        amount: Number(amount),
        payment_status: "payment_submitted_for_verification",
        bank_used: bankUsed || null,
        transaction_reference: transactionReference || null,
        proof_of_payment_url: proofUrl || null,
        customer_note: customerNote || null,
      })
      .select("*")
      .single();

    if (paymentError) {
      console.error("Payment insert error:", paymentError);
      return new Response(JSON.stringify({ error: "Failed to record payment. It may already be submitted." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500,
      });
    }

    // Update order status
    await adminClient.from("orders").update({
      payment_status: "payment_submitted_for_verification",
      order_status: "awaiting_payment_verification",
    }).eq("id", orderId);

    // Notify business owner via WhatsApp
    try {
      await adminClient.functions.invoke("send-whatsapp", {
        body: {
          type: "payment_submitted",
          order: {
            order_number: order.order_number,
            customer_name: order.customer_name,
            customer_email: order.customer_email,
            customer_phone: order.customer_phone,
            customer_whatsapp: order.customer_whatsapp,
            total_amount: order.total_amount,
            delivery_address: order.delivery_address,
            payment_reference: order.payment_reference,
          },
          payment: {
            payment_code: paymentCode,
            amount_transferred: amount,
            bank_used: bankUsed,
            transaction_reference: transactionReference,
          },
        },
      });
    } catch (wErr) {
      console.error("WhatsApp invoke error:", wErr);
    }

    return new Response(
      JSON.stringify({ success: true, payment_code: paymentCode, message: "Payment submitted. Awaiting admin verification." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err) {
    console.error("Submit error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
