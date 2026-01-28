'use client';

import { Flex, Tooltip } from '@radix-ui/themes';
import {
  IconArrowRight,
  IconCheck,
  IconPlus,
  IconSettings,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import React from 'react';
import {
  Button,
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
import type { ButtonColor, ButtonSize, ButtonVariant } from '@/components/ui/Button';

const variants: ButtonVariant[] = [
  'contained',
  'outlined',
  'text',
  'link',
  'classic',
  'soft',
  'surface',
  'ghost',
];

const colors: ButtonColor[] = [
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'light',
  'destructive',
  'orange',
  'blue',
  'amber',
  'red',
  'green',
  'info',
];

const sizes: ButtonSize[] = ['xsmall', 'small', 'medium', 'large'];

export default function ButtonDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Button Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Button component with multiple variants, colors, and sizes. Supports icons, loading
              states, and link functionality.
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
                                  <Button variant={variant} color={color} size='medium'>
                                    Button
                                  </Button>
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
                  All available sizes of the Button component with different variants.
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
                                  <Button size={size} variant={variant} color='primary'>
                                    Button
                                  </Button>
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
                  Buttons with start and end icons.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Button variant='contained' color='primary' startIcon={<IconPlus size={16} />}>
                    Add Item
                  </Button>
                  <Button variant='soft' color='success' endIcon={<IconArrowRight size={16} />}>
                    Continue
                  </Button>
                  <Button
                    variant='outlined'
                    color='warning'
                    startIcon={<IconSettings size={16} />}
                    endIcon={<IconArrowRight size={16} />}
                  >
                    Settings
                  </Button>
                  <Button variant='contained' color='error' startIcon={<IconTrash size={16} />}>
                    Delete
                  </Button>
                  <Button variant='soft' color='info' startIcon={<IconCheck size={16} />}>
                    Confirm
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Icon Only Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Icon Only Buttons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Buttons that display only an icon.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Tooltip content='Add'>
                    <Button isIconOnly variant='soft' color='primary' size='small'>
                      <IconPlus size={16} />
                    </Button>
                  </Tooltip>
                  <Tooltip content='Settings'>
                    <Button isIconOnly variant='outlined' color='default' size='medium'>
                      <IconSettings size={18} />
                    </Button>
                  </Tooltip>
                  <Tooltip content='Delete'>
                    <Button isIconOnly variant='contained' color='error' size='medium'>
                      <IconTrash size={18} />
                    </Button>
                  </Tooltip>
                  <Tooltip content='Close'>
                    <Button isIconOnly variant='ghost' color='default' size='large'>
                      <IconX size={20} />
                    </Button>
                  </Tooltip>
                  <Tooltip content='Check'>
                    <Button isIconOnly variant='soft' color='success' size='small'>
                      <IconCheck size={16} />
                    </Button>
                  </Tooltip>
                </Flex>
                <Text size='2' color='gray' className='mt-2'>
                  Different sizes of icon-only buttons:
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  {sizes.map((size) => (
                    <Tooltip key={size} content={`Size: ${size}`}>
                      <Button isIconOnly variant='soft' color='primary' size={size}>
                        <IconSettings
                          size={
                            size === 'xsmall'
                              ? 12
                              : size === 'small'
                                ? 14
                                : size === 'medium'
                                  ? 16
                                  : 18
                          }
                        />
                      </Button>
                    </Tooltip>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Loading State */}
          <Card>
            <CardHeader>
              <CardTitle>Loading State</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Buttons in loading state (disabled with loading indicator).
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Button variant='contained' color='primary' loading>
                    Loading...
                  </Button>
                  <Button variant='soft' color='success' loading>
                    Processing
                  </Button>
                  <Button variant='outlined' color='warning' loading>
                    Saving...
                  </Button>
                  <Button variant='contained' color='error' loading disabled>
                    Deleting...
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Full Width */}
          <Card>
            <CardHeader>
              <CardTitle>Full Width</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Buttons that span the full width of their container.
                </Text>
                <Flex direction='column' gap='2'>
                  <Button variant='contained' color='primary' fullWidth>
                    Full Width Button
                  </Button>
                  <Button variant='soft' color='secondary' fullWidth>
                    Another Full Width Button
                  </Button>
                  <Button
                    variant='outlined'
                    color='success'
                    fullWidth
                    startIcon={<IconCheck size={16} />}
                  >
                    Full Width with Icon
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Disabled State */}
          <Card>
            <CardHeader>
              <CardTitle>Disabled State</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Disabled buttons in different variants and colors.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Button variant='contained' color='primary' disabled>
                    Disabled
                  </Button>
                  <Button variant='soft' color='success' disabled>
                    Disabled
                  </Button>
                  <Button variant='outlined' color='error' disabled>
                    Disabled
                  </Button>
                  <Button variant='ghost' color='default' disabled>
                    Disabled
                  </Button>
                  <Button
                    variant='contained'
                    color='primary'
                    disabled
                    startIcon={<IconPlus size={16} />}
                  >
                    Disabled with Icon
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* As Link */}
          <Card>
            <CardHeader>
              <CardTitle>As Link</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Buttons rendered as links (Next.js Link or anchor).
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Button variant='contained' color='primary' href='#' asLink='next'>
                    Next.js Link
                  </Button>
                  <Button
                    variant='soft'
                    color='secondary'
                    href='https://example.com'
                    asLink='anchor'
                    target='_blank'
                  >
                    External Link
                  </Button>
                  <Button
                    variant='outlined'
                    color='info'
                    href='#'
                    asLink='anchor'
                    startIcon={<IconArrowRight size={16} />}
                  >
                    Link with Icon
                  </Button>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
