import { Stack } from 'expo-router';

/** Admin tabs, plus the full-screen forms that cover the bottom nav. */
export default function AdminLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
