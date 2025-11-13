import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuthStore } from '@/store/authStore';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import React, { useMemo } from 'react';
import { Dimensions, Platform } from 'react-native';

const { width } = Dimensions.get('window');
const isTablet = width > 768;
const iconSize = isTablet ? 28 : 24;

// Tab Configuration
const studentTabs = [
  { name: 'home', title: 'Home', iconName: 'home', iconType: 'ionicon' },
  { name: 'forum', title: 'Forum', iconName: 'comments', iconType: 'font' },
  { name: 'search', title: 'Search', iconName: 'search', iconType: 'font' },
  { name: 'profile', title: 'Profile', iconName: 'user-circle', iconType: 'font' },
];

const adminTabs = [
  { name: 'home', title: 'Home', iconName: 'home', iconType: 'ionicon' },
  { name: 'forum', title: 'Forum', iconName: 'comments', iconType: 'font' },
  { name: 'search', title: 'Search', iconName: 'search', iconType: 'font' },
  { name: '_create-post', title: 'Create', iconName: 'plus-circle', iconType: 'font' },
  { name: 'profile', title: 'Profile', iconName: 'user-circle', iconType: 'font' },
];

// Icon Renderer Component
const renderTabIcon = (iconType: string, iconName: string, color: string) => {
  if (iconType === 'ionicon') {
    return <Ionicons name={iconName as any} size={iconSize} color={color} style={{ marginBottom: -3 }} />;
  }
  return <FontAwesome name={iconName as any} size={iconSize} color={color} style={{ marginBottom: -3 }} />;
};

export default function MainLayout() {
  const colorScheme = useColorScheme();
  const user = useAuthStore((state) => state.user);
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const borderColor = Colors[colorScheme ?? 'light'].tabIconDefault;
  
  // ✨ Dark mode specific styling
  const isDarkMode = colorScheme === 'dark';
  const navBarBackgroundColor = isDarkMode ? '#1a1a1a' : '#ffffff';
  const navBarBorderColor = isDarkMode ? '#333333' : borderColor + '25';
  const inactiveTintColor = isDarkMode ? '#666666' : borderColor + '70';

  // Determine user role
  const isAdmin = useMemo(() => {
    return user?.role === 'admin' || user?.role === 'super_admin';
  }, [user?.role]);

  const tabs = isAdmin ? adminTabs : studentTabs;

  const commonScreenOptions = useMemo(
    () => ({
      headerShown: false,
      tabBarActiveTintColor: tintColor,
      tabBarInactiveTintColor: inactiveTintColor,
      tabBarStyle: {
        borderTopWidth: 1.5,
        borderTopColor: navBarBorderColor,
        backgroundColor: navBarBackgroundColor,
        paddingBottom: isTablet ? 16 : 12,
        paddingTop: isTablet ? 10 : 8,
        paddingHorizontal: 0,
        marginBottom: Platform.OS === 'android' ? 0 : undefined,
        height: isTablet ? 80 : 70,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: isDarkMode ? 0.3 : 0.08,
        shadowRadius: 4,
        elevation: isDarkMode ? 12 : 8,
      },
      tabBarLabelStyle: {
        fontSize: isTablet ? 12 : 10,
        fontWeight: '600' as const,
        marginTop: 2,
        color: isDarkMode ? '#fff' : '#000',
      },
      tabBarItemStyle: {
        paddingVertical: isTablet ? 6 : 4,
      },
    }),
    [tintColor, navBarBackgroundColor, navBarBorderColor, inactiveTintColor, isDarkMode]
  );

  return (
    <Tabs screenOptions={commonScreenOptions}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => renderTabIcon(tab.iconType, tab.iconName, color),
          }}
        />
      ))}
    </Tabs>
  );
}