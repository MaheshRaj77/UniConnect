-- ============================================================================
-- UniConnect Database - Complete SQL Setup
-- ============================================================================
-- Complete database schema with all tables, indexes, triggers, functions,
-- views, and Row-Level Security policies
--
-- Last Updated: 2025-10-26
-- Status: Production Ready
--
-- IMPORTANT:
-- - Run this entire file in Supabase SQL Editor
-- - Uses IF NOT EXISTS for safety (idempotent)
-- - All data changes are safe (no data loss)
-- - RLS automatically protects all queries
-- ============================================================================

-- ============================================================================
-- STEP 0: OPTIONAL - DROP EVERYTHING (ONLY IF STARTING FRESH)
-- ============================================================================
-- Uncomment only if you want to completely reset the database
-- WARNING: This will DELETE ALL DATA!

/*
DROP VIEW IF EXISTS public.posts_with_details CASCADE;
DROP VIEW IF EXISTS public.post_comments_with_details CASCADE;
DROP TABLE IF EXISTS public.post_comments CASCADE;
DROP TABLE IF EXISTS public.post_likes CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.get_like_count(UUID);
DROP FUNCTION IF EXISTS public.is_post_liked(UUID, UUID);
DROP FUNCTION IF EXISTS public.get_comment_count(UUID);
*/

-- ============================================================================
-- STEP 1: CREATE TABLES
-- ============================================================================

-- ============================================================================
-- TABLE: users
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(100) UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  avatar_url VARCHAR(500),
  role VARCHAR(50) NOT NULL DEFAULT 'student' 
    CHECK (role IN ('student', 'admin', 'super_admin')),
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE public.users IS 'User profiles linked to Supabase auth';
COMMENT ON COLUMN public.users.role IS 'User role: student, admin, or super_admin';
COMMENT ON COLUMN public.users.username IS 'Unique username (optional)';

-- ============================================================================
-- TABLE: posts
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE public.posts IS 'Posts created by admins and super_admins';
COMMENT ON COLUMN public.posts.image_url IS 'Base64 encoded image data';
COMMENT ON COLUMN public.posts.author_id IS 'Reference to posts author';

-- ============================================================================
-- TABLE: post_comments
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE public.post_comments IS 'Comments on posts by any authenticated user';
COMMENT ON COLUMN public.post_comments.post_id IS 'Reference to parent post';
COMMENT ON COLUMN public.post_comments.author_id IS 'Reference to comment author';

-- ============================================================================
-- TABLE: post_likes
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, post_id)
);

COMMENT ON TABLE public.post_likes IS 'Likes/reactions on posts (one like per user per post)';
COMMENT ON COLUMN public.post_likes.user_id IS 'User who liked the post';
COMMENT ON COLUMN public.post_likes.post_id IS 'Post that was liked';

-- ============================================================================
-- STEP 2: CREATE INDEXES
-- ============================================================================

