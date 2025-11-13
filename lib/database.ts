import { supabase } from './supabase';

/**
 * Fetch all posts with like information
 */
export async function fetchPosts(
  userId?: string,
  limit: number = 20,
  offset: number = 0
) {
  try {
    let query = supabase
      .from('posts')
      .select(
        `
        id,
        title,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        author:author_id(id, email, role)
      `
      )
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      return { posts: [], error: error.message };
    }

    // Fetch like counts for all posts
    const postIds = data.map((post: any) => post.id);
    
    let likeData: any[] = [];
    let commentData: any[] = [];
    
    if (postIds.length > 0) {
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id, user_id')
        .in('post_id', postIds);
      
      likeData = likes || [];

      // Fetch comment counts
      const { data: comments } = await supabase
        .from('post_comments')
        .select('post_id, id')
        .in('post_id', postIds);
      
      commentData = comments || [];
    }

    // Map posts with like count, comment count, and is_liked flag
    const posts = data.map((post: any) => {
      const postLikes = likeData.filter((like: any) => like.post_id === post.id);
      const postComments = commentData.filter((comment: any) => comment.post_id === post.id);
      return {
        ...post,
        like_count: postLikes.length,
        comment_count: postComments.length,
        is_liked: userId ? postLikes.some((like: any) => like.user_id === userId) : false,
      };
    });

    return { posts, error: null };
  } catch (error: any) {
    return { posts: [], error: error.message };
  }
}

/**
 * Fetch a single post by ID
 */
export async function fetchPostById(postId: string, userId?: string) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(
        `
        id,
        title,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        author:author_id(id, email, role)
      `
      )
      .eq('id', postId)
      .single();

    if (error) {
      return { post: null, error: error.message };
    }

    // Fetch like count for this post
    const { data: likes } = await supabase
      .from('post_likes')
      .select('user_id')
      .eq('post_id', postId);

    // Fetch comment count for this post
    const { data: comments } = await supabase
      .from('post_comments')
      .select('id')
      .eq('post_id', postId);

    const likeData = likes || [];
    const commentData = comments || [];
    const post = {
      ...data,
      like_count: likeData.length,
      comment_count: commentData.length,
      is_liked: userId ? likeData.some((like: any) => like.user_id === userId) : false,
    };

    return { post, error: null };
  } catch (error: any) {
    return { post: null, error: error.message };
  }
}

/**
 * Create a new post (admin only)
 */
export async function createPost(
  userId: string,
  title: string,
  image_url: string,
  content?: string
) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .insert([
        {
          title,
          content: content || null,
          image_url,
          author_id: userId,
        },
      ])
      .select()
      .single();

    if (error) {
      return { post: null, error: error.message };
    }

    return { post: data, error: null };
  } catch (error: any) {
    return { post: null, error: error.message };
  }
}

/**
 * Update a post
 */
export async function updatePost(
  postId: string,
  updates: {
    title?: string;
    content?: string;
    image_url?: string;
  }
) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .update(updates)
      .eq('id', postId)
      .select()
      .single();

    if (error) {
      return { post: null, error: error.message };
    }

    return { post: data, error: null };
  } catch (error: any) {
    return { post: null, error: error.message };
  }
}

/**
 * Delete a post
 */
