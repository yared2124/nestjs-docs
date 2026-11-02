import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { DocsScreen, SectionScreen } from '../screens/DocsScreen';
import DocScreen from '../screens/DocScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Four tabs only. There is no Downloads tab: all docs are bundled in the app.
function Tabs() {
  const { c } = useApp();
  const icon = (active: any, inactive: any) => ({ color, focused }: { color: string; focused: boolean }) => (
    <Ionicons name={focused ? active : inactive} size={22} color={color} />
  );
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.red,
        tabBarInactiveTintColor: c.sub,
        tabBarStyle: { backgroundColor: c.bg, borderTopColor: c.border },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: icon('home', 'home-outline') }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarIcon: icon('search', 'search-outline') }} />
      <Tab.Screen name="Bookmarks" component={BookmarksScreen} options={{ tabBarIcon: icon('bookmark', 'bookmark-outline') }} />
      <Tab.Screen name="More" component={SettingsScreen} options={{ tabBarIcon: icon('settings', 'settings-outline') }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
      <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="Tabs" component={Tabs} options={{ animation: 'fade' }} />
      <Stack.Screen name="Docs" component={DocsScreen} />
      <Stack.Screen name="Section" component={SectionScreen} />
      <Stack.Screen name="Doc" component={DocScreen} />
    </Stack.Navigator>
  );
}
