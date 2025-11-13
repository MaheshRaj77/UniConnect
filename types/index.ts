// User type
export interface User {
  id: string;
  email: string;
  role: 'student' | 'admin' | 'super_admin';
  created_at: string;
  updated_at: string;
}

// Post type
export interface Post {
  id: string;
  title: string;
  content?: string;
  image_url: string;
  author_id: string;
  author?: User;
  created_at: string;
  updated_at: string;
  like_count?: number;
  is_liked?: boolean;
}

// Like type
export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

// Auth response
export interface AuthResponse {
  user: User | null;
  session: any;
  error: string | null;
}
