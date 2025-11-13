-- ============================================================================
-- Add Comments Table for Reddit-like Comment System
-- ============================================================================
-- Run this in Supabase SQL Editor to add comment functionality

-- Drop existing table if it exists (to reset)
DROP TABLE IF EXISTS public.post_comments CASCADE;

-- Post Comments Table
CREATE TABLE public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES public.post_comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX idx_post_comments_author_id ON public.post_comments(author_id);
CREATE INDEX idx_post_comments_parent_id ON public.post_comments(parent_comment_id);
CREATE INDEX idx_post_comments_created_at ON public.post_comments(created_at DESC);

-- ============================================================================
-- Row Level Security (RLS) Policies for post_comments
-- ============================================================================

-- Enable RLS
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view comments
CREATE POLICY "Anyone can view comments" ON public.post_comments
  FOR SELECT USING (true);

-- Policy: Authenticated users can create comments
CREATE POLICY "Authenticated users can create comments" ON public.post_comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Policy: Users can update own comments
CREATE POLICY "Users can update own comments" ON public.post_comments
  FOR UPDATE USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Policy: Users can delete own comments (or admins can delete any)
CREATE POLICY "Users can delete own comments or admins can delete any" ON public.post_comments
  FOR DELETE USING (
    auth.uid() = author_id OR
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid()
      AND role IN ('admin', 'super_admin')
    )
  );

-- ============================================================================
-- Grant permissions
-- ============================================================================

GRANT SELECT ON public.post_comments TO authenticated;
GRANT INSERT ON public.post_comments TO authenticated;
GRANT UPDATE ON public.post_comments TO authenticated;
GRANT DELETE ON public.post_comments TO authenticated;
