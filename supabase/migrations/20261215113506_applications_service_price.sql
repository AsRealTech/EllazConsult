/*
# Store service price on applications for payment

1. Modified Tables
- `applications`: adds `service_price_naira integer NOT NULL DEFAULT 0` — the Naira amount the
  customer is expected to pay, copied from the service at application time (the admin can adjust
  the quote during review). Stored in whole Naira.
2. Security
- Column added to the anon/authenticated INSERT grant so the application form can populate it.
- No RLS changes.
*/

ALTER TABLE applications ADD COLUMN IF NOT EXISTS service_price_naira integer NOT NULL DEFAULT 0;

GRANT INSERT (full_name, email, phone, whatsapp_number, business_name_first, business_name_alt, business_type, business_address, state_of_residence, nature_of_business, additional_info, service_id, service_name, service_price_naira) ON applications TO anon, authenticated;
