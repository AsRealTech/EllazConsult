/*
# Video engagement counters (secure RPC)

1. New Functions
- `increment_video_view(vid uuid)` - atomically adds 1 to a video's view_count.
- `increment_video_like(vid uuid)` / `decrement_video_like(vid uuid)` - atomically adjust like_count, never below zero.
2. Security
- All three are SECURITY DEFINER with a locked search_path, callable by anon and authenticated.
- They only touch the two counter columns; no other data is readable or writable through them.
- EXECUTE revoked from PUBLIC first, then granted explicitly.
*/

CREATE OR REPLACE FUNCTION increment_video_view(vid uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE videos SET view_count = view_count + 1 WHERE id = vid;
$$;

CREATE OR REPLACE FUNCTION increment_video_like(vid uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE videos SET like_count = like_count + 1 WHERE id = vid;
$$;

CREATE OR REPLACE FUNCTION decrement_video_like(vid uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE videos SET like_count = GREATEST(0, like_count - 1) WHERE id = vid;
$$;

REVOKE EXECUTE ON FUNCTION increment_video_view(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION increment_video_like(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION decrement_video_like(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION increment_video_view(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_video_like(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION decrement_video_like(uuid) TO anon, authenticated;
