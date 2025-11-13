import { Card, ProgressBar } from '@/components/UI';
import { createPost } from '@/lib/database';
import { useAuthStore } from '@/store/authStore';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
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

// Aspect ratio options
const ASPECT_RATIOS = [
  { id: '1:1', label: 'Square (1:1)', value: [1, 1] },
  { id: '4:3', label: 'Standard (4:3)', value: [4, 3] },
  { id: '16:9', label: 'Widescreen (16:9)', value: [16, 9] },
  { id: '9:16', label: 'Portrait (9:16)', value: [9, 16] },
];

export default function CreatePostScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [postType, setPostType] = useState<'text' | 'announcement'>('text');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<[number, number]>([16, 9]);
  const responsive = getResponsiveSize(width);

  const MAX_TITLE_LENGTH = 100;
  const MAX_CONTENT_LENGTH = 5000;

  const titleProgress = title.length / MAX_TITLE_LENGTH;
  const contentProgress = content.length / MAX_CONTENT_LENGTH;

  const isFormValid = title.trim().length > 0 && content.trim().length > 10;

  // Check if user is authenticated and has permission to create posts
  useEffect(() => {
    if (!user) {
      Alert.alert('Authentication Required', 'You must be logged in to create a post.');
      router.back();
      return;
    }

    // Check if user is admin or super_admin
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      Alert.alert(
        'Permission Denied',
        'Only administrators can create posts. Your current role is: ' + (user.role || 'user')
      );
      router.back();
    }
  }, [user, router]);

  const handlePublish = async () => {
    if (!isFormValid || !user) return;

    // Extra safety check for admin role
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      Alert.alert(
        'Permission Denied',
        'Only administrators can create posts. Your current role is: ' + (user.role || 'user')
      );
      return;
    }

    setLoading(true);
    try {
      // Create post in database
      const { error } = await createPost(
        user.id,
        title.trim(),
        imageUrl || '',
        content.trim()
      );

      if (error) {
        // Parse error message to provide specific feedback
        let errorMessage: string;
        
        if (error.includes('permission') || error.includes('role') || error.includes('admin')) {
          errorMessage = 'Only administrators can create posts';
        } else if (error.includes('auth') || error.includes('unauthorized')) {
          errorMessage = 'Authentication failed. Please try logging in again';
        } else if (error.includes('title') || error.includes('content')) {
          errorMessage = 'Please fill in all required fields';
        } else {
          errorMessage = error;
        }
        
        Alert.alert('Error', errorMessage);
        setLoading(false);
        return;
      }

      // Success - show confirmation and navigate back
      Alert.alert('Success', 'Post published successfully!');
      router.back();
    } catch (err: any) {
      Alert.alert('Error', 'An unexpected error occurred: ' + err.message);
      setLoading(false);
    }
  };

  const handleSelectImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: selectedAspectRatio,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setUploadingImage(true);
        try {
          // Read image file and convert to base64
          const fileContent = await FileSystem.readAsStringAsync(
            result.assets[0].uri,
            { encoding: 'base64' }
          );
          
          // Create base64 data URL
          const base64String = `data:image/jpeg;base64,${fileContent}`;
          setImageUrl(base64String);
        } catch (error: any) {
          Alert.alert('Error', 'Failed to process image: ' + error.message);
        } finally {
          setUploadingImage(false);
        }
      }
    } catch (err: any) {
      setUploadingImage(false);
      Alert.alert('Error', 'Failed to select image: ' + err.message);
    }
  };

  const postTypeOptions = [
    { id: 'text', label: 'Post', icon: '📝' },
    { id: 'announcement', label: 'Announcement', icon: '📢' },
  ];

  return (
    <SafeAreaView style={[styles.container, { paddingHorizontal: responsive.horizontalPadding }]}>
      {/* Header */}
      <View style={[styles.header, { marginHorizontal: -responsive.horizontalPadding, paddingHorizontal: responsive.horizontalPadding }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Post</Text>
        <TouchableOpacity
          style={[
            styles.headerBtn,
            !isFormValid && styles.headerBtnDisabled,
          ]}
          onPress={handlePublish}
          disabled={!isFormValid || loading}
        >
          <Text
            style={[
              styles.headerBtnText,
              !isFormValid && styles.headerBtnTextDisabled,
            ]}
          >
            {loading ? '...' : 'Publish'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={[styles.content, { marginHorizontal: -responsive.horizontalPadding, paddingHorizontal: responsive.horizontalPadding }]} showsVerticalScrollIndicator={false}>
        {/* Post Type Selector */}
        <Card style={styles.section}>
          <Text style={styles.sectionLabel}>Post Type</Text>
          <View style={styles.typeSelector}>
            {postTypeOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.typeOption,
                  postType === option.id && styles.typeOptionActive,
                ]}
                onPress={() => setPostType(option.id as any)}
              >
                <Text style={styles.typeIcon}>{option.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    postType === option.id && styles.typeLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Title Input */}
        <Card style={styles.section}>
          <View style={styles.inputHeader}>
            <Text style={styles.sectionLabel}>Title</Text>
            <Text style={styles.charCount}>
              {title.length}/{MAX_TITLE_LENGTH}
            </Text>
          </View>
          <TextInput
            style={styles.titleInput}
            placeholder="What's the title of your post?"
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={(text) =>
              text.length <= MAX_TITLE_LENGTH && setTitle(text)
            }
            maxLength={MAX_TITLE_LENGTH}
            multiline
            editable={!loading}
          />
          <ProgressBar
            value={titleProgress}
            maxValue={1}
            color={titleProgress > 0.9 ? '#f59e0b' : '#4f46e5'}
            height={3}
          />
        </Card>

        {/* Content Input */}
        <Card style={styles.section}>
          <View style={styles.inputHeader}>
            <Text style={styles.sectionLabel}>Content</Text>
            <Text style={styles.charCount}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </Text>
          </View>
          <TextInput
            style={styles.contentInput}
            placeholder="Share your thoughts, experiences, or announcements with the community..."
            placeholderTextColor="#9ca3af"
            value={content}
            onChangeText={(text) =>
              text.length <= MAX_CONTENT_LENGTH && setContent(text)
            }
            maxLength={MAX_CONTENT_LENGTH}
            multiline
            editable={!loading}
            textAlignVertical="top"
          />
          {(() => {
            let progressColor = '#4f46e5';
            if (contentProgress > 0.9) {
              progressColor = '#f59e0b';
            } else if (contentProgress > 0.7) {
              progressColor = '#eab308';
            }
            return (
              <ProgressBar
                value={contentProgress}
                maxValue={1}
                color={progressColor}
                height={3}
              />
            );
          })()}
          <Text style={styles.helperText}>
            Minimum 10 characters required
          </Text>
        </Card>

        {/* Image Upload */}
        <Card style={styles.section}>
          <Text style={styles.sectionLabel}>Add Image (Optional)</Text>
          
          {/* Aspect Ratio Selector */}
          <View style={styles.aspectRatioContainer}>
            <Text style={styles.aspectRatioLabel}>Image Ratio:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.aspectRatioScroll}
            >
              {ASPECT_RATIOS.map((ratio) => (
                <TouchableOpacity
                  key={ratio.id}
                  style={[
                    styles.aspectRatioBtn,
                    selectedAspectRatio[0] === ratio.value[0] &&
                      selectedAspectRatio[1] === ratio.value[1] &&
                      styles.aspectRatioBtnActive,
                  ]}
                  onPress={() => setSelectedAspectRatio(ratio.value as [number, number])}
                >
                  <Text
                    style={[
                      styles.aspectRatioBtnText,
                      selectedAspectRatio[0] === ratio.value[0] &&
                        selectedAspectRatio[1] === ratio.value[1] &&
                        styles.aspectRatioBtnTextActive,
                    ]}
                  >
                    {ratio.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {imageUrl ? (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: imageUrl }}
                style={styles.imagePreview}
              />
              <TouchableOpacity
                style={styles.removeImageBtn}
                onPress={() => setImageUrl(null)}
              >
                <Text style={styles.removeImageBtnText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.imageUploadBtn,
                uploadingImage && styles.imageUploadBtnDisabled,
              ]}
              onPress={handleSelectImage}
              disabled={uploadingImage || loading}
            >
              {uploadingImage ? (
                <ActivityIndicator color="#4f46e5" size="small" />
              ) : (
                <>
                  <Text style={styles.uploadIcon}>📷</Text>
                  <Text style={styles.uploadText}>Choose an image</Text>
                  <Text style={styles.uploadSubtext}>JPEG, PNG up to 5MB</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </Card>

        {/* Privacy & Settings */}
        <Card style={styles.section}>
          <Text style={styles.sectionLabel}>Visibility</Text>
          <View style={styles.settingsRow}>
            <View>
              <Text style={styles.settingsTitle}>Public</Text>
              <Text style={styles.settingsDesc}>Everyone can see this post</Text>
            </View>
            <View style={styles.radioButton}>
              <View style={styles.radioButtonInner} />
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.settingsRow}>
            <View>
              <Text style={styles.settingsTitle}>Campus Only</Text>
              <Text style={styles.settingsDesc}>Only university members</Text>
            </View>
            <View style={styles.radioButtonEmpty} />
          </View>
        </Card>

        {/* Tips */}
        <Card style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Tips for Great Posts</Text>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Be respectful and constructive</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Avoid spam and duplicate posts</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Use clear titles for better engagement</Text>
          </View>
          <View style={styles.tipItem}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>Proofread before publishing</Text>
          </View>
        </Card>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Publish Button */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.publishButtonContainer}
      >
        <TouchableOpacity
          style={[
            styles.publishButton,
            !isFormValid && styles.publishButtonDisabled,
          ]}
          onPress={handlePublish}
          disabled={!isFormValid || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Text style={styles.publishIcon}>✓</Text>
              <Text style={styles.publishText}>Publish Post</Text>
            </>
          )}
        </TouchableOpacity>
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
    paddingHorizontal: 0,
    paddingVertical: 14,
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    marginBottom: 16,
  },
  headerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerBtnDisabled: {
    opacity: 0.5,
  },
  headerBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
  },
  headerBtnTextDisabled: {
    color: '#9ca3af',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  section: {
    marginBottom: 12,
    padding: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    gap: 8,
  },
  typeOptionActive: {
    backgroundColor: '#f0f4ff',
    borderColor: '#4f46e5',
  },
  typeIcon: {
    fontSize: 18,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  typeLabelActive: {
    color: '#4f46e5',
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  charCount: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '600',
  },
  titleInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contentInput: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    minHeight: 200,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  helperText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  settingsDesc: {
    fontSize: 12,
    color: '#6b7280',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4f46e5',
  },
  radioButtonEmpty: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  tipsSection: {
    marginBottom: 12,
    padding: 16,
    backgroundColor: '#f0f4ff',
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4f46e5',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  tipBullet: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '700',
  },
  tipText: {
    fontSize: 13,
    color: '#6b7280',
    flex: 1,
    lineHeight: 18,
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  removeImageBtnText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  aspectRatioContainer: {
    marginBottom: 16,
  },
  aspectRatioLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  aspectRatioScroll: {
    flexGrow: 0,
  },
  aspectRatioBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    marginRight: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aspectRatioBtnActive: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  aspectRatioBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  aspectRatioBtnTextActive: {
    color: '#fff',
  },
  imageUploadBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#4f46e5',
    borderRadius: 10,
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f4ff',
  },
  imageUploadBtnDisabled: {
    opacity: 0.6,
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 12,
    color: '#9ca3af',
  },
  bottomSpacer: {
    height: 100,
  },
  publishButtonContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
    padding: 12,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: '#4f46e5',
    borderRadius: 10,
    gap: 8,
  },
  publishButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  publishIcon: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '700',
  },
  publishText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
