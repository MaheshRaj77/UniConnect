-- ============================================================================
-- UniConnect Supabase Database Schema
-- ============================================================================
-- This SQL file creates the complete database schema for UniConnect
-- Run this in Supabase SQL Editor: Dashboard → SQL Editor → New Query
-- ============================================================================

-- ============================================================================
-- 1. CREATE TABLES
-- ============================================================================

-- Users Table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(50) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'super_admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Posts Table
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT,
  image_url VARCHAR(500),
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Likes Table
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, post_id)
);

-- ============================================================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON public.likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_post_id ON public.likes(post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_post ON public.likes(user_id, post_id);

-- ============================================================================
-- 3. CREATE FUNCTIONS FOR BUSINESS LOGIC
-- ============================================================================

-- Function to get like count for a post
CREATE OR REPLACE FUNCTION public.get_like_count(post_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.likes WHERE post_id = $1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to check if user has liked a post
CREATE OR REPLACE FUNCTION public.is_post_liked(post_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM public.likes WHERE post_id = $1 AND user_id = $2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to update user's updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_user_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update post's updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_post_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 4. CREATE TRIGGERS
-- ============================================================================

CREATE TRIGGER trigger_update_user_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_updated_at();

CREATE TRIGGER trigger_update_post_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_post_updated_at();

-- ============================================================================
-- 5. ENABLE ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 6. CREATE RLS POLICIES - USERS TABLE
-- ============================================================================

-- Users: Everyone can read all users (needed to display author info)
CREATE POLICY "Users are viewable by everyone"
  ON public.users FOR SELECT
  USING (true);

-- Users: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users: Users can only read their own full profile
CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

-- Users: Only authenticated users can insert (handled by auth trigger)
CREATE POLICY "Authenticated users can insert"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- 7. CREATE RLS POLICIES - POSTS TABLE
-- ============================================================================

-- Posts: Everyone can read all posts
CREATE POLICY "Posts are viewable by everyone"
  ON public.posts FOR SELECT
  USING (true);

-- Posts: Only admin and super_admin can create posts
CREATE POLICY "Only admins can create posts"
  ON public.posts FOR INSERT
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM public.users 
      WHERE role IN ('admin', 'super_admin') AND id = auth.uid()
    )
  );

-- Posts: Only post author or super_admin can update
CREATE POLICY "Only author or super_admin can update posts"
  ON public.posts FOR UPDATE
  USING (
    author_id = auth.uid() OR
    auth.uid() IN (
      SELECT id FROM public.users WHERE role = 'super_admin'
    )
  )
  WITH CHECK (
    author_id = auth.uid() OR
    auth.uid() IN (
      SELECT id FROM public.users WHERE role = 'super_admin'
    )
  );

-- Posts: Only post author or super_admin can delete
CREATE POLICY "Only author or super_admin can delete posts"
  ON public.posts FOR DELETE
  USING (
    author_id = auth.uid() OR
    auth.uid() IN (
      SELECT id FROM public.users WHERE role = 'super_admin'
    )
  );

-- ============================================================================
-- 8. CREATE RLS POLICIES - LIKES TABLE
-- ============================================================================

-- Likes: Everyone can read all likes
CREATE POLICY "Likes are viewable by everyone"
  ON public.likes FOR SELECT
  USING (true);

-- Likes: Authenticated users can create likes
CREATE POLICY "Authenticated users can like posts"
  ON public.likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Likes: Users can only unlike their own likes
CREATE POLICY "Users can unlike their own posts"
  ON public.likes FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- 9. STORAGE BUCKET FOR IMAGES - CREATE MANUALLY
-- ============================================================================

-- NOTE: Storage buckets must be created manually via Supabase Dashboard
-- See instructions below in section 13 (STORAGE BUCKET SETUP)

-- The bucket should be named: 'post-images'
-- Policies will be added after bucket creation

-- ============================================================================
-- 10. CREATE VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View to get posts with author and like information
CREATE OR REPLACE VIEW public.posts_with_details AS
SELECT
  p.id,
  p.title,
  p.content,
  p.image_url,
  p.author_id,
  u.email as author_email,
  u.role as author_role,
  p.created_at,
  p.updated_at,
  (SELECT COUNT(*) FROM public.likes WHERE post_id = p.id) as like_count
FROM public.posts p
LEFT JOIN public.users u ON p.author_id = u.id
ORDER BY p.created_at DESC;

-- ============================================================================
-- 11. VERIFICATION QUERIES (Run these to verify setup)
-- ============================================================================

-- Verify tables created
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;

-- Verify indexes created
-- SELECT indexname FROM pg_indexes WHERE schemaname = 'public' ORDER BY indexname;

-- Verify RLS is enabled
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- ============================================================================
-- 12. NOTES AND IMPORTANT INFORMATION
-- ============================================================================

/*
SETUP INSTRUCTIONS:

STEP 1: Run SQL Schema
1. Go to Supabase Dashboard
2. Select your project
3. Go to SQL Editor
4. Click "New Query"
5. Paste the content of this file (everything EXCEPT the bucket creation parts)
6. Click "Run"

STEP 2: Create Storage Bucket Manually
1. Go to Supabase Dashboard
2. Go to Storage → Buckets
3. Click "New Bucket"
4. Enter bucket name: post-images
5. Make it PUBLIC (toggle switch)
6. Click "Create bucket"

STEP 3: Add Storage RLS Policies (After bucket creation)
1. Still in Storage → Buckets
2. Click on "post-images" bucket
3. Go to "Policies" tab
4. Add the following 3 policies:

   Policy 1 - Public Read Access:
   - Name: "Public Access to post images"
   - Definition: (SELECT)
   - For users: Everyone
   - MIME type: Leave blank
   - Click Create

   Policy 2 - Authenticated Upload:
   - Name: "Authenticated users can upload images"
   - Definition: (INSERT)
   - For users: Authenticated users
   - MIME type: Leave blank
   - Click Create

   Policy 3 - Delete Own Images:
   - Name: "Users can delete own images"
   - Definition: (DELETE)
   - For users: Authenticated users
   - MIME type: Leave blank
   - Click Create

IMPORTANT NOTES:

1. USER AUTHENTICATION:
   - When users sign up with Supabase Auth, a user record in auth.users is created automatically
   - You need to handle the creation of a user record in public.users
   - Add this in your auth.ts file after registration (already implemented in the app code)

2. STORAGE BUCKET:
   - Bucket name MUST be exactly: 'post-images'
   - Must be set to PUBLIC for image display
   - If storage policies don't apply, use simple settings for now

3. ROW-LEVEL SECURITY:
   - All RLS policies are designed for the app's business logic
   - Students can only like posts, not create them
   - Only admins and super_admins can create posts
   - Everyone can see all posts

4. SUPABASE FREE TIER LIMITS:
   - Database: 500 MB
   - Storage: 1 GB
   - Bandwidth: 2 GB/month
   - Monitor usage in Dashboard → Settings → Usage

5. BACKUP & MAINTENANCE:
   - Regular backups are recommended (available in Settings)
   - Monitor query performance in the "Logs" section

6. DEBUGGING:
   - View execution logs: Dashboard → Logs → Database
   - Check storage logs: Dashboard → Logs → Storage
   - View API errors: Dashboard → Logs → API

7. NEXT STEPS AFTER SETUP:
   - .env file is already updated with Supabase credentials
   - Run: npm start
   - Test authentication and post creation
   - Follow TESTING_GUIDE.md for comprehensive testing

*/

-- ============================================================================
-- END OF SCHEMA SETUP
-- ============================================================================
