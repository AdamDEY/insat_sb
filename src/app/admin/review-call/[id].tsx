import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ApplicantCard } from '@/components/applicant-card';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { UnderlineTabs } from '@/components/underline-tabs';
import { useAction } from '@/hooks/useAction';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import { closeCall, fetchApplicants, fetchCall, setApplicationStatus } from '@/lib/calls-api';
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
  const load = useCallback(async () => {
    const [{ call }, applicants] = await Promise.all([fetchCall(id), fetchApplicants(id)]);

    return { call, applicants };
  }, [id]);
  const { data, hasFailed, reload } = useAsyncData(load);
  const { run, isBusy, failure } = useAction();
  const [tab, setTab] = useState<ApplicationStatus | 'all'>('all');
  const [isConfirmingClose, setIsConfirmingClose] = useState(false);
  const call = data?.call;
  const shown = data?.applicants.filter((item) => tab === 'all' || item.status === tab) ?? [];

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
      <DataState isLoading={!data} hasFailed={hasFailed} onRetry={reload} />
      <UnderlineTabs options={TABS} value={tab} onChange={setTab} />
      <FailureBanner message={failure} />
      {data && shown.length === 0 ? <AppText>No applications here yet.</AppText> : null}
      {shown.map((applicant) => (
        <ApplicantCard
          key={applicant.id}
          applicant={applicant}
          positionTitle={
            call?.positions.find((position) => position.id === applicant.positionId)?.title ?? ''
          }
          isBusy={isBusy}
          onDecide={async (status) => {
            if (await run(() => setApplicationStatus(applicant.id, status))) reload();
          }}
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
          if (await run(() => closeCall(id))) reload();
        }}
      />
    </AdminFormScreen>
  );
}
