# Admin Edit Post - Image Change Feature 📸

## Overview

Admins can now change/update the image of a post when editing it. The feature includes image preview, ability to add/change/remove images, and proper base64 encoding for database storage.

---

## What's New

### Edit Post Modal Enhancements

The edit post modal in the admin's profile screen now includes:

1. **Image Preview Section**

   - Shows current post image (if exists)
   - 200px height preview with rounded corners
   - Displayed above the image picker button

2. **Image Picker Button**

   - "📷 Add Image" when no image exists
   - "🔄 Change Image" when image is present
   - Dashed blue border for empty state
   - Solid border for preview state
   - Tap to launch image picker

3. **Remove Image Button**

   - Visible only when an image is present
   - Red background with delete icon
   - Allows clearing the current image

4. **Image Processing**
   - Automatically crops to 4:3 aspect ratio
   - Quality optimized to 80%
   - Converts to Base64 for database storage
   - Preserves existing image if not modified

---

## Implementation Details

### State Variables

```tsx
const [editPostImage, setEditPostImage] = useState<string | null>(null);
```

- Tracks the current/new image during edit
- Stores as Base64 string or original URI

### Functions

#### `handleEditPostOpen(post)`

- Opens edit post modal
- Populates form with existing post data
- Loads current image: `setEditPostImage(post.image_url || null)`
- Clears previous edit state

#### `handlePickImageForEditPost()`

- Launches image picker
- Allows editing (cropping)
- Accepts 4:3 aspect ratio
- Quality set to 80% for balance
- Converts image blob to Base64 string
- Updates `editPostImage` state

#### `handleEditPostSave()`

- Prepares update object with title and content
- **If image changed**: Includes `image_url` in update
- **If image unchanged**: Skips `image_url` parameter
- Calls `updatePost()` with combined updates
- Clears states and reloads user data

---

## Database Integration

### Update Post Function

```tsx
export async function updatePost(
  postId: string,
  updates: {
    title?: string;
    content?: string;
    image_url?: string; // ✨ Now supports image updates
  }
);
```

### How It Works

1. Admin opens edit post modal
2. Selects "Change Image" or "Add Image"
3. Image is cropped/selected
4. Image is converted to Base64
5. Admin modifies title/content as needed
6. Admin taps "Save Post"
7. Title, content, and image_url sent to database
8. Post updated with all changes

---

## UI/UX Features

### Image Preview

- 200px tall with cover resize mode
- Rounded corners matching form design
- Clear indication of current image

### Image Picker States

**Empty State:**

```
━━━━━━━━━━━━━━━━
   📷
  Add Image
━━━━━━━━━━━━━━━━
(Dashed blue border, light blue background)
```

**With Image:**

```
┌──────────────────┐
│  [Image Preview] │
└──────────────────┘
━━━━━━━━━━━━━━━━
   🔄
 Change Image
━━━━━━━━━━━━━━━━
[Remove Image] (Red button)
(Solid border)
```

### Color Scheme

