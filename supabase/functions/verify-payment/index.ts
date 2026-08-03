// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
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

    // Verify caller is admin
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Authentication failed." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401,
      });
    }

    const { data: profile } = await adminClient
      .from("profiles").select("role").eq("id", user.id).single();

    if (!profile || profile.role !== "admin") {
      return new Response(JSON.stringify({ error: "Admin access required." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 403,
      });
    }

    const { paymentId, orderId, action, rejectionReason, verificationMethod } = await req.json();

    if (!paymentId || !orderId || !action) {
      return new Response(JSON.stringify({ error: "paymentId, orderId, and action are required." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400,
      });
    }

    if (action !== "confirm" && action !== "reject") {
      return new Response(JSON.stringify({ error: "action must be 'confirm' or 'reject'." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400,
      });
    }

    if (action === "reject" && !rejectionReason) {
      return new Response(JSON.stringify({ error: "rejectionReason is required when rejecting." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400,
      });
    }

    const now = new Date().toISOString();

    // Fetch payment and order for notification data
    const { data: payment } = await adminClient
      .from("payments").select("*").eq("id", paymentId).single();
    const { data: order } = await adminClient
      .from("orders").select("*").eq("id", orderId).single();

    if (!payment || !order) {
      return new Response(JSON.stringify({ error: "Payment or order not found." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404,
      });
    }

    if (action === "confirm") {
      // Update payment
      await adminClient.from("payments").update({
        payment_status: "paid",
        verified_by: user.id,
        verified_at: now,
        verification_method: verificationMethod || "manual_bank_check",
      }).eq("id", paymentId);

      // Update order
      await adminClient.from("orders").update({
        payment_status: "paid",
        order_status: "payment_confirmed",
      }).eq("id", orderId);

      // Send WhatsApp confirmation to customer
      try {
        await adminClient.functions.invoke("send-whatsapp", {
          body: {
            type: "payment_confirmed",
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
              payment_code: payment.payment_code,
              amount_transferred: payment.amount,
            },
          },
        });
      } catch (_) {}

    } else {
      // Reject
      await adminClient.from("payments").update({
        payment_status: "payment_rejected",
        rejected_by: user.id,
        rejected_at: now,
        rejection_reason: rejectionReason,
      }).eq("id", paymentId);

      await adminClient.from("orders").update({
        payment_status: "payment_rejected",
        order_status: "payment_issue",
      }).eq("id", orderId);

      // Send WhatsApp rejection to customer
      try {
        await adminClient.functions.invoke("send-whatsapp", {
          body: {
            type: "payment_rejected",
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
              payment_code: payment.payment_code,
              rejection_reason: rejectionReason,
            },
          },
        });
      } catch (_) {}
    }

    return new Response(
      JSON.stringify({ success: true, action }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );

  } catch (err) {
    console.error("Verify payment error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
