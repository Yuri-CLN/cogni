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
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  IconButton,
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

export default function IconButtonDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              IconButton Component Demo
            </Heading>
            <Text size='2' color='gray'>
              IconButton component - a wrapper around Button with isIconOnly=true. Supports all
              Button variants, colors, and sizes. Requires aria-label for accessibility.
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
                                  <IconButton
                                    variant={variant}
                                    color={color}
                                    size='medium'
                                    aria-label={`${variant} ${color} button`}
                                  >
                                    <IconSettings size={18} />
                                  </IconButton>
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
                  All available sizes of the IconButton component with different variants.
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
                                  <IconButton
                                    size={size}
                                    variant={variant}
                                    color='primary'
                                    aria-label={`${size} ${variant} button`}
                                  >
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
                                  </IconButton>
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

          {/* Different Icons */}
          <Card>
            <CardHeader>
              <CardTitle>Different Icons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  IconButton with different icons and variants.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Tooltip content='Add'>
                    <IconButton variant='soft' color='primary' size='small' aria-label='Add'>
                      <IconPlus size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Settings'>
                    <IconButton
                      variant='outlined'
                      color='default'
                      size='medium'
                      aria-label='Settings'
                    >
                      <IconSettings size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Delete'>
                    <IconButton variant='contained' color='error' size='medium' aria-label='Delete'>
                      <IconTrash size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Close'>
                    <IconButton variant='ghost' color='default' size='large' aria-label='Close'>
                      <IconX size={20} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Check'>
                    <IconButton variant='soft' color='success' size='small' aria-label='Check'>
                      <IconCheck size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Arrow Right'>
                    <IconButton
                      variant='contained'
                      color='info'
                      size='medium'
                      aria-label='Arrow Right'
                    >
                      <IconArrowRight size={18} />
                    </IconButton>
                  </Tooltip>
                </Flex>
                <Text size='2' color='gray' className='mt-2'>
                  Different sizes with same icon:
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  {sizes.map((size) => (
                    <Tooltip key={size} content={`Size: ${size}`}>
                      <IconButton
                        variant='soft'
                        color='primary'
                        size={size}
                        aria-label={`Settings ${size}`}
                      >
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
                      </IconButton>
                    </Tooltip>
                  ))}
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
                  Disabled IconButton in different variants and colors.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Tooltip content='Disabled Add'>
                    <IconButton variant='contained' color='primary' disabled aria-label='Add'>
                      <IconPlus size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Disabled Settings'>
                    <IconButton variant='soft' color='success' disabled aria-label='Settings'>
                      <IconSettings size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Disabled Delete'>
                    <IconButton variant='outlined' color='error' disabled aria-label='Delete'>
                      <IconTrash size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Disabled Close'>
                    <IconButton variant='ghost' color='default' disabled aria-label='Close'>
                      <IconX size={20} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Disabled Check'>
                    <IconButton variant='contained' color='info' disabled aria-label='Check'>
                      <IconCheck size={18} />
                    </IconButton>
                  </Tooltip>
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
                  IconButton in loading state (disabled with loading indicator).
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Tooltip content='Loading'>
                    <IconButton variant='contained' color='primary' loading aria-label='Loading'>
                      <IconPlus size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Processing'>
                    <IconButton variant='soft' color='success' loading aria-label='Processing'>
                      <IconCheck size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Saving'>
                    <IconButton variant='outlined' color='warning' loading aria-label='Saving'>
                      <IconSettings size={18} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content='Deleting'>
                    <IconButton
                      variant='contained'
                      color='error'
                      loading
                      disabled
                      aria-label='Deleting'
                    >
                      <IconTrash size={18} />
                    </IconButton>
                  </Tooltip>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
