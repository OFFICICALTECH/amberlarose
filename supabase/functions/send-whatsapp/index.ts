// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function formatNaira(amount: number | string): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return `\u20a6${n.toLocaleString("en-NG")}`;
}

async function sendWhatsApp(phoneNumberId: string, token: string, recipient: string, text: string) {
  const clean = recipient.replace(/[^0-9]/g, "");
  const res = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: clean,
      type: "text",
      text: { body: text },
    }),
  });
  return res.json();
}

async function logNotification(adminClient: any, data: {
  order_id?: string;
  payment_id?: string;
  recipient_number: string;
  recipient_type: string;
  message_type: string;
  message_status: string;
  provider_message_id?: string;
  error_message?: string;
}) {
  try {
    await adminClient.from("whatsapp_notifications").insert({
      ...data,
      sent_at: new Date().toISOString(),
    });
  } catch (e) {
    console.error("Failed to log notification:", e);
  }
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const { type, order, payment } = payload;

    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const businessNumber = Deno.env.get("BUSINESS_OWNER_WHATSAPP_NUMBER") || "";

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const results: any[] = [];

    // Helper: send + log
    const dispatch = async (
      recipientNumber: string,
      recipientType: string,
      messageType: string,
      text: string,
      orderId?: string,
      paymentId?: string,
    ) => {
      if (!token || !phoneNumberId) {
        console.warn(`[LOG MODE] ${messageType} to ${recipientType}:\n${text}`);
        await logNotification(adminClient, {
          order_id: orderId,
          payment_id: paymentId,
          recipient_number: recipientNumber,
          recipient_type: recipientType,
          message_type: messageType,
          message_status: "log_mode",
        });
        results.push({ recipientType, messageType, status: "log_mode" });
        return;
      }

      try {
        const res = await sendWhatsApp(phoneNumberId, token, recipientNumber, text);
        const msgId = res?.messages?.[0]?.id;
        const failed = res?.error || !msgId;
        await logNotification(adminClient, {
          order_id: orderId,
          payment_id: paymentId,
          recipient_number: recipientNumber,
          recipient_type: recipientType,
          message_type: messageType,
          message_status: failed ? "failed" : "sent",
          provider_message_id: msgId,
          error_message: failed ? JSON.stringify(res?.error) : undefined,
        });
        results.push({ recipientType, messageType, status: failed ? "failed" : "sent" });
      } catch (e: any) {
        await logNotification(adminClient, {
          order_id: orderId,
          payment_id: paymentId,
          recipient_number: recipientNumber,
          recipient_type: recipientType,
          message_type: messageType,
          message_status: "failed",
          error_message: e?.message,
        });
        results.push({ recipientType, messageType, status: "failed", error: e?.message });
      }
    };

    const orderId = order?.id;
    const paymentId = payment?.id;
    const customerPhone = order?.customer_whatsapp || order?.customer_phone;

    // ─────────────────────────────────────────────────────
    // NEW ORDER — notify business owner
    // ─────────────────────────────────────────────────────
    if (type === "new_order") {
      const msg =
        `\ud83c\udf39 NEW AMBER LA ROSE ORDER\n\n` +
        `Order ID: ${order.order_number}\n` +
        `Payment Reference: ${order.payment_reference || "N/A"}\n\n` +
        `Customer: ${order.customer_name}\n` +
        `Phone: ${order.customer_phone || "N/A"}\n` +
        `Email: ${order.customer_email || "N/A"}\n\n` +
        `Products: ${order.items || "N/A"}\n` +
        `Total: ${formatNaira(order.total_amount)}\n` +
        `Delivery: ${order.delivery_address}\n\n` +
        `Status: Awaiting Bank Transfer`;
      await dispatch(businessNumber, "business_owner", "new_order", msg, orderId);

      // Confirm receipt to customer
      if (customerPhone) {
        const customerMsg =
          `\u2728 AMBER LA ROSE \u2014 Order Received!\n\n` +
          `Dear ${order.customer_name},\n` +
          `Your order has been received successfully.\n\n` +
          `Order ID: ${order.order_number}\n` +
          `Payment Reference: ${order.payment_reference || "N/A"}\n` +
          `Total: ${formatNaira(order.total_amount)}\n\n` +
          `Please transfer the exact amount to our bank account and submit your payment details in your Dashboard.`;
        await dispatch(customerPhone, "customer", "new_order_confirm", customerMsg, orderId);
      }
    }

    // ─────────────────────────────────────────────────────
    // PAYMENT SUBMITTED — notify business owner for verification
    // ─────────────────────────────────────────────────────
    else if (type === "payment_submitted") {
      const msg =
        `\ud83c\udfe6 NEW PAYMENT VERIFICATION REQUEST\n\n` +
        `Order ID: ${order.order_number}\n` +
        `Payment Code: ${payment.payment_code}\n\n` +
        `Customer: ${order.customer_name}\n` +
        `Phone: ${order.customer_phone || "N/A"}\n\n` +
        `Amount: ${formatNaira(payment.amount_transferred)}\n` +
        `Bank Used: ${payment.bank_used || "N/A"}\n` +
        `Transaction Reference: ${payment.transaction_reference || "N/A"}\n\n` +
        `Payment Status:\nAwaiting Manual Verification\n\n` +
        `Please check your bank account and verify that this payment has actually been received before confirming the order.`;
      await dispatch(businessNumber, "business_owner", "payment_submitted", msg, orderId, paymentId);
    }

    // ─────────────────────────────────────────────────────
    // PAYMENT CONFIRMED — notify customer
    // ─────────────────────────────────────────────────────
    else if (type === "payment_confirmed") {
      if (customerPhone) {
        const msg =
          `\u2705 PAYMENT CONFIRMED\n\n` +
          `Dear ${order.customer_name},\n\n` +
          `Your payment for Order ${order.order_number} has been confirmed successfully.\n\n` +
          `Amount: ${formatNaira(payment?.amount_transferred || order.total_amount)}\n\n` +
          `Your order is now being processed.\n\n` +
          `Thank you for shopping with Amber La Rose.`;
        await dispatch(customerPhone, "customer", "payment_confirmed", msg, orderId, paymentId);
      }
    }

    // ─────────────────────────────────────────────────────
    // PAYMENT REJECTED — notify customer with reason
    // ─────────────────────────────────────────────────────
    else if (type === "payment_rejected") {
      if (customerPhone) {
        const msg =
          `\u26a0\ufe0f PAYMENT VERIFICATION ISSUE\n\n` +
          `Dear ${order.customer_name},\n\n` +
          `We could not verify the payment for Order ${order.order_number}.\n\n` +
          `Reason:\n${payment?.rejection_reason || "Unable to confirm transfer."}\n\n` +
          `Please check your transfer details and contact us if you believe this is an error.`;
        await dispatch(customerPhone, "customer", "payment_rejected", msg, orderId, paymentId);
      }
    }

    // ─────────────────────────────────────────────────────
    // STATUS UPDATE
    // ─────────────────────────────────────────────────────
    else if (type === "status_update") {
      if (customerPhone) {
        const msg =
          `\ud83d\udce6 AMBER LA ROSE \u2014 Order Update\n\n` +
          `Dear ${order.customer_name},\n` +
          `Order ID: ${order.order_number}\n` +
          `New Status: ${order.order_status}\n\n` +
          `Thank you for choosing Amber La Rose.`;
        await dispatch(customerPhone, "customer", "status_update", msg, orderId);
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );

  } catch (err) {
    console.error("send-whatsapp error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
