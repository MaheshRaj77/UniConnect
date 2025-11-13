import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface OnboardingStep {
  id: number;
  icon: string;
  title: string;
  description: string;
  color: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    icon: '🎓',
    title: 'Welcome to UniConnect',
    description: 'Your gateway to campus announcements, events, and community',
    color: '#eef2ff',
  },
  {
    id: 2,
    icon: '📢',
    title: 'Stay Updated',
    description: 'Get real-time notifications about campus announcements and events',
    color: '#f0fdf4',
  },
  {
    id: 3,
    icon: '👥',
    title: 'Connect & Share',
    description: 'Engage with your university community and share your thoughts',
    color: '#fdf2f8',
  },
  {
    id: 4,
    icon: '🔔',
    title: 'Customized Feed',
    description: 'Personalize your feed to see content that matters to you',
    color: '#fefce8',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      router.push('/(auth)/login');
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSkip = () => {
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: Platform.OS === 'android' ? 0 : 8 }]}>
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: Platform.OS === 'android' ? 8 : 12 }]}>
        <View style={styles.progressContainer}>
          {ONBOARDING_STEPS.map((step, index) => (
            <View
              key={step.id}
              style={[
                styles.progressDot,
                index <= currentStep && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingVertical: Platform.OS === 'android' ? 24 : 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Icon Container */}
        <View style={[styles.iconContainer, { backgroundColor: step.color, width: Platform.OS === 'android' ? 100 : 120, height: Platform.OS === 'android' ? 100 : 120, borderRadius: Platform.OS === 'android' ? 50 : 60 }]}>
          <Text style={[styles.icon, { fontSize: Platform.OS === 'android' ? 56 : 64 }]}>{step.icon}</Text>
        </View>

        {/* Title */}
        <Text style={[styles.title, { fontSize: Platform.OS === 'android' ? 26 : 32, marginBottom: Platform.OS === 'android' ? 12 : 16 }]}>{step.title}</Text>

        {/* Description */}
        <Text style={[styles.description, { fontSize: Platform.OS === 'android' ? 14 : 16, marginBottom: Platform.OS === 'android' ? 24 : 32 }]}>{step.description}</Text>

        {/* Feature List (only on first step) */}
        {currentStep === 0 && (
          <View style={styles.featureList}>
            <FeatureItem icon="✓" text="Real-time announcements" />
            <FeatureItem icon="✓" text="Campus events" />
            <FeatureItem icon="✓" text="Community engagement" />
            <FeatureItem icon="✓" text="Personalized feed" />
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, { paddingBottom: Platform.OS === 'android' ? 16 : 32 }]}>
        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
        >
          <Text style={styles.nextButtonText}>
            {isLastStep ? 'Get Started' : 'Next'}
          </Text>
          <Text style={styles.nextButtonArrow}>→</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
  },
  progressDotActive: {
    backgroundColor: '#4f46e5',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featureList: {
    width: '100%',
    gap: 16,
    marginTop: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    gap: 12,
  },
  featureIcon: {
    fontSize: 20,
    color: '#10b981',
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 12,
  },
  nextButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButtonArrow: {
    color: '#fff',
    fontSize: 16,
  },
});
