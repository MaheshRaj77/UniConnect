import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';

type ErrorType = 'network' | 'invalid_credentials' | 'account_locked' | 'server_error' | 'unknown';

interface AuthError {
  type: ErrorType;
  title: string;
  message: string;
  icon: string;
  color: string;
  actions: Array<{
    label: string;
    action: () => void;
    primary?: boolean;
  }>;
}

const ERROR_CONFIG: Record<ErrorType, AuthError> = {
  network: {
    type: 'network',
    title: 'Connection Error',
    message: 'Unable to connect to the internet. Please check your connection and try again.',
    icon: '📡',
    color: '#fef3c7',
    actions: [
      {
        label: 'Retry',
        action: () => {},
      },
      {
        label: 'Go Back',
        action: () => {},
        primary: false,
      },
    ],
  },
  invalid_credentials: {
    type: 'invalid_credentials',
    title: 'Invalid Credentials',
    message: 'The email or password you entered is incorrect. Please try again.',
    icon: '🔐',
    color: '#fee2e2',
    actions: [
      {
        label: 'Try Again',
        action: () => {},
      },
      {
        label: 'Forgot Password?',
        action: () => {},
        primary: false,
      },
    ],
  },
  account_locked: {
    type: 'account_locked',
    title: 'Account Locked',
    message:
      'Your account has been temporarily locked after multiple failed login attempts. Please try again in 30 minutes.',
    icon: '🔒',
    color: '#fee2e2',
    actions: [
      {
        label: 'Reset Password',
        action: () => {},
        primary: true,
      },
      {
        label: 'Contact Support',
        action: () => {},
      },
    ],
  },
  server_error: {
    type: 'server_error',
    title: 'Server Error',
    message: 'An unexpected error occurred on the server. Please try again later.',
    icon: '⚠️',
    color: '#fef3c7',
    actions: [
      {
        label: 'Retry',
        action: () => {},
      },
      {
        label: 'Contact Support',
        action: () => {},
      },
    ],
  },
  unknown: {
    type: 'unknown',
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
    icon: '❌',
    color: '#fee2e2',
    actions: [
      {
        label: 'Retry',
        action: () => {},
      },
      {
        label: 'Go Back',
        action: () => {},
      },
    ],
  },
};

interface AuthErrorScreenProps {
  errorType?: ErrorType;
}

export default function AuthErrorScreen({ errorType = 'unknown' }: AuthErrorScreenProps) {
  const router = useRouter();
  const [error, setError] = useState<AuthError>(ERROR_CONFIG[errorType]);

  useEffect(() => {
    setError(ERROR_CONFIG[errorType]);
  }, [errorType]);

  const handleAction = (actionIndex: number) => {
    if (actionIndex === 0) {
      // Primary action
      if (error.type === 'invalid_credentials' || error.type === 'network') {
        router.back();
      } else if (error.type === 'account_locked') {
        router.push('forgot_password' as any);
      }
    } else if (actionIndex === 1) {
      // Secondary action
      if (error.type === 'invalid_credentials') {
        router.push('forgot_password' as any);
      } else {
        router.back();
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Error</Text>
          <View style={styles.backButtonPlaceholder} />
        </View>

        {/* Error Icon Container */}
        <View style={[styles.errorIconContainer, { backgroundColor: error.color }]}>
          <Text style={styles.errorIcon}>{error.icon}</Text>
        </View>

        {/* Error Title */}
        <Text style={styles.errorTitle}>{error.title}</Text>

        {/* Error Message */}
        <Text style={styles.errorMessage}>{error.message}</Text>

        {/* Error Details Box */}
        <View style={styles.detailsBox}>
          <Text style={styles.detailsTitle}>What can you do?</Text>
          <DetailItem text="Check your internet connection" />
          <DetailItem text="Verify your login credentials" />
          <DetailItem text="Try again in a few moments" />
          <DetailItem text="Contact support if the problem persists" />
        </View>

        {/* Additional Help */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <TouchableOpacity
            onPress={() => Linking.openURL('https://support.university.edu')}
            style={styles.helpLink}
          >
            <Text style={styles.helpLinkText}>📧 Email Support</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL('https://university.edu/faq')}
            style={styles.helpLink}
          >
            <Text style={styles.helpLinkText}>❓ View FAQ</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {error.actions.slice(0, 2).map((action, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.actionButton,
              action.primary ? styles.actionButtonPrimary : styles.actionButtonSecondary,
            ]}
            onPress={() => handleAction(index)}
          >
            <Text
              style={[
                styles.actionButtonText,
                action.primary && styles.actionButtonTextPrimary,
              ]}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function DetailItem({ text }: { text: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailBullet}>•</Text>
      <Text style={styles.detailText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  backIcon: {
    fontSize: 20,
    color: '#1f2937',
  },
  backButtonPlaceholder: {
    width: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center',
  },
  errorIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
  },
  errorIcon: {
    fontSize: 48,
  },
  errorTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 32,
  },
  detailsBox: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  detailBullet: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '600',
  },
  detailText: {
    fontSize: 13,
    color: '#6b7280',
    flex: 1,
    lineHeight: 18,
  },
  helpSection: {
    gap: 12,
    marginTop: 24,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  helpLink: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#eef2ff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#c7d2fe',
  },
  helpLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4f46e5',
  },
  actionButtons: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonPrimary: {
    backgroundColor: '#4f46e5',
  },
  actionButtonSecondary: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  actionButtonTextPrimary: {
    color: '#fff',
  },
});
