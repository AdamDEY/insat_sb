import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { StatusPill } from '@/components/status-pill';
import { APPLICATION_STATUS_PILLS } from '@/lib/calls';
import type { Applicant, ApplicationStatus } from '@/types/call';

const DECISIONS: readonly { status: ApplicationStatus; label: string }[] = [
  { status: 'accepted', label: 'Accept' },
  { status: 'shortlisted', label: 'Shortlist' },
  { status: 'not_selected', label: 'Decline' },
];

type ApplicantCardProps = {
  applicant: Applicant;
  positionTitle: string;
  isBusy: boolean;
  onDecide: (status: ApplicationStatus) => void;
};

/** One application with the same facts for everyone, and the three decisions. */
export function ApplicantCard({ applicant, positionTitle, isBusy, onDecide }: ApplicantCardProps) {
  return (
    <View className="gap-2 rounded-card border border-border bg-surface p-3.5">
      <View className="flex-row items-center justify-between gap-2">
        <AppText variant="cardTitle" className="flex-1">
          {applicant.name}
        </AppText>
        <StatusPill status={APPLICATION_STATUS_PILLS[applicant.status]} />
      </View>
      <AppText variant="meta">
        {positionTitle} · {applicant.detail}
      </AppText>
      <AppText variant="meta">{applicant.email}</AppText>
      <AppText className="text-ink-secondary">{applicant.motivation}</AppText>
      <View className="flex-row gap-2">
        {DECISIONS.map((decision) => (
          <AppButton
            key={decision.status}
            label={decision.label}
            variant={decision.status === 'accepted' ? 'primary' : 'outline'}
            size="sm"
            className="flex-1 px-1"
            isDisabled={isBusy || applicant.status === decision.status}
            onPress={() => onDecide(decision.status)}
          />
        ))}
      </View>
    </View>
  );
}
