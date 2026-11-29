import { cn } from 'heroui-native';
import { Text, type TextProps } from 'react-native';

const VARIANTS = {
  score: 'font-display text-score font-bold text-ink',
  rank: 'font-display text-rank font-bold text-ink',
  hero: 'font-display text-hero font-bold tracking-[-0.5px] text-ink',
  titleXl: 'font-display text-title-xl font-bold tracking-[-0.4px] text-ink',
  titleL: 'font-display text-title-l font-bold tracking-[-0.4px] text-ink',
  callTitle: 'font-display text-call-title font-bold text-ink',
  titleM: 'font-display text-title-m font-bold tracking-[-0.3px] text-ink',
  titleS: 'font-display text-title-s font-bold text-ink',
  titleXs: 'font-display text-title-xs font-bold text-ink',
  stat: 'font-display text-stat font-bold text-ink',
  section: 'font-ui text-section font-bold text-ink',
  cardTitle: 'font-ui text-card-title font-semibold text-ink',
  lead: 'font-ui text-lead text-ink-body',
  body: 'font-ui text-body text-ink-body',
  row: 'font-ui text-row font-semibold text-ink',
  label: 'font-ui text-label font-semibold text-ink-secondary',
  meta: 'font-ui text-meta text-muted',
  small: 'font-ui text-small text-muted',
  caption: 'font-ui text-caption font-semibold text-muted',
  nav: 'font-ui text-nav font-medium text-muted',
  overline: 'font-ui text-overline font-bold uppercase tracking-[0.5px] text-muted',
  code: 'font-code text-code font-medium tracking-[1.5px] text-ink',
} as const;

type AppTextProps = TextProps & {
  variant?: keyof typeof VARIANTS;
};

/** Text in one of the design's type styles. Override colour with `className`. */
export function AppText({ variant = 'body', className, ...props }: AppTextProps) {
  return <Text className={cn(VARIANTS[variant], className)} {...props} />;
}
