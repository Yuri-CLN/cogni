'use client';

import React from 'react';
import { DataCell, Flex, Text } from '@/components/ui';

export function renderAssignmentMetaSecondary(params: {
  id: number | string;
  createdAt?: string | null;
  updatedAt?: string | null;
}) {
  const { id, createdAt, updatedAt } = params;

  const Separator = () => (
    <Text size='3xsmall' color='textSecondary'>
      ·
    </Text>
  );

  return (
    <Flex gap='2' align='center' wrap='wrap'>
      <Flex gap='1' align='center' wrap='nowrap'>
        <DataCell type='id' value={id} noWrapper />
      </Flex>

      {createdAt ? (
        <>
          <Separator />
          <Flex gap='1' align='center' wrap='nowrap'>
            <Text size='3xsmall' color='textSecondary'>
              Created:
            </Text>
            <DataCell
              type='datetime'
              value={createdAt}
              relative={false}
              disableHoverCard
              noWrapper
              size='3xsmall'
            />
          </Flex>
        </>
      ) : null}

      {updatedAt ? (
        <>
          <Separator />
          <Flex gap='1' align='center' wrap='nowrap'>
            <Text size='3xsmall' color='textSecondary'>
              Updated:
            </Text>
            <DataCell
              type='datetime'
              value={updatedAt}
              relative={false}
              disableHoverCard
              noWrapper
              size='3xsmall'
            />
          </Flex>
        </>
      ) : null}
    </Flex>
  );
}
