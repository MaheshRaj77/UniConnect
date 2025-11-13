import { Badge, Card } from '@/components/UI';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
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

  return {
    isTablet,
    isLargeTablet,
    horizontalPadding,
    cardRadius: isTablet ? 16 : 12,
  };
};

// Mock search results
const MOCK_RESULTS = [
  {
    id: '1',
    author: 'Sarah Johnson',
    avatar: '👩‍🎓',
    title: 'Study Tips for Midterms',
    excerpt: 'Just finished preparing for midterms! Here are my top 5 study...',
    tag: 'Study Tips',
    timestamp: '2 hours ago',
  },
  {
    id: '2',
    author: 'Alex Chen',
    avatar: '👨‍💼',
    title: 'Internship Experience Sharing',
    excerpt: 'My internship journey at a Fortune 500 company was incredible...',
    tag: 'Career',
    timestamp: '4 hours ago',
  },
  {
    id: '3',
    author: 'Emma Williams',
    avatar: '👩‍🔬',
    title: 'Research Project Breakthrough',
    excerpt: 'Excited to share that our research on sustainable agriculture...',
    tag: 'Research',
    timestamp: '6 hours ago',
  },
  {
    id: '4',
    author: 'Michael Park',
    avatar: '👨‍🎨',
    title: 'Campus Art Exhibition',
    excerpt: 'Our new art gallery exhibition opens this Friday! Come by...',
    tag: 'Events',
    timestamp: '8 hours ago',
  },
];

const SEARCH_FILTERS = [
  { id: 'all', label: '🔍 All', icon: '🔍' },
  { id: 'posts', label: '📝 Posts', icon: '📝' },
  { id: 'people', label: '👥 People', icon: '👥' },
  { id: 'tags', label: '🏷️ Tags', icon: '🏷️' },
];

