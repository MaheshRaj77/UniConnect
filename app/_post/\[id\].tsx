import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Card, Badge } from '@/components/UI';

// Mock data
const MOCK_POST = {
  id: '1',
  author: {
    name: 'Sarah Johnson',
    avatar: '👩‍🎓',
    role: 'Computer Science',
    followers: 342,
  },
  title: 'Study Tips for Midterms',
  content: `Just finished preparing for midterms! Here are my top 5 study techniques that really worked for me. Hope it helps others too!

1. **Active Recall Practice** - Test yourself frequently instead of just rereading. This strengthens memory pathways and helps identify weak areas.

2. **Spaced Repetition** - Review material at increasing intervals. I use a 1-3-7-14 day schedule which dramatically improves retention.

3. **Study Groups** - Explaining concepts to others really helps solidify your understanding. We meet twice a week at the library.

4. **Practice Exams** - Take full-length practice tests under exam conditions. This builds confidence and identifies problem areas.

5. **Active Notes** - Instead of copying slides, write notes in your own words. Paraphrase key concepts for better understanding.

The key is consistency and understanding over memorization. Start early, don't cram, and take care of your mental health during exam period!

Good luck to everyone taking midterms! You've got this! 💪`,
  timestamp: '2025-10-26T10:30:00',
  likes: 42,
  comments: 8,
  shares: 3,
  liked: false,
  image: null,
  tag: 'Study Tips',
  comments_list: [
    {
      id: 'c1',
      author: { name: 'John Doe', avatar: '👨‍🎓' },
      text: 'These tips are game-changers! Already trying them and feeling more confident.',
      timestamp: '1 hour ago',
      likes: 5,
    },
    {
      id: 'c2',
      author: { name: 'Emily Chen', avatar: '👩‍🎓' },
      text: 'The spaced repetition technique is incredible. Been using it for a week now.',
      timestamp: '45 min ago',
      likes: 3,
    },
    {
      id: 'c3',
      author: { name: 'Alex Park', avatar: '👨‍💼' },
      text: 'Study groups at the library? Count me in! When is the next session?',
      timestamp: '30 min ago',
      likes: 2,
    },
  ],
};

export default function PostDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [liked, setLiked] = useState(false);
  const [post, setPost] = useState(MOCK_POST);
  const [comment, setComment] = useState('');
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleLike = () => {
    setLiked(!liked);
    setPost({
      ...post,
      likes: liked ? post.likes - 1 : post.likes + 1,
    });
  };

  const handleAddComment = () => {
    if (comment.trim()) {
      // Handle adding comment
      setComment('');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Author Card */}
          <Card style={styles.authorCard}>
            <View style={styles.authorHeader}>
              <View style={styles.authorInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarEmoji}>{post.author.avatar}</Text>
                </View>
                <View style={styles.authorDetails}>
                  <Text style={styles.authorName}>{post.author.name}</Text>
                  <Text style={styles.authorRole}>{post.author.role}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.followBtn}>
                <Text style={styles.followText}>Follow</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.authorStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{post.author.followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>24</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
            </View>
          </Card>

          {/* Post Title & Meta */}
          <Card style={styles.postCard}>
            <Text style={styles.postTitle}>{post.title}</Text>
            <View style={styles.postMeta}>
              <Text style={styles.postDate}>{formatDate(post.timestamp)}</Text>
              <Badge label={post.tag} variant="primary" size="sm" />
            </View>
          </Card>

          {/* Post Content */}
          <Card style={styles.contentCard}>
            <Text style={styles.postContent}>{post.content}</Text>
          </Card>

          {/* Engagement Stats */}
          <Card style={styles.statsCard}>
            <View style={styles.engagementRow}>
              <TouchableOpacity
                style={[
                  styles.engagementItem,
                  liked && styles.engagementItemActive,
                ]}
                onPress={handleLike}
              >
                <Text style={styles.engagementIcon}>
                  {liked ? '❤️' : '🤍'}
                </Text>
                <Text
                  style={[
                    styles.engagementCount,
                    liked && styles.engagementCountActive,
                  ]}
                >
                  {post.likes}
                </Text>
                <Text style={styles.engagementLabel}>Like</Text>
              </TouchableOpacity>

              <View style={styles.engagementDivider} />

              <TouchableOpacity style={styles.engagementItem}>
                <Text style={styles.engagementIcon}>💬</Text>
                <Text style={styles.engagementCount}>{post.comments}</Text>
                <Text style={styles.engagementLabel}>Comment</Text>
              </TouchableOpacity>

              <View style={styles.engagementDivider} />

              <TouchableOpacity style={styles.engagementItem}>
                <Text style={styles.engagementIcon}>📤</Text>
                <Text style={styles.engagementCount}>{post.shares}</Text>
                <Text style={styles.engagementLabel}>Share</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Comments Section */}
          <View style={styles.commentsSection}>
            <Text style={styles.sectionTitle}>Comments ({post.comments})</Text>

            {post.comments_list.map((cmt) => (
              <Card key={cmt.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentAuthor}>
                    <View style={styles.commentAvatar}>
                      <Text style={styles.commentAvatarEmoji}>
                        {cmt.author.avatar}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.commentAuthorName}>
                        {cmt.author.name}
                      </Text>
                      <Text style={styles.commentTime}>{cmt.timestamp}</Text>
                    </View>
                  </View>
                  <Text style={styles.commentLikes}>❤️ {cmt.likes}</Text>
                </View>
                <Text style={styles.commentText}>{cmt.text}</Text>
              </Card>
            ))}
          </View>

          <View style={styles.bottomSpacer} />
        </Animated.View>
      </ScrollView>

      {/* Comment Input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.commentInputContainer}
      >
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            placeholderTextColor="#9ca3af"
            value={comment}
            onChangeText={setComment}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              !comment.trim() && styles.sendBtnDisabled,
            ]}
            onPress={handleAddComment}
            disabled={!comment.trim()}
          >
            <Text style={styles.sendIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#1f2937',
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  headerSpace: {
    width: 40,
  },
  content: {
    padding: 12,
  },
  authorCard: {
    marginBottom: 12,
    padding: 16,
  },
  authorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 28,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  authorRole: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  followBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#4f46e5',
    borderRadius: 8,
  },
  followText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  authorStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  divider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  postCard: {
    marginBottom: 12,
    padding: 16,
  },
  postTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  contentCard: {
    marginBottom: 12,
    padding: 16,
  },
  postContent: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  statsCard: {
    marginBottom: 12,
    padding: 0,
    overflow: 'hidden',
  },
  engagementRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  engagementItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  engagementItemActive: {
    backgroundColor: '#fef2f2',
  },
  engagementIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  engagementCount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
  },
  engagementCountActive: {
    color: '#ef4444',
  },
  engagementLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  engagementDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
  },
  commentsSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  commentCard: {
    marginBottom: 10,
    padding: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  commentAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentAvatarEmoji: {
    fontSize: 20,
  },
  commentAuthorName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
  },
  commentTime: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  commentLikes: {
    fontSize: 12,
    color: '#6b7280',
  },
  commentText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
    marginLeft: 44,
  },
  bottomSpacer: {
    height: 80,
  },
  commentInputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
    padding: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#d1d5db',
  },
  sendIcon: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '700',
  },
});
