import { Award, Calendar, LayoutDashboard, Users } from 'lucide-react-native';

import { BottomTabs } from '@/components/bottom-tabs';

const TABS = [
  { name: 'index', title: 'Dashboard', icon: LayoutDashboard },
  { name: 'events', title: 'Events', icon: Calendar },
  { name: 'points', title: 'Points', icon: Award },
  { name: 'team', title: 'Team', icon: Users },
];

export default function AdminTabsLayout() {
  return <BottomTabs tabs={TABS} />;
}
