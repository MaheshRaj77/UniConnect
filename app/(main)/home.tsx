import { Badge, Card } from '@/components/UI';
import { fetchPosts, likePost, unlikePost } from '@/lib/database';
import { useAuthStore } from '@/store/authStore';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

// Responsive design helper
const getResponsiveSize = (screenWidth: number) => {
  const isTablet = screenWidth > 768;
  const isLargeTablet = screenWidth > 1024;
  
  // Calculate responsive padding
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
    headerFontSize: isTablet ? 24 : 20,
    titleFontSize: isTablet ? 18 : 16,
  };
};

// Mock data - Replace with real data from backend
const MOCK_POSTS = [
  {
    id: '1',
    author: {
      name: 'Sarah Johnson',
      avatar: '👩‍🎓',
      role: 'Computer Science',
    },
    title: 'Study Tips for Midterms',
    excerpt:
      'Just finished preparing for midterms! Here are my top 5 study techniques that really worked...',
    content:
      'Just finished preparing for midterms! Here are my top 5 study techniques that really worked for me. Hope it helps others too!',
    timestamp: '2 hours ago',
    likes: 42,
    comments: 8,
    shares: 3,
    liked: false,
    image: null,
    tag: 'Study Tips',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [posts, setPosts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Get responsive sizing
  const responsive = getResponsiveSize(width);

  // Load posts on screen focus
  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [user?.id])
  );

  const loadPosts = async () => {
    try {
      const { posts: dbPosts, error } = await fetchPosts(user?.id, 20, 0);
      
      if (error) {
        console.error('Error loading posts:', error);
        setPosts(MOCK_POSTS);
      } else {
        // Transform database posts to UI format
        const transformedPosts = dbPosts.map((post: any) => ({
          id: post.id,
          author: {
            name: post.author?.email || 'Unknown User',
            avatar: '👤',
            role: post.author?.role || 'student',
          },
          title: post.title,
          excerpt: post.content?.substring(0, 100) + '...' || '',
          content: post.content || '',
          timestamp: new Date(post.created_at).toLocaleDateString(),
          likes: post.like_count || 0,
          comments: post.comment_count || 0,
          shares: 0,
          liked: post.is_liked || false,
          image: post.image_url || null,
          tag: post.post_type || 'Post',
        }));
        setPosts(transformedPosts);
      }
    } catch (err) {
      console.error('Error loading posts:', err);
      setPosts(MOCK_POSTS);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPosts().finally(() => setRefreshing(false));
  }, [user?.id]);

  const toggleLike = async (postId: string) => {
    if (!user) {
      alert('Please login to like posts');
      return;
    }

    try {
      const isCurrentlyLiked = likedPosts.has(postId);
      
      if (isCurrentlyLiked) {
        // Unlike the post
        const { error } = await unlikePost(user.id, postId);
        if (error) {
          console.error('Error unliking post:', error);
          alert('Failed to unlike post');
          return;
        }
      } else {
        // Like the post
        const { error } = await likePost(user.id, postId);
        if (error) {
          console.error('Error liking post:', error);
          alert('Failed to like post');
          return;
        }
      }

      // Update local state
      const newLiked = new Set(likedPosts);
      if (newLiked.has(postId)) {
        newLiked.delete(postId);
      } else {
        newLiked.add(postId);
      }
      setLikedPosts(newLiked);

      // Update post likes count
      setPosts(
        posts.map((post) => {
          if (post.id === postId) {
            const isNowLiked = newLiked.has(postId);
            const wasLiked = likedPosts.has(postId);
            let newLikeCount = post.likes;
            
            if (isNowLiked && !wasLiked) {
              newLikeCount = post.likes + 1;
            } else if (!isNowLiked && wasLiked) {
              newLikeCount = post.likes - 1;
            }

            return {
              ...post,
              liked: isNowLiked,
              likes: newLikeCount,
            };
          }
          return post;
        })
      );
    } catch (error) {
      console.error('Error toggling like:', error);
      alert('An error occurred while liking the post');
    }
  };

  const handleShare = async (post: any) => {
    try {
      const shareOptions: any = {
        message: `${post.title}\n\n${post.excerpt}\n\n#UniConnect`,
        title: post.title,
      };

      // If post has an image, share it as a URL
      if (post.image) {
        shareOptions.url = post.image;
      } else {
        // Otherwise share the app deep link
        shareOptions.url = `app://post/${post.id}`;
      }

      await Share.share(shareOptions);
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };

  const renderPostCard = ({ item: post }: { item: any }) => (
    <Card style={styles.postCard}>
      {/* Header with More Menu */}
      <View style={styles.postHeader}>
        <View style={styles.authorInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>{post.author.avatar}</Text>
          </View>
          <View style={styles.authorDetails}>
            <Text style={styles.authorName}>{post.author.name}</Text>
            <Text style={styles.authorRole}>{post.author.role}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.timestamp}>{post.timestamp}</Text>
          <TouchableOpacity style={styles.moreBtn}>
            <Text style={styles.moreIcon}>⋯</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Title & Content */}
      <TouchableOpacity
        onPress={() => router.push(`/_post/${post.id}` as any)}
        style={styles.contentSection}
      >
        <Text style={styles.postTitle} numberOfLines={2}>{post.title}</Text>
        <Text style={styles.postExcerpt} numberOfLines={2}>
          {post.excerpt}
        </Text>
      </TouchableOpacity>

      {/* Image with Overlay */}
      {post.image && (
        <TouchableOpacity
          style={styles.imageContainer}
          onPress={() => setSelectedImage(post.image)}
          activeOpacity={0.9}
        >
          <Image
            source={{ uri: post.image }}
            style={styles.postImage}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay}>
            <Text style={styles.viewImageText}>👁️ View</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Tag */}
      {post.tag && (
        <View style={styles.tagContainer}>
          <Badge label={post.tag} variant="primary" size="sm" />
        </View>
      )}

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <View style={styles.statsSummary}>
          <Text style={styles.statsSummaryText}>{post.likes} likes</Text>
          <Text style={styles.statsSeparator}>•</Text>
          <Text style={styles.statsSummaryText}>{post.comments} comments</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, likedPosts.has(post.id) && styles.actionBtnActive]}
          onPress={() => toggleLike(post.id)}
        >
          <Text style={styles.actionIcon}>{likedPosts.has(post.id) ? '❤️' : '🤍'}</Text>
          <Text
            style={[
              styles.actionText,
              likedPosts.has(post.id) && styles.actionTextActive,
            ]}
          >
            Like
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push(`/_post/${post.id}` as any)}
        >
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionText}>Reply</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => handleShare(post)}
        >
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }]}>
      <View style={{ paddingHorizontal: responsive.horizontalPadding, paddingTop: 12, paddingBottom: responsive.verticalPadding }}>
        {/* Header */}
        <View style={[styles.header, { marginBottom: responsive.verticalPadding }]}>
        <View>
          <Text style={[styles.greeting, { fontSize: responsive.headerFontSize }]}>Welcome Back! 👋</Text>
          <Text style={styles.subGreeting}>What's new on campus?</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={() => router.push('/search')}
          >
            <Text style={styles.searchIcon}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              useAuthStore.getState().logout();
              router.replace('/(auth)/onboarding');
            }}
          >
            <Text style={styles.logoutIcon}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Create Post Button - Only for Admins */}
      {(user?.role === 'admin' || user?.role === 'super_admin') && (
        <TouchableOpacity
          style={[styles.createPostBtn, { marginHorizontal: responsive.horizontalPadding, marginVertical: responsive.verticalPadding, borderRadius: responsive.cardRadius }]}
          onPress={() => router.push('/_create-post')}
        >
          <Text style={styles.createPostIcon}>✏️</Text>
          <View style={styles.createPostContent}>
            <Text style={styles.createPostText}>Share something...</Text>
            <Text style={styles.createPostSubtext}>Post to campus</Text>
          </View>
          <Text style={styles.createPostArrow}>→</Text>
        </TouchableOpacity>
      )}
      </View>

      {/* Posts Feed */}
      <FlatList
        data={posts}
        renderItem={renderPostCard}
        keyExtractor={(item) => item.id}
        scrollEnabled={true}
        contentContainerStyle={[styles.feedContainer, { paddingHorizontal: responsive.horizontalPadding, paddingBottom: 150 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4f46e5"
          />
        }
      />

    {/* Image Preview Modal */}
    <Modal
      visible={selectedImage !== null}
      transparent
      animationType="fade"
      onRequestClose={() => setSelectedImage(null)}
    >
      <View style={styles.modalContainer}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSelectedImage(null)}
        >
          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={styles.fullImage}
              resizeMode="contain"
            />
          )}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedImage(null)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 12,
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  searchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchIcon: {
    fontSize: 20,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutIcon: {
    fontSize: 20,
  },
  feedContainer: {
    paddingHorizontal: 0,
    paddingVertical: 8,
    gap: 12,
    paddingBottom: 20,
  },
  createPostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 0,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  createPostIcon: {
    fontSize: 24,
  },
  createPostContent: {
    flex: 1,
  },
  createPostText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  createPostSubtext: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  createPostArrow: {
    fontSize: 16,
    color: '#6366f1',
  },
  postCard: {
    marginBottom: 0,
    marginHorizontal: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moreBtn: {
    padding: 8,
    marginRight: -8,
  },
  moreIcon: {
    fontSize: 20,
    color: '#94a3b8',
    fontWeight: '700',
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  avatarEmoji: {
    fontSize: 24,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  authorRole: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
    fontWeight: '500',
  },
  timestamp: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  contentSection: {
    marginBottom: 12,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
    lineHeight: 22,
  },
  postExcerpt: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    fontWeight: '400',
  },
  imageContainer: {
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    position: 'relative',
    height: 200,
  },
  postImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e5e7eb',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  viewImageText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  tagContainer: {
    marginBottom: 12,
  },
  statsBar: {
    paddingVertical: 10,
    paddingHorizontal: 0,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    marginBottom: 10,
  },
  statsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsSummaryText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  statsSeparator: {
    color: '#cbd5e1',
    fontSize: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginHorizontal: -4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    backgroundColor: '#f8fafc',
  },
  actionBtnActive: {
    backgroundColor: '#fef2f2',
  },
  actionIcon: {
    fontSize: 16,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  actionTextActive: {
    color: '#dc2626',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  modalBackdrop: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 60,
  },
  fullImage: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButtonText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
  },
});
