import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function RootIndexScreen() {
  const router = useRouter();
  const { initializeAuth, loading } = useAuthStore();
  const authInitialized = useRef(false);
  const navigationAttempted = useRef(false);

  useEffect(() => {
    if (!authInitialized.current) {
      authInitialized.current = true;
      initializeAuth();
    }
  }, []);

  useEffect(() => {
    if (!loading && !navigationAttempted.current) {
      navigationAttempted.current = true;
      try {
        // Always navigate to home screen (serves as welcome screen)
        router.replace('/(main)/home');
      } catch (error) {
        console.error('Navigation error:', error);
      }
    }
  }, [loading, router]);

  // Show minimal loading screen while initializing auth
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4f46e5" />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
    letterSpacing: 0.5,
    marginTop: 16,
  },
});
