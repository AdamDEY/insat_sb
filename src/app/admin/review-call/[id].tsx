import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ApplicantCard } from '@/components/applicant-card';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { UnderlineTabs } from '@/components/underline-tabs';
import { useAction } from '@/hooks/useAction';
import { useApplicants } from '@/hooks/useApplicants';
import { useCall } from '@/hooks/useCall';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import { closeCall, setApplicationStatus } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';
import type { ApplicationStatus } from '@/types/call';

const TABS: readonly { value: ApplicationStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'under_review', label: 'Under review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'not_selected', label: 'Declined' },
];

/** Screen 25 of the design: the applicants of one call. */
export default function ReviewCallScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: call, isError, refetch } = useCall(id);
  const applicants = useApplicants(id);
  const { run, isBusy, failure } = useAction([
    queryKeys.calls,
    queryKeys.applicants(id),
    queryKeys.applications,
  ]);
  const [tab, setTab] = useState<ApplicationStatus | 'all'>('all');
  const [isConfirmingClose, setIsConfirmingClose] = useState(false);
  const shown = applicants.data?.filter((item) => tab === 'all' || item.status === tab) ?? [];

  return (
    <AdminFormScreen
      title={call?.title ?? 'Open call'}
      subtitle={call ? getCallMeta(call) : 'Applicants'}
      footer={
        <AppButton
          label={call && !isCallOpen(call) ? 'Call closed' : 'Close call'}
          variant="destructive"
          size="md"
          className="flex-1"
          isDisabled={isBusy || !call || !isCallOpen(call)}
          onPress={() => setIsConfirmingClose(true)}
        />
      }>
      <DataState
        isLoading={call === undefined || !applicants.data}
        hasFailed={isError || applicants.isError}
        onRetry={() => {
          void refetch();
          void applicants.refetch();
        }}
      />
      <UnderlineTabs options={TABS} value={tab} onChange={setTab} />
      <FailureBanner message={failure} />
      {applicants.data && shown.length === 0 ? <AppText>No applications here yet.</AppText> : null}
      {shown.map((applicant) => (
        <ApplicantCard
          key={applicant.id}
          applicant={applicant}
          positionTitle={
            call?.positions.find((position) => position.id === applicant.positionId)?.title ?? ''
          }
          isBusy={isBusy}
          onDecide={(status) => void run(() => setApplicationStatus(applicant.id, status))}
        />
      ))}
      <ConfirmDialog
        isOpen={isConfirmingClose}
        title="Close this call?"
        message="Members can’t apply any more. This can’t be undone."
        confirmLabel="Close call"
        dismissLabel="Keep it open"
        onCancel={() => setIsConfirmingClose(false)}
        onConfirm={async () => {
          setIsConfirmingClose(false);
          await run(() => closeCall(id));
        }}
      />
    </AdminFormScreen>
  );
}
