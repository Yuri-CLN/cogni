import type { AthenaUserRef, ChangeLog, Comment, CommentAuthor, IssueComment } from '@/types/AppData';

/**
 * Generates a deterministic numeric ID from a UUID string
 * Uses simple hash function to convert UUID to number
 */
function uuidToNumericId(uuid: string): number {
  let hash = 0;
  for (let i = 0; i < uuid.length; i++) {
    const char = uuid.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  // Ensure positive number
  return Math.abs(hash) % 2147483647; // Max safe integer for 32-bit
}

/**
 * Converts AthenaUserRef to CommentAuthor
 */
function adaptAuthor(author: AthenaUserRef): CommentAuthor {
  return {
    id: uuidToNumericId(author.uuid),
    name: author.name,
    email: author.email,
    role: 'user', // Default role, as AthenaUserRef doesn't have role
    // photo is optional and not available in AthenaUserRef
  };
}

/**
 * Escapes HTML entities in text (simple implementation)
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Converts ChangeLog entry to a comment-like message
 */
function changeLogToComment(changeLog: ChangeLog): string {
  const { attr, from, to, by } = changeLog;

  // Format status changes
  if (attr === 'status') {
    return `${by.name} changed status from "${from}" to "${to}"`;
  }

  // Generic format for other attributes
  return `${by.name} changed ${attr} from "${from}" to "${to}"`;
}

/**
 * Adapts ChangeLog[] to Comment[] format
 */
function adaptChangeLogToComments(changeLogs: ChangeLog[]): Comment[] {
  return changeLogs.map((changeLog) => {
    const message = changeLogToComment(changeLog);
    const numericId = uuidToNumericId(
      `${changeLog.at}-${changeLog.attr}-${changeLog.from}-${changeLog.to}`,
    );
    const escapedBody = escapeHtml(message);

    return {
      id: numericId,
      type: 'Comment',
      author_id: uuidToNumericId(changeLog.by.uuid),
      body: message,
      html_body: escapedBody,
      plain_body: message,
      public: true,
      created_at: changeLog.at,
      attachments: [],
      metadata: {
        isChangeLog: true,
        attribute: changeLog.attr,
        from: changeLog.from,
        to: changeLog.to,
      },
      via: {
        channel: 'system',
      },
      author: adaptAuthor(changeLog.by),
    };
  });
}

/**
 * Adapts IssueComment[] and ChangeLog[] to Comment[] format for Chat component
 * Merges comments and change logs, sorted by creation date
 */
export function adaptIssueCommentsToComments(
  issueComments: IssueComment[],
  changeLogs: ChangeLog[] = [],
): Comment[] {
  const comments = issueComments.map((issueComment) => {
    const numericId = uuidToNumericId(issueComment.uuid);
    const escapedBody = escapeHtml(issueComment.body);

    return {
      id: numericId,
      type: 'Comment',
      author_id: uuidToNumericId(issueComment.author.uuid),
      body: issueComment.body,
      html_body: escapedBody,
      plain_body: issueComment.body,
      public: true,
      created_at: issueComment.created_at,
      attachments: [],
      metadata: {},
      via: {
        channel: 'api',
      },
      author: adaptAuthor(issueComment.author),
    };
  });

  const changeLogComments = adaptChangeLogToComments(changeLogs);

  // Merge and sort by creation date
  const allComments = [...comments, ...changeLogComments].sort((a, b) => {
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  return allComments;
}
