
-- Fix the overly permissive notification insert policy
DROP POLICY "System can insert notifications" ON public.notifications;

-- Replace with a policy that allows authenticated users to insert notifications for themselves
-- (the edge function will use service role for cross-user notifications)
CREATE POLICY "Authenticated users can insert own notifications" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
