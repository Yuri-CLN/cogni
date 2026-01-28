import type { IProjectRequest } from '@/app/review-bids/_types';

export const getTotalWordCount = (request: IProjectRequest): number => {
  if (request.parameters?.pricing) {
    return request.parameters.pricing.reduce((sum, item) => sum + (Number(item.wordCount) || 0), 0);
  }
  if (request.parameters?.files_to_translate) {
    return request.parameters.files_to_translate.reduce(
      (sum, file) => sum + (Number(file.word_count) || 0),
      0,
    );
  }
  return 0;
};

export const getTotalPrice = (request: IProjectRequest): string => {
  if (request.parameters?.pricing) {
    const total = request.parameters.pricing.reduce(
      (sum, item) => sum + (item.breakdown?.totalPrice || 0),
      0,
    );
    return total > 0
      ? `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : '-';
  }
  if (request.status === 'solved') {
    return '$4,500.00';
  }
  return '-';
};

export const getFileCount = (request: IProjectRequest): number => {
  if (request.parameters?.pricing) {
    // Get unique file count from pricing (pricing has one entry per file per language)
    const uniqueFiles = new Set(request.parameters.pricing.map((p) => p.file));
    return uniqueFiles.size;
  }
  if (request.parameters?.files_to_translate) {
    return request.parameters.files_to_translate.length;
  }
  return 0;
};
