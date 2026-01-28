import { clsx } from 'clsx';
import {
  IconBuilding,
  IconCalendar,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconClockHour3,
  IconFiles,
  IconFileText,
  IconLanguage,
  IconLoader2,
  IconSend,
  IconUpload,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ChangesReview } from '@/app/bid-request/_components/ChangesReview';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { useBidSubmission } from '@/app/bid-request/_hooks/useBidSubmission';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import { Button, Card, FileFormatIcon, LocaleTag, Select } from '@/components/ui';
import { api } from '@/lib/api';
import type { BidChanges } from '@/services/changesDetectionService';
import { ChangesDetectionService } from '@/services/changesDetectionService';
import type { ManagingOrganization } from '@/services/organizationsService';
import { OrganizationsService } from '@/services/organizationsService';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidState } from '@/store/selectors/bidSelectors';
import { resetBidState, setManagingOrganization } from '@/store/slices/bidSlice';

export const SummaryStep = () => {
  const dispatch = useAppDispatch();
  const {
    files,
    placeholders,
    bidId,
    targetLanguages,
    timelineSettings,
    projectInformation,
    managingOrganization,
  } = useAppSelector(selectBidState);
  const totalWords = [...files, ...placeholders].reduce(
    (sum, item) => sum + (Number(item.word_count) || 0),
    0,
  );
  const { isSubmitting, submissionResult, submitBid } = useBidSubmission();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [managingOrganizations, setManagingOrganizations] = useState<ManagingOrganization[]>([]);
  const [loadingOrganizations, setLoadingOrganizations] = useState(false);
  const [bidChanges, setBidChanges] = useState<BidChanges | null>(null);

  const router = useRouter();

  // Load managing organizations on component mount
  useEffect(() => {
    const loadManagingOrganizations = async () => {
      setLoadingOrganizations(true);
      try {
        const organizations = await OrganizationsService.getManagingOrganizations();
        setManagingOrganizations(organizations);

        // Set default managing organization if not already set
        if (!managingOrganization && organizations.length > 0) {
          // Try to find default organization ID from config (staging: 23275512784157, production: 19525346957725)
          const defaultOrgIds = ['23275512784157', '19525346957725']; // staging and production default_org_id

          let defaultOrg = organizations.find((org) => defaultOrgIds.includes(org.id));

          // If default org not found, use first organization
          if (!defaultOrg) {
            defaultOrg = organizations[0];
          }

          dispatch(setManagingOrganization(defaultOrg));
        }
      } catch (error) {
        console.error('Failed to load managing organizations:', error);
      } finally {
        setLoadingOrganizations(false);
      }
    };

    loadManagingOrganizations();
  }, [dispatch, managingOrganization]);

  // Load original bid data if this is an update and detect changes
  useEffect(() => {
    const loadOriginalBidAndDetectChanges = async () => {
      if (bidId) {
        try {
          // Fetch original bid data using the same API helper as review-bids
          console.log('🔍 Loading original bid data for ID:', bidId);
          const response = await api.get(`/hermes-api/v1/project-requests/${bidId}`);

          if (response.success) {
            const originalData = response.data;
            console.log('🔍 Original bid data loaded:', originalData);

            // Detect changes between original and current state
            const currentBidData = {
              target_languages: targetLanguages,
              files_to_translate: [...files, ...placeholders].map((file) => ({
                filename: file.name,
                word_count: file.word_count,
                translation_methodology: file.translation_methodology,
                source_language: file.source_language,
                content_type: file.content_type,
                is_placeholder: 'is_placeholder' in file ? file.is_placeholder : false,
              })),
            };

            console.log('🔍 Current bid data:', currentBidData);
            const changes = ChangesDetectionService.detectChanges(originalData, currentBidData);
            console.log('🔍 Detected changes:', changes);
            setBidChanges(changes);
          } else {
            console.error('Failed to fetch original bid data:', response.message);
          }
        } catch (error) {
          console.error('Failed to load original bid data:', error);
        }
      }
    };

    loadOriginalBidAndDetectChanges();
  }, [bidId, targetLanguages, files, placeholders]);

  const handleBidSubmit = async () => {
    await submitBid();
  };

  const handleReset = useCallback(() => {
    dispatch(resetBidState());
  }, [dispatch]);

  useEffect(() => {
    if (submissionResult && submissionResult.success) {
      if (bidId) {
        setIsRedirecting(true);
        handleReset();
        router.back();
      } else {
        setTimeout(() => {
          setIsRedirecting(true);
          handleReset();
          router.push(`/review-bids/${submissionResult.bidId}`);
        }, 1000);
      }
    }
  }, [submissionResult, router, handleReset, bidId]);

  if (isRedirecting) return null;

  if (isSubmitting || submissionResult) {
    return (
      <Card
        className={clsx(
          'bid-request__submission-card',
          isSubmitting
            ? 'bid-request__submission-card--submitting'
            : submissionResult?.success
              ? 'bid-request__submission-card--success'
              : submissionResult?.success === false
                ? 'bid-request__submission-card--error'
                : null,
        )}
      >
        <div className='bid-request__submission-content'>
          {isSubmitting ? (
            <>
              <IconLoader2 className='bid-request__submission-loader' />
              <div>
                <h2 className='bid-request__submission-title bid-request__submission-title--submitting'>
                  Submitting Request...
                </h2>
                <p className='bid-request__submission-message bid-request__submission-message--submitting'>
                  Creating project and uploading files
                </p>
              </div>
            </>
          ) : submissionResult?.success ? (
            <>
              <IconCircleCheck className='bid-request__submission-icon bid-request__submission-icon--success' />
              <div>
                <h2 className='bid-request__submission-title bid-request__submission-title--success'>
                  Success!
                </h2>
                <p className='bid-request__submission-message bid-request__submission-message--success'>
                  {submissionResult.message}
                </p>
              </div>
            </>
          ) : (
            <>
              <IconCircleX className='bid-request__submission-icon bid-request__submission-icon--error' />
              <div>
                <h2 className='bid-request__submission-title bid-request__submission-title--error'>
                  Error
                </h2>
                <p className='bid-request__submission-message bid-request__submission-message--error'>
                  {submissionResult?.message}
                </p>
              </div>
              <div
                className='bid-request__submission-buttons flex-flex-between'
                style={{ marginTop: '24px' }}
              >
                <Button
                  className='bid-request__button'
                  variant='outlined'
                  color='default'
                  size='small'
                  onClick={() => {
                    void handleBidSubmit();
                  }}
                >
                  Retry
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>
    );
  }

  return (
    <>
      {/* Show changes review for bid updates */}
      {bidId && (
        <div style={{ marginBottom: '16px' }}>
          {bidChanges && bidChanges.hasChanges ? (
            <ChangesReview changes={bidChanges} />
          ) : bidChanges && !bidChanges.hasChanges ? (
            <Card
              style={{
                padding: '16px',
                backgroundColor: '#f0fdf4',
                border: '1px solid #16a34a',
                borderRadius: '8px',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: '#16a34a',
                  fontWeight: '500',
                }}
              >
                ✅ No changes detected - your bid request is up to date
              </div>
            </Card>
          ) : (
            <Card
              style={{
                padding: '16px',
                backgroundColor: '#f3f4f6',
                border: '1px solid #9ca3af',
                borderRadius: '8px',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  fontStyle: 'italic',
                }}
              >
                Loading changes comparison...
              </div>
            </Card>
          )}
        </div>
      )}

      <Card className='bid-request__summary-card'>
        <div className='bid-request__summary-header flex-flex-between'>
          <div>
            <h4 className='bid-request__card-heading'>Request Summary</h4>
            <p className='bid-request__card-description' style={{ marginBottom: 0 }}>
              Review your translation request details
            </p>
          </div>
          <div className='bid-request__summary-actions'>
            {timelineSettings.rush_job && (
              <div className='bid-request__rush'>
                <IconClock size={20} className='bid-request__rush-icon' />
                <span className='bid-request__rush-text'>Rush Job</span>
              </div>
            )}
            {!isSubmitting && !submissionResult && (
              <Button
                variant='contained'
                color='secondary'
                startIcon={<IconSend />}
                onClick={() => {
                  void handleBidSubmit();
                }}
                disabled={!managingOrganization}
              >
                Submit Request
              </Button>
            )}
          </div>
        </div>

        <div className='bid-request__summary-grid'>
          <div className='bid-request__summary-section'>
            <h4 className='bid-request__summary-section-title'>
              <IconFileText size={18} /> Project Overview
            </h4>
            <div className='bid-request__summary-info'>
              <div>
                <strong>Name:</strong> {projectInformation.project_name}
              </div>
              {projectInformation.project_description && (
                <div>
                  <strong>Description:</strong> {projectInformation.project_description}
                </div>
              )}
              <div className='bid-request__summary-meta'>
                <span>
                  <strong>Files:</strong> {files.length}
                </span>
                <span>
                  <strong>Words:</strong> {totalWords.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className='bid-request__summary-section'>
            <h4 className='bid-request__summary-section-title'>
              <IconBuilding size={18} /> Managing Organization
            </h4>
            <div className='bid-request__summary-info'>
              <div style={{ maxWidth: '300px' }}>
                <Select
                  placeholder={
                    loadingOrganizations
                      ? 'Loading organizations...'
                      : 'Choose managing organization'
                  }
                  size='medium'
                  variant='surface'
                  value={managingOrganization?.id || ''}
                  onValueChange={(value) => {
                    const selectedOrg = managingOrganizations.find((org) => org.id === value);
                    setManagingOrganization(selectedOrg || null);
                  }}
                  options={managingOrganizations.map((org) => ({
                    value: org.id,
                    label: org.name,
                  }))}
                  disabled={loadingOrganizations || managingOrganizations.length === 0}
                  className='bid-request__managing-org-select'
                />
                {!loadingOrganizations && managingOrganizations.length === 0 && (
                  <p
                    style={{
                      marginTop: '8px',
                      fontSize: '12px',
                      color: '#ef4444',
                      fontStyle: 'italic',
                    }}
                  >
                    No managing organizations available
                  </p>
                )}
              </div>
            </div>
          </div>

          {targetLanguages.length > 0 && (
            <div className='bid-request__summary-section'>
              <h4 className='bid-request__summary-section-title'>
                <IconLanguage size={18} /> Target Languages
              </h4>
              <div className='bid-request__languages'>
                {targetLanguages.map((language) => (
                  <LocaleTag key={language} localeCode={language} size='small' variant='table' />
                ))}
              </div>
            </div>
          )}

          {(files.length > 0 || placeholders.length > 0) && (
            <div className='bid-request__summary-section'>
              <h4 className='bid-request__summary-section-title'>
                <IconFiles size={18} /> Files & Methods
              </h4>
              <div className='bid-request__files-list'>
                {files.map((file, index) => {
                  const extension = file.name.split('.').pop() || '';
                  const fileInfo = getFileInfoFromExtension(extension);
                  return (
                    <div
                      key={`file-${index}`}
                      className='bid-request__file'
                      style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}
                    >
                      <FileFormatIcon
                        fileName={file.name}
                        format={fileInfo?.format}
                        color={fileInfo?.color}
                        size='2xsmall'
                        // showIcon={true}
                      />
                      <div style={{ flex: 1 }}>
                        <div className='bid-request__file-header'>
                          <div className='bid-request__file-name'>
                            <span>{file.name}</span>
                          </div>
                          <div title='File ready to upload' className='bid-request__file-status'>
                            <IconUpload size={12} />
                          </div>
                        </div>
                        <div className='bid-request__file-details'>
                          Methodology: {file.translation_methodology.name} • Words:{' '}
                          {file.word_count.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {placeholders.map((placeholder, index) => {
                  const fileInfo = getFileInfoFromExtension(placeholder.extension);
                  return (
                    <div
                      key={`placeholder-${index}`}
                      className='bid-request__file bid-request__file--placeholder'
                      style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}
                    >
                      <FileFormatIcon
                        format={fileInfo?.format}
                        color={fileInfo?.color}
                        icon={fileInfo?.icon}
                        size='2xsmall'
                      />
                      <div style={{ flex: 1 }}>
                        <div className='bid-request__file-header'>
                          <div className='bid-request__file-name'>
                            <span>{placeholder.name}</span>
                          </div>
                          <div
                            title='Placeholder - to be uploaded later'
                            className='bid-request__file-status'
                          >
                            <IconClockHour3 size={12} />
                          </div>
                        </div>
                        <div className='bid-request__file-details'>
                          Methodology: {placeholder.translation_methodology.name} • Words:{' '}
                          {placeholder.word_count.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(timelineSettings.bid_due_date ||
            timelineSettings.project_due_date ||
            !!timelineSettings?.milestones?.length) && (
            <div className='bid-request__summary-section'>
              <h4 className='bid-request__summary-section-title'>
                <IconCalendar size={18} /> Timeline
              </h4>
              <div className='bid-request__timeline'>
                {timelineSettings.bid_due_date && (
                  <div>
                    <strong>Bid Due:</strong>{' '}
                    {new Date(timelineSettings.bid_due_date).toLocaleDateString()}
                  </div>
                )}
                {timelineSettings.project_due_date && (
                  <div>
                    <strong>Project Due:</strong>{' '}
                    {new Date(timelineSettings.project_due_date).toLocaleDateString()}
                  </div>
                )}
                {!!timelineSettings?.milestones?.length && (
                  <div>
                    <strong>Milestones:</strong>
                    <div className='bid-request__milestones'>
                      {timelineSettings.milestones.map((milestone, index) => (
                        <div
                          key={index}
                          className='bid-request__milestone'
                          style={{ marginBottom: '12px' }}
                        >
                          <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                            • {milestone.name}{' '}
                            {milestone.due_date &&
                              `(${new Date(milestone.due_date).toLocaleDateString()})`}
                          </div>
                          {/* Show associated files and languages */}
                          {(milestone.files?.length || milestone.languages?.length) && (
                            <div
                              style={{
                                marginLeft: '12px',
                                fontSize: '12px',
                                color: 'var(--gray-10)',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '8px',
                                alignItems: 'center',
                              }}
                            >
                              {milestone.files && milestone.files.length > 0 && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <IconFileText size={12} />
                                  {milestone.files
                                    .map((fileId) => {
                                      const file = [...files, ...placeholders].find(
                                        (f) => f.id === fileId,
                                      );
                                      return file?.name;
                                    })
                                    .filter(Boolean)
                                    .join(', ')}
                                </span>
                              )}
                              {milestone.languages && milestone.languages.length > 0 && (
                                <div
                                  style={{
                                    display: 'flex',
                                    gap: '4px',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                  }}
                                >
                                  {milestone.languages.map((lang) => (
                                    <LocaleTag
                                      key={lang}
                                      localeCode={lang}
                                      size='small'
                                      variant='table'
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
      <StepsChangeButtons onSubmit={() => {}} isDisabled={!managingOrganization} />
    </>
  );
};
