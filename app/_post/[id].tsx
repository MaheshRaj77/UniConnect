import { Card } from '@/components/UI';
import {
    createComment,
    deleteComment,
    fetchPostById,
    getPostComments,
} from '@/lib/database';
import { useAuthStore } from '@/store/authStore';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Image,
    Platform,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

const getResponsiveSize = (screenWidth: number) => {
  const isTablet = screenWidth > 768;
  const isLargeTablet = screenWidth > 1024;

  let horizontalPadding = 16;
  if (isLargeTablet) {
    horizontalPadding = 24;
  } else if (isTablet) {
    horizontalPadding = 20;
  }

  let verticalPadding = 12;
  if (isLargeTablet) {
    verticalPadding = 20;
  } else if (isTablet) {
    verticalPadding = 16;
  }

  return {
    isTablet,
    isLargeTablet,
    horizontalPadding,
    verticalPadding,
    cardRadius: isTablet ? 16 : 12,
  };
};

export default function PostDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user: authUser } = useAuthStore();
  const responsive = getResponsiveSize(width);

  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  // Load post and comments
  React.useEffect(() => {
    loadPostAndComments();
  }, [id]);

  const loadPostAndComments = async () => {
    if (!id) return;

    try {
      setLoading(true);

      // Fetch post
      const { post: postData } = await fetchPostById(id as string, authUser?.id);
      if (postData) {
        setPost(postData);
      }

      // Fetch comments
      const { comments: commentsData } = await getPostComments(id as string);
      setComments(commentsData || []);
    } catch (error) {
      console.error('Error loading post:', error);
      Alert.alert('Error', 'Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !authUser) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    try {
      setSubmittingComment(true);

      const { error } = await createComment(
        id as string,
        authUser.id,
        newComment,
        replyingTo || undefined
      );

      if (error) {
        Alert.alert('Error', 'Failed to post comment');
        return;
      }

      // Refresh comments
      setNewComment('');
      setReplyingTo(null);
      await loadPostAndComments();
      Alert.alert('Success', 'Comment posted!');
    } catch (error: unknown) {
      console.error('Error posting comment:', error);
      Alert.alert('Error', 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = (commentId: string) => {
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              const { error } = await deleteComment(commentId);
              if (error) {
                Alert.alert('Error', 'Failed to delete comment');
                return;
              }
              await loadPostAndComments();
            } catch (error: unknown) {
              console.error('Delete comment error:', error);
              Alert.alert('Error', 'Failed to delete comment');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };



  const renderComment = ({ item: comment }: { item: any }) => (
    <Card style={[styles.commentCard, { marginLeft: comment.parent_comment_id ? 20 : 0 }]}>
      {/* Comment Header */}
      <View style={styles.commentHeader}>
        <View style={styles.commentAuthor}>
          <Text style={styles.authorAvatar}>{comment.author?.avatar_url || '👤'}</Text>
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>{comment.author?.username || 'Unknown'}</Text>
            <Text style={styles.commentTime}>
              {new Date(comment.created_at).toLocaleDateString()}
            </Text>
          </View>
        </View>
        {comment.author_id === authUser?.id && (
          <TouchableOpacity onPress={() => handleDeleteComment(comment.id)}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Comment Content */}
      <Text style={styles.commentContent}>{comment.content}</Text>

      {/* Comment Actions */}
      <View style={styles.commentActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setReplyingTo(comment.id)}
        >
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionText}>Reply</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading post...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }]}>
      <View style={{ paddingHorizontal: responsive.horizontalPadding, paddingTop: 12, flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Post Details</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Post */}
        {post && (
          <Card style={styles.postCard}>
            {/* Post Header with Author Info */}
            <View style={styles.postHeader}>
              <View style={styles.postAuthorSection}>
                <Text style={styles.postAuthorAvatar}>{post.author?.avatar_url || '👤'}</Text>
                <View style={styles.postAuthorDetails}>
                  <Text style={styles.postAuthorName}>{post.author?.name || post.author?.email || 'Unknown'}</Text>
                  <Text style={styles.postAuthorRole}>{post.author?.role || 'User'}</Text>
                  <Text style={styles.postTime}>
                    {new Date(post.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Post Image */}
            {post.image_url && (
              <Image
                source={{ uri: post.image_url }}
                style={styles.postImage}
                resizeMode="cover"
              />
            )}

            {/* Post Title */}
            <Text style={styles.postTitle}>{post.title}</Text>

            {/* Post Content */}
            <Text style={styles.postContent}>{post.content}</Text>

            {/* Post Stats */}
            <View style={styles.postStats}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>❤️</Text>
                <Text style={styles.statText}>{post.like_count || 0} Likes</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>💬</Text>
                <Text style={styles.statText}>{comments.length} Comments</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Comments Section */}
        <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>

        {/* Comment Input */}
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder={replyingTo ? 'Write a reply...' : 'Write a comment...'}
            value={newComment}
            onChangeText={setNewComment}
            multiline
            placeholderTextColor="#9ca3af"
          />
          <TouchableOpacity
            style={[
              styles.submitCommentBtn,
              !newComment.trim() && styles.submitCommentBtnDisabled,
            ]}
            onPress={handlePostComment}
            disabled={!newComment.trim() || submittingComment}
          >
            <Text style={styles.submitCommentText}>
              {submittingComment ? '...' : '→'}
            </Text>
          </TouchableOpacity>
        </View>

        {replyingTo && (
          <TouchableOpacity
            style={styles.cancelReplyBtn}
            onPress={() => setReplyingTo(null)}
          >
            <Text style={styles.cancelReplyText}>✕ Cancel reply</Text>
          </TouchableOpacity>
        )}

        {/* Comments List */}
        {comments.length > 0 ? (
          <FlatList
            data={comments}
            renderItem={renderComment}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.commentsList}
          />
        ) : (
          <View style={styles.noCommentsContainer}>
            <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backIcon: {
    fontSize: 24,
    color: '#4f46e5',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  postCard: {
    marginBottom: 20,
  },
  postHeader: {
    marginBottom: 16,
  },
  postAuthorSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  postAuthorAvatar: {
    fontSize: 40,
    lineHeight: 44,
  },
  postAuthorDetails: {
    flex: 1,
  },
  postAuthorName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  postAuthorRole: {
    fontSize: 12,
    color: '#4f46e5',
    fontWeight: '600',
    marginBottom: 4,
  },
  postTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  postTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 12,
    lineHeight: 28,
  },
  postContent: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
    marginBottom: 16,
  },
  postImage: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#e5e7eb',
  },
  postStats: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  statIcon: {
    fontSize: 18,
  },
  statText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  postLikes: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
  },
  commentCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
    marginTop: 8,
  },
  commentInputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1f2937',
    maxHeight: 100,
    backgroundColor: '#fff',
  },
  submitCommentBtn: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  submitCommentBtnDisabled: {
    backgroundColor: '#d1d5db',
    shadowOpacity: 0,
  },
  submitCommentText: {
    fontSize: 20,
    color: '#fff',
  },
  cancelReplyBtn: {
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  cancelReplyText: {
    fontSize: 13,
    color: '#dc2626',
    fontWeight: '600',
  },
  commentsList: {
    gap: 12,
    paddingBottom: 20,
  },
  commentCard: {
    marginLeft: 0,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  commentAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  authorAvatar: {
    fontSize: 28,
    lineHeight: 32,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  commentTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  deleteIcon: {
    fontSize: 18,
  },
  commentContent: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  actionIcon: {
    fontSize: 16,
  },
  actionText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
  },
  noCommentsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noCommentsText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
