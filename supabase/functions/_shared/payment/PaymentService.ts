// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

declare const Deno: any;

const paystackSecretKey = Deno.env.get("PAYSTACK_SECRET_KEY") || "";

export interface InitializePaystackOptions {
  amountNaira: number;
  email: string;
  reference: string;
  metadata?: any;
}

export class PaymentService {
  static async initializePaystack(options: InitializePaystackOptions) {
    if (!paystackSecretKey || paystackSecretKey.includes("placeholder")) {
      console.warn("PAYSTACK_SECRET_KEY missing or placeholder. Running in demo mode.");
      return { access_code: "demo_access_code", reference: options.reference };
    }

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: options.email,
        amount: Math.round(options.amountNaira * 100), // convert to kobo
        reference: options.reference,
        metadata: options.metadata,
      }),
    });

    const data = await response.json();
    if (!data.status) {
      throw new Error(`Paystack initialization failed: ${data.message}`);
    }

    return {
      access_code: data.data.access_code,
      authorization_url: data.data.authorization_url,
      reference: options.reference,
    };
  }

  static async verifyPaystack(reference: string) {
    if (!paystackSecretKey || paystackSecretKey.includes("placeholder")) {
      console.warn("PAYSTACK_SECRET_KEY missing. Simulating successful verification.");
      return { status: true, data: { status: "success", reference } };
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.json();
  }
}
