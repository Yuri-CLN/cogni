import { v4 as uuidV4 } from 'uuid';
import { fileManager } from './fileManager';
import { buildApiUrl } from '@/config/api';
import { COUNTRIES, LANGUAGES, PRESET_LOCALES, SCRIPTS } from '@/config/common';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  IBidReferenceDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
} from '@/types/bidTypes';

interface IBidSubmissionParameters {
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
  references: IBidReferenceDetails[];
  timelineSettings: ITimelineSettingsDetails;
  projectInformation: IProjectInformationDetails;
  targetLanguages: string[];
  managingOrganization: { id: string; name: string } | null;
  clientOrganization: { id: string; name: string } | null;
}

export interface ProjectRequestCreateResponse {
  ticket_id: number;
  ticket_url: string;
  status: string;
  message: string;
  project_request_id?: number;
}

/**
 * Get authentication token from cookies
 */
function getToken(): string | null {
  try {
    if (typeof window !== 'undefined') {
      const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
      const token = match ? decodeURIComponent(match[1]) : null;
      return token;
    }
    return null;
  } catch (error) {
    console.error('Error retrieving authentication token:', error);
    return null;
  }
}

export class BidSubmissionService {
  /**
   * Submit the complete bid request to the backend (create or update)
   */
  static async submitBidRequest(
    params: IBidSubmissionParameters,
    bidId?: string,
  ): Promise<ProjectRequestCreateResponse> {
    if (bidId) {
      return this.updateBidRequest(bidId, params);
    } else {
      return this.createBidRequest(params);
    }
  }

