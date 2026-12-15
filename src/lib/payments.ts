import { supabase } from './supabase';

const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined;

export function isPaystackConfigured(): boolean {
  return Boolean(PAYSTACK_PUBLIC_KEY);
}

/**
 * Initialises a Paystack transaction through the verify-payment edge function
 * (which holds the secret key server-side) and opens the secure checkout page.
 * Resolves with the Paystack reference on success.
 */
export async function startPaystackCheckout(opts: {
  email: string;
  amountNaira: number;
  reference: string; // our application reference number
  name?: string;
  phone?: string;
}): Promise<{ authorizationUrl: string; paystackReference: string }> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/payments`;
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'initialize',
      email: opts.email,
      amount: opts.amountNaira,
      application_ref: opts.reference,
      name: opts.name,
      phone: opts.phone,
    }),
  });
  if (!response.ok) {
    throw new Error(`Payment initialisation failed (${response.status})`);
  }
  const data = await response.json();
  if (!data.authorization_url || !data.reference) {
    throw new Error(data.error ?? 'Unexpected payment response.');
  }
  return { authorizationUrl: data.authorization_url, paystackReference: data.reference };
}

export { PAYSTACK_PUBLIC_KEY };
