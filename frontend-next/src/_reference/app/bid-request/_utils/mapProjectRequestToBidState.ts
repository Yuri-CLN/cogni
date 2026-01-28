import type { IProjectRequest } from '@/app/review-bids/_types';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
  TMilestone,
  TMilestoneGroup,
} from '@/types/bidTypes';

type BidOrganizationRef = { id: string; name: string };

interface MappedBidEditState {
  bidId: number | null;
  bidSubject: string | null;
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
  targetLanguages: string[];
  timelineSettings: ITimelineSettingsDetails;
  projectInformation: IProjectInformationDetails;
  managingOrganization: BidOrganizationRef | null;
  clientOrganization: BidOrganizationRef | null;
}

type MilestoneInput = {
  id?: string | number;
  name: string;
  due_date: string;
  files?: string[];
  languages?: string[];
};

function mapMilestones(milestones?: MilestoneInput[]): TMilestone[] {
  if (!Array.isArray(milestones)) return [];
  return milestones.map((m, index) => ({
    id: m.id ? String(m.id) : String(index),
    name: m.name,
    due_date: m.due_date,
    files: m.files,
    languages: m.languages,
  }));
}

function normalizeMethodology(input: unknown): {
  code: string;
  name: string;
  customComponents?: unknown;
} {
  if (typeof input === 'string') {
    return { code: input, name: input };
  }
  if (input && typeof input === 'object') {
    const obj = input as { code?: unknown; name?: unknown; customComponents?: unknown };
    return {
      code: typeof obj.code === 'string' ? obj.code : '',
      name: typeof obj.name === 'string' ? obj.name : '',
      ...(obj.customComponents ? { customComponents: obj.customComponents } : {}),
    };
  }
  return { code: '', name: '' };
}

export function mapProjectRequestToBidState(projectRequest: IProjectRequest): MappedBidEditState {
  const params = projectRequest.parameters || {};

  const descriptionFromParams = params.project_details?.description;
  const descriptionFromTicket = projectRequest.description;
  const finalDescription = descriptionFromParams || descriptionFromTicket || '';

  const projectInformation: IProjectInformationDetails = {
    project_name: projectRequest.subject || 'Untitled Project',
    study_id: params.project_details?.study_id || '',
    project_description: finalDescription,
    special_instructions: params.project_details?.special_instructions || '',
    glossary_requirements: params.project_details?.glossary_requirements || '',
    style_guide_requirements: params.project_details?.style_guide_requirements || '',
  };

  const targetLangs = params.target_languages || [];
  const targetLanguages =
    Array.isArray(targetLangs) && targetLangs.length > 0
      ? typeof targetLangs[0] === 'string'
        ? (targetLangs as string[])
        : (targetLangs as Array<{ code: string }>).map((lang) => lang.code)
      : [];

  const timelineParams = params.timeline as { milestone_groups?: TMilestoneGroup[] } | undefined;
  const timelineSettings: ITimelineSettingsDetails = {
    bid_due_date: params.timeline?.bid_due_date || '',
    project_due_date: params.timeline?.project_due_date || '',
    rush_job: params.timeline?.rush_job || false,
    milestones: mapMilestones(params.timeline?.milestones),
    milestone_groups: timelineParams?.milestone_groups || [],
  };

  const allFiles = Array.isArray(params.files_to_translate) ? params.files_to_translate : [];

  const files: IBidFileDetails[] = allFiles
    .filter((f) => !f.is_placeholder)
    .map((f) => {
      const fileUuid = (f as { file_uuid?: string }).file_uuid;
      const fileId = fileUuid || f.filename || `file-${Date.now()}`;
      const ext = f.extension || (f.filename?.split('.').pop() ?? '');
      return {
        id: fileId,
        fileId,
        file: (f as { file?: File }).file,
        name: f.filename || 'unknown.txt',
        file_size: (f as { file_size?: number }).file_size ?? 0,
        file_type: (f as { file_type?: string }).file_type ?? 'application/octet-stream',
        source_language: (f as { source_language?: string }).source_language ?? '',
        content_type: (f as { content_type?: string }).content_type ?? 'application/octet-stream',
        word_count: Number((f as { word_count?: unknown }).word_count) || 0,
        translation_methodology: normalizeMethodology(
          (f as { translation_methodology?: unknown }).translation_methodology,
        ),
        redaction_required: (f as { redaction_required?: boolean }).redaction_required ?? false,
        timestamp: (f as { timestamp?: number }).timestamp ?? Date.now(),
        is_reference: (f as { is_reference?: boolean }).is_reference ?? false,
        is_placeholder: false,
        extension: ext,
      } as IBidFileDetails;
    });

  const placeholders: IBidPlaceholderDetails[] = allFiles
    .filter((f) => !!f.is_placeholder)
    .map((f) => {
      const safeName = f.filename || `placeholder-${Date.now()}.txt`;
      const fileUuid = (f as { file_uuid?: string }).file_uuid;
      return {
        id: fileUuid || safeName,
        name: safeName,
        extension: f.extension || (safeName.split('.').pop() ?? ''),
        word_count: Number((f as { word_count?: unknown }).word_count) || 0,
        translation_methodology: normalizeMethodology(
          (f as { translation_methodology?: unknown }).translation_methodology,
        ),
        source_language: (f as { source_language?: string }).source_language ?? '',
        content_type: (f as { content_type?: string }).content_type ?? 'application/octet-stream',
        redaction_required: (f as { redaction_required?: boolean }).redaction_required ?? false,
        timestamp: (f as { timestamp?: number }).timestamp ?? Date.now(),
        is_reference: false,
        is_placeholder: true,
      } as IBidPlaceholderDetails;
    });

  const managingOrgRoot = (
    projectRequest as unknown as {
      managing_organization?: { id: string | number; name: string };
    }
  ).managing_organization;
  const managingOrgFromOrganizations = projectRequest.organizations?.managing_organization;
  const managingOrgParam = params.managing_organization;
  const managingOrg = managingOrgRoot || managingOrgFromOrganizations || managingOrgParam || null;

  const clientOrgRoot = (
    projectRequest as unknown as {
      client_organization?: { id: string | number; name: string } | null;
    }
  ).client_organization;
  const clientOrgFromOrganizations = projectRequest.organizations?.client_organization || null;
  const clientOrg = clientOrgRoot || clientOrgFromOrganizations || null;

  return {
    bidId: projectRequest.id ?? null,
    bidSubject: projectRequest.subject ?? null,
    files,
    placeholders,
    targetLanguages,
    timelineSettings,
    projectInformation,
    managingOrganization: managingOrg
      ? { id: String(managingOrg.id), name: managingOrg.name }
      : null,
    clientOrganization: clientOrg ? { id: String(clientOrg.id), name: clientOrg.name } : null,
  };
}
