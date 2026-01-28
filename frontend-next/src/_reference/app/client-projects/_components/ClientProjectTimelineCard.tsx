'use client';

import React from 'react';
import ClientProjectsMilestoneMatrix from './ClientProjectsMilestoneMatrix';
import { Card } from '@/components/ui';
import type { IClientProjectData } from '@/services/queriesFn/clientProjectsFn';

interface ClientProjectTimelineCardProps {
  project: IClientProjectData;
}

export function ClientProjectTimelineCard({ project }: ClientProjectTimelineCardProps) {
  return (
    <Card variant='contained' color='secondary' size='small' mt='4'>
      <ClientProjectsMilestoneMatrix projects={[project]} enabled={true} />
    </Card>
  );
}
