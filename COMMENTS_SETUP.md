# Reddit-like Comments System Setup Guide

## Overview

The app now has a full Reddit-like comment system with upvoting, downvoting, and nested replies.

## Current Status

✅ **Code**: All comment functions and UI are implemented  
⏳ **Database**: Needs to be created in Supabase

## How to Enable Comments

### Step 1: Create the Comments Table in Supabase

1. **Open Supabase Dashboard**

   - Go to https://app.supabase.com
   - Select your UniConnect project

2. **Navigate to SQL Editor**

   - Click "SQL Editor" in the left sidebar
   - Click "New Query" (top right)

3. **Paste the SQL Migration**

   - Open the file: `add_comments_table.sql` in this project
   - Copy ALL the content (lines 1-64)
   - Paste it into the SQL Editor

4. **Execute the Query**
   - Click the "Run" button
   - Wait for success message
   - You should see "Success. No rows returned."

### Step 2: Verify Installation

After running the SQL, you should see in Supabase:

- ✅ New table: `post_comments` under Tables
- ✅ New indexes: `idx_post_comments_*`
- ✅ RLS policies enabled

### Step 3: Test Comments

1. **Restart the App**

   - Kill the current `npm start` process
   - Run `npm start` again

2. **Test Comment Creation**

   - Open any post
   - Write a comment in the input field
   - Press the send button (→)
   - Comment should appear below

3. **Test Voting**

   - Tap 👍 to upvote
   - Tap 👎 to downvote
   - Vote counts should increment

4. **Test Replies**
   - Tap 💬 on any comment to reply
   - Write your reply
   - Send it
   - Reply appears indented

## Troubleshooting

### Error: "Failed to post comment"

**Cause**: `post_comments` table not created

**Solution**:

1. Check if SQL migration was run successfully
2. Go to Supabase Dashboard → Tables
3. Look for `post_comments` table
4. If missing, run the SQL migration again

### Logs Show Table Not Found

**Cause**: RLS policies blocking access

**Solution**:

1. Go to Supabase → Authentication
2. Verify you're signed in
3. Check RLS policies in post_comments table
4. Should allow SELECT for all, INSERT for authenticated users

### Comments Not Loading

**Cause**: Schema mismatch

**Solution**:

1. Clear app cache: `npm start -- --clear`
2. Verify table columns match expected fields:
   - `id`, `post_id`, `author_id`, `parent_comment_id`
   - `content`, `upvotes`, `downvotes`
   - `created_at`, `updated_at`

## Comment Features

### View Comments

- Tap any post to see comments
- All comments display in a list

### Write Comments

- Type in the input field at bottom
- Tap → to submit
- Comment appears immediately

### Reply to Comments

- Tap 💬 on any comment
- Write reply
- Reply indents and shows parent
- Tap ✕ Cancel reply to stop

### Vote on Comments

- Tap 👍 to upvote (increments counter)
- Tap 👎 to downvote (increments counter)
- Vote counts persist

### Delete Comments

- Tap 🗑️ on your own comments
- Confirm deletion
- Comment is removed

## Database Schema

```sql
CREATE TABLE post_comments (
  id UUID PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES posts(id),
  author_id UUID NOT NULL REFERENCES users(id),
  parent_comment_id UUID REFERENCES post_comments(id),
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## File Locations

- **UI Screen**: `app/_post/[id].tsx` (543 lines)
- **Database Functions**: `lib/database.ts` (lines 402-542)
- **SQL Migration**: `add_comments_table.sql` (64 lines)

## API Functions

All functions in `lib/database.ts`:

```typescript
// Get all comments for a post
getPostComments(postId: string)

// Create a new comment
createComment(postId, authorId, content, parentCommentId?)

// Delete a comment
deleteComment(commentId: string)

// Upvote a comment
upvoteComment(commentId: string)

// Downvote a comment
downvoteComment(commentId: string)
```

## Next Steps

1. ✅ Run the SQL migration in Supabase
2. ✅ Test comment creation
3. ✅ Verify voting works
4. ✅ Test nested replies
5. ✅ Delete your test comments

That's it! Your comment system is ready to go! 🚀
