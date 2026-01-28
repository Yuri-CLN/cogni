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
  TabNav,
  Text,
} from '@/components/ui';

export default function TabNavPage() {
  const [activeTab, setActiveTab] = useState('tab1');

  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          TabNav
        </Heading>

        <Text className='mb-8'>
          TabNav is a simple wrapper for Radix Themes TabNav component. It provides navigation tabs
          that can be used for switching between different views or sections.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <TabNav.Root>
                <TabNav.Link href='#tab1' active={activeTab === 'tab1'}>
                  Tab 1
                </TabNav.Link>
                <TabNav.Link href='#tab2' active={activeTab === 'tab2'}>
                  Tab 2
                </TabNav.Link>
                <TabNav.Link href='#tab3' active={activeTab === 'tab3'}>
                  Tab 3
                </TabNav.Link>
              </TabNav.Root>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Click Handlers</CardTitle>
            </CardHeader>
            <CardContent>
              <TabNav.Root>
                <TabNav.Link onClick={() => setActiveTab('tab1')} active={activeTab === 'tab1'}>
                  First Tab
                </TabNav.Link>
                <TabNav.Link onClick={() => setActiveTab('tab2')} active={activeTab === 'tab2'}>
                  Second Tab
                </TabNav.Link>
                <TabNav.Link onClick={() => setActiveTab('tab3')} active={activeTab === 'tab3'}>
                  Third Tab
                </TabNav.Link>
              </TabNav.Root>
              <Text className='mt-4'>
                Active tab: <strong>{activeTab}</strong>
              </Text>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Custom Component (Link)</CardTitle>
            </CardHeader>
            <CardContent>
              <TabNav.Root>
                <TabNav.Link as='a' href='/design-system'>
                  Link Tab
                </TabNav.Link>
                <TabNav.Link as='a' href='/design-system/button'>
                  Another Link
                </TabNav.Link>
              </TabNav.Root>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Multiple TabNav Groups</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='2' className='mb-2'>
                    First Group
                  </Text>
                  <TabNav.Root>
                    <TabNav.Link href='#group1-tab1'>Group 1 Tab 1</TabNav.Link>
                    <TabNav.Link href='#group1-tab2'>Group 1 Tab 2</TabNav.Link>
                  </TabNav.Root>
                </div>
                <div>
                  <Text size='2' className='mb-2'>
                    Second Group
                  </Text>
                  <TabNav.Root>
                    <TabNav.Link href='#group2-tab1'>Group 2 Tab 1</TabNav.Link>
                    <TabNav.Link href='#group2-tab2'>Group 2 Tab 2</TabNav.Link>
                    <TabNav.Link href='#group2-tab3'>Group 2 Tab 3</TabNav.Link>
                  </TabNav.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
