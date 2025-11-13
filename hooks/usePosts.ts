import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Post } from '../types';
import { fetchPosts, likePost, unlikePost } from '../lib/database';

interface UsePostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  page: number;
}

export function usePosts() {
  const [state, setState] = useState<UsePostsState>({
    posts: [],
    loading: false,
    error: null,
    hasMore: true,
    page: 0,
  });

  const { user } = useAuthStore();
  const pageSize = 20;

  const loadPosts = async (pageNum: number = 0, append: boolean = false) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const offset = pageNum * pageSize;
      const { posts, error } = await fetchPosts(user?.id, pageSize, offset);

      if (error) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error,
          hasMore: false,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        posts: append ? [...prev.posts, ...posts] : posts,
        loading: false,
        error: null,
        hasMore: posts.length === pageSize,
        page: pageNum,
      }));
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err.message,
        hasMore: false,
      }));
    }
  };

  const loadMore = async () => {
    if (!state.hasMore || state.loading) return;
    await loadPosts(state.page + 1, true);
  };

  const refresh = async () => {
    await loadPosts(0, false);
  };

  const toggleLike = async (postId: string, isLiked: boolean) => {
    if (!user) return;

    try {
      if (isLiked) {
        await unlikePost(user.id, postId);
      } else {
        await likePost(user.id, postId);
      }

      // Update local state
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              is_liked: !isLiked,
              like_count: isLiked ? (post.like_count || 1) - 1 : (post.like_count || 0) + 1,
            };
          }
          return post;
        }),
      }));
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  useEffect(() => {
    loadPosts(0, false);
  }, [user?.id]);

  return {
    ...state,
    loadPosts,
    loadMore,
    refresh,
    toggleLike,
  };
}
