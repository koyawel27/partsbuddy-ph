-- Complete the account-deactivation boundary for user-owned data
-- that is still reachable with a valid-but-deactivated JWT.

-- Favorites
DROP POLICY IF EXISTS "Users can view own favorites"
  ON public.favorites;
DROP POLICY IF EXISTS "Users can add favorites"
  ON public.favorites;
DROP POLICY IF EXISTS "Users can remove favorites"
  ON public.favorites;

CREATE POLICY "Users can view own favorites"
ON public.favorites
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

CREATE POLICY "Users can add favorites"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

CREATE POLICY "Users can remove favorites"
ON public.favorites
FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

-- Notifications
DROP POLICY IF EXISTS "Users view own notifications"
  ON public.notifications;
DROP POLICY IF EXISTS "Users update own notifications"
  ON public.notifications;
DROP POLICY IF EXISTS "Users delete own notifications"
  ON public.notifications;

CREATE POLICY "Users view own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

CREATE POLICY "Users update own notifications"
ON public.notifications
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  AND public.current_user_is_active()
)
WITH CHECK (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

CREATE POLICY "Users delete own notifications"
ON public.notifications
FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
  AND public.current_user_is_active()
);

-- Analytics events
DROP POLICY IF EXISTS "Authed can log events"
  ON public.analytics_events;
DROP POLICY IF EXISTS "Owners view own analytics"
  ON public.analytics_events;

CREATE POLICY "Authed can log events"
ON public.analytics_events
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = viewer_id
  AND public.current_user_is_active()
);

CREATE POLICY "Owners view own analytics"
ON public.analytics_events
FOR SELECT
TO authenticated
USING (
  public.current_user_is_active()
  AND shop_id IN (
    SELECT s.id
    FROM public.shops s
    WHERE s.owner_id = auth.uid()
  )
);