const TRENDING_TOPICS = [
  { id: '1', tag: 'Study Tips', count: '1.2K posts' },
  { id: '2', tag: 'Career', count: '892 posts' },
  { id: '3', tag: 'Research', count: '456 posts' },
  { id: '4', tag: 'Events', count: '234 posts' },
  { id: '5', tag: 'Wellness', count: '567 posts' },
  { id: '6', tag: 'Tech', count: '891 posts' },
];

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const responsive = getResponsiveSize(width);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (query.trim().length > 0) {
      setSearching(true);
      // Simulate search delay
      setTimeout(() => {
        // Filter mock results based on query
        const filtered = MOCK_RESULTS.filter(
          (item) =>
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.excerpt.toLowerCase().includes(query.toLowerCase())
        );
        setResults(filtered);
        setSearching(false);
      }, 500);
    } else {
      setResults([]);
    }
  };

  const renderSearchResult = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => router.push(`/_post/${item.id}` as any)}
    >
      <View style={styles.resultContent}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultAvatar}>{item.avatar}</Text>
          <View style={styles.resultInfo}>
            <Text style={styles.resultAuthor}>{item.author}</Text>
            <Text style={styles.resultTime}>{item.timestamp}</Text>
          </View>
        </View>
        <Text style={styles.resultTitle}>{item.title}</Text>
        <Text style={styles.resultExcerpt} numberOfLines={2}>
          {item.excerpt}
        </Text>
        <View style={styles.resultTags}>
          <Badge label={item.tag} variant="primary" size="sm" />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderTrendingTag = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.trendingTag}
      onPress={() => handleSearch(item.tag)}
    >
      <Text style={styles.trendingTagName}>{item.tag}</Text>
      <Text style={styles.trendingTagCount}>{item.count}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingHorizontal: responsive.horizontalPadding }]}>
      <Animated.View style={{ opacity: fadeAnim }}>
        {/* Header with Search */}
        <View style={[styles.header, { marginHorizontal: -responsive.horizontalPadding, paddingHorizontal: responsive.horizontalPadding }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={[styles.searchBox, { borderRadius: responsive.cardRadius }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search posts, people, tags..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={handleSearch}
              returnKeyType="search"
            />
            {searchQuery && (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filter Chips */}
        <View style={styles.filterContainer}>
          {SEARCH_FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                activeFilter === filter.id && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(filter.id)}
            >
              <Text style={styles.filterIcon}>{filter.icon}</Text>
              <Text
                style={[
                  styles.filterLabel,
                  activeFilter === filter.id && styles.filterLabelActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        {searchQuery ? (
          <FlatList
            data={results}
            renderItem={renderSearchResult}
            keyExtractor={(item) => item.id}
            scrollEnabled={true}
            contentContainerStyle={styles.resultsContainer}
            ListEmptyComponent={
              searching ? (
                <View style={styles.loadingState}>
                  <Text style={styles.loadingText}>Searching...</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>🔎</Text>
                  <Text style={styles.emptyTitle}>No Results Found</Text>
                  <Text style={styles.emptySubtitle}>
                    Try searching for different keywords
                  </Text>
                </View>
              )
            }
          />
        ) : (
          <FlatList
            data={[{ type: 'trending' }]}
            renderItem={() => (
              <View style={styles.trendingContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>🔥 Trending Topics</Text>
                  <TouchableOpacity>
                    <Text style={styles.seeAllLink}>See All</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.tagsGrid}>
                  {TRENDING_TOPICS.map((tag) => (
                    <View key={tag.id} style={styles.tagColumnWrapper}>
                      {renderTrendingTag({ item: tag })}
                    </View>
                  ))}
                </View>

                {/* Search Tips */}
                <View style={styles.tipsSection}>
                  <Text style={styles.sectionTitle}>💡 Search Tips</Text>
                  <Card style={styles.tipItem}>
                    <Text style={styles.tipTitle}>Use Keywords</Text>
                    <Text style={styles.tipDesc}>
                      Search for specific topics or concepts
                    </Text>
                  </Card>
                  <Card style={styles.tipItem}>
                    <Text style={styles.tipTitle}>Filter by Type</Text>
                    <Text style={styles.tipDesc}>
                      Use filter chips to narrow down results
                    </Text>
                  </Card>
                  <Card style={styles.tipItem}>
                    <Text style={styles.tipTitle}>Browse Tags</Text>
                    <Text style={styles.tipDesc}>
                      Click on trending topics to explore
                    </Text>
                  </Card>
                </View>
              </View>
            )}
            scrollEnabled={true}
            keyExtractor={() => 'trending'}
          />
        )}
      </Animated.View>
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
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 12,
    backgroundColor: 'transparent',
    gap: 12,
    borderBottomWidth: 0,
    marginBottom: 12,
  },
  backIcon: {
    fontSize: 24,
    color: '#1f2937',
    fontWeight: '700',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
    paddingVertical: 4,
  },
  clearIcon: {
    fontSize: 16,
    color: '#9ca3af',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: '#f0f4ff',
    borderColor: '#4f46e5',
  },
  filterIcon: {
    fontSize: 14,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterLabelActive: {
    color: '#4f46e5',
  },
  resultsContainer: {
    padding: 12,
    paddingBottom: 100,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  resultContent: {
    gap: 8,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultAvatar: {
    fontSize: 28,
  },
  resultInfo: {
    flex: 1,
  },
  resultAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
  },
  resultTime: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 2,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
  },
  resultExcerpt: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  resultTags: {
    flexDirection: 'row',
    gap: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  trendingContainer: {
    padding: 12,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  seeAllLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4f46e5',
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  tagColumnWrapper: {
    width: '48%',
  },
  trendingTag: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  trendingTagName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
  },
  trendingTagCount: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  tipsSection: {
    marginTop: 24,
    marginBottom: 80,
  },
  tipItem: {
    marginBottom: 10,
    padding: 12,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  tipDesc: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
});
