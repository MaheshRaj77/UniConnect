import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Post } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onPress: () => void;
  onLike?: () => void;
  onShare?: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onPress,
  onLike,
  onShare,
}) => {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.author}>
          by {post.author?.email || 'Unknown'}
        </Text>
      </View>

      <Image source={{ uri: post.image_url }} style={styles.image} />

      {post.content && (
        <Text style={styles.content} numberOfLines={2}>
          {post.content}
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.date}>
          {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, post.is_liked && styles.likedButton]}
            onPress={onLike}
          >
            <Text style={[styles.buttonText, post.is_liked && styles.likedText]}>
              ❤️ {post.like_count || 0}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={onShare}>
            <Text style={styles.buttonText}>📤 Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  header: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  author: {
    fontSize: 12,
    color: '#666',
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
  },
  content: {
    fontSize: 14,
    color: '#333',
    padding: 12,
    lineHeight: 20,
  },
  footer: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    alignItems: 'center',
  },
  likedButton: {
    backgroundColor: '#FFE5E5',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  likedText: {
    color: '#E91E63',
  },
});
