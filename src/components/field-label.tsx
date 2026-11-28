import { AppText } from '@/components/app-text';

type FieldLabelProps = {
  children: string;
};

/** Visible label for controls that aren't a HeroUI TextField. */
export function FieldLabel({ children }: FieldLabelProps) {
  return <AppText variant="label">{children}</AppText>;
}