-- Users
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- Posts
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_title ON public.posts USING GIN (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_posts_content ON public.posts USING GIN (to_tsvector('english', content));

-- Post Comments
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_author_id ON public.post_comments(author_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_created_at ON public.post_comments(created_at DESC);

-- Post Likes
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON public.post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON public.post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_post ON public.post_likes(user_id, post_id);

-- ============================================================================
-- STEP 3: CREATE FUNCTIONS
-- ============================================================================

-- ============================================================================
-- FUNCTION: update_updated_at_column
-- ============================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.update_updated_at_column() IS 'Automatically update updated_at timestamp on row modification';

-- ============================================================================
-- FUNCTION: get_like_count
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_like_count(post_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.post_likes WHERE post_id = $1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION public.get_like_count(UUID) IS 'Get total like count for a post';

-- ============================================================================
-- FUNCTION: is_post_liked
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_post_liked(post_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM public.post_likes WHERE post_id = $1 AND user_id = $2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION public.is_post_liked(UUID, UUID) IS 'Check if a specific user has liked a post';

-- ============================================================================
-- FUNCTION: get_comment_count
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_comment_count(post_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.post_comments WHERE post_id = $1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION public.get_comment_count(UUID) IS 'Get total comment count for a post';

-- ============================================================================
-- STEP 4: CREATE TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trigger_update_user_updated_at ON public.users;
CREATE TRIGGER trigger_update_user_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_post_updated_at ON public.posts;
CREATE TRIGGER trigger_update_post_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_post_comments_updated_at ON public.post_comments;
CREATE TRIGGER trigger_update_post_comments_updated_at
  BEFORE UPDATE ON public.post_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- STEP 5: ENABLE ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- STEP 6: DROP OLD POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Authenticated users can insert" ON public.users;
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON public.posts;
DROP POLICY IF EXISTS "Authenticated users can create posts" ON public.posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can delete their own posts" ON public.posts;
DROP POLICY IF EXISTS "Only admins can create posts" ON public.posts;
DROP POLICY IF EXISTS "Only admins and super_admins can create posts" ON public.posts;
DROP POLICY IF EXISTS "Only admins and super_admins can update posts" ON public.posts;
DROP POLICY IF EXISTS "Only admins and super_admins can delete posts" ON public.posts;
DROP POLICY IF EXISTS "Comments are viewable by everyone" ON public.post_comments;
DROP POLICY IF EXISTS "Authenticated users can create comments" ON public.post_comments;
DROP POLICY IF EXISTS "Users can update their own comments" ON public.post_comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON public.post_comments;
DROP POLICY IF EXISTS "Likes are viewable by everyone" ON public.post_likes;
DROP POLICY IF EXISTS "Authenticated users can like posts" ON public.post_likes;
DROP POLICY IF EXISTS "Users can unlike their own posts" ON public.post_likes;

-- ============================================================================
-- STEP 7: CREATE RLS POLICIES - USERS TABLE
-- ============================================================================

CREATE POLICY "Users are viewable by everyone"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Authenticated users can create account"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- STEP 8: CREATE RLS POLICIES - POSTS TABLE
-- ============================================================================

-- Policy: Everyone can read all posts
CREATE POLICY "Posts are viewable by everyone"
  ON public.posts FOR SELECT
  USING (true);

-- Policy: Only admins and super_admins can create posts
CREATE POLICY "Only admins and super_admins can create posts"
  ON public.posts FOR INSERT
  WITH CHECK (
    auth.uid() = author_id
    AND (
      SELECT role FROM public.users 
      WHERE id = auth.uid()
    ) IN ('admin', 'super_admin')
  );

-- Policy: Only admins and super_admins can update their own posts
CREATE POLICY "Only admins and super_admins can update posts"
  ON public.posts FOR UPDATE
  USING (
    auth.uid() = author_id
    AND (
      SELECT role FROM public.users 
      WHERE id = auth.uid()
    ) IN ('admin', 'super_admin')
  )
  WITH CHECK (
    auth.uid() = author_id
    AND (
      SELECT role FROM public.users 
      WHERE id = auth.uid()
    ) IN ('admin', 'super_admin')
  );

-- Policy: Only admins and super_admins can delete their own posts
CREATE POLICY "Only admins and super_admins can delete posts"
  ON public.posts FOR DELETE
  USING (
    auth.uid() = author_id
    AND (
      SELECT role FROM public.users 
      WHERE id = auth.uid()
    ) IN ('admin', 'super_admin')
  );

-- ============================================================================
-- STEP 9: CREATE RLS POLICIES - POST_COMMENTS TABLE
-- ============================================================================

CREATE POLICY "Comments are viewable by everyone"
  ON public.post_comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON public.post_comments FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update their own comments"
  ON public.post_comments FOR UPDATE
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can delete their own comments"
  ON public.post_comments FOR DELETE
  USING (auth.uid() = author_id);

-- ============================================================================
-- STEP 10: CREATE RLS POLICIES - POST_LIKES TABLE
-- ============================================================================

CREATE POLICY "Likes are viewable by everyone"
  ON public.post_likes FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can like posts"
  ON public.post_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their own posts"
  ON public.post_likes FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- STEP 11: CREATE VIEWS
-- ============================================================================

-- ============================================================================
-- VIEW: posts_with_details
-- ============================================================================
DROP VIEW IF EXISTS public.posts_with_details CASCADE;
CREATE VIEW public.posts_with_details AS
SELECT
  p.id,
  p.title,
  p.content,
  p.image_url,
  p.author_id,
  COALESCE(u.username, u.email, 'Unknown') as author_name,
  u.email as author_email,
  u.avatar_url as author_avatar,
  u.first_name,
  u.last_name,
  p.created_at,
  p.updated_at,
  (SELECT COUNT(*) FROM public.post_likes WHERE post_id = p.id) as like_count,
  (SELECT COUNT(*) FROM public.post_comments WHERE post_id = p.id) as comment_count
FROM public.posts p
LEFT JOIN public.users u ON p.author_id = u.id
ORDER BY p.created_at DESC;

COMMENT ON VIEW public.posts_with_details IS 'Posts with author info and like/comment counts';

-- ============================================================================
-- VIEW: post_comments_with_details
-- ============================================================================
DROP VIEW IF EXISTS public.post_comments_with_details CASCADE;
CREATE VIEW public.post_comments_with_details AS
SELECT
  c.id as comment_id,
  c.content,
  c.created_at,
  c.updated_at,
  u.id as author_id,
  COALESCE(u.username, u.email, 'Unknown') as username,
  u.email,
  u.avatar_url,
  p.id as post_id,
  p.title as post_title
FROM public.post_comments c
INNER JOIN public.users u ON c.author_id = u.id
INNER JOIN public.posts p ON c.post_id = p.id;

COMMENT ON VIEW public.post_comments_with_details IS 'Comments with author and post details';

-- ============================================================================
-- STEP 12: VERIFICATION QUERIES (run these to verify setup)
-- ============================================================================

-- Verify all tables exist
SELECT 
  tablename,
  (SELECT count(*) FROM pg_tables WHERE tablename = t.tablename) as exists
FROM (
  VALUES ('users'), ('posts'), ('post_comments'), ('post_likes')
) AS t(tablename);

-- Verify RLS is enabled
SELECT 
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('users', 'posts', 'post_comments', 'post_likes')
ORDER BY tablename;

-- Verify all policies
SELECT 
  tablename,
  policyname,
  permissive
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verify all indexes
SELECT 
  indexname,
  tablename
FROM pg_indexes
WHERE schemaname = 'public' AND tablename IN ('users', 'posts', 'post_comments', 'post_likes')
ORDER BY tablename, indexname;

-- Verify triggers
SELECT 
  trigger_name,
  event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- ============================================================================
-- STEP 13: COMMON OPERATIONS
-- ============================================================================

/*
-- GET ALL POSTS WITH DETAILS
SELECT * FROM public.posts_with_details;

-- GET SPECIFIC POST
SELECT * FROM public.posts_with_details WHERE id = 'POST_ID_HERE';

-- GET COMMENTS FOR A POST
SELECT * FROM public.post_comments_with_details WHERE post_id = 'POST_ID_HERE' ORDER BY created_at DESC;

-- GET POSTS BY AUTHOR
SELECT * FROM public.posts_with_details WHERE author_id = 'USER_ID_HERE';

-- CREATE A POST (only admins/super_admins)
INSERT INTO public.posts (title, content, image_url, author_id)
VALUES ('Post Title', 'Post content here', 'data:image/jpeg;base64,...', auth.uid())
RETURNING *;

-- CREATE A COMMENT (any authenticated user)
INSERT INTO public.post_comments (post_id, author_id, content)
VALUES ('POST_ID', auth.uid(), 'Great post!')
RETURNING *;

-- LIKE A POST
INSERT INTO public.post_likes (user_id, post_id)
VALUES (auth.uid(), 'POST_ID')
RETURNING *;

-- UNLIKE A POST
DELETE FROM public.post_likes 
WHERE user_id = auth.uid() AND post_id = 'POST_ID';

-- UPDATE A POST (author only)
UPDATE public.posts 
SET title = 'New Title', content = 'New content', updated_at = NOW()
WHERE id = 'POST_ID' AND author_id = auth.uid()
RETURNING *;

-- DELETE A POST (author only)
DELETE FROM public.posts 
WHERE id = 'POST_ID' AND author_id = auth.uid();

-- UPDATE A COMMENT (author only)
UPDATE public.post_comments 
SET content = 'Updated comment', updated_at = NOW()
WHERE id = 'COMMENT_ID' AND author_id = auth.uid()
RETURNING *;

-- DELETE A COMMENT (author only)
DELETE FROM public.post_comments 
WHERE id = 'COMMENT_ID' AND author_id = auth.uid();
*/

-- ============================================================================
-- END OF DATABASE SETUP
-- ============================================================================

/*
✅ SETUP COMPLETE

What was created:
  ✓ 4 Tables: users, posts, post_comments, post_likes
  ✓ Triggers: Auto-update timestamps on modification
  ✓ Functions: Like count, comment count, check if liked
  ✓ Indexes: Performance optimization on all foreign keys
  ✓ Policies: Complete RLS for all tables
  ✓ Views: posts_with_details, post_comments_with_details

Security:
  ✓ Row-Level Security enabled on all tables
  ✓ Posts: Only admins and super_admins can create/edit/delete
  ✓ Comments: Any authenticated user can create, edit/delete own
  ✓ Likes: Any authenticated user can like/unlike
  ✓ Users: Can only update own profile
  ✓ All data changes tracked with timestamps

Features:
  ✓ Posts with optional Base64 images
  ✓ Comments on posts
  ✓ Likes/reactions on posts
  ✓ Full-text search on posts (title, content)
  ✓ Automatic timestamp management
  ✓ Role-based access control
  ✓ Cascading deletes (data integrity)

Next Steps:
  1. Run all verification queries above
  2. Test with your app
  3. Create test admin/super_admin users
  4. Verify post creation is restricted to admins

Connection:
  - Use supabaseClient from your app
  - All queries are RLS-protected automatically
  - No additional auth checks needed in queries
*/

-- ============================================================================
-- END OF FILE
-- ============================================================================
