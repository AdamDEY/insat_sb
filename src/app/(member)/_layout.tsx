import { House, Ticket, Trophy, User } from 'lucide-react-native';

import { BottomTabs } from '@/components/bottom-tabs';

const TABS = [
  { name: 'index', title: 'Home', icon: House },
  { name: 'tickets', title: 'Tickets', icon: Ticket },
  { name: 'activity', title: 'Activity', icon: Trophy },
  { name: 'profile', title: 'Profile', icon: User },
];

export default function MemberTabsLayout() {
  return <BottomTabs tabs={TABS} />;
}
