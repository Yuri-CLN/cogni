import type { FileInfo } from './types';
import type { AppData, Assignment, CommentAttachment } from '@/types/AppData';

export const getFileInfo = (assignment: Assignment, data: AppData): FileInfo => {
  if (assignment.inbound_file?.file_name) {
    let url = assignment.inbound_file.content_url || null;

    if (!url && assignment.inbound_resid && assignment.parent_project_id) {
      const projectId = assignment.parent_project_id.toString();
      const assignmentsCache =
        data.assignmentsCache?.assignments?.[projectId]?.response?.communications;

      if (assignmentsCache?.groups) {
        for (const group of assignmentsCache.groups) {
          for (const comment of group.comments) {
            if (comment.attachments) {
              const attachment = comment.attachments.find(
                (att: CommentAttachment) => att.id === assignment.inbound_resid,
              );
              if (attachment) {
                url = attachment.content_url;
                break;
              }
            }
          }
          if (url) break;
        }
      }
    }

    return {
      name: assignment.inbound_file.file_name,
      url: url,
    };
  }

  if (!assignment.inbound_resid || !assignment.parent_project_id) {
    return { name: null, url: null };
  }

  const projectId = assignment.parent_project_id.toString();
  const assignmentsCache =
    data.assignmentsCache?.assignments?.[projectId]?.response?.communications;

  if (!assignmentsCache?.groups) {
    return { name: null, url: null };
  }

  for (const group of assignmentsCache.groups) {
    for (const comment of group.comments) {
      if (comment.attachments) {
        const attachment = comment.attachments.find(
          (att: CommentAttachment) => att.id === assignment.inbound_resid,
        );
        if (attachment) {
          return {
            name: attachment.file_name,
            url: attachment.content_url,
          };
        }
      }
    }
  }

  return { name: null, url: null };
};

export const extractFilenameFromTitle = (title: string): string => {
  const parts = title.split(' | ');
  if (parts.length >= 2) {
    return parts[1].trim();
  }
  return title;
};
