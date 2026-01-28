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
import type { HeadingColor, HeadingSize } from '@/components/ui/Heading';

const colors: HeadingColor[] = [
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

export default function HeadingDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Heading Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Heading component with multiple sizes and colors. Supports semantic HTML heading
              elements (h1-h6) and custom sizes.
            </Text>
          </div>

          {/* Semantic Sizes (h1-h6) */}
          <Card size='none'>
            <CardHeader cardTitle='Semantic Sizes (h1-h6)' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Semantic HTML heading sizes that map to h1-h6 elements.
                </Text>
                <Flex direction='column' gap='3'>
                  {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as HeadingSize[]).map((size) => (
                    <Flex key={size} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '80px' }}>
                        {size}
                      </Text>
                      <Heading size={size} color='textPrimary'>
                        The quick brown fox jumps over the lazy dog
                      </Heading>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Numeric Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Numeric Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Numeric size variants for custom heading sizes.
                </Text>
                <Flex direction='column' gap='3'>
                  {(
                    [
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
                    ] as HeadingSize[]
                  ).map((size) => (
                    <Flex key={size} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '120px' }}>
                        {size}
                      </Text>
                      <Heading size={size} color='textPrimary'>
                        The quick brown fox jumps over the lazy dog
                      </Heading>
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
                  All available colors of the Heading component.
                </Text>
                <Flex direction='column' gap='3'>
                  {colors.map((color) => (
                    <Flex key={color} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '150px' }}>
                        {color}
                      </Text>
                      <Heading size='h3' color={color}>
                        The quick brown fox jumps over the lazy dog
                      </Heading>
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
                  Heading colors displayed on different backgrounds for better visibility.
                </Text>
                <Flex direction='column' gap='3'>
                  <div style={{ padding: '12px', backgroundColor: '#000', borderRadius: '6px' }}>
                    <Heading size='h3' color='white'>
                      White heading on black background
                    </Heading>
                  </div>
                  <Flex gap='3' wrap='wrap'>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}
                    >
                      <Heading size='h4' color='primary'>
                        Primary
                      </Heading>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '4px' }}
                    >
                      <Heading size='h4' color='success'>
                        Success
                      </Heading>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#fff3e0', borderRadius: '4px' }}
                    >
                      <Heading size='h4' color='warning'>
                        Warning
                      </Heading>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px' }}
                    >
                      <Heading size='h4' color='error'>
                        Error
                      </Heading>
                    </div>
                    <div
                      style={{ padding: '8px', backgroundColor: '#e0f2f1', borderRadius: '4px' }}
                    >
                      <Heading size='h4' color='info'>
                        Info
                      </Heading>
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
                  Heading component with different sizes and colors in a table format.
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
                      {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as HeadingSize[]).map((size) => (
                        <Table.Row key={size}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          {colors.slice(0, 6).map((color) => (
                            <Table.Cell key={`${size}-${color}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Size: ${size}, Color: ${color}`}>
                                <Heading size={size} color={color}>
                                  Heading
                                </Heading>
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
            <CardHeader cardTitle='Semantic Heading Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Semantic color variants for different heading hierarchy levels.
                </Text>
                <Flex direction='column' gap='3'>
                  <Heading size='h2' color='textPrimary'>
                    Primary heading - Main heading text
                  </Heading>
                  <Heading size='h3' color='textSecondary'>
                    Secondary heading - Supporting heading text
                  </Heading>
                  <Heading size='h4' color='textTertiary'>
                    Tertiary heading - Less important heading text
                  </Heading>
                  <Heading size='h4' color='inherit'>
                    Inherit color - Inherits color from parent
                  </Heading>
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
                  Heading component can be rendered as different HTML elements using the as prop.
                </Text>
                <Flex direction='column' gap='2'>
                  <Heading as='h1' size='h1' color='textPrimary'>
                    Heading 1 (as="h1")
                  </Heading>
                  <Heading as='h2' size='h2' color='textPrimary'>
                    Heading 2 (as="h2")
                  </Heading>
                  <Heading as='h3' size='h3' color='textPrimary'>
                    Heading 3 (as="h3")
                  </Heading>
                  <Heading as='div' size='h4' color='textSecondary'>
                    Div element (as="div")
                  </Heading>
                  <Heading as='span' size='h5' color='textTertiary'>
                    Span element (as="span")
                  </Heading>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