export async function deletePost(postId: string) {
  try {
    const { error } = await supabase.from('posts').delete().eq('id', postId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Like a post
 */
export async function likePost(userId: string, postId: string) {
  try {
    // Check if like already exists
    const { data: existingLike, error: checkError } = await supabase
      .from('post_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .maybeSingle();

    if (checkError) {
      return { error: checkError.message };
    }

    if (existingLike) {
      // Already liked - return success silently
      return { like: existingLike, error: null };
    }

    const { data, error } = await supabase
      .from('post_likes')
      .insert([{ user_id: userId, post_id: postId }])
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    return { like: data, error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Unlike a post
 */
export async function unlikePost(userId: string, postId: string) {
  try {
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Get like count for a post
 */
export async function getLikeCount(postId: string) {
  try {
    const { count, error } = await supabase
      .from('post_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId);

    if (error) {
      return { count: 0, error: error.message };
    }

    return { count: count || 0, error: null };
  } catch (error: any) {
    return { count: 0, error: error.message };
  }
}

/**
 * Get user profile by ID
 */
export async function getUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, username, first_name, last_name, avatar_url, bio, role, created_at')
      .eq('id', userId)
      .single();

    if (error) {
      return { user: null, error: error.message };
    }

    // Get user's post count
    const { count: postCount } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('author_id', userId);

    return {
      user: {
        ...data,
        post_count: postCount || 0,
      },
      error: null,
    };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

/**
 * Get user's posts
 */
export async function getUserPosts(userId: string, limit: number = 20, offset: number = 0) {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(
        `
        id,
        title,
        content,
        image_url,
        author_id,
        created_at,
        updated_at
      `
      )
      .eq('author_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return { posts: [], error: error.message };
    }

    // Fetch like counts for all posts
    const postIds = data.map((post: any) => post.id);

    let likeData: any[] = [];
    if (postIds.length > 0) {
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .in('post_id', postIds);

      likeData = likes || [];
    }

    // Map posts with like count
    const posts = data.map((post: any) => {
      const postLikes = likeData.filter((like: any) => like.post_id === post.id);
      return {
        ...post,
        like_count: postLikes.length,
      };
    });

    return { posts, error: null };
  } catch (error: any) {
    return { posts: [], error: error.message };
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: string, updates: {
  username?: string;
  first_name?: string;
  last_name?: string;
  bio?: string;
  avatar_url?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('users')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return { user: null, error: error.message };
    }

    return { user: data, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

/**
 * Get all comments for a post (including nested replies)
 */
export async function getPostComments(postId: string) {
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .select(`
        id,
        content,
        author_id,
        post_id,
        parent_comment_id,
        upvotes,
        downvotes,
        created_at,
        updated_at
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: false });

    if (error) {
      return { comments: [], error: error.message };
    }

    // Fetch user details for all comments
    const userIds = [...new Set(data.map((comment: any) => comment.author_id))];
    let users: any = {};

    if (userIds.length > 0) {
      const { data: userData } = await supabase
        .from('users')
        .select('id, username, avatar_url')
        .in('id', userIds);

      if (userData) {
        users = Object.fromEntries(userData.map((u: any) => [u.id, u]));
      }
    }

    // Attach user info to comments
    const commentsWithUsers = data.map((comment: any) => ({
      ...comment,
      author: users[comment.author_id] || { username: 'Unknown', avatar_url: '👤' },
    }));

    return { comments: commentsWithUsers, error: null };
  } catch (error: any) {
    return { comments: [], error: error.message };
  }
}

/**
 * Create a new comment on a post
 */
export async function createComment(
  postId: string,
  authorId: string,
  content: string,
  parentCommentId?: string
) {
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .insert({
        post_id: postId,
        author_id: authorId,
        content,
        parent_comment_id: parentCommentId || null,
        upvotes: 0,
        downvotes: 0,
      })
      .select()
      .single();

    if (error) {
      console.error('Create comment error:', error);
      return { comment: null, error: error.message };
    }

    return { comment: data, error: null };
  } catch (error: any) {
    console.error('Create comment catch error:', error);
    return { comment: null, error: error.message };
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(commentId: string) {
  try {
    const { error } = await supabase
      .from('post_comments')
      .delete()
      .eq('id', commentId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Upvote a comment
 */
export async function upvoteComment(commentId: string) {
  try {
    const { data: comment } = await supabase
      .from('post_comments')
      .select('upvotes')
      .eq('id', commentId)
      .single();

    const { error } = await supabase
      .from('post_comments')
      .update({ upvotes: (comment?.upvotes || 0) + 1 })
      .eq('id', commentId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Downvote a comment
 */
export async function downvoteComment(commentId: string) {
  try {
    const { data: comment } = await supabase
      .from('post_comments')
      .select('downvotes')
      .eq('id', commentId)
      .single();

    const { error } = await supabase
      .from('post_comments')
      .update({ downvotes: (comment?.downvotes || 0) + 1 })
      .eq('id', commentId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

