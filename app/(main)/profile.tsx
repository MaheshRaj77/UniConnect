import { Card } from '@/components/UI';
import { deletePost, getUserPosts, getUserProfile, updatePost, updateUserProfile } from '@/lib/database';
import { useAuthStore } from '@/store/authStore';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    FlatList,
    Image,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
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
    verticalPadding: isTablet ? 16 : 12,
  };
};

export default function ProfileScreen() {
  const router = useRouter();
  const { logout, user: authUser } = useAuthStore();
  const [profileUser, setProfileUser] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});
  const [editPostModalVisible, setEditPostModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [editPostFormData, setEditPostFormData] = useState({ title: '', content: '' });
  const [editPostImage, setEditPostImage] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'posts' | 'activity'>('posts');
  const [menuOpenPostId, setMenuOpenPostId] = useState<string | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const responsive = getResponsiveSize(width);

  // Load user profile and posts
  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [authUser?.id])
  );

  const loadUserData = async () => {
    if (!authUser?.id) return;

    try {
      setLoading(true);
      
      // Load user profile
      const { user: userData, error: userError } = await getUserProfile(authUser.id);
      if (userError || !userData) {
        console.error('Error loading user profile:', userError);
        Alert.alert(
          'Session Error',
          'Unable to load your profile. Please login again.',
          [
            {
              text: 'Login',
              onPress: async () => {
                await logout();
                router.replace('/(auth)/onboarding');
              },
            },
          ]
        );
        return;
      }

      setProfileUser(userData);
      setEditFormData({
        username: userData.username || '',
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        bio: userData.bio || '',
        avatar_url: userData.avatar_url || '👤',
      });

      // Load user's posts
      const { posts: postsData, error: postsError } = await getUserPosts(authUser.id);
      if (postsError) {
        console.error('Error loading posts:', postsError);
      }
      setUserPosts(postsData || []);
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert(
        'Error',
        'An unexpected error occurred. Please login again.',
        [
          {
            text: 'Login',
            onPress: async () => {
              await logout();
              router.replace('/(auth)/onboarding');
            },
          },
        ]
      );
    } finally {
      setLoading(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  };

  // Determine role badge color
  const getRoleBadgeColor = () => {
    if (authUser?.role === 'super_admin') return '#dc2626';
    if (authUser?.role === 'admin') return '#2563eb';
    return '#64748b';
  };

  // Determine role display text
  const getRoleDisplayText = (): string => {
    if (authUser?.role === 'super_admin') return '👑 Super Admin';
    if (authUser?.role === 'admin') return '📝 Admin';
    return '🎓 Student';
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              await logout();
              router.replace('/(auth)/onboarding');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleEditProfile = async () => {
    try {
      const { error } = await updateUserProfile(authUser!.id, editFormData);
      if (error) {
        Alert.alert('Error', 'Failed to update profile');
        return;
      }

      Alert.alert('Success', 'Profile updated successfully');
      setEditModalVisible(false);
      loadUserData();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'An error occurred');
    }
  };

  const handleDeletePost = (postId: string) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              const { error } = await deletePost(postId);
              if (error) {
                Alert.alert('Error', 'Failed to delete post');
                return;
              }
              Alert.alert('Success', 'Post deleted successfully');
              loadUserData();
              setMenuOpenPostId(null);
            } catch (error: unknown) {
              console.error('Delete post error:', error);
              Alert.alert('Error', 'An error occurred while deleting the post');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleEditPostOpen = (post: any) => {
    setEditingPost(post);
    setEditPostFormData({
      title: post.title || '',
      content: post.content || '',
    });
    setEditPostImage(post.image_url || null);
    setEditPostModalVisible(true);
    setMenuOpenPostId(null);
  };

  const handleEditPostSave = async () => {
    if (!editingPost) return;

    try {
      const updates: any = {
        title: editPostFormData.title,
        content: editPostFormData.content,
      };

      // Include image if it was changed
      if (editPostImage && editPostImage !== editingPost.image_url) {
        updates.image_url = editPostImage;
      }

      const { error } = await updatePost(editingPost.id, updates);
      if (error) {
        Alert.alert('Error', 'Failed to update post');
        return;
      }
      Alert.alert('Success', 'Post updated successfully');
      setEditPostModalVisible(false);
      setEditingPost(null);
      setEditPostImage(null);
      loadUserData();
    } catch (error: unknown) {
      console.error('Edit post error:', error);
      Alert.alert('Error', 'An error occurred while updating the post');
    }
  };

  const handlePickImageForEditPost = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        // Convert to base64
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const reader = new FileReader();
        
        reader.onload = async () => {
          const base64 = reader.result as string;
          setEditPostImage(base64);
        };
        
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const renderPostItem = ({ item }: { item: any }) => (
    <Card style={styles.postItem}>
      <View style={styles.postHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.postTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.postTime}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setMenuOpenPostId(menuOpenPostId === item.id ? null : item.id)}
          style={styles.postMenuBtn}
        >
          <Text style={styles.postMenuIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.postExcerpt} numberOfLines={3}>
        {item.content}
      </Text>

      <View style={styles.postStats}>
        <Text style={styles.postLikes}>❤️ {item.like_count || 0}</Text>
      </View>

      {/* Menu Options */}
      {menuOpenPostId === item.id && (
        <View style={styles.postMenu}>
          <TouchableOpacity
            style={styles.menuOption}
            onPress={() => handleEditPostOpen(item)}
          >
            <Text style={styles.menuOptionIcon}>✏️</Text>
            <Text style={styles.menuOptionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuOption, styles.menuOptionDanger]}
            onPress={() => {
              handleDeletePost(item.id);
              setMenuOpenPostId(null);
            }}
          >
            <Text style={styles.menuOptionIcon}>🗑️</Text>
            <Text style={[styles.menuOptionText, styles.menuOptionTextDanger]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </Card>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }]}>
      <View style={{ paddingHorizontal: responsive.horizontalPadding, paddingTop: 12, paddingBottom: responsive.verticalPadding, flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity
          onPress={() => setEditModalVisible(true)}
          style={styles.editBtn}
        >
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={[{ opacity: fadeAnim }]}>
          {/* Logged In User Details */}
          {authUser && (
            <Card style={[styles.userDetailsCard, { borderRadius: responsive.cardRadius, marginBottom: 16 }]}>
              <View style={styles.userDetailsContent}>
                <View style={styles.userDetailsHeader}>
                  <View>
                    <Text style={styles.userDetailsLabel}>Logged In As</Text>
                    <Text style={styles.userDetailsEmail}>{authUser.email}</Text>
                  </View>
                  <View style={styles.roleBadgeContainer}>
                    <View style={[
                      styles.roleBadge,
                      { backgroundColor: getRoleBadgeColor() }
                    ]}>
                      <Text style={styles.roleBadgeText}>
                        {getRoleDisplayText()}
                      </Text>
                    </View>
                  </View>
                </View>
                {authUser.role !== 'student' && (
                  <Text style={styles.userDetailsPermission}>
                    {authUser.role === 'super_admin' ? '✅ Full system access' : '✅ Can create & manage posts'}
                  </Text>
                )}
              </View>
            </Card>
          )}

          {/* Profile Card */}
          {profileUser && (
            <Card style={[styles.profileCard, { borderRadius: responsive.cardRadius }]}>
              {/* Avatar & Stats */}
              <View style={styles.avatarSection}>
                <View style={styles.avatarContainer}>
                  <Text style={styles.avatar}>{editFormData.avatar_url || '👤'}</Text>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>{profileUser.post_count || 0}</Text>
                    <Text style={styles.statLabel}>Posts</Text>
                  </View>
                </View>
              </View>

              {/* User Info */}
              <View style={styles.userInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.userName}>
                    {`${profileUser.first_name || ''} ${profileUser.last_name || ''}`.trim() || profileUser.username || 'User'}
                  </Text>
                </View>
                <Text style={styles.userRole}>{getRoleDisplayText()}</Text>
                {profileUser.bio && (
                  <Text style={styles.userBio}>{profileUser.bio}</Text>
                )}
                <Text style={styles.joinDate}>
                  Joined {new Date(profileUser.created_at).toLocaleDateString()}
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.logoutBtn}
                  onPress={handleLogout}
                >
                  <Text style={styles.logoutBtnIcon}>🚪</Text>
                  <Text style={styles.logoutBtnText}>Logout</Text>
                </TouchableOpacity>
              </View>
            </Card>
          )}

          {/* Tabs */}
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tab,
                selectedTab === 'posts' && styles.tabActive,
              ]}
              onPress={() => setSelectedTab('posts')}
            >
              <Text style={styles.tabIcon}>📝</Text>
              <Text
                style={[
                  styles.tabLabel,
                  selectedTab === 'posts' && styles.tabLabelActive,
                ]}
              >
                Posts ({userPosts.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                selectedTab === 'activity' && styles.tabActive,
              ]}
              onPress={() => setSelectedTab('activity')}
            >
              <Text style={styles.tabIcon}>⭐</Text>
              <Text
                style={[
                  styles.tabLabel,
                  selectedTab === 'activity' && styles.tabLabelActive,
                ]}
              >
                Activity
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {selectedTab === 'posts' ? (
            <View style={styles.contentSection}>
              {userPosts.length > 0 ? (
                <FlatList
                  data={userPosts}
                  renderItem={renderPostItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  contentContainerStyle={styles.postsList}
                />
              ) : (
                <Card style={styles.emptyCard}>
                  <Text style={styles.emptyIcon}>📝</Text>
                  <Text style={styles.emptyText}>No posts yet</Text>
                  <Text style={styles.emptyDesc}>Start by creating your first post!</Text>
                </Card>
              )}
            </View>
          ) : (
            <View style={styles.contentSection}>
              <Text style={styles.contentTitle}>Activity</Text>
              <Card style={styles.activityCard}>
                <Text style={styles.activityIcon}>✅</Text>
                <Text style={styles.activityTitle}>Profile Complete</Text>
                <Text style={styles.activityDesc}>Your profile is all set up</Text>
                <Text style={styles.activityTime}>Now</Text>
              </Card>
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </Animated.View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <SafeAreaView style={[styles.container, { paddingHorizontal: responsive.horizontalPadding }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView>
            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Avatar Emoji</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. 👨‍🎓"
                  maxLength={2}
                  value={editFormData.avatar_url}
                  onChangeText={(text) => setEditFormData({ ...editFormData, avatar_url: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>First Name</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="First Name"
                  value={editFormData.first_name}
                  onChangeText={(text) => setEditFormData({ ...editFormData, first_name: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Last Name</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Last Name"
                  value={editFormData.last_name}
                  onChangeText={(text) => setEditFormData({ ...editFormData, last_name: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Username</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Username"
                  value={editFormData.username}
                  onChangeText={(text) => setEditFormData({ ...editFormData, username: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Bio</Text>
                <TextInput
                  style={[styles.formInput, styles.bioInput]}
                  placeholder="Tell us about yourself"
                  multiline
                  numberOfLines={4}
                  value={editFormData.bio}
                  onChangeText={(text) => setEditFormData({ ...editFormData, bio: text })}
                />
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleEditProfile}
              >
                <Text style={styles.submitBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Edit Post Modal */}
      <Modal
        visible={editPostModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setEditPostModalVisible(false)}
      >
        <SafeAreaView style={[styles.container, { paddingHorizontal: responsive.horizontalPadding }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setEditPostModalVisible(false)}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Post</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView>
            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Title</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Post title"
                  value={editPostFormData.title}
                  onChangeText={(text) => setEditPostFormData({ ...editPostFormData, title: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Content</Text>
                <TextInput
                  style={[styles.formInput, styles.bioInput]}
                  placeholder="Post content"
                  multiline
                  numberOfLines={6}
                  value={editPostFormData.content}
                  onChangeText={(text) => setEditPostFormData({ ...editPostFormData, content: text })}
                />
              </View>

              {/* Image Section */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Post Image</Text>
                
                {editPostImage && (
                  <View style={styles.imagePreview}>
                    <Image
                      source={{ uri: editPostImage }}
                      style={styles.previewImage}
                      resizeMode="cover"
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.imagePicker, !editPostImage && styles.imagePickerEmpty]}
                  onPress={handlePickImageForEditPost}
                >
                  <Text style={styles.imagePickerIcon}>{editPostImage ? '🔄' : '📷'}</Text>
                  <Text style={styles.imagePickerText}>
                    {editPostImage ? 'Change Image' : 'Add Image'}
                  </Text>
                </TouchableOpacity>

                {editPostImage && (
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => setEditPostImage(null)}
                  >
                    <Text style={styles.removeImageText}>Remove Image</Text>
                  </TouchableOpacity>
                )}
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleEditPostSave}
              >
                <Text style={styles.submitBtnText}>Save Post</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  editBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    fontSize: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 16,
  },
  userDetailsCard: {
    backgroundColor: '#fff',
    padding: 16,
  },
  userDetailsContent: {
    gap: 12,
  },
  userDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userDetailsLabel: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '600',
    marginBottom: 4,
  },
  userDetailsEmail: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  roleBadgeContainer: {
    marginLeft: 8,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  roleBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  userDetailsPermission: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 16,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    fontSize: 40,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  userInfo: {
    marginBottom: 16,
  },
  nameRow: {
    marginBottom: 8,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  userRole: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
    marginBottom: 8,
  },
  userBio: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  joinDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  logoutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fee2e2',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  logoutBtnIcon: {
    fontSize: 16,
  },
  logoutBtnText: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 13,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#4f46e5',
  },
  tabIcon: {
    fontSize: 16,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  tabLabelActive: {
    color: '#4f46e5',
  },
  contentSection: {
    marginBottom: 16,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  postsList: {
    gap: 12,
  },
  postItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  postTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  postTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  postMenuBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  postMenuIcon: {
    fontSize: 16,
    color: '#6b7280',
  },
  postExcerpt: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  postStats: {
    flexDirection: 'row',
    gap: 16,
  },
  postLikes: {
    fontSize: 12,
    color: '#4f46e5',
    fontWeight: '600',
  },
  postMenu: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  menuOptionIcon: {
    fontSize: 16,
  },
  menuOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4f46e5',
  },
  menuOptionDanger: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
  menuOptionTextDanger: {
    color: '#dc2626',
  },
  emptyCard: {
    backgroundColor: '#fff',
    padding: 32,
    alignItems: 'center',
    borderRadius: 12,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#6b7280',
  },
  activityCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  activityIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  activityDesc: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  form: {
    gap: 16,
    paddingBottom: 32,
  },
  formGroup: {
    gap: 6,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
  },
  formInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  bioInput: {
    paddingVertical: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#f0f0f0',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imagePicker: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  imagePickerEmpty: {
    borderColor: '#4f46e5',
    borderStyle: 'dashed',
    backgroundColor: '#f8f7ff',
  },
  imagePickerIcon: {
    fontSize: 32,
  },
  imagePickerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
  },
  removeImageBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
  },
  removeImageText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dc2626',
  },
  bottomSpacer: {
    height: 24,
  },
});
