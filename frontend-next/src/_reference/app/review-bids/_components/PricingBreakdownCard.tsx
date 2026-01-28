'use client';

import type { FC } from 'react';
import { PricingTreeView } from './PricingTreeView';
import type { IProjectRequest } from '@/app/review-bids/_types';

interface PricingBreakdownCardProps {
  projectRequest: IProjectRequest;
}

export const PricingBreakdownCard: FC<PricingBreakdownCardProps> = ({ projectRequest }) => {
  return <PricingTreeView projectRequest={projectRequest} />;
};
