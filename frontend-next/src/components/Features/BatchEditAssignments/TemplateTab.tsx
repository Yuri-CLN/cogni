'use client';

import React from 'react';
import { Avatar, Card, Flex, Heading, ListItem, MethodologyBadge, Text } from '@/components/ui';

interface TemplateTabProps {
  onCreateWorkflow: (methodology: string, description: string) => Promise<void>;
}

// Component to render methodology symbol with HTML support
const MethodologySymbol: React.FC<{ symbol: string }> = ({ symbol }) => {
  return (
    <Text
      size='inherit'
      weight='bold'
      // style={{ color: 'var(--accent-9)' }}
      dangerouslySetInnerHTML={{ __html: symbol }}
    />
  );
};

export const TemplateTab: React.FC<TemplateTabProps> = ({ onCreateWorkflow }) => {
  const workflowNodes = [
    {
      methodology: 'methodology_basic',
      label: 'Basic',
      symbol: 'B',
      description: 'Forward translation workflow - Parse + Translate × Languages',
    },
    {
      methodology: 'methodology_tier1',
      label: 'Tier 1',
      symbol: 'T<sub>I</sub>',
      description:
        'Forward review and certification workflow - Parse + (Translate + Review) × Languages',
    },
    {
      methodology: 'methodology_tier2',
      label: 'Tier 2',
      symbol: 'T<sub>II</sub>',
      description: 'Document parsing workflow - Extract and structure content for translation',
    },
    {
      methodology: 'methodology_tier3',
      label: 'Tier 3',
      symbol: 'T<sub>III</sub>',
      description: 'Quality assurance workflow - Comprehensive review and validation process',
    },
    {
      methodology: 'methodology_tier4',
      label: 'Tier 4',
      symbol: 'T<sub>IV</sub>',
      description:
        'Backward translation workflow - Parse + Translation + Backward Resolution + Backward Translation',
    },
    {
      methodology: 'methodology_tier5',
      label: 'Tier 5',
      symbol: 'T<sub>V</sub>',
      description:
        'Advanced backward translation workflow - Parse + 2 Translations + Backward Resolution + Backward Translation',
    },
  ];

  return (
    <Card size='xsmall' direction='column' gap='4' style={{ height: '100%', overflow: 'auto' }}>
      <Heading size='2xsmall'>Workflow Nodes</Heading>
      <Flex direction='column' gap='2' mt='2'>
        {workflowNodes.map((node) => (
          <Card key={node.methodology} asChild variant='surface' color='secondary' size='small'>
            <ListItem
              size='xsmall'
              startIcon={
                <Avatar
                  radius='medium'
                  size='xsmall'
                  variant='contained'
                  color='primary'
                  highContrast
                >
                  <MethodologySymbol symbol={node.symbol} />
                </Avatar>
              }
              primary={node.label}
              endIcon={<MethodologyBadge methodology={node.methodology} />}
              onClick={() => {
                void onCreateWorkflow(node.methodology, node.description);
              }}
              style={{ cursor: 'pointer' }}
            />
          </Card>
        ))}
      </Flex>
    </Card>
  );
};
