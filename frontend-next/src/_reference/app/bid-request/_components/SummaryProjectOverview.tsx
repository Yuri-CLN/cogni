'use client';

import { IconFileText } from '@tabler/icons-react';
import { Card, CardContent, CardHeader, DataCell, DataList } from '@/components/ui';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
} from '@/types/bidTypes';

interface SummaryProjectOverviewProps {
  projectInformation: IProjectInformationDetails;
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
  totalWords: number;
  targetLanguages: string[];
  timelineSettings: ITimelineSettingsDetails;
}

export const SummaryProjectOverview = ({
  projectInformation,
  files,
  totalWords,
  targetLanguages,
  timelineSettings,
}: SummaryProjectOverviewProps) => {
  return (
    <Card size='small' variant='contained' color='secondary' style={{ flexGrow: 0 }}>
      <CardHeader
        divider
        cardTitle='Project Overview'
        startSlot={<IconFileText />}
        align='center'
      />
      <CardContent>
        <DataList
          mt='4'
          size='large'
          orientation='horizontal'
          style={{
            gap: 'var(--space-4) var(--space-8)',
          }}
          items={[
            {
              label: 'Project name',
              value: <DataCell noWrapper type='project' value={projectInformation.project_name} />,
            },
            {
              label: 'Study ID:',
              value: <DataCell type='text' value={projectInformation?.study_id} />,
            },
            {
              label: 'Description:',
              value: <DataCell type='message' value={projectInformation.project_description} />,
            },
            {
              label: 'Files:',
              value: <DataCell type='count' value={files.length} />,
            },
            {
              label: 'Words:',
              value: <DataCell type='count' value={totalWords.toLocaleString()} />,
            },
            {
              label: 'Target languages:',
              value: <DataCell type='languages' maxVisible={30} value={targetLanguages} />,
            },
            // Timeline
            { type: 'separator' },

            {
              label: 'Bid Due:',
              value: <DataCell type='date' value={timelineSettings.bid_due_date} />,
            },
            {
              label: 'Project Due:',
              value: (
                <DataCell
                  type='targetDate'
                  relative={false}
                  showIcon={false}
                  value={timelineSettings.project_due_date}
                />
              ),
            },
          ]}
        />
      </CardContent>
    </Card>
  );
};
