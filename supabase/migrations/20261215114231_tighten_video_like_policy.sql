/*
# Tighten video like permissions

1. Security changes
- Drops the overly permissive "Anyone can like a video" UPDATE policy on `videos`
  (it allowed anyone to rewrite any video row).
- Likes and view counts are now changed exclusively through the three SECURITY DEFINER
  RPC functions (increment_video_view, increment_video_like, decrement_video_like),
  which only touch the counter columns and cannot modify titles, URLs, or publish state.
- Revokes the unused UPDATE grant on videos from anon and authenticated.
*/

DROP POLICY IF EXISTS "Anyone can like a video" ON videos;

REVOKE UPDATE ON videos FROM anon, authenticated;
