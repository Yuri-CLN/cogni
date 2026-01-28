'use client';

import React from 'react';
import { Card, CardContent, Skeleton } from '@/components/ui';

export function ClientProjectsTimelineCardsSkeleton() {
  return (
    <div className='client-projects-timeline__cards-skeleton'>
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} isPanel>
          <CardContent className='client-projects-timeline__cards-skeleton-card'>
            <div className='client-projects-timeline__cards-skeleton-header'>
              <Skeleton className='client-projects-timeline__cards-skeleton-title' />
              <Skeleton className='client-projects-timeline__cards-skeleton-status' />
            </div>
            <Skeleton className='client-projects-timeline__cards-skeleton-block' />
            <Skeleton className='client-projects-timeline__cards-skeleton-block' />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
