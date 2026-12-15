// payments edge function
// Paystack payments edge function: initialise checkout + verify transactions.
// The Paystack SECRET key lives only here (server-side), never in the frontend.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const PAYSTACK_SECRET = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action;

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);

    if (action === 'initialize') {
      if (!PAYSTACK_SECRET) {
        return json({ error: 'Payments are not configured yet. Please pay via our team on WhatsApp.' }, 503);
      }
      const { email, amount, application_ref, name, phone } = body as {
        email?: string; amount?: number; application_ref?: string; name?: string; phone?: string;
      };
      if (!email || !amount || amount <= 0 || !application_ref) {
        return json({ error: 'Missing or invalid payment details.' }, 400);
      }

      // Look up the application to confirm it exists and get the expected amount
      const { data: app, error: appErr } = await supabase
        .from('applications')
        .select('id, user_id, email, service_price_naira, payment_status, reference_number')
        .eq('reference_number', application_ref)
        .maybeSingle();
      if (appErr || !app) {
        return json({ error: 'Application not found.' }, 404);
      }
      if (app.payment_status === 'Paid') {
        return json({ error: 'This application is already paid.' }, 409);
      }

      const amountKobo = app.service_price_naira * 100;
      const paystackRef = `BP-${app.reference_number}-${Date.now()}`;

      const initRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: app.email || email,
          amount: amountKobo,
          reference: paystackRef,
          currency: 'NGN',
          metadata: {
            application_ref: app.reference_number,
            custom_fields: [
              { display_name: 'Application Reference', variable_name: 'app_ref', value: app.reference_number },
            ],
          },
        }),
      });
      const initData = await initRes.json();
      if (!initRes.ok || !initData?.data?.authorization_url) {
        return json({ error: initData?.message ?? 'Could not start checkout.' }, 502);
      }

      // Record the pending payment
      await supabase.from('payments').upsert(
        {
          application_id: app.id,
          user_id: app.user_id,
          amount: amountKobo,
          currency: 'NGN',
          provider: 'paystack',
          provider_reference: paystackRef,
          status: 'Pending',
        },
        { onConflict: 'provider_reference' }
      );

      await supabase
        .from('applications')
        .update({ payment_status: 'Pending' })
        .eq('id', app.id);

      return json({ authorization_url: initData.data.authorization_url, reference: paystackRef });
    }

    if (action === 'verify') {
      if (!PAYSTACK_SECRET) {
        return json({ error: 'Payments are not configured.' }, 503);
      }
      const { reference } = body as { reference?: string };
      if (!reference) return json({ error: 'Missing reference.' }, 400);

      const verifyRes = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
      });
      const verifyData = await verifyRes.json();
      const tx = verifyData?.data;
      if (!verifyRes.ok || !tx) {
        return json({ error: verifyData?.message ?? 'Verification failed.' }, 502);
      }

      const paid = tx.status === 'success' && tx.currency === 'NGN';

      // Find our payment row
      const { data: payment } = await supabase
        .from('payments')
        .select('id, application_id, user_id, amount, status')
        .eq('provider_reference', reference)
        .maybeSingle();

      if (!payment) {
        return json({ error: 'Unknown payment reference.' }, 404);
      }

      // Only trust server-verified success
      if (paid) {
        // Verify the amount matches what we expected (kobo)
        if (tx.amount !== payment.amount) {
          return json({ error: 'Payment amount mismatch. Contact support.' }, 409);
        }
        await supabase
          .from('payments')
          .update({ status: 'Paid', paid_at: new Date().toISOString() })
          .eq('id', payment.id);
        if (payment.application_id) {
          await supabase
            .from('applications')
            .update({ payment_status: 'Paid' })
            .eq('id', payment.application_id);
        }
        return json({ status: 'Paid' });
      }

      await supabase.from('payments').update({ status: 'Failed' }).eq('id', payment.id);
      return json({ status: tx.status ?? 'Failed' });
    }

    return json({ error: 'Unknown action.' }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});
