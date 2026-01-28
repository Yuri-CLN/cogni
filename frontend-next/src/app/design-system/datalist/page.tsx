'use client';

import { IconAlertCircle, IconCheck, IconMail, IconShield, IconUser } from '@tabler/icons-react';
import React from 'react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Container,
  DataList,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';
import type { DataListSize } from '@/components/ui/DataList';

const sizes: DataListSize[] = ['xsmall', 'small', 'medium', 'large'];

export default function DataListDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              DataList Component Demo
            </Heading>
            <Text size='2' color='gray'>
              DataList component built on Radix UI. Supports three APIs: Simple API with items prop,
              Container API with children, and Advanced API with subcomponents. Supports multiple
              sizes, orientations, value alignment, and separators.
            </Text>
          </div>

          {/* Simple API */}
          <Card size='none'>
            <CardHeader cardTitle='Simple API' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple API using the items prop. Each item can be a regular item with label and
                  value, or a separator.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    items={[
                      { label: 'Name', value: 'John Doe' },
                      { label: 'Email', value: 'john@example.com' },
                      { label: 'Role', value: 'Admin' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Container API */}
          <Card size='none'>
            <CardHeader cardTitle='Container API' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Container API using children with DataList.Item components.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList>
                    <DataList.Item label='Name' value='Jane Smith' />
                    <DataList.Item label='Email' value='jane@example.com' />
                    <DataList.Item label='Role' value='User' />
                    <DataList.Item label='Status' value={<Badge color='info'>Pending</Badge>} />
                  </DataList>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Advanced API */}
          <Card size='none'>
            <CardHeader cardTitle='Advanced API' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Advanced API using subcomponents (Root, Item, Label, Value) for maximum
                  flexibility.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList.Root>
                    <DataList.Item>
                      <DataList.Label>Name</DataList.Label>
                      <DataList.Value>Bob Johnson</DataList.Value>
                    </DataList.Item>
                    <DataList.Item>
                      <DataList.Label>Email</DataList.Label>
                      <DataList.Value>bob@example.com</DataList.Value>
                    </DataList.Item>
                    <DataList.Item>
                      <DataList.Label>Role</DataList.Label>
                      <DataList.Value>Moderator</DataList.Value>
                    </DataList.Item>
                    <DataList.Item>
                      <DataList.Label>Status</DataList.Label>
                      <DataList.Value>
                        <Badge color='warning'>Inactive</Badge>
                      </DataList.Value>
                    </DataList.Item>
                  </DataList.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different sizes: xsmall, small (default), medium, and large.
                </Text>
                {sizes.map((size) => (
                  <div
                    key={size}
                    style={{
                      border: '1px solid var(--gray-6)',
                      borderRadius: '8px',
                      padding: '16px',
                    }}
                  >
                    <Text size='2' weight='medium' style={{ marginBottom: '12px' }}>
                      Size: {size}
                    </Text>
                    <DataList
                      size={size}
                      items={[
                        { label: 'Name', value: 'John Doe' },
                        { label: 'Email', value: 'john@example.com' },
                        { label: 'Role', value: 'Admin' },
                      ]}
                    />
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          {/* Horizontal Orientation */}
          <Card size='none'>
            <CardHeader cardTitle='Horizontal Orientation' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Horizontal orientation displays label and value side by side.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    orientation='horizontal'
                    items={[
                      { label: 'Name', value: 'John Doe' },
                      { label: 'Email', value: 'john@example.com' },
                      { label: 'Role', value: 'Admin' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Vertical Orientation */}
          <Card size='none'>
            <CardHeader cardTitle='Vertical Orientation' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Vertical orientation (default) displays label above value.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    orientation='vertical'
                    items={[
                      { label: 'Name', value: 'John Doe' },
                      { label: 'Email', value: 'john@example.com' },
                      { label: 'Role', value: 'Admin' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Value Alignment */}
          <Card size='none'>
            <CardHeader cardTitle='Value Alignment' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Value alignment to end in horizontal orientation. Values are aligned to the right.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    orientation='horizontal'
                    alignValues='end'
                    items={[
                      { label: 'Name', value: 'John Doe' },
                      { label: 'Email', value: 'john@example.com' },
                      { label: 'Role', value: 'Admin' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* With Separators */}
          <Card size='none'>
            <CardHeader cardTitle='With Separators' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  DataList with separators between items. Separators can be added using the
                  separator item type.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    items={[
                      { label: 'Name', value: 'John Doe' },
                      { label: 'Email', value: 'john@example.com' },
                      { type: 'separator' },
                      { label: 'Role', value: 'Admin' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* With Icons */}
          <Card size='none'>
            <CardHeader cardTitle='With Icons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  DataList with icons. Icons can be added to labels using the icon prop, and to
                  values using the valueIcon prop. By default, icon appears next to the label.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <Text size='2' weight='medium' style={{ marginBottom: '12px' }}>
                    Icons on labels (default)
                  </Text>
                  <DataList
                    items={[
                      { label: 'Name', value: 'John Doe', icon: <IconUser size={16} /> },
                      { label: 'Email', value: 'john@example.com', icon: <IconMail size={16} /> },
                      { label: 'Role', value: 'Admin', icon: <IconShield size={16} /> },
                    ]}
                  />
                </div>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <Text size='2' weight='medium' style={{ marginBottom: '12px' }}>
                    Icons on values (using valueIcon)
                  </Text>
                  <DataList
                    items={[
                      {
                        label: 'Status',
                        value: 'Active',
                        valueIcon: <IconCheck size={16} color='var(--green-9)' />,
                      },
                      {
                        label: 'Alert',
                        value: 'Warning',
                        valueIcon: <IconAlertCircle size={16} color='var(--orange-9)' />,
                      },
                      {
                        label: 'Email',
                        value: 'Verified',
                        valueIcon: <IconMail size={16} color='var(--blue-9)' />,
                      },
                    ]}
                  />
                </div>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <Text size='2' weight='medium' style={{ marginBottom: '12px' }}>
                    Icons on both label and value
                  </Text>
                  <DataList
                    items={[
                      {
                        label: 'User',
                        value: 'John Doe',
                        icon: <IconUser size={16} />,
                        valueIcon: <IconCheck size={16} color='var(--green-9)' />,
                      },
                      {
                        label: 'Email',
                        value: 'john@example.com',
                        icon: <IconMail size={16} />,
                        valueIcon: <IconCheck size={16} color='var(--green-9)' />,
                      },
                      { label: 'Role', value: 'Admin', icon: <IconShield size={16} /> },
                    ]}
                  />
                </div>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <Text size='2' weight='medium' style={{ marginBottom: '12px' }}>
                    Using DataList.Item with icons (Advanced API)
                  </Text>
                  <DataList>
                    <DataList.Item label='Name' value='Jane Smith' icon={<IconUser size={16} />} />
                    <DataList.Item
                      label='Email'
                      value='jane@example.com'
                      icon={<IconMail size={16} />}
                      valueIcon={<IconCheck size={16} color='var(--green-9)' />}
                    />
                    <DataList.Item label='Role' value='User' icon={<IconShield size={16} />} />
                  </DataList>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Complex Example */}
          <Card size='none'>
            <CardHeader cardTitle='Complex Example' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Complex example combining multiple features: horizontal orientation, value
                  alignment, separators, and custom components.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <DataList
                    orientation='horizontal'
                    alignValues='end'
                    size='medium'
                    items={[
                      { label: 'Project', value: 'Athena Client' },
                      { label: 'Version', value: '2.0.0' },
                      { type: 'separator' },
                      { label: 'Status', value: <Badge color='success'>Active</Badge> },
                      { label: 'Last Updated', value: '2025-01-27' },
                      { type: 'separator' },
                      { label: 'Team Size', value: '12 members' },
                      { label: 'Budget', value: '$50,000' },
                    ]}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