  /**
   * Create a new bid request
   */
  static async createBidRequest(
    params: IBidSubmissionParameters,
  ): Promise<ProjectRequestCreateResponse> {
    try {
      console.log('🚀 ENTERING createBidRequest method - START OF FUNCTION');
      // Load data from all step caches

      const uploadDataFiles = params.files;
      const uploadDataPlaceholders = params.placeholders;
      const uploadDataReferences = params.references;
      const projectData = params.projectInformation;
      const timelineData = params.timelineSettings;
      const translationData = params.targetLanguages;

      if (!projectData?.project_name) {
        throw new Error('Project name is required');
      }

      if (!translationData || translationData.length === 0) {
        throw new Error('At least one target language is required');
      }

      if (!uploadDataFiles && !uploadDataPlaceholders) {
        throw new Error('At least one file or placeholder is required');
      }

      // Prepare project parameters as JSON
      const parameters = {
        files_to_translate: [
          ...(uploadDataFiles?.map((f) => ({
            file_uuid: f.id || uuidV4(), // Use existing fileId or generate new UUID
            filename: f.name,
            source_language: f.source_language,
            content_type: f.content_type,
            word_count: Number(f.word_count) || 0, // Ensure numeric
            translation_methodology: {
              code: f.translation_methodology.code,
              name: f.translation_methodology.name,
              ...(f.translation_methodology.customComponents && {
                customComponents: f.translation_methodology.customComponents,
              }),
            },
            redaction_required: f.redaction_required || false,
            file_size: f.file_size,
            file_type: f.file_type,
            is_placeholder: false,
            is_reference: false,
          })) || []),
          ...(uploadDataPlaceholders?.map((p) => ({
            file_uuid: p.id || uuidV4(), // Use existing id or generate new UUID
            filename: p.name,
            extension: p.extension,
            source_language: p.source_language,
            content_type: p.content_type,
            word_count: Number(p.word_count) || 0, // Ensure numeric
            translation_methodology: {
              code: p.translation_methodology.code,
              name: p.translation_methodology.name,
              ...(p.translation_methodology.customComponents && {
                customComponents: p.translation_methodology.customComponents,
              }),
            },
            is_placeholder: true,
            is_reference: false,
          })) || []),
        ],
        references: [
          ...(uploadDataReferences.map((r) => ({
            file_uuid: r.id || uuidV4(),
            file_size: r.size,
            is_placeholder: false,
            is_reference: true,
          })) || []),
        ],
        target_languages: translationData.map((code) => {
          // Try to find in PRESET_LOCALES first
          let name = PRESET_LOCALES[code as keyof typeof PRESET_LOCALES]?.name;

          // If not found, try to construct name from code parts (e.g., "fy-UA-Latn" -> "Western Frisian (Ukraine) [Latin]")
          if (!name && typeof code === 'string') {
            const parts = code.split('-');
            const langCode = parts[0];
            const countryCode = parts[1];
            const scriptCode = parts[2];

            // Try to get language, country, and script names from our constants
            const langName = LANGUAGES[langCode as keyof typeof LANGUAGES];
            const countryName = countryCode
              ? COUNTRIES[countryCode as keyof typeof COUNTRIES]
              : null;
            const scriptName = scriptCode ? SCRIPTS[scriptCode as keyof typeof SCRIPTS] : null;

            if (langName && countryName && scriptName) {
              name = `${langName} (${countryName}) [${scriptName}]`;
            } else if (langName && countryName) {
              name = `${langName} (${countryName})`;
            } else if (langName && scriptName) {
              name = `${langName} [${scriptName}]`;
            } else if (langName) {
              name = langName;
            } else {
              name = code; // Fallback to original code
            }
          }

          return {
            code: code,
            name: name || code,
          };
        }),
        timeline: {
          bid_due_date: timelineData?.bid_due_date || null,
          project_due_date: timelineData?.project_due_date || null,
          rush_job: timelineData?.rush_job || false,
          milestones: timelineData?.milestones || [],
          milestone_groups: timelineData?.milestone_groups || [],
        },
        project_details: {
          description: projectData.project_description || '',
          special_instructions: projectData.special_instructions || '',
          glossary_requirements: projectData.glossary_requirements || '',
          style_guide_requirements: projectData.style_guide_requirements || '',
        },
      };

      console.log('📝 Project description in parameters:', {
        description: projectData.project_description,
        inProjectDetails: parameters.project_details.description,
      });

      // Prepare form data with all fields and files in a single request
      const formData = new FormData();
      formData.append('subject', projectData.project_name);
      formData.append('description', projectData.project_description || projectData.project_name);
      formData.append('parameters', JSON.stringify(parameters));
      formData.append('priority', 'normal');

      if (params.managingOrganization) {
        formData.append('organization_id', params.managingOrganization.id);
      }

      if (params.clientOrganization) {
        formData.append('client_organization_id', params.clientOrganization.id);
      }

      console.log('🔍 Frontend payload being sent (multipart):', {
        subject: projectData.project_name,
        organization_id: params.managingOrganization?.id,
        client_organization_id: params.clientOrganization?.id,
        parametersLength: JSON.stringify(parameters).length,
        filesCount: uploadDataFiles?.length || 0,
      });

      // Add files to form data (non-placeholder files only)
      let filesAddedCount = 0;
      if (uploadDataFiles && uploadDataFiles.length > 0) {
        console.log('🔍 Attempting to add files to FormData:', {
          uploadDataFilesLength: uploadDataFiles.length,
          fileManagerHasFiles: fileManager.getAllFileIds().length,
          allFileIds: fileManager.getAllFileIds(),
        });

        uploadDataFiles.forEach((fileData, index) => {
          console.log(`🔍 Looking for file ${index}:`, {
            fileId: fileData.fileId,
            name: fileData.name,
          });

          const file = fileManager.getFile(fileData.fileId);
          if (file) {
            formData.append('files', file);
            filesAddedCount++;
            console.log(`✅ Added file ${index}: ${file.name}`);
          } else {
            console.error(`❌ File not found in manager!`, {
              requestedId: fileData.fileId,
              availableIds: fileManager.getAllFileIds(),
              allFiles: fileManager.getAllFileIds().map((id) => {
                const f = fileManager.getFile(id);
                return { id, name: f?.name };
              }),
            });
          }
        });

        console.log(
          `📊 Files added to FormData: ${filesAddedCount} out of ${uploadDataFiles.length}`,
        );
      } else {
        console.log('ℹ️ No uploadDataFiles to add');
      }

      // Get authentication token
      const token = getToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const { API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.PROJECT_REQUESTS), {
        method: 'POST',
        body: formData, // Send FormData instead of JSON
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Project request submission error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const result = (await response.json()) as ProjectRequestCreateResponse;

      // Clear cache after successful submission
      fileManager.clearAll();

      return result;
    } catch (error) {
      console.error('Error submitting project request:', error);
      throw error;
    }
  }

  /**
   * Update an existing bid request
   */
  static async updateBidRequest(
    bidId: string,
    params: IBidSubmissionParameters,
  ): Promise<ProjectRequestCreateResponse> {
    try {
      const uploadDataFiles = params.files;
      const uploadDataPlaceholders = params.placeholders;
      const uploadDataReferences = params.references;
      const projectData = params.projectInformation;
      const timelineData = params.timelineSettings;
      const translationData = params.targetLanguages;

      if (!projectData?.project_name) {
        throw new Error('Project name is required');
      }

      if (!translationData || translationData.length === 0) {
        throw new Error('At least one target language is required');
      }

      if (!uploadDataFiles && !uploadDataPlaceholders) {
        throw new Error('At least one file or placeholder is required');
      }

      // Extract target language codes with backward compatibility
      interface LanguageObject {
        code: string;
        name?: string;
      }
      let targetLanguageCodes: string[];
      if (Array.isArray(translationData) && translationData.length > 0) {
        if (typeof translationData[0] === 'string') {
          targetLanguageCodes = translationData;
        } else {
          targetLanguageCodes = (translationData as unknown as LanguageObject[]).map(
            (lang) => lang.code,
          );
        }
      } else {
        throw new Error('Target languages are required');
      }

      const parameters = {
        files_to_translate: [
          ...(uploadDataFiles?.map((f) => ({
            file_uuid: f.id || uuidV4(), // Use existing fileId or generate new UUID
            filename: f.name,
            source_language: f.source_language,
            content_type: f.content_type,
            word_count: Number(f.word_count) || 0, // Ensure numeric
            translation_methodology: {
              code: f.translation_methodology.code,
              name: f.translation_methodology.name,
              ...(f.translation_methodology.customComponents && {
                customComponents: f.translation_methodology.customComponents,
              }),
            },
            redaction_required: f.redaction_required || false,
            file_size: f.file_size,
            file_type: f.file_type,
            is_placeholder: false,
            is_reference: false,
          })) || []),
          ...(uploadDataPlaceholders?.map((p) => ({
            file_uuid: p.id || uuidV4(), // Use existing id or generate new UUID
            filename: p.name,
            extension: p.extension,
            source_language: p.source_language,
            content_type: p.content_type,
            word_count: Number(p.word_count) || 0, // Ensure numeric
            translation_methodology: {
              code: p.translation_methodology.code,
              name: p.translation_methodology.name,
              ...(p.translation_methodology.customComponents && {
                customComponents: p.translation_methodology.customComponents,
              }),
            },
            is_placeholder: true,
            is_reference: false,
          })) || []),
        ],
        references: [
          ...(uploadDataReferences.map((r) => ({
            file_uuid: r.id || uuidV4(),
            file_size: r.size,
            filename: r.name,
            is_placeholder: false,
            is_reference: true,
          })) || []),
        ],
        target_languages: targetLanguageCodes.map((code) => {
          // Try to find in PRESET_LOCALES first
          let name = PRESET_LOCALES[code as keyof typeof PRESET_LOCALES]?.name;

          // If not found, try to construct name from code parts (e.g., "fy-UA-Latn" -> "Western Frisian (Ukraine)")
          if (!name && typeof code === 'string') {
            const parts = code.split('-');
            const langCode = parts[0];
            const countryCode = parts[1];

            // Try to get language and country names from our constants
            const langName = LANGUAGES[langCode as keyof typeof LANGUAGES];
            const countryName = countryCode
              ? COUNTRIES[countryCode as keyof typeof COUNTRIES]
              : null;

            if (langName && countryName) {
              name = `${langName} (${countryName})`;
            } else if (langName) {
              name = langName;
            } else {
              name = code; // Fallback to original code
            }
          }

          return {
            code: code,
            name: name || code,
          };
        }),
        timeline: {
          bid_due_date: timelineData?.bid_due_date || null,
          project_due_date: timelineData?.project_due_date || null,
          rush_job: timelineData?.rush_job || false,
          milestones: timelineData?.milestones || [],
          milestone_groups: timelineData?.milestone_groups || [],
        },
        project_details: {
          description: projectData.project_description || '',
          special_instructions: projectData.special_instructions || '',
          glossary_requirements: projectData.glossary_requirements || '',
          style_guide_requirements: projectData.style_guide_requirements || '',
        },
      };

      // Prepare form data for update (single call with files)
      const formData = new FormData();
      formData.append('subject', projectData.project_name);
      formData.append('description', projectData.project_description || projectData.project_name);
      formData.append('parameters', JSON.stringify(parameters));
      formData.append('priority', 'normal');
      formData.append('trigger_pricing', 'true'); // Trigger pricing for bid updates through steps

      if (params.managingOrganization) {
        formData.append('organization_id', params.managingOrganization.id);
      }

      if (params.clientOrganization) {
        formData.append('client_organization_id', params.clientOrganization.id);
      }

      // Add new files to form data (non-placeholder files only)
      if (uploadDataFiles && uploadDataFiles.length > 0) {
        uploadDataFiles.forEach((fileData) => {
          const file = fileManager.getFile(fileData.fileId);
          if (file) {
            formData.append('files', file);
          }
        });
      }

      const token = getToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const { API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(
        buildApiUrl(API_ENDPOINTS.PROJECT_REQUEST.replace('{projectRequestId}', bidId)),
        {
          method: 'PUT',
          body: formData,
          credentials: 'include',
          headers,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Project request update error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const result = (await response.json()) as ProjectRequestCreateResponse;

      // Clear cache after successful update
      fileManager.clearAll();

      return result;
    } catch (error) {
      console.error('Error updating bid request:', error);
      throw error;
    }
  }
}
