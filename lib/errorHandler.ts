/**
 * Professional error message handler
 * Maps technical errors to user-friendly messages
 */

export interface ErrorConfig {
  message: string;
  title: string;
  isRecoverable: boolean;
}

export function getErrorConfig(error: string | null): ErrorConfig | null {
  if (!error) return null;

  const errorLower = error.toLowerCase();

  // Email validation errors
  if (errorLower.includes('invalid email')) {
    return {
      title: 'Invalid Email',
      message: 'Please enter a valid email address',
      isRecoverable: true,
    };
  }

  // Weak password errors
  if (errorLower.includes('password') && errorLower.includes('weak')) {
    return {
      title: 'Weak Password',
      message: 'Password must be at least 6 characters long',
      isRecoverable: true,
    };
  }

  // User already exists
  if (
    errorLower.includes('user_already_exists') ||
    errorLower.includes('already registered') ||
    errorLower.includes('duplicate key') ||
    errorLower.includes('already exists')
  ) {
    return {
      title: 'Email Already Registered',
      message: 'This email is already registered. Please log in or use a different email.',
      isRecoverable: true,
    };
  }

  // Invalid credentials
  if (errorLower.includes('invalid login credentials')) {
    return {
      title: 'Invalid Credentials',
      message: 'Email or password is incorrect. Please try again.',
      isRecoverable: true,
    };
  }

  // Network errors
  if (
    errorLower.includes('network') ||
    errorLower.includes('fetch') ||
    errorLower.includes('connect') ||
    errorLower.includes('timeout')
  ) {
    return {
      title: 'Connection Error',
      message: 'Unable to connect to the server. Please check your internet connection.',
      isRecoverable: true,
    };
  }

  // Auth session errors
  if (errorLower.includes('auth session missing')) {
    return {
      title: 'Session Expired',
      message: 'Your session has expired. Please log in again.',
      isRecoverable: true,
    };
  }

  // Rate limiting
  if (
    errorLower.includes('rate limit') ||
    errorLower.includes('too many')
  ) {
    return {
      title: 'Too Many Attempts',
      message: 'Too many attempts. Please try again later.',
      isRecoverable: true,
    };
  }

  // Validation errors
  if (errorLower.includes('validation')) {
    return {
      title: 'Validation Error',
      message: 'Please check your input and try again.',
      isRecoverable: true,
    };
  }

  // Server errors
  if (errorLower.includes('500') || errorLower.includes('internal server')) {
    return {
      title: 'Server Error',
      message: 'Server error occurred. Please try again later.',
      isRecoverable: true,
    };
  }

  // Default error
  return {
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
    isRecoverable: true,
  };
}
