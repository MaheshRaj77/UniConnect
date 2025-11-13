# Architecture Diagram - Bottom Navigation

## 🏗️ App Navigation Architecture

```
┌─────────────────────────────────────────────────┐
│                  ROOT LAYOUT                    │
│            (app/_layout.tsx)                    │
│                                                 │
│  Stack Navigation                               │
│  ├─ index (Splash Screen)                       │
│  └─ modal                                       │
└────────────────────┬────────────────────────────┘
                     │ Routes to /(auth) or /(main)
                     ▼
        ┌────────────────────────────┐
        │                            │
   UNAUTHENTICATED          AUTHENTICATED
        │                            │
        ▼                            ▼
   ┌──────────┐             ┌──────────────┐
   │ (auth)   │             │   (main)     │
   │ Layout   │             │   Layout     │ ← CHANGED!
   │ (Stack)  │             │   (Tabs)     │ ← Was: Stack
   └──────────┘             │   NOW!       │ ← Now: Tabs
        │                   └──────────────┘
        │                          │
   ┌────┴────────────┐        ┌────┴─────────────────────────┐
   │                 │        │    BOTTOM TAB NAVIGATION      │
   ▼                 ▼        │                               │
┌─────────┐      ┌────────┐   ├─────────────────────────────┤
│         │      │        │   │ 🏠    🔍    ➕    👤       │
│Onboardi │      │  Login │   │Home  Explr  Creat  Prof     │
│   ng    │      │        │   └────┬────┬────┬────┬─────────┘
│         │      │        │        │    │    │    │
└─────────┘      └────────┘        │    │    │    │
                                   ▼    ▼    ▼    ▼
                            ┌─────────────────────────┐
                            │   SCREEN RENDERER       │
                            │                         │
                            │  ┌─────────────────┐   │
                            │  │ HOME SCREEN     │   │
                            │  │ (home.tsx)      │   │
                            │  │ • Feed posts    │   │
                            │  │ • Like/comment  │   │
                            │  │ • Refresh       │   │
                            │  └─────────────────┘   │
                            │                         │
                            │  ┌─────────────────┐   │
                            │  │ EXPLORE SCREEN  │   │
                            │  │ (search.tsx)    │   │
                            │  │ • Search bar    │   │
                            │  │ • Discover      │   │
                            │  └─────────────────┘   │
                            │                         │
                            │  ┌─────────────────┐   │
                            │  │ CREATE SCREEN   │   │
                            │  │ (create-post.tx)│   │
                            │  │ • Text input    │   │
                            │  │ • Upload image  │   │
                            │  │ • Post button   │   │
                            │  └─────────────────┘   │
                            │                         │
                            │  ┌─────────────────┐   │
                            │  │ PROFILE SCREEN  │   │
                            │  │ (profile.tsx)   │   │
                            │  │ • User info     │   │
                            │  │ • My posts      │   │
                            │  │ • Settings      │   │
                            │  └─────────────────┘   │
                            │                         │
                            └─────────────────────────┘
```

---

## 🔄 Navigation Flow

```
USER OPENS APP
      │
      ▼
SPLASH SCREEN (500ms)
      │
      ├─────────────────────────────────┐
      │                                 │
CHECK AUTH STATUS                       │
      │                                 │
      ├─ NOT AUTHENTICATED              │
      │         │                       │
      │         ▼                       │
      │    ONBOARDING (4 slides)        │
      │         │                       │
      │    Skip/Finish                  │
      │         │                       │
      │         ▼                       │
      │    LOGIN SCREEN                 │
      │    ├─ Email/Password            │
      │    ├─ Login button              │
      │    └─ Create Account link       │
      │         │                       │
      │         ├─ Existing user?       │
      │         │    ▼ YES              │
      │         │ AUTHENTICATE          │
      │         │    ▼                  │
      │         │ ROUTE TO (main)       │
      │         │                       │
      │         └─ New user?            │
      │              ▼ YES              │
      │          REGISTER               │
      │          ├─ Fill form           │
      │          ├─ Create account      │
      │          ├─ Auto sign in        │
      │              ▼                  │
      │          CREATE PROFILE         │
      │              ▼                  │
      │          ROUTE TO (main) ✅     │
      │                                 │
      ├─ AUTHENTICATED                  │
      │    ▼                            │
      └─ ROUTE TO (main) ✅             │
           │
           ▼
    MAIN LAYOUT (Tabs)
           │
    ┌──────┴──────┬──────────┬──────┐
    │             │          │      │
    ▼             ▼          ▼      ▼
  HOME         EXPLORE     CREATE PROFILE
    │             │          │      │
    └─────────────┴──────────┴──────┘
         │
         └─ All tabs connect to:
            ├─ Backend (Supabase)
            ├─ Auth system
            ├─ Database (posts, likes, etc.)
            └─ User state (Zustand store)
```

---

## 📊 Component Hierarchy

```
RootLayout
│
└─ RootLayoutNav
   │
   ├─ index (Splash Screen)
   │  └─ Routes based on auth
   │
   ├─ (auth) Layout [Stack]
   │  ├─ onboarding.tsx
   │  ├─ login.tsx
   │  ├─ register.tsx
   │  ├─ forgot_password.tsx
   │  ├─ reset_password.tsx
   │  ├─ otp_verification.tsx
   │  └─ auth_error.tsx
   │
   └─ (main) Layout [Tabs] ✅ NEW!
      │
      ├─ index (fallback)
      ├─ post-details.tsx (hidden)
      ├─ post/[id].tsx (hidden)
      │
      └─ Visible Tabs:
         ├─ HOME (home.tsx)
         │  └─ Components: PostCard, FeedList
         │
         ├─ EXPLORE (search.tsx)
         │  └─ Components: SearchBar, ResultsList
         │
         ├─ CREATE (create-post.tsx)
         │  └─ Components: TextInput, ImageUpload
         │
         └─ PROFILE (profile.tsx)
            └─ Components: UserInfo, MyPosts
```

