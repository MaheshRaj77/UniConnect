import { Badge, Card } from '@/components/UI';
import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  FlatList,
  RefreshControl,
  SafeAreaView,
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

// Mock forum threads data
const MOCK_FORUM_THREADS = [
  {
    id: '1',
    title: 'Best Resources for Learning React Native',
    author: 'Sarah Johnson',
    avatar: '👩‍🎓',
    excerpt: 'I am looking for comprehensive resources to master React Native. Any recommendations?',
    replies: 12,
    views: 342,
    likes: 28,
    category: 'Development',
    timestamp: '2 hours ago',
    pinned: true,
  },
  {
    id: '2',
    title: 'Study Group for Algorithms',
    author: 'Alex Chen',
    avatar: '👨‍💼',
    excerpt: 'Starting a study group for competitive programming and data structure problems...',
    replies: 8,
    views: 156,
    likes: 15,
    category: 'Study Group',
    timestamp: '4 hours ago',
    pinned: false,
  },
  {
    id: '3',
    title: 'Campus Events This Week',
    author: 'Emma Williams',
    avatar: '👩‍🔬',
    excerpt: 'There are several exciting events happening on campus this week...',
    replies: 24,
    views: 589,
    likes: 67,
    category: 'Events',
    timestamp: '6 hours ago',
    pinned: false,
  },
  {
    id: '4',
    title: 'Internship Experiences & Tips',
    author: 'Michael Park',
    avatar: '👨‍🎨',
    excerpt: 'Share your internship experiences and tips for landing a great internship position...',
    replies: 19,
    views: 423,
    likes: 34,
    category: 'Career',
    timestamp: '8 hours ago',
    pinned: false,
  },
  {
    id: '5',
    title: 'Mental Health Resources & Support',
    author: 'Lisa Martinez',
    avatar: '👩‍⚕️',
    excerpt: 'Important resources and support for mental health and wellness on campus...',
    replies: 31,
    views: 712,
    likes: 89,
    category: 'Wellness',
    timestamp: '10 hours ago',
    pinned: false,
  },
];

const FORUM_CATEGORIES = [
  { id: 'all', label: '📌 All' },
  { id: 'development', label: '💻 Development' },
  { id: 'study-group', label: '📚 Study Group' },
  { id: 'events', label: '🎉 Events' },
  { id: 'career', label: '💼 Career' },
];

export default function ForumScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const responsive = getResponsiveSize(width);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  const renderThreadCard = ({ item: thread }: { item: typeof MOCK_FORUM_THREADS[0] }) => (
    <TouchableOpacity activeOpacity={0.7}>
      <Card style={styles.threadCard}>
        {/* Pinned badge */}
        {thread.pinned && (
          <View style={styles.pinnedBadge}>
            <Text style={styles.pinnedIcon}>📌</Text>
            <Text style={styles.pinnedText}>Pinned</Text>
          </View>
        )}

        {/* Thread header */}
        <View style={styles.threadHeader}>
          <View style={styles.authorInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>{thread.avatar}</Text>
            </View>
            <View style={styles.authorDetails}>
              <Text style={styles.authorName}>{thread.author}</Text>
              <Text style={styles.timestamp}>{thread.timestamp}</Text>
            </View>
          </View>
          <Badge label={thread.category} variant="primary" size="sm" />
        </View>

        {/* Thread content */}
        <View style={styles.contentSection}>
          <Text style={styles.threadTitle}>{thread.title}</Text>
          <Text style={styles.threadExcerpt} numberOfLines={2}>
            {thread.excerpt}
          </Text>
        </View>

        {/* Thread stats */}
        <View style={styles.threadStats}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>💬</Text>
            <Text style={styles.statText}>{thread.replies} replies</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>👁️</Text>
            <Text style={styles.statText}>{thread.views} views</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>❤️</Text>
            <Text style={styles.statText}>{thread.likes} likes</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={MOCK_FORUM_THREADS}
        renderItem={renderThreadCard}
        keyExtractor={(item) => item.id}
        scrollIndicatorInsets={{ right: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.feedContainer, { paddingBottom: 100 }]}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: responsive.horizontalPadding }}>
            {/* Header */}
            <View style={[styles.header, { marginBottom: responsive.verticalPadding }]}>
              <View>
                <Text style={[styles.greeting, { fontSize: responsive.headerFontSize }]}>
                  Forum 💬
                </Text>
                <Text style={styles.subGreeting}>Join discussions with your peers</Text>
              </View>
              <TouchableOpacity style={styles.createBtn}>
                <Text style={styles.createBtnIcon}>✏️</Text>
              </TouchableOpacity>
            </View>

            {/* Category filter */}
            <FlatList
              data={FORUM_CATEGORIES}
              renderItem={({ item: category }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryTag,
                    activeCategory === category.id && styles.categoryTagActive,
                  ]}
                  onPress={() => setActiveCategory(category.id)}
                >
                  <Text
                    style={[
                      styles.categoryTagText,
                      activeCategory === category.id && styles.categoryTagTextActive,
                    ]}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryContainer}
              scrollIndicatorInsets={{ right: 1 }}
              nestedScrollEnabled={true}
            />
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4f46e5"
          />
        }
      />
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
    paddingHorizontal: 0,
    paddingVertical: 12,
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  createBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  createBtnIcon: {
    fontSize: 20,
  },
  categoryContainer: {
    paddingHorizontal: 0,
    paddingVertical: 12,
    gap: 8,
  },
  categoryTag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
  },
  categoryTagActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  categoryTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  categoryTagTextActive: {
    color: '#fff',
  },
  feedContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
    paddingBottom: 20,
  },
  threadCard: {
    marginBottom: 4,
    marginHorizontal: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#fef3c7',
    borderRadius: 6,
    alignSelf: 'flex-start',
    gap: 4,
  },
  pinnedIcon: {
    fontSize: 12,
  },
  pinnedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400e',
  },
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 20,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  contentSection: {
    marginBottom: 12,
  },
  threadTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 6,
  },
  threadExcerpt: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    fontWeight: '400',
  },
  threadStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 14,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
});
