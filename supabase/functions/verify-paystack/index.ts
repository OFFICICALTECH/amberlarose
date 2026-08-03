// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
// @ts-ignore
import { PaymentService } from "../_shared/payment/PaymentService.ts";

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
    const { reference, order_id, order_number } = await req.json();

    if (!reference) {
      return new Response(JSON.stringify({ error: "Paystack transaction reference is required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    let isSuccess = false;
    let paystackData = null;

    const verifyJson = await PaymentService.verifyPaystack(reference);

    if (verifyJson.status === true || (verifyJson.status && verifyJson.data?.status === "success")) {
      isSuccess = true;
      paystackData = verifyJson.data;
    } else {
      return new Response(
        JSON.stringify({
          error: "Payment verification failed",
          details: verifyJson.message || "Invalid transaction status",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
      );
    }

    if (isSuccess) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

      if (supabaseUrl && supabaseServiceKey) {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        let query = supabase.from("orders").update({
          payment_status: "paid",
          order_status: "Payment Confirmed",
          paystack_reference: reference,
          updated_at: new Date().toISOString(),
        });

        if (order_id) {
          query = query.eq("id", order_id);
        } else if (order_number) {
          query = query.eq("order_number", order_number);
        } else {
          query = query.eq("paystack_reference", reference);
        }

        const { data: updatedOrder, error: updateError } = await query.select("*").single();

        if (updateError) {
          console.error("Database update error:", updateError);
        } else if (updatedOrder) {
          // Trigger WhatsApp notification for payment confirmation
          const whatsappToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
          const whatsappPhoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");

          if (whatsappToken && whatsappPhoneId && updatedOrder.customer_whatsapp) {
            try {
              await fetch(`https://graph.facebook.com/v18.0/${whatsappPhoneId}/messages`, {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${whatsappToken}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  messaging_product: "whatsapp",
                  to: updatedOrder.customer_whatsapp.replace(/[^0-9]/g, ""),
                  type: "text",
                  text: {
                    body: `✨ Amber La Rose: Payment Confirmed!\n\nDear ${updatedOrder.customer_name},\nYour payment of ₦${Number(updatedOrder.total_amount).toLocaleString()} for Order #${updatedOrder.order_number} has been successfully verified.\n\nOur master perfumers are now decanting and maturing your fragrance. Thank you!`,
                  },
                }),
              });
            } catch (wErr) {
              console.error("WhatsApp notification error:", wErr);
            }
          }
        }
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Payment verified and order updated to Payment Confirmed.",
          data: paystackData,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
      );
    }

    return new Response(JSON.stringify({ error: "Transaction verification failed" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  } catch (err) {
    console.error("Verify paystack error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 },
    );
  }
});
