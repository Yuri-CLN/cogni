'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Flex,
  Heading,
  Section,
  Tabs,
  Text,
} from '@/components/ui';

export default function TabsPage() {
  const [controlledValue, setControlledValue] = useState('tab1');

  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          Tabs
        </Heading>

        <Text className='mb-8'>
          Tabs component provides a way to organize content into multiple panels that can be
          switched between. It consists of Root, List, Trigger, and Content components.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs.Root defaultValue='tab1'>
                <Tabs.List>
                  <Tabs.Trigger value='tab1'>Tab 1</Tabs.Trigger>
                  <Tabs.Trigger value='tab2'>Tab 2</Tabs.Trigger>
                  <Tabs.Trigger value='tab3'>Tab 3</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value='tab1'>
                  <Text>Content for Tab 1</Text>
                </Tabs.Content>
                <Tabs.Content value='tab2'>
                  <Text>Content for Tab 2</Text>
                </Tabs.Content>
                <Tabs.Content value='tab3'>
                  <Text>Content for Tab 3</Text>
                </Tabs.Content>
              </Tabs.Root>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Controlled Tabs</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs.Root value={controlledValue} onValueChange={setControlledValue}>
                <Tabs.List>
                  <Tabs.Trigger value='tab1'>First Tab</Tabs.Trigger>
                  <Tabs.Trigger value='tab2'>Second Tab</Tabs.Trigger>
                  <Tabs.Trigger value='tab3'>Third Tab</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value='tab1'>
                  <Text>First tab content. Current value: {controlledValue}</Text>
                </Tabs.Content>
                <Tabs.Content value='tab2'>
                  <Text>Second tab content. Current value: {controlledValue}</Text>
                </Tabs.Content>
                <Tabs.Content value='tab3'>
                  <Text>Third tab content. Current value: {controlledValue}</Text>
                </Tabs.Content>
              </Tabs.Root>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='2' className='mb-2'>
                    Small
                  </Text>
                  <Tabs.Root defaultValue='small-tab1'>
                    <Tabs.List size='small'>
                      <Tabs.Trigger value='small-tab1'>Small Tab 1</Tabs.Trigger>
                      <Tabs.Trigger value='small-tab2'>Small Tab 2</Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value='small-tab1'>
                      <Text>Small tab content 1</Text>
                    </Tabs.Content>
                    <Tabs.Content value='small-tab2'>
                      <Text>Small tab content 2</Text>
                    </Tabs.Content>
                  </Tabs.Root>
                </div>
                <div>
                  <Text size='2' className='mb-2'>
                    Medium (default)
                  </Text>
                  <Tabs.Root defaultValue='medium-tab1'>
                    <Tabs.List size='medium'>
                      <Tabs.Trigger value='medium-tab1'>Medium Tab 1</Tabs.Trigger>
                      <Tabs.Trigger value='medium-tab2'>Medium Tab 2</Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value='medium-tab1'>
                      <Text>Medium tab content 1</Text>
                    </Tabs.Content>
                    <Tabs.Content value='medium-tab2'>
                      <Text>Medium tab content 2</Text>
                    </Tabs.Content>
                  </Tabs.Root>
                </div>
                <div>
                  <Text size='2' className='mb-2'>
                    Large
                  </Text>
                  <Tabs.Root defaultValue='large-tab1'>
                    <Tabs.List size='large'>
                      <Tabs.Trigger value='large-tab1'>Large Tab 1</Tabs.Trigger>
                      <Tabs.Trigger value='large-tab2'>Large Tab 2</Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value='large-tab1'>
                      <Text>Large tab content 1</Text>
                    </Tabs.Content>
                    <Tabs.Content value='large-tab2'>
                      <Text>Large tab content 2</Text>
                    </Tabs.Content>
                  </Tabs.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                {(['default', 'primary', 'success', 'warning', 'error'] as const).map((color) => (
                  <div key={color}>
                    <Text size='2' className='mb-2' style={{ textTransform: 'capitalize' }}>
                      {color}
                    </Text>
                    <Tabs.Root defaultValue={`${color}-tab1`}>
                      <Tabs.List color={color}>
                        <Tabs.Trigger value={`${color}-tab1`}>{color} Tab 1</Tabs.Trigger>
                        <Tabs.Trigger value={`${color}-tab2`}>{color} Tab 2</Tabs.Trigger>
                      </Tabs.List>
                      <Tabs.Content value={`${color}-tab1`}>
                        <Text>{color} tab content 1</Text>
                      </Tabs.Content>
                      <Tabs.Content value={`${color}-tab2`}>
                        <Text>{color} tab content 2</Text>
                      </Tabs.Content>
                    </Tabs.Root>
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Disabled Tab</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs.Root defaultValue='enabled-tab'>
                <Tabs.List>
                  <Tabs.Trigger value='enabled-tab'>Enabled Tab</Tabs.Trigger>
                  <Tabs.Trigger value='disabled-tab' disabled>
                    Disabled Tab
                  </Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value='enabled-tab'>
                  <Text>This tab is enabled</Text>
                </Tabs.Content>
                <Tabs.Content value='disabled-tab'>
                  <Text>This tab is disabled</Text>
                </Tabs.Content>
              </Tabs.Root>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
