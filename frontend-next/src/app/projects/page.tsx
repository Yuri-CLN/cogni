'use client';

import { IconLayoutGrid, IconPlus, IconTable } from '@tabler/icons-react';
import { useState } from 'react';
import { CogDebriefProjectsDataGrid } from './_components/CogDebriefProjectsDataGrid';
import { Button, CardHeader, Container, Flex, SegmentedControl } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useViewMode } from '@/utils/useViewMode';

export default function ProjectsPage() {
  // Use universal view mode hook: URL (?view=) → localStorage → default
  const { viewMode, handleViewModeChange } = useViewMode({
    storageKey: 'cogdebrief-projects-view-mode',
    defaultView: 'table',
    validViews: ['table', 'cards'] as const,
    alwaysIncludeQueryParam: true,
  });

  // Local state placeholder to keep potential future header controls stable
  const [_reserved] = useState(false);

  return (
    <Container size='expand' className='page__container' pb='2'>
      <CardHeader
        divider
        size='large'
        cardTitle='Cognitive Debriefs'
        description='Manage your cognitive debriefing projects'
        endSlot={
          <Flex direction='column' gap='3' style={{ width: '100%' }}>
            <Flex align='center' gap='2' style={{ width: '100%' }}>
              <SegmentedControl
                items={[
                  { value: 'table', label: 'Table', icon: <IconTable /> },
                  { value: 'cards', label: 'Cards', icon: <IconLayoutGrid /> },
                ]}
                value={viewMode}
                onValueChange={(value) => handleViewModeChange(value as 'table' | 'cards')}
                size='medium'
              />
              <Button
                variant='contained'
                size='small'
                startIcon={<IconPlus />}
                asLink='next'
                href={ROUTES.CREATE_PROJECT}
              >
                New Cognitive Debrief
              </Button>
            </Flex>
          </Flex>
        }
      />

      <CogDebriefProjectsDataGrid viewMode={viewMode} />
    </Container>
  );
}
