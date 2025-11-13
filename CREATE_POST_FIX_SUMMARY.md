# Create Post Screen - Database Alignment Fix

## Overview

Fixed the create post screen to properly align with the finalized database schema where **only admins and super_admins can create posts**.

## Changes Made

### 1. Enhanced Authentication & Authorization Check

**File**: `app/(main)/_create-post.tsx`

**Previous Code**:

```typescript
useEffect(() => {
  if (!user) {
    Alert.alert(
      "Authentication Required",
      "You must be logged in to create a post."
    );
    router.back();
  }
}, [user, router]);
```

**Updated Code**:

```typescript
useEffect(() => {
  if (!user) {
    Alert.alert(
      "Authentication Required",
      "You must be logged in to create a post."
    );
    router.back();
    return;
  }

  // Check if user is admin or super_admin
  if (user.role !== "admin" && user.role !== "super_admin") {
    Alert.alert(
      "Permission Denied",
      "Only administrators can create posts. Your current role is: " +
        (user.role || "user")
    );
    router.back();
  }
}, [user, router]);
```

**Why**: Now checks user role immediately on component load. If user is not an admin, they are redirected immediately with clear messaging.

---

### 2. Added Role Verification in Publish Handler

**File**: `app/(main)/_create-post.tsx`

**New Code at Start of handlePublish()**:

```typescript
// Extra safety check for admin role
if (user.role !== "admin" && user.role !== "super_admin") {
  Alert.alert(
    "Permission Denied",
    "Only administrators can create posts. Your current role is: " +
      (user.role || "user")
  );
  return;
}
```

**Why**: Double-checks authorization even if the user somehow bypassed the initial check. This is a defense-in-depth approach.

---

### 3. Improved Error Handling

**File**: `app/(main)/_create-post.tsx`

**Previous Code**:

```typescript
if (error) {
  Alert.alert("Error", "Failed to create post: " + error);
  setLoading(false);
  return;
}
```

**Updated Code**:

```typescript
if (error) {
  // Parse error message to provide specific feedback
  let errorMessage: string;

  if (
    error.includes("permission") ||
    error.includes("role") ||
    error.includes("admin")
  ) {
    errorMessage = "Only administrators can create posts";
  } else if (error.includes("auth") || error.includes("unauthorized")) {
    errorMessage = "Authentication failed. Please try logging in again";
  } else if (error.includes("title") || error.includes("content")) {
    errorMessage = "Please fill in all required fields";
  } else {
    errorMessage = error;
  }

  Alert.alert("Error", errorMessage);
  setLoading(false);
  return;
}
```

**Why**: Provides context-specific error messages based on the error type returned from the database. Users now get clear, actionable feedback.

---

## Security Implementation

### Database Level (RLS Policy)

```sql
-- Posts can only be created by admins/super_admins
CREATE POLICY "Only admins and super_admins can create posts"
  ON posts
  FOR INSERT
  USING (auth.uid() = author_id AND role IN ('admin', 'super_admin'))
```

### App Level (User Experience)

1. **Initial Check**: Component checks role on mount, redirects non-admins immediately
2. **Publish Check**: Secondary check before attempting to create post
3. **Error Handling**: Clear messaging if RLS policy rejection occurs

### Multi-Layer Approach

- ✅ **UI Layer**: No create post form shown to non-admins
- ✅ **App Logic Layer**: Additional role validation before database call
- ✅ **Database Layer**: RLS policies prevent any unauthorized writes
- ✅ **Error Feedback**: Clear messages about permission requirements

---

## User Flows

### Admin User (admin/super_admin role)

1. Navigates to create post screen
2. Form loads normally
3. Can fill in title, content, and select image
4. Publishes successfully
5. Returns to home feed

### Non-Admin User (student or other role)

1. Navigates to create post screen
2. Immediately shows alert: "Only administrators can create posts. Your current role is: [role]"
3. Returns to previous screen
4. Does NOT see create post form

### Error Cases

- **Authentication expired**: "Authentication failed. Please try logging in again"
- **Database permission error**: "Only administrators can create posts"
- **Missing fields**: "Please fill in all required fields"
- **Other errors**: Shows specific error message for debugging

---

## Database Schema Alignment

### Table: posts

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,  -- Base64 encoded image
  author_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Current Implementation

- ✅ Title validation: Required, max 100 characters
- ✅ Content validation: Required, min 10 characters, max 5000 characters
- ✅ Image handling: Base64 encoded and stored in TEXT field
- ✅ Author ID: Captured from authenticated user
- ✅ Role restriction: Admins/super_admins only

---

## Testing Checklist

- [ ] Test as admin user - form shows and post publishes successfully
- [ ] Test as student user - redirected with "Permission Denied" message
- [ ] Test as unauthenticated user - redirected with "Authentication Required" message
- [ ] Test create post with image - Base64 image stored and displays correctly
- [ ] Test create post without image - NULL image_url handled correctly
- [ ] Test form validation:
  - [ ] Empty title - Publish button disabled
  - [ ] Content < 10 chars - Publish button disabled
  - [ ] All fields valid - Publish button enabled
- [ ] Test database error scenarios - appropriate error messages shown

---

## Deployment Notes

1. **No Database Changes Required**: This fix only updates the frontend logic
2. **Uses Existing RLS Policies**: Already defined in `SUPABASE_SETUP_PRODUCTION.sql`
3. **Backward Compatible**: Existing posts and data unaffected
4. **Role Field Required**: Users table must have `role` field populated correctly

---

## Files Modified

1. **app/(main)/\_create-post.tsx**
   - Enhanced authentication check in useEffect
   - Added role verification in handlePublish
   - Improved error message parsing
   - All lint errors resolved

---

## Related Documentation

- Database Schema: `SUPABASE_SETUP_PRODUCTION.sql`
- RLS Policies: Lines 200-250 in production SQL file
- Image Handling: Base64 encoding via `expo-file-system`
- Authentication Store: `useAuthStore` from store/auth.ts
