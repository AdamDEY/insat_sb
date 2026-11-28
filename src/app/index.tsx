import { Redirect } from 'expo-router';

/** Opens the admin side while it is the only part being built. */
export default function IndexScreen() {
  return <Redirect href="/admin" />;
}
