import type { Assignment } from '@/types/AppData';

export interface FileInfo {
  name: string | null;
  url: string | null;
}

export const getFileInfo = (
  assignment: Assignment,
  projectId: string,
  data: {
    assignmentsCache?: {
      assignments?: {
        [key: string]: {
          response?: {
            communications?: {
              groups?: Array<{
                type: string;
                id: number;
                comments?: Array<{
                  attachments?: Array<{
                    id: number;
                    file_name?: string;
                    content_url?: string;
                  }>;
                }>;
              }>;
            };
          };
        };
      };
    };
    projectsCache?: {
      projects?: Array<{
        id: string;
        documentsToTranslate?: string[];
        referenceDocuments?: string[];
        parameters?: {
          files_to_translate?: Array<{
            id: number;
            file_name: string;
          }>;
          reference_files?: Array<{
            id: number;
            file_name: string;
          }>;
        };
      }>;
    };
  },
): FileInfo => {
  // Try to find file in communications cache first
  const assignmentsCache =
    data.assignmentsCache?.assignments?.[projectId]?.response?.communications;
  if (assignmentsCache?.groups) {
    for (const group of assignmentsCache.groups) {
      if (group.comments) {
        for (const comment of group.comments) {
          if (comment.attachments) {
            const attachment = comment.attachments.find(
              (att) => String(att.id) === String(assignment.inbound_resid),
            );
            if (attachment) {
              return {
                name: attachment.file_name || null,
                url: attachment.content_url || null,
              };
            }
          }
        }
      }
    }
  }

  // If not found in communications cache, try to find in project parameters cache
  const projectsCache = data.projectsCache?.projects || [];
  const project = projectsCache.find((p) => p.id === projectId);

  if (project) {
    // First try to find the file in the actual parameters files_to_translate array
    const filesToTranslate = project.parameters?.files_to_translate || [];
    const fileObject = filesToTranslate.find((file) => file.id === assignment.inbound_resid);

    if (fileObject) {
      return {
        name: fileObject.file_name,
        url: null,
      };
    }

    // Also check reference_files in parameters
    const referenceFiles = project.parameters?.reference_files || [];
    const referenceFileObject = referenceFiles.find((file) => file.id === assignment.inbound_resid);

    if (referenceFileObject) {
      return {
        name: referenceFileObject.file_name,
        url: null,
      };
    }

    // Fallback to the simplified approach using documentsToTranslate array
    if (project.documentsToTranslate) {
      const fileIndex = assignment.inbound_resid
        ? Number(assignment.inbound_resid) % project.documentsToTranslate.length
        : 0;
      if (project.documentsToTranslate[fileIndex]) {
        return {
          name: project.documentsToTranslate[fileIndex],
          url: null,
        };
      }
    }

    // Also check referenceDocuments
    if (project.referenceDocuments) {
      const fileIndex = assignment.inbound_resid
        ? Number(assignment.inbound_resid) % project.referenceDocuments.length
        : 0;
      if (project.referenceDocuments[fileIndex]) {
        return {
          name: project.referenceDocuments[fileIndex],
          url: null,
        };
      }
    }
  }

  return { name: null, url: null };
};

export const formatAuxLinkorder = (auxLinkorder: string | null): string => {
  if (!auxLinkorder) return '-';

  // Split by comma and add "N" prefix to each number
  const numbers = auxLinkorder.split(',').map((num) => `N${num.trim()}`);
  return numbers.join(',');
};
