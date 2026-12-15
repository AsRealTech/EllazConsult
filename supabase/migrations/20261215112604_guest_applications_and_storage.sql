/*
# Allow guest applications + private document storage

1. Modified Tables
- `applications`: `user_id` is now nullable so visitors can submit an application without an account (tracked by reference number). The insert policy was corrected so anonymous (not signed in) users may insert only with a NULL owner, and signed-in users may insert only with themselves as owner.
2. Storage
- New private bucket `application-documents` for customer uploads (certificates, IDs, supporting documents). Not publicly readable.
- Storage policies: authenticated users can read/upload/delete objects only inside their own user-id folder; admins can read all objects in the bucket.
3. Security
- RLS remains enabled on all tables. Bucket is private; access only through signed URLs or authenticated sessions.
*/

ALTER TABLE applications ALTER COLUMN user_id DROP NOT NULL;

DROP POLICY IF EXISTS "Users can submit applications" ON applications;
CREATE POLICY "Users can submit applications"
ON applications FOR INSERT
TO anon, authenticated
WITH CHECK (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  OR (auth.uid() IS NULL AND user_id IS NULL)
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('application-documents', 'application-documents', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can upload own documents" ON storage.objects;
CREATE POLICY "Users can upload own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'application-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users can read own documents" ON storage.objects;
CREATE POLICY "Users can read own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'application-documents'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
  )
);

DROP POLICY IF EXISTS "Users can delete own documents" ON storage.objects;
CREATE POLICY "Users can delete own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'application-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
