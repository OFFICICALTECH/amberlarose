import { supabase } from "@/integrations/supabase/client";

declare global {
  interface Window {
    PaystackPop?: {
      setup: (options: {
        key: string;
        email: string;
        amount: number; // in kobo (NGN * 100)
        currency?: string;
        ref: string;
        callback: (response: { reference: string; status: string }) => void;
        onClose: () => void;
      }) => {
        openIframe: () => void;
      };
    };
  }
}

// Function to dynamically load Paystack Inline JS script
export function loadPaystackScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.PaystackPop) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface PaystackPaymentOptions {
  email: string;
  amount: number; // in NGN
  reference: string;
  customerName: string;
  orderId: string;
  orderNumber: string;
  accessCode?: string; // Add access code from backend initialization
  onSuccess: (reference: string) => void;
  onCancel: () => void;
}

export async function processPaystackPayment(options: PaystackPaymentOptions) {
  const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || "pk_test_placeholder";

  const isLoaded = await loadPaystackScript();

  if (isLoaded && window.PaystackPop && publicKey && !publicKey.includes("placeholder")) {
    const config: any = {
      key: publicKey,
      email: options.email,
      amount: Math.round(options.amount * 100), // convert NGN to Kobo
      currency: "NGN",
      ref: options.reference,
      callback: async (response: any) => {
        // We no longer trigger verify-paystack from here.
        // It is more secure to let backend verify or rely on webhooks.
        // For now, if we still want frontend to eagerly check, we do it, but the Edge Function is already updated.
        try {
          await supabase.functions.invoke("verify-paystack", {
            body: {
              reference: response.reference,
              order_id: options.orderId,
              order_number: options.orderNumber,
            },
          });
        } catch (err) {
          console.error("Paystack verification invocation error:", err);
        }
        options.onSuccess(response.reference);
      },
      onClose: () => {
        options.onCancel();
      },
    };

    if (options.accessCode) {
      config.access_code = options.accessCode;
      // When access_code is provided, amount and email are ignored by Paystack API
    }

    const handler = window.PaystackPop.setup(config);
    handler.openIframe();
  } else {
    // If Paystack public key is placeholder or loading failed, provide mock payment handler for testing
    console.warn("Paystack Inline script running in simulated/demo mode.");
    setTimeout(async () => {
      try {
        await supabase.functions.invoke("verify-paystack", {
          body: {
            reference: options.reference,
            order_id: options.orderId,
            order_number: options.orderNumber,
          },
        });
      } catch (err) {
        console.error("Demo verify-paystack invocation error:", err);
      }
      options.onSuccess(options.reference);
    }, 1500);
  }
}
