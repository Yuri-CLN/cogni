import { IconAlertTriangle } from '@tabler/icons-react';
import React from 'react';
import { Card, CardContent, CardHeader, DataCell, Divider, Flex, Text } from '@/components/ui';
import type { Assignment } from '@/types/AppData';

interface MissingResourceCardProps {
  assignment: Assignment;
  fileName: string;
}

export function MissingResourceCard({ assignment, fileName }: MissingResourceCardProps) {
  const assignmentTitle = assignment.title || `Assignment ${assignment.id}`;
  const mimeType = assignment.inbound_file?.file_type;
  const extension = (() => {
    const lastDot = fileName.lastIndexOf('.');
    if (lastDot <= 0 || lastDot === fileName.length - 1) return undefined;
    return fileName.slice(lastDot + 1).toLowerCase();
  })();

  return (
    <Card
      size='small'
      variant='contained'
      color='error'
      disablePadding
      className='project-team__missing-card'
    >
      <Card size='small' variant='classic' className='project-team__missing-card-inner'>
        <CardHeader
          size='small'
          className='project-team__missing-card-header'
          startSlot={<DataCell type='id' value={assignment.id} />}
          endSlot={
            <Flex className='project-team__missing-card-icon' align='center' justify='center'>
              <IconAlertTriangle size={16} />
            </Flex>
          }
        />

        <CardContent className='project-team__missing-card-inner-content' style={{ flexGrow: 1 }}>
          <Flex
            flexGrow='1'
            mt='2'
            mb='auto'
            direction='column'
            gap='3'
            className='project-team__missing-card-title'
            style={{ justifyContent: 'space-between' }}
          >
            <DataCell
              noWrapper
              type='fileName'
              showIcon={false}
              value={assignmentTitle}
              truncate={false}
              size='2xsmall'
            />
            <DataCell type='typeAndLanguage' assignment={assignment} noWrapper />
          </Flex>

          {fileName ? (
            <>
              <Divider my='3' />
              <div className='project-team__missing-file-badge'>
                <DataCell
                  type='fileAttachments'
                  value={{
                    id: assignment.inbound_resid ?? undefined,
                    file_name: fileName,
                    size: assignment.inbound_file?.file_size,
                    file_type: mimeType || undefined,
                    extension,
                  }}
                  badgeSize='xsmall'
                  noWrapper
                />
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      <CardContent className='project-team__missing-card-content'>
        <Flex
          className='project-team__missing-dates'
          gap='3'
          align='center'
          justify='between'
          wrap='wrap'
        >
          <DataCell
            size='3xsmall'
            type='datetime'
            value={assignment.created_at}
            relative={true}
            showIcon={true}
          />

          {assignment.target_date ? (
            <DataCell
              type='targetDate'
              size='3xsmall'
              value={assignment.target_date}
              relative={false}
            />
          ) : (
            <Flex gap='1' align='center' className='project-team__missing-no-deadline'>
              <IconAlertTriangle size={12} />
              <Text size='3xsmall' color='gray'>
                No deadline
              </Text>
            </Flex>
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}
