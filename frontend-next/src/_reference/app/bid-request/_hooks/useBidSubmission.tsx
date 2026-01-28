import { useCallback, useState } from 'react';
import { BidSubmissionService } from '@/services/bidSubmissionService';
import { useAppSelector } from '@/store/hooks';
import { selectBidState } from '@/store/selectors/bidSelectors';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { useBidAccessMode } from "@/app/bid-request/_hooks/useBidAccessMode";

type SubmissionResult = {
  success: boolean;
  message: string;
  ticketId?: number;
  bidId?: number;
} | null;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

export function useBidSubmission() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult>(null);
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const bidAccessMode = useBidAccessMode();
  const isPmAccess = bidAccessMode === 'pm';
  const bidState = useAppSelector(selectBidState);

  const submitBid = useCallback(async () => {
    setIsSubmitting(true);
    setSubmissionResult(null);

    // For project managers:
    // - managingOrganization = currentOrganization (from sidebar)
    // - clientOrganization = state.managingOrganization (selected client org from dropdown)
    // For clients:
    // - managingOrganization = state.managingOrganization (selected managing org)
    // - clientOrganization = null (or currentOrganization if needed)
    let managingOrganization, clientOrganization;

    if (isPmAccess) {
      managingOrganization = currentOrganization
        ? {
            id: currentOrganization.id,
            name: currentOrganization.name,
          }
        : null;
      clientOrganization = bidState.clientOrganization;
    } else {
      managingOrganization = bidState.managingOrganization;
      clientOrganization = bidState.clientOrganization;
    }

    const payload = {
      projectInformation: bidState.projectInformation,
      files: bidState.files,
      placeholders: bidState.placeholders,
      references: bidState.references,
      timelineSettings: bidState.timelineSettings,
      targetLanguages: bidState.targetLanguages,
      managingOrganization,
      clientOrganization,
    };

    try {
      console.log('Submitting bid request...');
      const result = await BidSubmissionService.submitBidRequest(
        payload,
        bidState.bidId ? String(bidState.bidId) : undefined,
      );
      console.log('Bid submission successful:', result);

      // Backend returns project_request_id (not ticket_id)
      const requestId = result.project_request_id || result.ticket_id;
      console.log('Setting bidId to:', requestId);

      setSubmissionResult({
        success: true,
        message: `Project request submitted successfully! ID: ${requestId}`,
        ticketId: requestId,
        bidId: requestId,
      });

      return result;
    } catch (error: unknown) {
      console.error('Bid submission failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : isRecord(error) && typeof error.message === 'string'
            ? error.message
            : 'Unknown error';
      setSubmissionResult({
        success: false,
        message: `Failed to submit bid request: ${message}`,
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [isPmAccess, currentOrganization, bidState]);

  return {
    isSubmitting,
    submissionResult,
    submitBid,
  };
}
