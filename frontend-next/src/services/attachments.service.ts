/**
 * Attachment Services
 * Handle attachment-related operations with the backend
 */

/**
 * Get attachment details (for display purposes)
 */
export function getAttachmentInfo(attachmentId: number) {
  try {
    // This would typically call a backend endpoint to get attachment details
    // For now, we'll return basic info
    return {
      id: attachmentId,
      filename: `attachment_${attachmentId}`,
      size: 0,
      contentType: 'application/octet-stream',
    };
  } catch (error) {
    console.error('Error getting attachment info:', error);
    throw error;
  }
}
