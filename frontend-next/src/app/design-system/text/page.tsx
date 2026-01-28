'use client';

import { Flex, Tooltip } from '@radix-ui/themes';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Container,
  Heading,
  Section,
  Table,
  Text,
} from '@/components/ui';
import type { TextColor, TextSize } from '@/components/ui/Text';

const sizes: TextSize[] = [
  '3xsmall',
  '2xsmall',
  'xsmall',
  'small',
  'medium',
  'default',
  'large',
  'xlarge',
  '2xlarge',
  '3xlarge',
  'lead',
  'tagline',
  'subtitle',
  'caption',
  'label',
];

const colors: TextColor[] = [
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'destructive',
  'info',
  'gray',
  'blue',
  'red',
  'green',
  'teal',
  'textPrimary',
  'textSecondary',
  'textTertiary',
  'inherit',
  'disabled',
  'white',
];

export default function TextDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Text Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Text component with multiple sizes and colors. Supports polymorphic as prop for
              semantic HTML elements.
            </Text>
          </div>

          {/* Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available sizes of the Text component.
                </Text>
                <Flex direction='column' gap='3'>
                  {sizes.map((size) => (
                    <Flex key={size} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '120px' }}>
                        {size}
                      </Text>
                      <Text size={size} color='textPrimary'>
                        The quick brown fox jumps over the lazy dog
                      </Text>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors */}
          <Card size='none'>
            <CardHeader cardTitle='Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available colors of the Text component.
                </Text>
                <Flex direction='column' gap='3'>
                  {colors.map((color) => (
                    <Flex key={color} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '150px' }}>
                        {color}
                      </Text>
                      <Text size='medium' color={color}>
                        The quick brown fox jumps over the lazy dog
                      </Text>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors with Background */}
          <Card size='none'>
            <CardHeader cardTitle='Colors with Background' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Text colors displayed on different backgrounds for better visibility.
                </Text>
                <Flex direction='column' gap='3'>
                  <div style={{ padding: '12px', backgroundColor: '#000', borderRadius: '6px' }}>
                    <Text size='medium' color='white'>
                      White text on black background
                    </Text>
                  </div>
                  <div
                    style={{
                      padding: '12px',
                      backgroundColor: '#f0f0f0',
                      borderRadius: '6px',
                      border: '1px solid #ddd',
                    }}
                  >
                    <Text size='medium' color='textPrimary'>
                      Primary text on light background
                    </Text>
                  </div>
                  <Flex gap='3' wrap='wrap'>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}
                    >
                      <Text size='small' color='primary'>
                        Primary color
                      </Text>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '4px' }}
                    >
                      <Text size='small' color='success'>
                        Success color
                      </Text>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#fff3e0', borderRadius: '4px' }}
                    >
                      <Text size='small' color='warning'>
                        Warning color
                      </Text>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px' }}
                    >
                      <Text size='small' color='error'>
                        Error color
                      </Text>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e0f2f1', borderRadius: '4px' }}
                    >
                      <Text size='small' color='info'>
                        Info color
                      </Text>
                    </div>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes and Colors Table */}
          <Card size='none'>
            <CardHeader cardTitle='Sizes and Colors Matrix' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Text component with different sizes and colors in a table format.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root
                    columns={`150px repeat(${Math.min(colors.length, 6)}, 1fr)`}
                    noScrollArea
                  >
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        {colors.slice(0, 6).map((color) => (
                          <Table.HeaderCell key={color} style={{ textAlign: 'center' }}>
                            {color}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sizes.slice(0, 8).map((size) => (
                        <Table.Row key={size}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          {colors.slice(0, 6).map((color) => (
                            <Table.Cell key={`${size}-${color}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Size: ${size}, Color: ${color}`}>
                                <Text size={size} color={color}>
                                  Text
                                </Text>
                              </Tooltip>
                            </Table.Cell>
                          ))}
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Semantic Colors */}
          <Card size='none'>
            <CardHeader cardTitle='Semantic Text Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Semantic color variants for different text hierarchy levels.
                </Text>
                <Flex direction='column' gap='3'>
                  <Text size='medium' color='textPrimary'>
                    Primary text - Main content text
                  </Text>
                  <Text size='medium' color='textSecondary'>
                    Secondary text - Supporting content text
                  </Text>
                  <Text size='medium' color='textTertiary'>
                    Tertiary text - Less important content text
                  </Text>
                  <Text size='medium' color='disabled'>
                    Disabled text - Inactive or disabled content
                  </Text>
                  <Text size='medium' color='inherit'>
                    Inherit color - Inherits color from parent
                  </Text>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Polymorphic as prop */}
          <Card size='none'>
            <CardHeader cardTitle='Polymorphic as Prop' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Text component can be rendered as different HTML elements using the as prop.
                </Text>
                <Flex direction='column' gap='2'>
                  <Text as='h1' size='large' color='textPrimary'>
                    Heading 1 (as="h1")
                  </Text>
                  <Text as='h2' size='medium' color='textPrimary'>
                    Heading 2 (as="h2")
                  </Text>
                  <Text as='p' size='default' color='textSecondary'>
                    Paragraph (as="p")
                  </Text>
                  <Text as='span' size='small' color='textTertiary'>
                    Span (as="span")
                  </Text>
                  <Text as='label' size='label' color='textPrimary'>
                    Label (as="label")
                  </Text>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
