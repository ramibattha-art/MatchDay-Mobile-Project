import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../src/theme';

const icons = {
  index: 'albums-outline',
  manage: 'add-circle-outline',
  cloud: 'cloud-outline',
  dashboard: 'speedometer-outline',
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: {
          backgroundColor: '#0B1812',
          borderTopColor: C.line,
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Records', tabBarLabel: 'RECORDS' }} />
      <Tabs.Screen name="manage" options={{ title: 'Manage', tabBarLabel: 'MANAGE' }} />
      <Tabs.Screen name="cloud" options={{ title: 'Playbook', tabBarLabel: 'PLAYBOOK' }} />
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard', tabBarLabel: 'DASHBOARD' }} />
    </Tabs>
  );
}