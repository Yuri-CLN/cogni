import { type Comment } from '@/types/AppData';

export function filterVisibleComments(
  comments: Comment[],
  canReadAllComments: boolean
): Comment[] {
  const isPublicComment = (value: unknown): boolean => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') return value.toLowerCase() === 'true' || value === '1';
    return false;
  };

  if (canReadAllComments) {
    return comments;
  }

  return comments.filter(comment =>
    isPublicComment(comment.public)
  );
}
