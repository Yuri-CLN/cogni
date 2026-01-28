'use client';

import { IconInfoCircle } from '@tabler/icons-react';
import { type FC } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Card, CardContent, CardHeader, DataList, Text } from '@/components/ui';
import type { DataListItemRegular } from '@/components/ui/DataList/DataList';

interface ProjectDetailsCardProps {
  projectRequest: IProjectRequest;
}

export const ProjectDetailsCard: FC<ProjectDetailsCardProps> = ({ projectRequest }) => {
  const details = projectRequest.parameters?.project_details;
  if (!details) return null;

  const hasContent =
    details.special_instructions ||
    details.glossary_requirements ||
    details.style_guide_requirements;

  if (!hasContent) return null;

  return (
    <Card
      mt='5'
      className='review-bid-page__card'
      size='xsmall'
      // variant='contained'
      // color='info'
    >
      <CardHeader
        startSlot={<IconInfoCircle />}
        size='xsmall'
        cardTitle='Additional Information'
        // divider
        align='center'
      />
      <CardContent className='review-bid-page__info-section'>
        <DataList
          style={{
            width: '100%',
            display: 'grid',
            // gridTemplateColumns: '1fr 1fr',
            gap: 'var(--space-5) var(--space-8)',
          }}
          size='medium'
          // orientation='hori'
          items={(
            [
              details.special_instructions
                ? {
                    label: 'Special Instructions:',
                    value: <Text>{details.special_instructions}</Text>,
                  }
                : null,
              details.glossary_requirements
                ? {
                    label: 'Glossary Requirements:',
                    value: <Text>{details.glossary_requirements}</Text>,
                  }
                : null,
              details.style_guide_requirements
                ? {
                    label: 'Style Guide Requirements:',
                    value: <Text>{details.style_guide_requirements}</Text>,
                  }
                : null,
            ] as Array<DataListItemRegular | null>
          ).filter((x): x is DataListItemRegular => Boolean(x))}
        />
      </CardContent>
    </Card>
  );
};
