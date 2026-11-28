import { Tabs } from 'expo-router/js-tabs';
import { cn } from 'heroui-native';
import { Award, Calendar, LayoutDashboard, Users, type LucideIcon } from 'lucide-react-native';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';

const NAV_HEIGHT = 84;
const NAV_CONTENT_HEIGHT = 50;
const ICON_SIZE = 22;

const TABS: readonly { name: string; title: string; icon: LucideIcon }[] = [
  { name: 'index', title: 'Dashboard', icon: LayoutDashboard },
  { name: 'events', title: 'Events', icon: Calendar },
  { name: 'points', title: 'Points', icon: Award },
  { name: 'team', title: 'Team', icon: Users },
];

export default function AdminTabsLayout() {
  const insets = useSafeAreaInsets();
  const [accent, muted, surface, border] = useCSSVariable([
    '--color-accent',
    '--color-muted',
    '--color-surface',
    '--color-border',
  ]) as string[];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: muted,
        tabBarStyle: {
          height: Math.max(NAV_HEIGHT, insets.bottom + NAV_CONTENT_HEIGHT),
          backgroundColor: surface,
          borderTopColor: border,
        },
      }}>
      {TABS.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => <Icon size={ICON_SIZE} color={color as string} />,
            tabBarLabel: ({ focused }) => (
              <Text
                className={cn(
                  'font-ui text-nav',
                  focused ? 'font-bold text-accent' : 'font-medium text-muted',
                )}>
                {title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
