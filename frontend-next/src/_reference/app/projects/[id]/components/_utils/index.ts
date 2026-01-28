import type { Project } from '@/types/AppData';
import { formatRelativeTime } from '@/utils/dateUtils';

export const getFileType = (extension: string): string => {
  const ext = extension.toLowerCase().replace('.', '');
  switch (ext) {
    case 'pdf':
      return 'pdf';
    case 'doc':
    case 'docx':
      return 'doc';
    case 'xls':
    case 'xlsx':
      return 'xls';
    case 'txt':
      return 'txt';
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'svg':
      return 'image';
    case 'mp4':
    case 'avi':
    case 'mkv':
      return 'video';
    case 'mp3':
    case 'wav':
      return 'audio';
    case 'zip':
    case 'rar':
    case '7z':
      return 'archive';
    case 'js':
    case 'ts':
    case 'html':
    case 'css':
    case 'json':
      return 'code';
    default:
      return 'default';
  }
};

export const getUpdatedDate = (project: Project): string => {
  const date =
    project.updatedAt ||
    project.lastChange ||
    ((project as unknown as Record<string, unknown>).updated_at as string | undefined) ||
    ((project as unknown as Record<string, unknown>).last_change as string | undefined);
  return date ? formatRelativeTime(date) : 'Unknown';
};

export const getCustomerName = (project: Project): string | null => {
  // Customer is a user (requester), not an organization
  // 1. Check requester field first (this is the customer user)
  if (project.requester?.name) {
    return project.requester.name;
  }

  // 2. Fallback: Try to get requester from root level (from backend)
  const projectAny = project as unknown as Record<string, unknown>;
  if (projectAny.requester) {
    const requester = projectAny.requester;
    if (typeof requester === 'object' && requester !== null && 'name' in requester) {
      const name = (requester as { name?: string }).name;
      if (name) {
        return name;
      }
    }
  }

  return null;
};
