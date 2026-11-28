import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';

type AdminPlaceholderProps = {
  title: string;
};

/** Stands in for an admin tab whose screen isn't built yet. */
export function AdminPlaceholder({ title }: AdminPlaceholderProps) {
  return (
    <Screen>
      <ScreenHeader title={title} />
      <AppText>This screen is not built yet.</AppText>
    </Screen>
  );
}
