'use client';

import { Flex, Tooltip } from '@radix-ui/themes';
import { IconCheck, IconX } from '@tabler/icons-react';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Section,
  Table,
  Text,
} from '@/components/ui';
import { Badge, type BadgeColor, type BadgeSize, type BadgeVariant } from '@/components/ui/Badge';

const variants: BadgeVariant[] = ['contained', 'soft', 'surface', 'outlined', 'dashed', 'ghost'];

const colors: BadgeColor[] = [
  // Design system colors
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'info',
  'feature',
  'destructive',
  // Direct Radix UI colors
  'gray',
  'blue',
  'red',
  'green',
  'teal',
  'orange',
  'cyan',
  'purple',
  'violet',
  'indigo',
  'amber',
  'crimson',
  'pink',
  'plum',
  'gold',
  'lime',
  'mint',
  'bronze',
  'tomato',
  'ruby',
  'jade',
  'yellow',
];

const sizes: BadgeSize[] = ['xsmall', 'small', 'medium', 'large'];

export default function BadgeDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Badge Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Badge component with multiple variants, colors, and sizes. Supports icons, custom
              radius, and pill shape.
            </Text>
          </div>

          {/* Variants and Colors Table */}
          <Card size='none'>
            <CardHeader cardTitle='Variants and Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All variants and colors in a table format. Rows represent variants, columns
                  represent colors.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns={`150px repeat(${colors.length}, 1fr)`} noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Variant</Table.HeaderCell>
                        {colors.map((color) => (
                          <Table.HeaderCell key={color} style={{ textAlign: 'center' }}>
                            {color}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {variants.map((variant) => (
                        <Table.Row key={variant}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {variant}
                            </Text>
                          </Table.Cell>
                          {colors.map((color) => (
                            <Table.Cell key={`${variant}-${color}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Variant: ${variant}, Color: ${color}`}>
                                <div className='flex justify-center'>
                                  <Badge variant={variant} color={color}>
                                    Badge
                                  </Badge>
                                </div>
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

          {/* Sizes Table */}
          <Card>
            <CardHeader>
              <CardTitle>Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available sizes of the Badge component with different variants.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns={`120px repeat(5, 100px)`} noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        {variants.slice(0, 5).map((variant) => (
                          <Table.HeaderCell key={variant} style={{ textAlign: 'center' }}>
                            {variant}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sizes.map((size) => (
                        <Table.Row key={size}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          {variants.slice(0, 5).map((variant) => (
                            <Table.Cell key={`${size}-${variant}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Size: ${size}, Variant: ${variant}`}>
                                <div className='flex justify-center'>
                                  <Badge size={size} variant={variant} color='primary'>
                                    Badge
                                  </Badge>
                                </div>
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

          {/* With Icons */}
          <Card>
            <CardHeader>
              <CardTitle>With Icons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Badge with start and end icons. Icons can be placed before or after the text.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Badge variant='solid' color='success' startIcon={<IconCheck size={14} />}>
                    Success
                  </Badge>
                  <Badge variant='soft' color='error' endIcon={<IconX size={14} />}>
                    Error
                  </Badge>
                  <Badge
                    variant='outlined'
                    color='primary'
                    startIcon={<IconCheck size={14} />}
                    endIcon={<IconX size={14} />}
                  >
                    Both Icons
                  </Badge>
                  <Badge variant='dashed' color='warning' startIcon={<IconCheck size={14} />}>
                    Warning
                  </Badge>
                  <Badge variant='surface' color='info' endIcon={<IconCheck size={14} />}>
                    Info
                  </Badge>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Radius Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Radius Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Badge with different border radius values across variants.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns={`120px repeat(5, 100px)`} noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Radius</Table.HeaderCell>
                        {variants.slice(0, 5).map((variant) => (
                          <Table.HeaderCell key={variant} style={{ textAlign: 'center' }}>
                            {variant}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {(['none', 'xsmall', 'small', 'medium', 'large', 'full'] as const).map(
                        (radius) => (
                          <Table.Row key={radius}>
                            <Table.Cell>
                              <Text size='2' weight='medium'>
                                {radius}
                              </Text>
                            </Table.Cell>
                            {variants.slice(0, 5).map((variant) => (
                              <Table.Cell
                                key={`${radius}-${variant}`}
                                style={{ textAlign: 'center' }}
                              >
                                <Tooltip content={`Radius: ${radius}, Variant: ${variant}`}>
                                  <div className='flex justify-center'>
                                    <Badge radius={radius} variant={variant} color='primary'>
                                      Badge
                                    </Badge>
                                  </div>
                                </Tooltip>
                              </Table.Cell>
                            ))}
                          </Table.Row>
                        ),
                      )}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Pill Shape */}
          <Card>
            <CardHeader>
              <CardTitle>Pill Shape</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Badge with pill shape (full border radius) across different variants and colors.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  {variants.slice(0, 5).map((variant) => (
                    <Badge key={variant} variant={variant} color='primary' pill>
                      {variant}
                    </Badge>
                  ))}
                </Flex>
                <Flex gap='4' wrap='wrap' align='center'>
                  {colors.slice(0, 8).map((color) => (
                    <Badge key={color} variant='soft' color={color} pill>
                      {color}
                    </Badge>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
