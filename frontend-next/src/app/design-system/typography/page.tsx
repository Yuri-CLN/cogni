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
import type {
  TypographyAlign,
  TypographyColor,
  TypographyVariant,
  TypographyWeight,
} from '@/components/ui/Typography';
import { Typography } from '@/components/ui/Typography';

const variants: TypographyVariant[] = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle1',
  'subtitle2',
  'body1',
  'body2',
  'caption',
  'overline',
  'inherit',
];

const colors: TypographyColor[] = [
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
  'inherit',
];

const aligns: TypographyAlign[] = ['inherit', 'left', 'center', 'right', 'justify'];

const weights: TypographyWeight[] = ['light', 'regular', 'medium', 'bold'];

export default function TypographyDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Typography Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Typography component with MUI-like variants, colors, alignment, and weight options.
              Supports semantic HTML elements and custom styling.
            </Text>
          </div>

          {/* Variants */}
          <Card size='none'>
            <CardHeader cardTitle='Variants' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available typography variants (MUI-like naming).
                </Text>
                <Flex direction='column' gap='3'>
                  {variants.map((variant) => (
                    <Flex key={variant} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '120px' }}>
                        {variant}
                      </Text>
                      <Typography variant={variant} color='default'>
                        The quick brown fox jumps over the lazy dog
                      </Typography>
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
                  All available colors of the Typography component.
                </Text>
                <Flex direction='column' gap='3'>
                  {colors.map((color) => (
                    <Flex key={color} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '150px' }}>
                        {color}
                      </Text>
                      <Typography variant='body1' color={color}>
                        The quick brown fox jumps over the lazy dog
                      </Typography>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Alignment */}
          <Card size='none'>
            <CardHeader cardTitle='Text Alignment' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Text alignment options for the Typography component.
                </Text>
                <Flex direction='column' gap='3'>
                  {aligns.map((align) => (
                    <div
                      key={align}
                      style={{ border: '1px solid #e0e0e0', padding: '12px', borderRadius: '4px' }}
                    >
                      <Text size='2' weight='medium' className='mb-2'>
                        {align}
                      </Text>
                      <Typography variant='body1' align={align} color='default'>
                        The quick brown fox jumps over the lazy dog. This is a longer text to
                        demonstrate alignment.
                      </Typography>
                    </div>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Weights */}
          <Card size='none'>
            <CardHeader cardTitle='Font Weights' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Font weight options for the Typography component.
                </Text>
                <Flex direction='column' gap='3'>
                  {weights.map((weight) => (
                    <Flex key={weight} gap='3' align='center'>
                      <Text size='2' weight='medium' style={{ minWidth: '120px' }}>
                        {weight}
                      </Text>
                      <Typography variant='body1' weight={weight} color='default'>
                        The quick brown fox jumps over the lazy dog
                      </Typography>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Variants and Colors Table */}
          <Card size='none'>
            <CardHeader cardTitle='Variants and Colors Matrix' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Typography component with different variants and colors in a table format.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root
                    columns={`150px repeat(${Math.min(colors.length, 6)}, 1fr)`}
                    noScrollArea
                  >
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Variant</Table.HeaderCell>
                        {colors.slice(0, 6).map((color) => (
                          <Table.HeaderCell key={color} style={{ textAlign: 'center' }}>
                            {color}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {variants.slice(0, 8).map((variant) => (
                        <Table.Row key={variant}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {variant}
                            </Text>
                          </Table.Cell>
                          {colors.slice(0, 6).map((color) => (
                            <Table.Cell key={`${variant}-${color}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Variant: ${variant}, Color: ${color}`}>
                                <Typography variant={variant} color={color}>
                                  Typography
                                </Typography>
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

          {/* Colors with Background */}
          <Card size='none'>
            <CardHeader cardTitle='Colors with Background' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Typography colors displayed on different backgrounds for better visibility.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <div style={{ padding: '8px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
                    <Typography variant='body1' color='primary'>
                      Primary color
                    </Typography>
                  </div>
                  <div style={{ padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>
                    <Typography variant='body1' color='success'>
                      Success color
                    </Typography>
                  </div>
                  <div style={{ padding: '8px', backgroundColor: '#fff3e0', borderRadius: '4px' }}>
                    <Typography variant='body1' color='warning'>
                      Warning color
                    </Typography>
                  </div>
                  <div style={{ padding: '8px', backgroundColor: '#ffebee', borderRadius: '4px' }}>
                    <Typography variant='body1' color='error'>
                      Error color
                    </Typography>
                  </div>
                  <div style={{ padding: '8px', backgroundColor: '#e0f2f1', borderRadius: '4px' }}>
                    <Typography variant='body1' color='info'>
                      Info color
                    </Typography>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Additional Props */}
          <Card size='none'>
            <CardHeader cardTitle='Additional Props' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Additional typography props: gutterBottom, noWrap, paragraph, truncate.
                </Text>
                <Flex direction='column' gap='3'>
                  <Typography variant='h4' color='default' gutterBottom>
                    Heading with gutterBottom
                  </Typography>
                  <Typography variant='body1' color='default' noWrap>
                    This text will not wrap and will be truncated if too long: The quick brown fox
                    jumps over the lazy dog and keeps running
                  </Typography>
                  <Typography variant='body1' color='default' paragraph>
                    Paragraph text with paragraph prop (adds bottom margin)
                  </Typography>
                  <Typography
                    variant='body1'
                    color='default'
                    truncate
                    style={{ maxWidth: '200px' }}
                  >
                    Truncated text that will be cut off with ellipsis if too long
                  </Typography>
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
                  Typography component can be rendered as different HTML elements using the as prop.
                </Text>
                <Flex direction='column' gap='2'>
                  <Typography variant='h1' as='h1' color='default'>
                    Heading 1 (as="h1")
                  </Typography>
                  <Typography variant='h2' as='h2' color='default'>
                    Heading 2 (as="h2")
                  </Typography>
                  <Typography variant='body1' as='p' color='default'>
                    Paragraph (as="p")
                  </Typography>
                  <Typography variant='body2' as='span' color='default'>
                    Span (as="span")
                  </Typography>
                  <Typography variant='caption' as='div' color='default'>
                    Div (as="div")
                  </Typography>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
