'use client';

import { IconLayout, IconRobot } from '@tabler/icons-react';
import React from 'react';
import { TemplateTab } from './TemplateTab';
import { AssignmentChat, Card, CardContent, CardHeader, Flex, Tabs } from '@/components/ui';
// Type may be used in future
// import type { BatchEditAssignmentData } from './types';

interface EditCardProps {
  activeTab: 'template' | 'chat';
  onTabChange: (tab: 'template' | 'chat') => void;
  onCreateWorkflow: (methodology: string, description: string) => Promise<void>;
  aiChatContext: {
    locales: unknown[];
    users: unknown[];
    files: unknown[];
    assignments: Array<{
      id: number | null;
      assignment_type: string;
      target_locale: string | null;
      source_locale: string | null;
      description: string;
      assigned_resource_id: number | string | null;
    }>;
    projectInfo: {
      id: string;
      name: string;
      targetDate?: string;
      customStatus?: unknown;
      priority?: string;
    } | null;
  };
  onSendMessage: (message: string) => void;
  onAdditionRequest: (request: unknown) => void;
  onUpdateRequest?: (request: unknown) => void;
}

export const EditCard: React.FC<EditCardProps> = ({
  activeTab,
  onTabChange,
  onCreateWorkflow,
  aiChatContext,
  onSendMessage,
  onAdditionRequest,
  onUpdateRequest,
}) => {
  return (
    <Tabs.Root
      value={activeTab}
      onValueChange={(value: string) => {
        onTabChange(value as 'template' | 'chat');
      }}
    >
      <Card
        isPanel
        disablePadding
        variant='contained'
        style={{ flex: 1, maxHeight: '800px', '--card-header-height': 'var(--space-9)' }}
      >
        <CardHeader
          size='none'
          divider
          fixedHeight
          // style={{ flex: 1 }}
          contentProps={{ style: { alignSelf: 'flex-end' } }}
        >
          <Tabs.List color='gray' className='tabs__list_header'>
            <Tabs.Trigger value='template' icon={<IconLayout />}>
              Template
            </Tabs.Trigger>
            <Tabs.Trigger value='chat' icon={<IconRobot />}>
              AI
            </Tabs.Trigger>
          </Tabs.List>
        </CardHeader>
        <CardContent
          disablePadding
          style={{ height: '100%', paddingTop: '0 !important', '--card-padding': '0' }}
        >
          <Tabs.Content value='template'>
            <Flex p='2' style={{ height: '100%', overflow: 'auto' }}>
              <TemplateTab onCreateWorkflow={onCreateWorkflow} />
            </Flex>
          </Tabs.Content>
          <Tabs.Content value='chat'>
            <Flex direction='column' style={{ height: '100%' }}>
              <AssignmentChat
                context={aiChatContext}
                onSendMessage={onSendMessage}
                onAdditionRequest={onAdditionRequest}
                onUpdateRequest={onUpdateRequest}
              />
            </Flex>
          </Tabs.Content>
        </CardContent>
      </Card>
    </Tabs.Root>
  );
};
