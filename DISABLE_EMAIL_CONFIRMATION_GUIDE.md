# Disable Email Confirmation - Complete Step-by-Step Guide

**Current Error:** "Email not confirmed"  
**Status:** Email authentication IS enabled, but confirmation is REQUIRED  
**Fix:** Disable the email confirmation requirement

---

## The Exact Steps (Follow Carefully!)

### Step 1: Open Supabase Dashboard

1. Go to: https://app.supabase.com
2. Look for your projects list
3. Click your project: **UniConnect** (ID: egjkkerworvrlmpizbba)

### Step 2: Go to Authentication Settings

1. In left sidebar, click **Authentication**
2. You should see tabs or menu items at the top
3. Look for and click **Settings** (might be a gear icon ⚙️)

### Step 3: Find Email Configuration

On the Settings page, scroll down to find the **Email** section.

You should see checkboxes or toggles for:

- [ ] Confirm email
- [ ] Enable email confirmations
- [ ] Double confirmation
- [ ] Other email settings

### Step 4: UNCHECK/TOGGLE OFF Email Confirmation

**This is the critical step:**

Look for any of these:

- ☑️ **Confirm email** → Click to ☐ UNCHECK
- ☑️ **Enable email confirmations** → Click to ☐ UNCHECK
- ☑️ **Email confirmation required** → Click to ☐ UNCHECK

**You want ALL email confirmation options UNCHECKED/OFF**

### Step 5: Save

- Scroll to bottom
- Click **Save** button
- Wait for green message: "Settings updated successfully" ✅

### Step 6: Test

1. Go back to your app
2. Try registering with new email: `test99@university.edu`
3. Click Register
4. Should succeed! ✅

---

## Visual Checklist

```
Supabase Dashboard
  ↓
Authentication (left sidebar)
  ↓
Settings (tab/button at top)
  ↓
Email section (scroll down)
  ↓
☐ Confirm email         ← UNCHECK THIS
☐ Email confirmations   ← AND THIS
☐ Double confirm        ← AND THIS
  ↓
Click Save
  ↓
Registration now works! ✅
```

---

## If Settings Look Different

### Screenshot Description

If you see the Email settings and they show:

- A toggle switch (looks like ⭕—)
- The switch is blue/ON
- **Click the switch to turn it OFF** (should be gray/⭕)

### Or if you see

- Checkboxes (☑️) that are checked
- **Click each checkbox to uncheck them** (☐)

---

## Alternative: Check Provider Status

1. Go to: **Authentication** → **Providers**
2. Look for **Email** or **Email/Password** provider
3. Click on it to expand settings
4. You should see:
   - ☑️ **Enable signups** (leave this CHECKED ✅)
   - ☑️ **Confirm email** (UNCHECK THIS ☐)

---

## Common Mistakes to Avoid

❌ **DON'T uncheck**: "Enable signups" (users need this to register)  
❌ **DON'T disable**: Email provider entirely (we need Email/Password auth)  
✅ **DO uncheck**: "Confirm email" (this is what blocks registration)

---

## What This Changes

**Before (Current - Broken ❌)**

```
User registers
  → Supabase creates account
  → Email confirmation REQUIRED
  → User can't login until they click email link
  → Registration fails ❌
```

**After (With confirmation disabled - Fixed ✅)**

```
User registers
  → Supabase creates account
  → Email confirmation SKIPPED
  → User can login immediately
  → Profile created
  → Registration succeeds ✅
```

---

## After Disabling Confirmation

Your app will work perfectly for:

- ✅ User registration
- ✅ Automatic login after signup
- ✅ Profile creation
- ✅ Accessing the app

---

## Production Consideration

**For development:** Email confirmation disabled (what we're doing now)

**For production:** You might want to enable it back for security:

1. Enable email confirmation
2. Update registration UI to show: "Check your email to verify your account"
3. Add email verification screen to your app

For now, keep it **DISABLED** so registration works.

---

## If Still Not Working

After you disable email confirmation and it still fails:

1. **Hard refresh the app** - Close and reopen iOS simulator
2. **Clear app cache** - `npm start` and wait for rebuild
3. **Try different email** - Use completely new email address
4. **Check terminal logs** - Share the exact error message

---

## Quick Reference

| What               | Where                              | Action               |
| ------------------ | ---------------------------------- | -------------------- |
| Email confirmation | Authentication → Settings → Email  | ☐ UNCHECK            |
| Enable signups     | Authentication → Settings → Email  | ☑️ KEEP CHECKED      |
| Email provider     | Authentication → Providers → Email | Should be ENABLED ✅ |

---

**Go disable email confirmation now, then test registration!** 🚀

---

## If You Can't Find It

Try this SQL query to verify settings in Supabase SQL Editor:

```sql
SELECT key, value FROM auth.config
WHERE key LIKE 'email%' OR key LIKE 'confirm%';
```

If you see `email_confirmation_required = true`, you need to change it to `false`.

Update via SQL:

```sql
UPDATE auth.config
SET value = 'false'
WHERE key = 'email_confirmation_required';
```

---

**Status:** ⏳ Waiting for you to disable email confirmation

**Next step after fix:** Test registration in app, check terminal logs
