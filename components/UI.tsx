import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface ProgressBarProps {
  value: number;
  maxValue?: number;
  color?: string;
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  maxValue = 100,
  color = '#6366f1',
  height = 4,
}) => {
  const percentage = Math.min((value / maxValue) * 100, 100);

  return (
    <View style={[styles.container, { height }]}>
      <View
        style={[
          styles.progress,
          {
            width: `${percentage}%`,
            backgroundColor: color,
            height,
          },
        ]}
      />
    </View>
  );
};

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}) => {
  const animatedValue = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 500,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: '#e5e7eb',
          opacity: animatedValue,
        },
        style,
      ]}
    />
  );
};

interface CardProps {
  children: React.ReactNode;
  style?: any;
  padding?: number;
  borderRadius?: number;
  shadow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 16,
  borderRadius = 12,
  shadow = true,
}) => {
  return (
    <View
      style={[
        {
          padding,
          borderRadius,
          backgroundColor: '#fff',
          ...(shadow && {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
          }),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: any;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  style,
}) => {
  const colors = {
    primary: { bg: '#eef2ff', text: '#4f46e5' },
    success: { bg: '#ecfdf5', text: '#059669' },
    warning: { bg: '#fef3c7', text: '#d97706' },
    danger: { bg: '#fee2e2', text: '#dc2626' },
  };

  const sizes = {
    sm: { padding: 4, fontSize: 12 },
    md: { padding: 6, fontSize: 13 },
    lg: { padding: 8, fontSize: 14 },
  };

  const colors_selected = colors[variant];
  const size_selected = sizes[size];

  return (
    <View
      style={[
        {
          paddingHorizontal: size_selected.padding + 4,
          paddingVertical: size_selected.padding,
          backgroundColor: colors_selected.bg,
          borderRadius: 6,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: size_selected.fontSize,
          fontWeight: '600',
          color: colors_selected.text,
        }}
      >
        {label}
      </Text>
    </View>
  );
};

interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onDismiss,
}) => {
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  return (
    <Animated.View
      style={[
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: '#fee2e2',
          borderLeftWidth: 4,
          borderLeftColor: '#dc2626',
          padding: 12,
          marginBottom: 16,
          borderRadius: 8,
        },
      ]}
    >
      <Text
        style={{
          color: '#dc2626',
          fontSize: 14,
          fontWeight: '500',
        }}
      >
        {message}
      </Text>
    </Animated.View>
  );
};

interface SuccessMessageProps {
  message: string;
  onDismiss?: () => void;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({
  message,
  onDismiss,
}) => {
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  return (
    <Animated.View
      style={[
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: '#ecfdf5',
          borderLeftWidth: 4,
          borderLeftColor: '#059669',
          padding: 12,
          marginBottom: 16,
          borderRadius: 8,
        },
      ]}
    >
      <Text
        style={{
          color: '#059669',
          fontSize: 14,
          fontWeight: '500',
        }}
      >
        {message}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 4,
  },
});
