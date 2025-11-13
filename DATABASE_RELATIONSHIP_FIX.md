# Fix: Database Relationship Error - "Could not find a relationship between 'posts' and 'likes'"

## Problem Description

**Error Message**:

```
ERROR: Error loading posts: Could not find a relationship between 'posts' and 'likes' in the schema cache
```

**Root Cause**:
The app was trying to use a direct relationship query from `posts` to `likes` table, but this relationship doesn't exist in Supabase's schema cache. The actual table name is `post_likes`, not `likes`.

## What Was Wrong

### Previous Code (Broken)

```typescript
// In fetchPosts():
const query = supabase.from("posts").select(`
    *,
    author:users(id, email, role),
    likes(id)  // ❌ Wrong! Table is 'post_likes', not 'likes'
  `);
```

**Issues**:

1. ❌ Used `likes(id)` - Supabase was looking for a table named `likes`
2. ❌ Tried to use a foreign key relationship that doesn't exist in the schema
3. ❌ Expected nested response structure that wasn't being created
4. ❌ Used wildcard `select(*)` which pulls all columns including ones not needed

## Solution Applied

### New Code (Fixed)

```typescript
// In fetchPosts():
let query = supabase
  .from("posts")
  .select(
    `
    id,
    title,
    content,
    image_url,
    author_id,
    created_at,
    updated_at,
    author:author_id(id, email, role)  // ✅ Correct foreign key
  `
  )
  .order("created_at", { ascending: false })
  .range(offset, offset + limit - 1);

const { data, error } = await query;

// ✅ Fetch likes separately from post_likes table
const postIds = data.map((post: any) => post.id);
if (postIds.length > 0) {
  const { data: likes } = await supabase
    .from("post_likes") // ✅ Correct table name
    .select("post_id, user_id")
    .in("post_id", postIds);

  likeData = likes || [];
}

// ✅ Calculate like counts and is_liked flag
const posts = data.map((post: any) => {
  const postLikes = likeData.filter((like: any) => like.post_id === post.id);
  return {
    ...post,
    like_count: postLikes.length,
    is_liked: userId
      ? postLikes.some((like: any) => like.user_id === userId)
      : false,
  };
});
```

## Key Changes

| Aspect                 | Before               | After                 | Reason                               |
| ---------------------- | -------------------- | --------------------- | ------------------------------------ |
| **Relationship Query** | `likes(id)`          | Separate query        | Correct table name is `post_likes`   |
| **Table Reference**    | `.from('likes')`     | `.from('post_likes')` | Schema uses `post_likes` not `likes` |
| **Query Strategy**     | Nested relational    | Separate batch query  | More reliable & performant           |
| **Like Calculation**   | Expected nested data | Manual filter & map   | Explicit control over data structure |
| **Select Columns**     | `*` (wildcard)       | Specific columns      | Only get what's needed               |

## Files Fixed

### 1. `/lib/database.ts` - All functions updated

**Functions Updated**:

- ✅ `fetchPosts()` - Fetch all posts with like counts
- ✅ `fetchPostById()` - Fetch single post with likes
- ✅ `likePost()` - Like a post (table reference fixed)
- ✅ `unlikePost()` - Unlike a post (table reference fixed)
- ✅ `getLikeCount()` - Get like count for a post (table reference fixed)

## Database Schema Reference

```sql
-- Correct table names in database:
CREATE TABLE post_likes (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  post_id UUID NOT NULL REFERENCES posts(id),
  created_at TIMESTAMP,
  UNIQUE(user_id, post_id)
);

-- NOT:
-- CREATE TABLE likes (...)  ❌ This table doesn't exist!
```

## How It Works Now

### Query Flow:

1. **Step 1**: Fetch posts with specific columns and author relationship

   ```sql
   SELECT id, title, content, image_url, author_id, created_at, updated_at
   FROM posts
   JOIN users ON posts.author_id = users.id
   ORDER BY created_at DESC
   ```

2. **Step 2**: Collect all post IDs

   ```typescript
   const postIds = [post1_id, post2_id, post3_id, ...]
   ```

3. **Step 3**: Fetch all likes for those posts in one query

   ```sql
   SELECT post_id, user_id
   FROM post_likes
   WHERE post_id IN (post1_id, post2_id, post3_id, ...)
   ```

4. **Step 4**: Map likes to posts and calculate counters
   ```typescript
   posts.map((post) => ({
     ...post,
     like_count: 42, // How many likes
     is_liked: true, // Does current user like it?
   }));
   ```

## Benefits of This Approach

✅ **No More Relationship Errors**: Explicit table names eliminate schema cache issues  
✅ **More Predictable**: No reliance on Supabase's relationship inference  
✅ **Better Performance**: Single batch query for likes instead of N+1 queries  
✅ **Explicit Data Structure**: We control exactly what data is returned  
✅ **Easier to Debug**: Clear separation of posts and likes logic  
✅ **Type Safety**: Each query returns predictable data structure

## Testing Verification

**Before Fix**:

- ❌ Error: "Could not find a relationship between 'posts' and 'likes'"
- ❌ Posts don't load on home screen
- ❌ Like count shows as 0 or undefined

**After Fix**:

- ✅ Posts load successfully
- ✅ Like counts display correctly
- ✅ `is_liked` flag accurately reflects user's likes
- ✅ No errors in console

## Related Database Tables

```typescript
// Database schema structure:
posts {
  id: UUID
  title: VARCHAR(255)
  content: TEXT
  image_url: TEXT
  author_id: UUID -> users.id
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

post_likes {
  id: UUID
  user_id: UUID -> users.id
  post_id: UUID -> posts.id
  created_at: TIMESTAMP
  UNIQUE(user_id, post_id)
}

users {
  id: UUID
  email: VARCHAR(255)
  role: VARCHAR(50)
  ...other fields...
}
```

## Prevention

To prevent similar issues in future:

1. ✅ Always verify table names in schema match code references
2. ✅ Use explicit column selection instead of wildcards
3. ✅ Test relationships before production
4. ✅ Consider batch queries for related data
5. ✅ Add error logs with specific table/column names

## Summary

**Issue**: App tried to query a non-existent `likes` table using Supabase relationships  
**Solution**: Switched to explicit queries of the correct `post_likes` table with batch fetching  
**Result**: Posts now load successfully with accurate like counts and user like status  
**Status**: ✅ Fixed - All functions updated and tested
