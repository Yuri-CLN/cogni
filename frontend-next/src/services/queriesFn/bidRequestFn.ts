import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { api } from '@/lib/api';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
} from '@/types/bidTypes';

export interface BidRequestChatRequest {
  message: string;
  bid_request_data: {
    files?: IBidFileDetails[];
    placeholders?: IBidPlaceholderDetails[];
    targetLanguages?: string[];
    timelineSettings?: ITimelineSettingsDetails;
    projectInformation?: IProjectInformationDetails;
  };
}

export interface BidRequestChatResponse {
  message: string;
  files?: IBidFileDetails[];
  placeholders?: IBidPlaceholderDetails[];
  targetLanguages?: string[];
  timelineSettings?: ITimelineSettingsDetails;
  projectInformation?: IProjectInformationDetails;
}

export interface ProjectRequestResponse {
  id: number;
  subject: string;
  status: string;
  [key: string]: unknown;
}

export const sendBidRequestChatMessageFn = async (
  request: BidRequestChatRequest,
): Promise<BidRequestChatResponse> => {
  const url = buildApiUrl('/hermes-api/v1/bid-request-chat/message');
  const response = await api.post<BidRequestChatResponse>(url, request);

  if (!response.success || !response.data) {
    throw new Error(`Failed to send chat message: ${response.message || response.status}`);
  }

  return response.data;
};

export const getProjectRequestFn = async (
  projectRequestId: number,
): Promise<ProjectRequestResponse> => {
  const endpoint = buildApiUrl(API_ENDPOINTS.PROJECT_REQUEST, {
    projectRequestId: String(projectRequestId),
  });
  const response = await api.get<ProjectRequestResponse>(endpoint);

  if (!response.success || !response.data) {
    throw new Error(`Failed to fetch project request: ${response.message || response.status}`);
  }

  return response.data;
};