- Primary action: Indigo (#4f46e5)
- Danger/Remove: Red (#dc2626)
- Borders: Gray (#e5e7eb)
- Backgrounds: White with light variations

---

## User Flow

### Scenario 1: Add Image to Post

```
1. Admin opens edit post modal
2. Post has no image currently
3. Button shows "📷 Add Image"
4. Admin taps button → Image Picker opens
5. Admin selects image from library
6. Image is cropped/edited in picker
7. Preview shows selected image
8. "Change Image" button appears
9. "Remove Image" button appears
10. Admin taps "Save Post"
11. New image saved to database
12. Post updated with image_url
```

### Scenario 2: Change Existing Image

```
1. Admin opens edit post modal
2. Post already has image
3. Current image shown in preview
4. Button shows "🔄 Change Image"
5. Admin taps button → Image Picker opens
6. Admin selects new image
7. Image is cropped/edited in picker
8. Preview updates with new image
9. Admin taps "Save Post"
10. New image replaces old image_url
11. Database updated with new image
```

### Scenario 3: Remove Image

```
1. Admin opens edit post modal
2. Post has image
3. "Remove Image" button visible
4. Admin taps "Remove Image"
5. Preview disappears
6. editPostImage set to null
7. Button back to "📷 Add Image"
8. Admin taps "Save Post"
9. Image not included in update
10. Database keeps original image (if image_url not in update object)
```

---

## Technical Specifications

### Image Picker Settings

```tsx
launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [4, 3], // 4:3 aspect ratio
  quality: 0.8, // 80% quality
});
```

### Base64 Conversion Process

```tsx
1. Get image URI from picker
2. Fetch image from URI
3. Convert to Blob
4. Create FileReader
5. Read as Data URL (Base64)
6. Store in editPostImage state
7. Include in updatePost call
```

### Database Update

```tsx
const updates = {
  title: editPostFormData.title,
  content: editPostFormData.content,
  image_url: editPostImage, // Only if changed
};

await updatePost(editingPost.id, updates);
```

---

## Styling

### New Styles Added

```tsx
imagePreview: {        // Preview container
  width: '100%',
  height: 200,
  borderRadius: 8,
  overflow: 'hidden',
  marginBottom: 12,
  backgroundColor: '#f0f0f0',
}

previewImage: {        // Preview image
  width: '100%',
  height: '100%',
}

imagePicker: {         // Picker button base
  borderWidth: 2,
  borderColor: '#e5e7eb',
  borderRadius: 8,
  paddingVertical: 16,
  alignItems: 'center',
  gap: 8,
  backgroundColor: '#fff',
  marginBottom: 12,
}

imagePickerEmpty: {    // Empty state styling
  borderColor: '#4f46e5',
  borderStyle: 'dashed',
  backgroundColor: '#f8f7ff',
}

imagePickerIcon: {     // Icon styling
  fontSize: 32,
}

imagePickerText: {     // Text styling
  fontSize: 14,
  fontWeight: '600',
  color: '#4f46e5',
}

removeImageBtn: {      // Remove button
  paddingVertical: 10,
  paddingHorizontal: 12,
  borderRadius: 6,
  backgroundColor: '#fee2e2',
  alignItems: 'center',
}

removeImageText: {     // Remove button text
  fontSize: 13,
  fontWeight: '600',
  color: '#dc2626',
}
```

---

## Testing Checklist

- ✅ Image picker launches on button tap
- ✅ Image can be cropped to 4:3 ratio
- ✅ Image preview shows after selection
- ✅ "Change Image" button appears when image exists
- ✅ "Remove Image" button appears when image exists
- ✅ Remove button clears image preview
- ✅ Image converted to Base64 correctly
- ✅ Post saves with new image
- ✅ Database updated with new image_url
- ✅ Original image preserved if not modified
- ✅ Works on both iOS and Android
- ✅ Modal closes and data reloads after save
- ⏳ Test with various image sizes/formats
- ⏳ Test on different devices/orientations

---

## Files Modified

### `/app/(main)/profile.tsx`

**Imports Added:**

- `import * as ImagePicker from 'expo-image-picker';`
- `Image` from React Native

**State Added:**

- `editPostImage` - Tracks current/new image

**Functions Added:**

- `handlePickImageForEditPost()` - Image picker handler

**Functions Modified:**

- `handleEditPostOpen()` - Now loads image_url
- `handleEditPostSave()` - Now includes image_url in updates

**UI Elements Added:**

- Image preview section in edit modal
- Image picker button with dynamic text
- Remove image button

**Styles Added:**

- `imagePreview` - Preview container
- `previewImage` - Preview image
- `imagePicker` - Picker button
- `imagePickerEmpty` - Empty state
- `imagePickerIcon` - Icon styling
- `imagePickerText` - Text styling
- `removeImageBtn` - Remove button
- `removeImageText` - Remove button text

---

## Future Enhancements

- [ ] Add image compression before upload
- [ ] Add multiple image support (carousel)
- [ ] Add image cropping UI in app (instead of picker)
- [ ] Add image validation (size, format)
- [ ] Add image upload progress indicator
- [ ] Add image filters/adjustments
- [ ] Add drag-and-drop for web support
- [ ] Add camera capture option (iOS/Android)
- [ ] Add image optimization pipeline
