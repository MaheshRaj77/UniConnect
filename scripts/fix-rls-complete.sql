-- ============================================================================
-- UniConnect RLS Policy Fix for User Registration
-- ============================================================================
-- This script fixes the row-level security policies that were blocking 
-- user registration. Run this in Supabase SQL Editor.
-- ============================================================================

-- Step 1: Drop the problematic policy
DROP POLICY IF EXISTS "Authenticated users can insert" ON public.users;

-- Step 2: Create a new policy that allows user profile insertion during signup
-- This policy allows:
-- 1. The user themselves to insert their profile (auth.uid() = id)
-- 2. During signup when user is newly authenticated
CREATE POLICY "Users can create their profile during signup"
  ON public.users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Step 3: Ensure we have a proper SELECT policy for viewing own profile
-- Keep the existing one but clarify it
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;

CREATE POLICY "Authenticated users can view own profile"
  ON public.users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Step 4: Ensure public can view user info (for author display)
DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;

CREATE POLICY "Users info is public"
  ON public.users FOR SELECT
  TO anon, authenticated
  USING (true);

-- Step 5: Verify the policies
SELECT 
  schemaname,
  tablename, 
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'users'
ORDER BY policyname;

-- ============================================================================
-- Notes:
-- If you still get RLS errors after this fix, the issue might be:
-- 1. Using the anon key (public key) instead of allowing authenticated users
-- 2. The session not being properly established after signup
-- 
-- In that case, you can temporarily disable RLS for testing:
-- ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
-- 
-- Then test registration, then re-enable:
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- ============================================================================
