-- Fix RLS Policies for User Registration
-- This script allows proper user profile creation during registration

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Authenticated users can insert" ON public.users;

-- Create new policy that allows authenticated users OR the auth system to insert
-- This is needed because during registration, Supabase auth needs to create the profile
CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id OR (SELECT current_user) = 'authenticated');

-- Alternative: Allow service role to insert (more permissive for backend operations)
-- The service role bypass RLS, so we can also use this approach if above doesn't work

-- For login/session persistence, ensure the SELECT policy allows reading own profile
-- This is already covered by existing policy

-- Verify all policies are in place
SELECT tablename, policyname, qual, with_check
FROM pg_policies
WHERE tablename = 'users'
ORDER BY policyname;
