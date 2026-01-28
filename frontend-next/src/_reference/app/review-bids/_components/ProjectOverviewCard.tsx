'use client';

import { Tooltip } from '@radix-ui/themes';
import {
  IconBuilding,
  IconClock,
  IconFile,
  IconFolderSymlink,
  IconPencil,
  IconTypography,
  IconUsers,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { type FC, useEffect, useMemo, useState } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DataCell,
  DataList,
  DataListItem,
  Divider,
  ScrollArea,
  StatusSelector,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { useAppData } from '@/context/AppDataContext';
import { useAccess } from '@/hooks';
import { toast } from '@/hooks/use-toast';
import { ACCESS_KEYS } from '@/permissions';
import { useAppSelector } from '@/store/hooks';
import { selectOrganizations } from '@/store/selectors/organizationsSelectors';
import type { CustomStatus, Organization } from '@/types/AppData';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

// Extended type to support both review-bids and client-projects data structures
type ProjectRequestWithOrgs = IProjectRequest & {
  managing_organization?: Organization;
  client_organization?: Organization;
  // Support for client-projects structure
  organization_id?: number;
  client_organization_name?: string;
  managing_organization_name?: string;
  target_date?: string;
  target_languages?: string[] | Array<{ code: string; name?: string }>;
};

interface ProjectOverviewCardProps {
  projectRequest: ProjectRequestWithOrgs;

  // Mode and display control
  mode?: 'read-only' | 'interactive';
  showLastUpdated?: boolean;
  showDueDate?: boolean;
  showTotalPrice?: boolean;
  showStatusSelector?: boolean;
  showActions?: boolean;

  // Optional callbacks
  onEdit?: () => void;
  refetch?: () => void;
  onStatusChange?: (status: string) => void;
  onConvertToProject?: () => void;
}

export const ProjectOverviewCard: FC<ProjectOverviewCardProps> = ({
  projectRequest,
  mode = 'interactive',
  showLastUpdated = false,
  showDueDate = false,
  showTotalPrice = true,
  showStatusSelector = true,
  showActions = true,
  onEdit,
  refetch,
  onStatusChange,
  onConvertToProject,
}) => {
  const { getCustomStatuses } = useAppData();
  const organizations = useAppSelector(selectOrganizations);
  const router = useRouter();
  const [selectedCustomStatus, setSelectedCustomStatus] = useState<string>('');
  const [initialStatus, setInitialStatus] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [customStatuses, setCustomStatuses] = useState<CustomStatus[]>([]);
  const { canManage: canManageProjects } = useAccess(ACCESS_KEYS.PROJECTS);
  const { canManage: canManageBids } = useAccess([ACCESS_KEYS.BIDS, ACCESS_KEYS.CLIENT_BIDS]);

  // Determine if component is in read-only mode
  const isReadOnly = mode === 'read-only';

  // Include both regular files and placeholders in counts
  const filesToTranslate = projectRequest.parameters?.files_to_translate || [];
  const wordCount = filesToTranslate.reduce((sum, f) => {
    const words = Number(f.word_count);
    return sum + (isNaN(words) ? 0 : words);
  }, 0);
  const fileCount = filesToTranslate.length;
  const totalPrice =
    projectRequest.parameters?.pricing?.reduce((sum, p) => sum + p.breakdown.totalPrice, 0) || 0;
  const languages =
    projectRequest.target_languages || projectRequest.parameters?.target_languages || [];

  // Get organization information - support both structures
  // For review-bids: organizations come directly from projectRequest
  // For client-projects: need to look up by ID from store
  let managingOrg = projectRequest.managing_organization;
  let clientOrg = projectRequest.client_organization;

  // If organizations are not directly available, try to get them from store by ID
  if (
    !managingOrg &&
    (projectRequest.organization_id || projectRequest.parameters?.managing_organization)
  ) {
    const managingOrgId =
      projectRequest.organization_id || projectRequest.parameters?.managing_organization;
    const managingOrgIdStr =
      typeof managingOrgId === 'string' || typeof managingOrgId === 'number'
        ? String(managingOrgId)
        : '';
    const managingOrgIdNum =
      typeof managingOrgId === 'number'
        ? managingOrgId
        : typeof managingOrgId === 'string'
          ? Number(managingOrgId)
          : NaN;
    managingOrg = organizations.find(
      (org: Organization) =>
        (managingOrgIdStr ? org.id === managingOrgIdStr : false) ||
        (Number.isFinite(managingOrgIdNum) ? org.zendesk_id === managingOrgIdNum : false),
    );
  }

  if (!clientOrg) {
    const params: unknown = projectRequest.parameters;
    const clientOrgId = isRecord(params) ? params.client_organization : undefined;
    if (!clientOrgId) {
      // no-op: keep clientOrg undefined
    } else {
      const clientOrgIdStr =
        typeof clientOrgId === 'string' || typeof clientOrgId === 'number'
          ? String(clientOrgId)
          : '';
      const clientOrgIdNum =
        typeof clientOrgId === 'number'
          ? clientOrgId
          : typeof clientOrgId === 'string'
            ? Number(clientOrgId)
            : NaN;
      clientOrg = organizations.find(
        (org: Organization) =>
          (clientOrgIdStr ? org.id === clientOrgIdStr : false) ||
          (Number.isFinite(clientOrgIdNum) ? org.zendesk_id === clientOrgIdNum : false),
      );
    }
  }

  // Prepare organization values for DataCell
  // DataCell accepts Organization object or object with name property
  const managingOrgValue = managingOrg
    ? managingOrg
    : projectRequest.managing_organization_name
      ? { name: projectRequest.managing_organization_name }
      : undefined;
  const clientOrgValue = clientOrg
    ? clientOrg
    : projectRequest.client_organization_name
      ? { name: projectRequest.client_organization_name }
      : undefined;

  // Get effective status for fallback in StatusSelector
  const effectiveStatus = projectRequest.custom_status || projectRequest.status || '';

  // Load custom statuses on mount - always load for StatusSelector display
  useEffect(() => {
    const loadStatuses = async () => {
      const statuses = await getCustomStatuses('project_requests');
      setCustomStatuses(statuses);
    };
    void loadStatuses();
  }, [getCustomStatuses]);

  // Set initial selected status from project request - always set regardless of mode
  useEffect(() => {
    if (customStatuses.length === 0) return;

    const currentStatusLabel = projectRequest?.custom_status;

    if (currentStatusLabel) {
      const matchingStatus = customStatuses.find(
        (s) => s.agent_label === currentStatusLabel || s.name === currentStatusLabel,
      );

      if (matchingStatus) {
        const statusLabel = matchingStatus.agent_label || matchingStatus.name;
        setSelectedCustomStatus(statusLabel);
        setInitialStatus(statusLabel);
      }
    } else if (customStatuses.length > 0) {
      const defaultStatus = customStatuses.find((s) => s.default === true);
      if (defaultStatus) {
        const statusLabel = defaultStatus.agent_label || defaultStatus.name;
        setSelectedCustomStatus(statusLabel);
        setInitialStatus(statusLabel);
      }
    }
  }, [projectRequest, customStatuses]);

  const handleUpdateStatus = async () => {
    if (isProjectLocked) {
      toast.warning({
        title: 'Update Rejected',
        description: 'Cannot update status of an awarded or cancelled project.',
      });
      return;
    }
    if (!selectedCustomStatus || !projectRequest.id) return;

    const status = customStatuses.find(
      (s) => s.agent_label === selectedCustomStatus || s.name === selectedCustomStatus,
    );
    if (!status) return;

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('custom_status_id', String(status.id));

      const response = await fetch(
        buildApiUrl(API_ENDPOINTS.PROJECT_REQUEST, { projectRequestId: String(projectRequest.id) }),
        {
          method: 'PUT',
          body: formData,
          credentials: 'include',
        },
      );

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      toast.success({
        title: 'Status Updated',
        description: `Status changed to ${selectedCustomStatus}`,
      });

      // Call custom callback if provided, otherwise use refetch
      if (onStatusChange) {
        onStatusChange(selectedCustomStatus);
      } else if (refetch) {
        refetch();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error({
        title: 'Update Failed',
        description: 'Failed to update status. Please try again.',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const isStatusChanged = useMemo(() => {
    if (!selectedCustomStatus || !initialStatus) return false;
    return initialStatus !== selectedCustomStatus;
  }, [initialStatus, selectedCustomStatus]);

  // Check if the bid is awarded and user is a project manager
  const isAwarded = useMemo(() => {
    const statusName = (selectedCustomStatus || projectRequest.custom_status || '').toLowerCase();
    return statusName.includes('awarded');
  }, [selectedCustomStatus, projectRequest.custom_status]);

  const isProjectLocked = useMemo(() => {
    const statusName = (initialStatus || '').trim().toLowerCase();
    return statusName === 'awarded' || statusName === 'cancelled';
  }, [initialStatus]);

  const canConvertToProject = useMemo(() => {
    return isAwarded && canManageProjects;
  }, [isAwarded, canManageProjects]);

  const handleConvertToProject = async () => {
    if (!projectRequest.id) return;

    // Call custom callback if provided
    if (onConvertToProject) {
      onConvertToProject();
      return;
    }

    setIsConverting(true);
    try {
      const response = await fetch(
        buildApiUrl(API_ENDPOINTS.PROJECT_REQUEST, {
          projectRequestId: String(projectRequest.id),
        }) + '/convert-to-project',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: projectRequest.subject,
            copy_parameters: true,
            copy_attachments: true,
            close_request: false,
          }),
          credentials: 'include',
        },
      );

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
        throw new Error(errorData.detail || 'Failed to convert to project');
      }

      const result = (await response.json()) as { project_id: string };

      toast.success({
        title: 'Success!',
        description: `Project request converted to project successfully. Project ID: ${result.project_id}`,
      });

      // Navigate to the new project
      setTimeout(() => {
        router.push(`/projects/${result.project_id}`);
      }, 1000);
    } catch (error) {
      console.error('Error converting to project:', error);
      toast.error({
        title: 'Conversion Failed',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to convert to project. Please try again.',
      });
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <Card disablePadding size='small' className='review-bid-page__card' isPanel divider='right'>
      <CardHeader
        align='center'
        size='small'
        className='review-bid-page__card-title'
        cardTitle='Project Overview'
        divider
        fixedHeight
      />

      <ScrollArea>
        <CardContent style={{ padding: 'var(--card-padding)' }}>
          <DataList
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'var(--space-5) var(--space-3)',
            }}
            size='medium'
            orientation='vertical'
          >
            {/* Project Status Section */}
            {showStatusSelector && (
              <DataList.Item
                style={{ gridColumn: '1 / -1', marginBottom: 'var(--space-2)' }}
                label='Project Status'
                value={
                  <StatusSelector
                    customStatuses={customStatuses}
                    selectedStatus={selectedCustomStatus || effectiveStatus}
                    onStatusChange={setSelectedCustomStatus}
                    disabled={isReadOnly || isProjectLocked || !canManageBids}
                    placeholder='Select status'
                    showSaveButton={!isReadOnly && isStatusChanged}
                    isStatusChanged={isStatusChanged}
                    isUpdating={isUpdating}
                    onSave={handleUpdateStatus}
                    filterStatuses={(status) => {
                      const statusName = (status.agent_label || status.name || '').toLowerCase();
                      return statusName !== 'solved';
                    }}
                    entityType='bid'
                    mode='dropdown'
                    // showChips
                    size='medium'
                  />
                }
              />
            )}
            {/* Organizations Section */}
            {(managingOrgValue || clientOrgValue) && (
              <>
                <DataListItem
                  label='Client Org'
                  icon={<IconUsers />}
                  value={
                    <DataCell
                      noWrapper
                      emptyText='Not specified'
                      type='organization'
                      value={clientOrgValue}
                    />
                  }
                />
                <DataListItem
                  label='Managing Org'
                  icon={<IconBuilding />}
                  value={
                    <DataCell
                      emptyText='Not specified'
                      noWrapper
                      type='organization'
                      value={managingOrgValue}
                    />
                  }
                />
              </>
            )}

            {/* Files & Words */}
            <>
              <DataListItem
                label='Files'
                icon={<IconFile />}
                value={
                  <DataCell showIcon={false} isHuge noWrapper type='filesCount' value={fileCount} />
                }
              />
              <DataListItem
                label='Words'
                icon={<IconTypography />}
                value={<DataCell isHuge noWrapper type='wordsCount' value={wordCount} />}
              />
            </>

            {/* Last Updated */}
            {showLastUpdated && projectRequest.updated_at && (
              <DataListItem
                // style={{ gridColumn: '1 / -1' }}
                label='Last Updated'
                icon={<IconClock />}
                value={<DataCell noWrapper type='datetime' value={projectRequest.updated_at} />}
              />
            )}

            {/* Due Date */}
            {showDueDate && projectRequest.target_date && (
              <DataListItem
                // style={{ gridColumn: '1 / -1' }}
                label='Due Date'
                icon={<IconClock />}
                value={<DataCell noWrapper type='targetDate' value={projectRequest.target_date} />}
              />
            )}

            {/* Target Languages */}
            {Array.isArray(languages) && languages.length > 0 && (
              <DataListItem
                style={{ gridColumn: '1 / -1' }}
                label='Target Languages'
                value={<DataCell maxVisible={10} noWrapper type='languages' value={languages} />}
              />
            )}

            {/* Total Price */}
            {showTotalPrice && totalPrice > 0 && (
              <>
                <Divider style={{ gridColumn: '1 / -1' }} />
                <DataListItem
                  style={{ gridColumn: '1 / -1', textAlign: 'right' }}
                  label='Total Price'
                  value={
                    <DataCell
                      showIcon
                      isHuge
                      maxVisible={10}
                      noWrapper
                      type='price'
                      value={totalPrice}
                    />
                  }
                />
              </>
            )}

            {/* Description */}
            {(projectRequest.parameters?.project_details?.description ||
              projectRequest.description) && (
              <DataListItem
                style={{ gridColumn: '1 / -1' }}
                label='Description'
                value={
                  <DataCell
                    maxVisible={10}
                    noWrapper
                    type='text'
                    value={
                      projectRequest.parameters?.project_details?.description ||
                      projectRequest.description
                    }
                  />
                }
              />
            )}
          </DataList>

          {/* Actions Footer - only show in interactive mode */}
          {showActions && !isReadOnly && (
            <CardFooter mt='6' style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {onEdit && (
                <Tooltip
                  content='You don’t have permission'
                  open={canManageBids ? false : undefined}
                >
                  <Button
                    variant='outlined'
                    color='secondary'
                    onClick={onEdit}
                    size='small'
                    startIcon={<IconPencil />}
                    disabled={isProjectLocked || !canManageBids}
                    fullWidth
                  >
                    Update Bid
                  </Button>
                </Tooltip>
              )}
              <Tooltip
                content='You don’t have permission'
                open={canManageProjects ? false : undefined}
              >
                <Button
                  variant='contained'
                  highContrast
                  color='primary'
                  onClick={() => {
                    void handleConvertToProject();
                  }}
                  disabled={isConverting || !canConvertToProject}
                  size='small'
                  fullWidth
                  startIcon={<IconFolderSymlink />}
                >
                  {isConverting ? 'Converting...' : 'Convert to Project'}
                </Button>
              </Tooltip>
            </CardFooter>
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
};
