import { AuthResponse, User } from '../types';
import { supabase } from './supabase';

/**
 * Register a new user
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
export async function registerUser(
  email: string,
  password: string,
  role: 'student' | 'admin' = 'student'
): Promise<AuthResponse> {
  try {
    console.log('Auth: Registering user with email:', email);
    
    // Step 1: Sign up the user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      const errorMessage = authError?.message || (typeof authError === 'object' ? JSON.stringify(authError) : String(authError));
      console.error('Auth: Signup error:', errorMessage);
      // Map Supabase error to user-friendly message
      if (errorMessage.includes('already exists') || errorMessage.includes('duplicate')) {
        return { user: null, session: null, error: 'Email already registered. Please log in or use a different email.' };
      }
      if (errorMessage.includes('Invalid')) {
        return { user: null, session: null, error: 'Invalid email format. Please check and try again.' };
      }
      return { user: null, session: null, error: 'Registration failed. Please try again.' };
    }

    if (!authData.user) {
      console.error('Auth: No user returned from signup');
      return { user: null, session: null, error: 'Account creation failed. Please try again.' };
    }

    console.log('Auth: User signed up, ID:', authData.user.id);

    // Step 2: Sign in the user to get a valid session
    // (signUp may not return session if email confirmation is required)
    const userId = authData.user.id;
    
    console.log('Auth: Attempting to sign in user...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      const signInErrorMessage = signInError?.message || (typeof signInError === 'object' ? JSON.stringify(signInError) : String(signInError));
      console.error('Auth: Sign in error after signup:', signInErrorMessage);
      return { user: null, session: null, error: 'Account created but login failed. Please try logging in manually.' };
    }

    const session = signInData?.session;
    
    if (!session) {
      console.error('Auth: No session returned from sign in');
      return { user: null, session: null, error: 'Account created but login failed. Please try logging in manually.' };
    }

    console.log('Auth: User signed in, creating profile for:', userId);
    
    // Step 3: Create user profile in database
    // Important: Use the session from signup to ensure auth context is set
    const { data: profileData, error: profileError } = await supabase
      .from('users')
      .insert([
        {
          id: userId,
          email,
          role,
        },
      ])
      .select()
      .single();

    if (profileError) {
      const errorMessage = typeof profileError === 'object' && profileError !== null 
        ? (profileError as any).message || JSON.stringify(profileError)
        : String(profileError);
      
      // If duplicate key error, it means the profile already exists
      if (errorMessage.includes('duplicate') || errorMessage.includes('users_pkey')) {
        console.log('Auth: Profile already exists, fetching existing profile for:', userId);
        
        // Get the existing profile
        const { data: existingProfile } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (existingProfile) {
          console.log('Auth: Using existing profile for user:', userId);
          return {
            user: existingProfile,
            session,
            error: null,
          };
        }
      }
      
      // Only log as error if it's not a duplicate key error
      console.error('Auth: Profile creation error:', errorMessage);
      return { user: null, session: null, error: 'Account setup failed. Please try again.' };
    }

    console.log('Auth: User profile created successfully');

    return {
      user: profileData,
      session,
      error: null,
    };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    console.error('Auth: Registration error:', errorMessage);
    return { user: null, session: null, error: 'An unexpected error occurred. Please try again.' };
  }
}

/**
 * Login user
 */
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      const errorMessage = authError?.message || (typeof authError === 'object' ? JSON.stringify(authError) : String(authError));
      console.error('Auth: Login error:', errorMessage);
      if (errorMessage.includes('Invalid login credentials')) {
        return { user: null, session: null, error: 'Invalid email or password. Please check and try again.' };
      }
      return { user: null, session: null, error: 'Login failed. Please try again.' };
    }

    if (authData.user) {
      // Fetch user profile
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (userError) {
        const errorMessage = userError?.message || (typeof userError === 'object' ? JSON.stringify(userError) : String(userError));
        console.error('Auth: User profile fetch error:', errorMessage);
        return { user: null, session: null, error: 'Unable to load profile. Please try again.' };
      }

      return {
        user: userData,
        session: authData.session,
        error: null,
      };
    }

    return { user: null, session: null, error: 'Login failed. Please try again.' };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    console.error('Auth: Login catch error:', errorMessage);
    return { user: null, session: null, error: 'An unexpected error occurred. Please try again.' };
  }
}

/**
 * Logout user
 */
export async function logoutUser(): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
      return { error: errorMessage };
    }
    return { error: null };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    return { error: errorMessage };
  }
}

/**
 * Get current user session
 */
export async function getCurrentSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
      return { session: null, error: errorMessage };
    }
    return { session: data.session, error: null };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    return { session: null, error: errorMessage };
  }
}

/**
 * Get current user
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
export async function getCurrentUser(): Promise<{ user: User | null; error: string | null }> {
  try {
    console.log('Auth: Getting current user...');
    const { data: authData, error: authError } = await supabase.auth.getUser();
    console.log('Auth: getUser result:', { userId: authData?.user?.id, error: authError?.message });
    
    if (authError) {
      const errorMessage = authError?.message || (typeof authError === 'object' ? JSON.stringify(authError) : String(authError));
      return { user: null, error: errorMessage };
    }

    if (authData.user) {
      console.log('Auth: User authenticated, checking profile...');
      // First try to get existing user profile
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      console.log('Auth: Profile query result:', { userData: userData?.id, error: userError });

      if (userError && userError.code === 'PGRST116') {
        // User profile doesn't exist, create it
        console.log('Auth: User profile not found, creating new profile for:', authData.user.email);
        const { data: newUserData, error: createError } = await supabase
          .from('users')
          .insert([
            {
              id: authData.user.id,
              email: authData.user.email,
              role: 'student', // Default role
            },
          ])
          .select()
          .single();

        console.log('Auth: Profile creation result:', { newUserData: newUserData?.id, error: createError });

        if (createError) {
          const errorMessage = createError?.message || (typeof createError === 'object' ? JSON.stringify(createError) : String(createError));
          console.error('Auth: Failed to create user profile:', errorMessage);
          return { user: null, error: 'Failed to create profile. Please try again.' };
        }

        return { user: newUserData, error: null };
      } else if (userError) {
        const errorMessage = userError?.message || (typeof userError === 'object' ? JSON.stringify(userError) : String(userError));
        console.log('Auth: Error fetching user profile:', errorMessage);
        return { user: null, error: 'Unable to fetch profile. Please try again.' };
      }

      console.log('Auth: Found existing user profile:', userData.id);
      return { user: userData, error: null };
    }

    return { user: null, error: null };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    return { user: null, error: errorMessage };
  }
}

/**
 * Reset password
 */
export async function resetPassword(email: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'uniappresetpassword://reset',
    });

    if (error) {
      const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
      return { error: errorMessage };
    }

    return { error: null };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    return { error: errorMessage };
  }
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
      return { error: errorMessage };
    }

    return { error: null };
  } catch (error: any) {
    const errorMessage = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
    return { error: errorMessage };
  }
}
