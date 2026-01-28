'use client';

import { useMemo } from 'react';
import { getStatusChartStyles, getStatusOrder } from '@/components/ui/StatusChip/config';
import { useAccentColor } from '@/hooks/useAccentColor';
import { getClientBidsFn, type IBidData } from '@/services/queriesFn/clientBidsFn';
import { useAppSelector } from '@/store/hooks';
import { selectBidsFilter } from '@/store/selectors/bidsFilterSelectors';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { useApiQuery } from '@/utils/reactQueryUtils';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';

type PricingItem = NonNullable<NonNullable<IBidData['parameters']>['pricing']>[number];

export interface StatusDistributionItem {
  status: string;
  count: number;
  percentage: number;
  order: number;
  // Chart styles matching Badge appearance
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface BidsMetrics {
  totalBids: number;
  totalValue: number;
  activeConversations: number;
}

export interface UseBidsDashboardReturn {
  bids: IBidData[];
  filteredBids: IBidData[];
  statusDistribution: StatusDistributionItem[];
  recentBids: IBidData[];
  metrics: BidsMetrics;
  loading: boolean;
  error: string | null;
}

export function useBidsDashboard(): UseBidsDashboardReturn {
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const { canRead: canReadClientBids } = useAccess(ACCESS_KEYS.CLIENT_BIDS); // client access
  const bidsFilter = useAppSelector(selectBidsFilter);
  const accentColor = useAccentColor();

  const orgId = currentOrganization?.id;
  const isClient = canReadClientBids && !!orgId;

  // React Query for bids
  const {
    data: bids = [],
    isLoading: loading,
    error: queryError,
  } = useApiQuery<IBidData[]>(
    isClient ? ['client-bids', orgId] : ['client-bids', 'disabled'],
    () => {
      if (!isClient || !orgId) {
        throw new Error('Query should not be executed');
      }
      return getClientBidsFn(orgId, 50);
    },
    {
      enabled: isClient,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  );

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : 'Unknown error'
    : null;

  // Filter bids based on bidsFilter from store
  const filteredBids = useMemo(() => {
    if (!bidsFilter) return bids;
    return bids.filter((bid) => {
      const status = (bid.custom_status || bid.status || 'unknown').toLowerCase();
      return status === bidsFilter.toLowerCase();
    });
  }, [bids, bidsFilter]);

  // Calculate status distribution for donut chart
  const statusDistribution = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    const total = bids.length;

    bids.forEach((bid) => {
      const status = bid.custom_status || bid.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    return Object.entries(statusCounts)
      .map(([status, count]) => {
        // Get chart styles using the new function that matches Badge styling
        const chartStyles = getStatusChartStyles(status, 'bid', accentColor);

        return {
          status,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
          order: getStatusOrder(status, 'bid'),
          // Spread chart styles
          fill: chartStyles.fill,
          stroke: chartStyles.stroke,
          strokeWidth: chartStyles.strokeWidth,
          strokeDasharray: chartStyles.strokeDasharray,
        };
      })
      .sort((a, b) => a.order - b.order);
  }, [bids, accentColor]);

  // Get top 5 most recent bids from filtered results
  const recentBids = useMemo(() => {
    return [...filteredBids]
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 5);
  }, [filteredBids]);

  // Calculate metrics
  const metrics = useMemo((): BidsMetrics => {
    const totalValue = filteredBids.reduce((total, bid) => {
      const bidTotal =
        bid.parameters?.pricing?.reduce((sum, p: PricingItem) => {
          return sum + (p.breakdown?.totalPrice || 0);
        }, 0) || 0;
      return total + bidTotal;
    }, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeConversations = filteredBids.filter((bid) => {
      const updatedDate = new Date(bid.updated_at);
      updatedDate.setHours(0, 0, 0, 0);
      return updatedDate.getTime() === today.getTime();
    }).length;

    return {
      totalBids: filteredBids.length,
      totalValue,
      activeConversations,
    };
  }, [filteredBids]);

  return {
    bids,
    filteredBids,
    statusDistribution,
    recentBids,
    metrics,
    loading,
    error,
  };
}
