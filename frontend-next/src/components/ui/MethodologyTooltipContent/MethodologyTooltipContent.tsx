'use client';

import type { FC } from 'react';
import type { CustomMethodologyComponents } from '@/components/Shared/FileUpload/types';
import { Badge, Flex, StatusChip, Text } from '@/components/ui';
import { getMethodologyByValue, METHODOLOGY_COMPONENTS } from '@/config/common';
import { getMethodologyComponents } from '@/components/ui/methodologyComponents';

export interface MethodologyTooltipContentProps {
  methodology: string;
  showComponents?: boolean;
  customComponents?: CustomMethodologyComponents;
  maxWidth?: string;
}

export const MethodologyTooltipContent: FC<MethodologyTooltipContentProps> = ({
  methodology,
  showComponents = true,
  customComponents,
  maxWidth = '400px',
}) => {
  const methodologyConfig = getMethodologyByValue(methodology);

  // Fallback for unknown values (e.g. raw label string coming from API).
  if (!methodologyConfig) {
    return (
      <Flex direction='column' gap='2' className='methodology-tooltip' style={{ maxWidth }}>
        <Text as='div' size='2xsmall' weight='bold'>
          {methodology}
        </Text>
      </Flex>
    );
  }

  if (!showComponents) {
    return (
      <Flex direction='column' gap='2' className='methodology-tooltip' style={{ maxWidth }}>
        <Text as='div' size='2xsmall' weight='bold'>
          {methodologyConfig.label}
        </Text>
        {methodologyConfig.description && (
          <Text as='div' size='3xsmall' style={{ whiteSpace: 'pre-line' }}>
            {methodologyConfig.description}
          </Text>
        )}
      </Flex>
    );
  }

  const components = getMethodologyComponents(methodologyConfig.value, customComponents);

  return (
    <Flex direction='column' gap='2' className='methodology-tooltip' style={{ maxWidth }}>
      <Text as='div' size='2xsmall' weight='bold'>
        {methodologyConfig.label}
      </Text>
      {methodologyConfig.description && (
        <Text as='div' size='3xsmall' style={{ whiteSpace: 'pre-line' }}>
          {methodologyConfig.description}
        </Text>
      )}
      {components.length > 0 && (
        <Flex gap='1' wrap='wrap' mt='2'>
          {components.map((comp) => {
            const componentInfo = METHODOLOGY_COMPONENTS.find((c) => c.value === comp.value);
            if (!componentInfo) return null;

            const countEndIcon =
              comp.count > 1 ? <Text size='1'>{`×${comp.count}`}</Text> : undefined;

            // Use task-type like chips where possible (more visible & consistent).
            switch (comp.value) {
              case 'forward':
                return (
                  <StatusChip
                    key={comp.value}
                    entityType='assignment'
                    status='assignment_translation'
                    label={componentInfo.label}
                    size='xsmall'
                    endIcon={countEndIcon}
                  />
                );
              case 'backwards':
                return (
                  <StatusChip
                    key={comp.value}
                    entityType='assignment'
                    status='assignment_backward_translation'
                    label={componentInfo.label}
                    size='xsmall'
                    endIcon={countEndIcon}
                  />
                );
              case 'review':
                return (
                  <StatusChip
                    key={comp.value}
                    entityType='assignment'
                    status='assignment_translation_review'
                    label={componentInfo.label}
                    size='xsmall'
                    endIcon={countEndIcon}
                  />
                );
              case 'reconciliation':
                return (
                  <StatusChip
                    key={comp.value}
                    entityType='assignment'
                    status='assignment_translation_reconciliation'
                    label={componentInfo.label}
                    size='xsmall'
                    endIcon={countEndIcon}
                  />
                );
              case 'resolution':
                return (
                  <StatusChip
                    key={comp.value}
                    entityType='assignment'
                    status='assignment_backward_resolution'
                    label={componentInfo.label}
                    size='xsmall'
                    endIcon={countEndIcon}
                  />
                );
              case 'certificate':
                // There is no dedicated "certificate" task type in StatusChip mapping yet.
                return (
                  <Badge
                    key={comp.value}
                    size='xsmall'
                    variant='soft'
                    color='success'
                    endIcon={countEndIcon}
                  >
                    {componentInfo.label}
                  </Badge>
                );
              default:
                return (
                  <Badge
                    key={comp.value}
                    size='xsmall'
                    variant='soft'
                    color='gray'
                    endIcon={countEndIcon}
                  >
                    {componentInfo.label}
                  </Badge>
                );
            }
          })}
        </Flex>
      )}
    </Flex>
  );
};
