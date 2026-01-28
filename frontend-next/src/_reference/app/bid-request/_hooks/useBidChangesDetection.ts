'use client';

import { useEffect, useState } from 'react';
import { type BidChanges, ChangesDetectionService } from '@/services/changesDetectionService';
import { getProjectRequestFn } from '@/services/queriesFn/bidRequestFn';
import { useAppSelector } from '@/store/hooks';
import {
  selectBidFiles,
  selectBidId,
  selectBidPlaceholders,
  selectBidTargetLanguages,
} from '@/store/selectors/bidSelectors';
import { useApiQuery } from '@/utils/reactQueryUtils';

export function useBidChangesDetection() {
  const bidId = useAppSelector(selectBidId);
  const files = useAppSelector(selectBidFiles);
  const placeholders = useAppSelector(selectBidPlaceholders);
  const targetLanguages = useAppSelector(selectBidTargetLanguages);
  const [bidChanges, setBidChanges] = useState<BidChanges | null>(null);

  const { data: originalBidData, isLoading: isLoadingOriginalData } = useApiQuery(
    ['project-request', bidId],
    () => getProjectRequestFn(bidId!),
    {
      enabled: !!bidId,
      staleTime: 1000 * 60 * 5,
    },
  );

  useEffect(() => {
    if (originalBidData && bidId) {
      console.log('🔍 Original bid data loaded:', originalBidData);

      const currentBidData = {
        target_languages: targetLanguages,
        files_to_translate: [...files, ...placeholders].map((file) => ({
          filename: file.name,
          word_count: Number(file.word_count) || 0,
          translation_methodology: file.translation_methodology,
          source_language: file.source_language,
          content_type: file.content_type,
          is_placeholder: 'is_placeholder' in file ? file.is_placeholder : false,
        })),
      };

      console.log('🔍 Current bid data:', currentBidData);
      const changes = ChangesDetectionService.detectChanges(originalBidData, currentBidData);
      console.log('🔍 Detected changes:', changes);
      setBidChanges(changes);
    } else if (!bidId) {
      // Reset changes when there's no bidId (new bid)
      setBidChanges(null);
    }
  }, [originalBidData, bidId, targetLanguages, files, placeholders]);

  return {
    bidChanges,
    isLoadingChanges: isLoadingOriginalData,
  };
}
