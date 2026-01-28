'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Container,
  Flex,
  Heading,
  Section,
  Table,
  Text,
} from '@/components/ui';

const sizes: Array<'small' | 'medium' | 'large'> = ['small', 'medium', 'large'];
const variants: Array<'surface' | 'ghost'> = ['surface', 'ghost'];

const sampleData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Moderator', status: 'Active' },
];

export default function TableDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Table Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Table component built on Radix UI with CSS Grid layout. Supports multiple sizes,
              variants, dividers, and scroll modes.
            </Text>
          </div>

          {/* Basic Table */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Table' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Basic table with default settings (size 2, variant ghost).
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <Table.Root columns='80px 1fr 1fr 120px 100px' size='medium' variant='ghost'>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>ID</Table.HeaderCell>
                        <Table.HeaderCell>Name</Table.HeaderCell>
                        <Table.HeaderCell>Email</Table.HeaderCell>
                        <Table.HeaderCell>Role</Table.HeaderCell>
                        <Table.HeaderCell>Status</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sampleData.map((row) => (
                        <Table.Row key={row.id}>
                          <Table.Cell>{row.id}</Table.Cell>
                          <Table.Cell>{row.name}</Table.Cell>
                          <Table.Cell>{row.email}</Table.Cell>
                          <Table.Cell>{row.role}</Table.Cell>
                          <Table.Cell>{row.status}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Table Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Table Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different sizes: small, medium, large.
                </Text>
                {sizes.map((size) => (
                  <div
                    key={size}
                    style={{
                      border: '1px solid var(--gray-6)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                    }}
                  >
                    <Text
                      size='2'
                      weight='medium'
                      style={{ padding: '12px', borderBottom: '1px solid var(--gray-6)' }}
                    >
                      Size: {size}
                    </Text>
                    <Table.Root columns='80px 1fr 1fr' size={size} variant='ghost'>
                      <Table.Header>
                        <Table.Row>
                          <Table.HeaderCell>ID</Table.HeaderCell>
                          <Table.HeaderCell>Name</Table.HeaderCell>
                          <Table.HeaderCell>Email</Table.HeaderCell>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {sampleData.slice(0, 2).map((row) => (
                          <Table.Row key={row.id}>
                            <Table.Cell>{row.id}</Table.Cell>
                            <Table.Cell>{row.name}</Table.Cell>
                            <Table.Cell>{row.email}</Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          {/* Table Variants */}
          <Card size='none'>
            <CardHeader cardTitle='Table Variants' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different variants: surface (with background) and ghost (transparent).
                </Text>
                {variants.map((variant) => (
                  <div
                    key={variant}
                    style={{
                      border: '1px solid var(--gray-6)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                    }}
                  >
                    <Text
                      size='2'
                      weight='medium'
                      style={{ padding: '12px', borderBottom: '1px solid var(--gray-6)' }}
                    >
                      Variant: {variant}
                    </Text>
                    <Table.Root columns='80px 1fr 1fr' size='medium' variant={variant}>
                      <Table.Header>
                        <Table.Row>
                          <Table.HeaderCell>ID</Table.HeaderCell>
                          <Table.HeaderCell>Name</Table.HeaderCell>
                          <Table.HeaderCell>Email</Table.HeaderCell>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {sampleData.slice(0, 2).map((row) => (
                          <Table.Row key={row.id}>
                            <Table.Cell>{row.id}</Table.Cell>
                            <Table.Cell>{row.name}</Table.Cell>
                            <Table.Cell>{row.email}</Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          {/* Table with Dividers */}
          <Card size='none'>
            <CardHeader cardTitle='Table with Dividers' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Table with dividers between columns using the withDividers prop.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <Table.Root
                    columns='80px 1fr 1fr 120px'
                    size='medium'
                    variant='ghost'
                    withDividers
                  >
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>ID</Table.HeaderCell>
                        <Table.HeaderCell>Name</Table.HeaderCell>
                        <Table.HeaderCell>Email</Table.HeaderCell>
                        <Table.HeaderCell>Role</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sampleData.map((row) => (
                        <Table.Row key={row.id}>
                          <Table.Cell>{row.id}</Table.Cell>
                          <Table.Cell>{row.name}</Table.Cell>
                          <Table.Cell>{row.email}</Table.Cell>
                          <Table.Cell>{row.role}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Table without ScrollArea */}
          <Card size='none'>
            <CardHeader cardTitle='Table without ScrollArea' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Table without ScrollArea wrapper using the noScrollArea prop.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <Table.Root columns='80px 1fr 1fr' size='medium' variant='ghost' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>ID</Table.HeaderCell>
                        <Table.HeaderCell>Name</Table.HeaderCell>
                        <Table.HeaderCell>Email</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sampleData.slice(0, 3).map((row) => (
                        <Table.Row key={row.id}>
                          <Table.Cell>{row.id}</Table.Cell>
                          <Table.Cell>{row.name}</Table.Cell>
                          <Table.Cell>{row.email}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Table with Cell Alignment */}
          <Card size='none'>
            <CardHeader cardTitle='Cell Alignment' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Table cells with different alignment options (justify for horizontal, align for
                  rows).
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <Table.Root columns='1fr 1fr 1fr' size='medium' variant='ghost'>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell justify='start'>Left</Table.HeaderCell>
                        <Table.HeaderCell justify='center'>Center</Table.HeaderCell>
                        <Table.HeaderCell justify='end'>Right</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      <Table.Row>
                        <Table.Cell justify='start'>Left aligned</Table.Cell>
                        <Table.Cell justify='center'>Center aligned</Table.Cell>
                        <Table.Cell justify='end'>Right aligned</Table.Cell>
                      </Table.Row>
                      <Table.Row align='center'>
                        <Table.Cell>Row with center alignment</Table.Cell>
                        <Table.Cell>All cells</Table.Cell>
                        <Table.Cell>Are centered</Table.Cell>
                      </Table.Row>
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Clickable Rows */}
          <Card size='none'>
            <CardHeader cardTitle='Clickable Rows' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Table rows with onClick handlers for interactive tables.
                </Text>
                <div
                  style={{
                    border: '1px solid var(--gray-6)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                  }}
                >
                  <Table.Root columns='80px 1fr 1fr' size='medium' variant='ghost'>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>ID</Table.HeaderCell>
                        <Table.HeaderCell>Name</Table.HeaderCell>
                        <Table.HeaderCell>Email</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sampleData.slice(0, 3).map((row) => (
                        <Table.Row
                          key={row.id}
                          onClick={() => {
                            console.log('Row clicked:', row.id);
                          }}
                        >
                          <Table.Cell>{row.id}</Table.Cell>
                          <Table.Cell>{row.name}</Table.Cell>
                          <Table.Cell>{row.email}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
