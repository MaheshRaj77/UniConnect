# UniConnect - University Announcements App

A modern mobile application for universities to distribute announcements securely. Built with React Native, Expo, and Supabase.

## 📋 Project Status

**Phase 1: MVP** ✅ (In Development)

- ✅ Authentication (Register/Login)
- ✅ Admin post creation
- ✅ Student feed viewing
- ✅ Like/Unlike functionality
- ✅ Share posts
- 🚧 Database setup required
- 🚧 Testing

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Supabase account (free tier available)

### Installation

1. **Clone/Navigate to project**

   ```bash
   cd /Users/mahesh/Project/belina/UniConnect
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure Supabase** (See SETUP.md for detailed instructions)

   - Create a Supabase project
   - Run SQL setup from SETUP.md
   - Update `.env` with your credentials

4. **Start development server**

   ```bash
   npm start
   ```

5. **Run on your device**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web

## 📁 Project Structure

```
app/
├── (auth)/              # Authentication screens
│   ├── login.tsx
│   ├── register.tsx
│   └── index.tsx
├── (main)/              # Main app screens
│   ├── index.tsx        # Home feed
│   ├── post-details.tsx # Post detail view
│   └── create-post.tsx  # Admin post creation
└── _layout.tsx          # Root navigation

lib/
├── supabase.ts          # Supabase client setup
├── auth.ts              # Authentication functions
├── database.ts          # Database queries
└── storage.ts           # Image upload/download

components/
└── PostCard.tsx         # Post card component

hooks/
├── usePosts.ts          # Posts data hook

store/
└── authStore.ts         # Zustand auth store

types/
└── index.ts             # TypeScript definitions
```

## 🔐 Authentication & User Roles

### User Roles Overview

- **Student** (Default): View feed, like, share posts ✅ (Limited)
- **Admin**: Create/edit posts, view statistics ✅ (Extended)
- **Super Admin**: Full system control, manage users ✅ (Full)

### Role Access Control

```
Student        → View & Engage only
Admin          → Create content + Student features
Super Admin    → Full system access
```

📖 **For complete role details**, see [USER_ROLES_AND_ACCESS.md](USER_ROLES_AND_ACCESS.md)

### Default Roles

- New users register as **students** automatically
- Admins are promoted by Super Admin
- Super Admin is the first user (created during setup)

## 📸 Features

### Phase 1 (Current)

- **Authentication**: Email signup and login
- **Feed**: Browse all university announcements
- **Posts**: View image-based announcements
- **Engagement**: Like and share functionality
- **Admin Features**: Create new announcements (admin only)

### Features Coming in Phase 2

- Push notifications
- Share analytics
- Draft posts
- Post scheduling
- Image optimization
- Offline support

### Features Coming in Phase 3

- Admin dashboard
- User management
- Advanced analytics
- Rate limiting
- Performance optimization

## 🗄️ Database Schema

### Users Table

```sql
- id (UUID, PK)
- email (VARCHAR, UNIQUE)
- role (VARCHAR: 'student', 'admin', 'super_admin')
- created_at, updated_at (TIMESTAMP)
```

### Posts Table

```sql
- id (UUID, PK)
- title (VARCHAR, required)
- content (TEXT, optional)
- image_url (VARCHAR, required)
- author_id (FK -> users)
- created_at, updated_at (TIMESTAMP)
```

### Likes Table

```sql
- id (UUID, PK)
- user_id (FK -> users)
- post_id (FK -> posts)
- created_at (TIMESTAMP)
- UNIQUE(user_id, post_id) - prevent duplicates
```

## 🔧 Development

### Available Commands

```bash
npm start       # Start Expo development server
npm run ios     # Run on iOS simulator
npm run android # Run on Android emulator
npm run web     # Run on web browser
npm run lint    # Run ESLint
npm test        # Run tests (when added)
```

### Code Style

- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting

### Environment Variables

Create `.env` file:

```
EXPO_PUBLIC_SUPABASE_URL=your_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 📦 Dependencies

### Core

- `react-native` - Mobile framework
- `expo` - Development platform
- `expo-router` - Navigation
- `zustand` - State management

### Backend

- `@supabase/supabase-js` - Backend service
- `expo-secure-store` - Secure token storage

### UI & Utils

- `expo-image-picker` - Image selection
- `expo-sharing` - OS share sheet
- `date-fns` - Date formatting
- `react-native-gesture-handler` - Gesture support

## 🚨 Free Tier Limits (Important!)

Supabase Free Tier has limits:

- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 2 GB/month
- API requests: 5 million/month
- Concurrent connections: 200

**Monitor in:** Supabase Dashboard → Usage

## 🐛 Debugging

### Supabase Issues

1. Check Supabase dashboard for errors
2. Verify RLS policies are set correctly
3. Check API keys and URL in .env

### App Issues

1. Check console logs: `npm start` shows logs
2. Use React DevTools
3. Check network requests in Supabase

### Common Issues

- **Auth Error**: Check Supabase credentials
- **Image Upload Fails**: Check storage bucket permissions
- **Posts Not Loading**: Verify RLS policies

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Expo Router Docs](https://expo.dev/router/docs)
- [React Native Docs](https://reactnative.dev/)
- [Zustand Docs](https://github.com/pmndrs/zustand)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📝 License

Private project for university use.

## 🆘 Support

For issues or questions:

1. Check SETUP.md for setup instructions
2. Review the SRS document for requirements
3. Check console logs for errors

---

**Last Updated**: October 25, 2025
**Current Phase**: 1 - MVP
**Next Review**: November 15, 2025