---

## 🎯 Tab Configuration

```
┌─────────────────────────────────────────┐
│      TAB CONFIGURATION OBJECT            │
├─────────────────────────────────────────┤
│                                         │
│  screenOptions: {                       │
│    headerShown: false ← No header       │
│    tabBarActiveTintColor: blue          │
│    tabBarInactiveTintColor: gray        │
│    tabBarStyle: {                       │
│      borderTopWidth: 1                  │
│      paddingBottom: 8                   │
│      paddingTop: 8                      │
│    }                                    │
│    tabBarLabelStyle: {                  │
│      fontSize: 11                       │
│      fontWeight: '600'                  │
│    }                                    │
│  }                                      │
│                                         │
└─────────────────────────────────────────┘
       │
       ├─ Applies to all tabs
       └─ Can override per tab if needed
```

---

## 🔗 Data Flow

```
┌──────────────────────────────────────────────┐
│         ZUSTAND AUTH STORE                   │
│    (store/authStore.ts)                      │
│                                              │
│  State:                                      │
│  ├─ isAuthenticated                          │
│  ├─ user                                     │
│  ├─ loading                                  │
│  └─ error                                    │
│                                              │
│  Methods:                                    │
│  ├─ initializeAuth()                         │
│  ├─ login()                                  │
│  ├─ register()                               │
│  ├─ logout()                                 │
│  └─ getCurrentUser()                         │
└────────────┬─────────────────────────────────┘
             │ Used by
             ▼
    ┌─────────────────────┐
    │  (main) Layout      │
    │  Gets: user, auth   │
    └────────┬────────────┘
             │ Passes down
             ├─ HOME
             ├─ EXPLORE
             ├─ CREATE
             └─ PROFILE
                  │
                  ▼
         ┌─────────────────────┐
         │  SUPABASE CLIENT    │
         │  (lib/supabase.ts)  │
         │                     │
         │  Auth Functions:    │
         │  ├─ signUp          │
         │  ├─ signIn          │
         │  └─ signOut         │
         │                     │
         │  Database:          │
         │  ├─ users table     │
         │  ├─ posts table     │
         │  ├─ likes table     │
         │  └─ comments table  │
         │                     │
         │  Storage:           │
         │  └─ Image uploads   │
         └─────────────────────┘
```

---

## 🎨 UI Rendering Pipeline

```
┌─ TAB TAPPED ─┐
              │
              ▼
      ┌───────────────────┐
      │ State Update      │
      │ (Which tab active)│
      └────────┬──────────┘
               │
               ▼
      ┌───────────────────┐
      │ React Re-render   │
      │ (Tabs.Screen)     │
      └────────┬──────────┘
               │
               ▼
      ┌───────────────────┐
      │ Fetch Data        │
      │ (useEffect hooks) │
      └────────┬──────────┘
               │
               ▼
      ┌───────────────────┐
      │ Update Store      │
      │ (Zustand state)   │
      └────────┬──────────┘
               │
               ▼
      ┌───────────────────┐
      │ Render Components │
      │ PostCard, etc.    │
      └────────┬──────────┘
               │
               ▼
         ┌─────────────┐
         │ DISPLAY UI  │
         │ To User     │
         └─────────────┘
```

---

## 📈 Tab Animation Flow

```
INACTIVE TAB              ACTIVE TAB

  👤                       🏠
 User                     Home
  (gray)                 (blue)
   │                      │
   │ USER TAPS            │
   │─────────────────────►│
   │                      │
   │ Fade Out             │ Fade In
   ▼                      ▼
 HIDDEN                 DISPLAYED
   │                      │
   │                    Load Data
   │                      │
   │                      ▼
   │                   SHOW CONTENT
   │                      │
   │              (Feed, Search, Form, etc.)
   │                      │
   └──────────────────────┘
      (Both in layout,
       only active visible)
```

---

## 🔧 Code Structure

```
File: app/(main)/_layout.tsx

1. IMPORTS
   ├─ React, Tabs, Icons
   ├─ Color scheme hook
   └─ Constants

2. ICON COMPONENTS (defined outside)
   ├─ HomeIcon
   ├─ SearchIcon
   ├─ CreateIcon
   └─ ProfileIcon

3. MAIN LAYOUT COMPONENT
   ├─ Get color scheme
   ├─ Get tint color
   └─ Return <Tabs>

4. TABS CONFIGURATION
   ├─ Screen options
   ├─ Style options
   └─ 4 visible screens
      + 3 hidden screens
```

---

## ✅ Before → After

```
BEFORE                          AFTER
────────────────────────────────────────

Stack Layout              →      Tabs Layout
Header visible            →      Header hidden
"(main)" text showing     →      No text
Vertical navigation       →      Bottom navigation
No icons                  →      4 beautiful icons
Slow navigation           →      Instant navigation
Desktop-like             →      Mobile-like
```

---

**Diagram Updated**: 26 October 2025
