'use client';

import { Box, Flex } from '@radix-ui/themes';
import Link from 'next/link';
import React from 'react';
import type { CardColor, CardSize, CardVariant } from '@/components/ui';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Section,
  Table,
  Text,
} from '@/components/ui';

const variants: CardVariant[] = [
  'surface',
  'classic',
  'ghost',
  'soft',
  'dashed',
  'outlined',
  'contained',
];
const sizes: CardSize[] = ['xsmall', 'small', 'medium', 'large'];
const semanticColors: CardColor[] = [
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'info',
  'destructive',
];
const radixColors: CardColor[] = [
  'gray',
  'blue',
  'red',
  'green',
  'teal',
  'ruby',
  'amber',
  'orange',
  'crimson',
  'jade',
  'pink',
  'plum',
  'purple',
  'violet',
  'indigo',
];

export default function CardDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Card Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Card component with multiple variants and sizes. Supports header, content, footer, and
              various customization options.
            </Text>
          </div>

          {/* Variants */}
          <CardHeader cardTitle='Variants' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card component supports seven variants: surface (default), classic, ghost, soft,
              dashed, outlined, and contained.
            </Text>
            <Flex gap='4' wrap='wrap'>
              {variants.map((variant) => (
                <Card key={variant} variant={variant} style={{ minWidth: '200px', flex: 1 }}>
                  <CardHeader>
                    <CardTitle>{variant}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text size='2'>
                      This is a {variant} variant card. It demonstrates the styling for this variant
                      type.
                    </Text>
                  </CardContent>
                </Card>
              ))}
            </Flex>
          </Flex>

          {/* Sizes */}
          <CardHeader cardTitle='Sizes' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card component supports four sizes: xsmall, small, medium (default), and large.
            </Text>
            <Flex direction='column' gap='3'>
              {sizes.map((size) => (
                <Card key={size} size={size}>
                  <CardHeader>
                    <CardTitle>Size: {size}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Text size='2'>
                      This card uses the {size} size. Notice how the padding and spacing change
                      based on the size prop.
                    </Text>
                  </CardContent>
                </Card>
              ))}
            </Flex>
          </Flex>

          {/* Complete Card Structure */}
          <CardHeader cardTitle='Complete Card Structure' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              A complete card with header, content, and footer sections.
            </Text>
            <Card>
              <CardHeader
                cardTitle='Card Title'
                subtitle='Card Subtitle'
                description='This is a description of the card content'
                endSlot={<Badge>New</Badge>}
              />
              <CardContent>
                <Text size='2'>
                  This is the main content area of the card. You can place any content here,
                  including text, images, forms, or other components.
                </Text>
              </CardContent>
              <CardFooter>
                <Flex gap='2' justify='end' width='100%'>
                  <Button variant='soft' size='small'>
                    Cancel
                  </Button>
                  <Button size='small'>Save</Button>
                </Flex>
              </CardFooter>
            </Card>
          </Flex>

          {/* Card with Divider */}
          <CardHeader cardTitle='Card Header with Divider' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card header can have a divider line at the bottom using the divider prop.
            </Text>
            <Card>
              <CardHeader cardTitle='Header with Divider' divider>
                <CardTitle>This header has a divider</CardTitle>
              </CardHeader>
              <CardContent>
                <Text size='2'>Content below the divider.</Text>
              </CardContent>
            </Card>
            <Card>
              <CardHeader cardTitle='Header without Divider'>
                <CardTitle>This header has no divider</CardTitle>
              </CardHeader>
              <CardContent>
                <Text size='2'>Content without divider above.</Text>
              </CardContent>
            </Card>
          </Flex>

          {/* Card with Background */}
          <CardHeader cardTitle='Card with Custom Background' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card component supports custom background colors via the background prop.
            </Text>
            <Flex gap='4' wrap='wrap'>
              <Card background='var(--accent-2)' style={{ minWidth: '200px', flex: 1 }}>
                <CardHeader>
                  <CardTitle>Blue Background</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text size='2'>Card with custom blue background.</Text>
                </CardContent>
              </Card>
              <Card background='var(--green-2)' style={{ minWidth: '200px', flex: 1 }}>
                <CardHeader>
                  <CardTitle>Green Background</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text size='2'>Card with custom green background.</Text>
                </CardContent>
              </Card>
              <Card background='var(--amber-2)' style={{ minWidth: '200px', flex: 1 }}>
                <CardHeader>
                  <CardTitle>Amber Background</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text size='2'>Card with custom amber background.</Text>
                </CardContent>
              </Card>
            </Flex>
          </Flex>

          {/* Card without Padding */}
          <CardHeader cardTitle='Card without Padding' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card can have padding disabled using the disablePadding prop or size='none'.
            </Text>
            <Card disablePadding>
              <CardHeader>
                <CardTitle>No Padding Card</CardTitle>
              </CardHeader>
              <CardContent>
                <Text size='2'>This card has padding disabled.</Text>
              </CardContent>
            </Card>
            <Card size='none'>
              <CardHeader>
                <CardTitle>Size None Card</CardTitle>
              </CardHeader>
              <CardContent>
                <Text size='2'>This card uses size='none' which also removes padding.</Text>
              </CardContent>
            </Card>
          </Flex>

          {/* Card Header Examples */}
          <CardHeader cardTitle='Card Header Examples' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              CardHeader supports various props for flexible header layouts. Here are examples of
              different configurations.
            </Text>

            {/* Header with all props */}
            <Card>
              <CardHeader
                tagline='Tagline'
                cardTitle='Card Title'
                subtitle='Card Subtitle'
                description='This is a description of the card content'
                startSlot={<Badge>Start</Badge>}
                endSlot={<Badge>End</Badge>}
                divider
              />
              <CardContent>
                <Text size='2'>
                  Card with all header props including tagline, title, subtitle, description, and
                  slots.
                </Text>
              </CardContent>
            </Card>

            {/* Header with title and subtitle */}
            <Card>
              <CardHeader cardTitle='Simple Title' subtitle='Simple Subtitle' divider />
              <CardContent>
                <Text size='2'>Card with just title and subtitle.</Text>
              </CardContent>
            </Card>

            {/* Header with endSlot */}
            <Card>
              <CardHeader cardTitle='Title with Badge' endSlot={<Badge>New</Badge>} divider />
              <CardContent>
                <Text size='2'>Card header with title and end slot badge.</Text>
              </CardContent>
            </Card>

            {/* Header sizes */}
            <Flex direction='column' gap='3'>
              <Text size='2' weight='medium'>
                Header Sizes:
              </Text>
              {(['small', 'medium', 'large'] as const).map((size) => (
                <Card key={size}>
                  <CardHeader cardTitle={`Header Size: ${size}`} size={size} divider />
                  <CardContent>
                    <Text size='2'>This header uses size="{size}"</Text>
                  </CardContent>
                </Card>
              ))}
            </Flex>
          </Flex>

          {/* Card Colors */}
          <CardHeader cardTitle='Card Colors' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card component supports semantic colors (default, primary, secondary, success,
              warning, error, info, destructive) and Radix UI colors.
            </Text>

            {/* Semantic Colors */}
            <div>
              <Text size='2' weight='medium' className='mb-3'>
                Semantic Colors:
              </Text>
              <Flex gap='3' wrap='wrap'>
                {semanticColors.map((color) => (
                  <Card
                    key={color}
                    variant='surface'
                    color={color}
                    style={{ minWidth: '200px', flex: 1 }}
                  >
                    <CardHeader>
                      <CardTitle>{color}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Text size='2'>Card with {color} color</Text>
                    </CardContent>
                  </Card>
                ))}
              </Flex>
            </div>

            {/* Radix UI Colors */}
            <div>
              <Text size='2' weight='medium' className='mb-3'>
                Radix UI Colors:
              </Text>
              <Flex gap='3' wrap='wrap'>
                {radixColors.slice(0, 8).map((color) => (
                  <Card
                    key={color}
                    variant='surface'
                    color={color}
                    style={{ minWidth: '200px', flex: 1 }}
                  >
                    <CardHeader>
                      <CardTitle>{color}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Text size='2'>Card with {color} color</Text>
                    </CardContent>
                  </Card>
                ))}
              </Flex>
            </div>

            {/* Colors with different variants */}
            <div>
              <Text size='2' weight='medium' className='mb-3'>
                Colors with Different Variants:
              </Text>
              <Flex direction='column' gap='3'>
                {variants.map((variant) => (
                  <Flex key={variant} gap='3' wrap='wrap'>
                    {['primary', 'success', 'warning', 'error'].map((color) => (
                      <Card
                        key={`${variant}-${color}`}
                        variant={variant}
                        color={color}
                        style={{ minWidth: '200px', flex: 1 }}
                      >
                        <CardHeader>
                          <CardTitle>
                            {variant} - {color}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Text size='2'>
                            Card with {variant} variant and {color} color
                          </Text>
                        </CardContent>
                      </Card>
                    ))}
                  </Flex>
                ))}
              </Flex>
            </div>

            {/* Additional Variants Showcase */}
            <CardHeader
              cardTitle='Additional Variants: Soft, Dashed, Outlined, and Contained'
              divider
            />
            <Flex direction='column' gap='4'>
              <Text size='2' color='gray'>
                Showcase of additional variants with different colors.
              </Text>

              {/* Soft Variant Examples */}
              <div>
                <Text size='2' weight='medium' className='mb-3'>
                  Soft Variant:
                </Text>
                <Flex gap='3' wrap='wrap'>
                  {semanticColors.slice(0, 6).map((color) => (
                    <Card
                      key={`soft-${color}`}
                      variant='soft'
                      color={color}
                      style={{ minWidth: '200px', flex: 1 }}
                    >
                      <CardHeader>
                        <CardTitle>Soft - {color}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Text size='2'>Card with soft variant and {color} color</Text>
                      </CardContent>
                    </Card>
                  ))}
                </Flex>
              </div>

              {/* Dashed Variant Examples */}
              <div>
                <Text size='2' weight='medium' className='mb-3'>
                  Dashed Variant:
                </Text>
                <Flex gap='3' wrap='wrap'>
                  {semanticColors.slice(0, 6).map((color) => (
                    <Card
                      key={`dashed-${color}`}
                      variant='dashed'
                      color={color}
                      style={{ minWidth: '200px', flex: 1 }}
                    >
                      <CardHeader>
                        <CardTitle>Dashed - {color}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Text size='2'>Card with dashed variant and {color} color</Text>
                      </CardContent>
                    </Card>
                  ))}
                </Flex>
              </div>

              {/* Outlined Variant Examples */}
              <div>
                <Text size='2' weight='medium' className='mb-3'>
                  Outlined Variant:
                </Text>
                <Flex gap='3' wrap='wrap'>
                  {semanticColors.slice(0, 6).map((color) => (
                    <Card
                      key={`outlined-${color}`}
                      variant='outlined'
                      color={color}
                      style={{ minWidth: '200px', flex: 1 }}
                    >
                      <CardHeader>
                        <CardTitle>Outlined - {color}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Text size='2'>Card with outlined variant and {color} color</Text>
                      </CardContent>
                    </Card>
                  ))}
                </Flex>
              </div>

              {/* Contained Variant Examples */}
              <div>
                <Text size='2' weight='medium' className='mb-3'>
                  Contained Variant:
                </Text>
                <Flex gap='3' wrap='wrap'>
                  {semanticColors.slice(0, 6).map((color) => (
                    <Card
                      key={`contained-${color}`}
                      variant='contained'
                      color={color}
                      style={{ minWidth: '200px', flex: 1 }}
                    >
                      <CardHeader>
                        <CardTitle>Contained - {color}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Text size='2'>Card with contained variant and {color} color</Text>
                      </CardContent>
                    </Card>
                  ))}
                </Flex>
              </div>
            </Flex>
          </Flex>

          {/* Radix UI Playground Example */}
          <CardHeader cardTitle='Radix UI Playground Example' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Example from Radix UI playground - Sign in form card.
            </Text>
            <Card variant='surface' style={{ maxWidth: '400px' }}>
              <CardHeader>
                <CardTitle>Sign in</CardTitle>
              </CardHeader>
              <CardContent>
                <Flex direction='column' gap='3'>
                  <Flex direction='column' gap='1'>
                    <Text size='2' weight='medium'>
                      Email
                    </Text>
                    <input
                      type='email'
                      placeholder='Enter your email'
                      style={{
                        padding: 'var(--space-2)',
                        border: '1px solid var(--gray-6)',
                        borderRadius: 'var(--radius-2)',
                        fontSize: 'var(--font-size-3)',
                      }}
                    />
                  </Flex>
                  <Flex direction='column' gap='1'>
                    <Flex justify='between' align='center'>
                      <Text size='2' weight='medium'>
                        Password
                      </Text>
                      <Text size='1' color='gray' style={{ cursor: 'pointer' }}>
                        Forgot password?
                      </Text>
                    </Flex>
                    <input
                      type='password'
                      placeholder='Enter your password'
                      style={{
                        padding: 'var(--space-2)',
                        border: '1px solid var(--gray-6)',
                        borderRadius: 'var(--radius-2)',
                        fontSize: 'var(--font-size-3)',
                      }}
                    />
                  </Flex>
                </Flex>
              </CardContent>
              <CardFooter>
                <Flex direction='column' gap='2' width='100%'>
                  <Button size='medium' style={{ width: '100%' }}>
                    Sign in
                  </Button>
                  <Text size='1' color='gray' style={{ textAlign: 'center' }}>
                    Create an account
                  </Text>
                </Flex>
              </CardFooter>
            </Card>
          </Flex>

          {/* Card Header Props */}
          <CardHeader cardTitle='Card Header Props' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              CardHeader supports various props for flexible header layouts.
            </Text>
            <div className='overflow-x-auto'>
              <Table.Root columns='200px 1fr' noScrollArea>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Prop</Table.HeaderCell>
                    <Table.HeaderCell>Description</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        cardTitle
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>string | ReactNode - Main title of the card header</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        subtitle
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>string - Subtitle text below the title</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        tagline
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>string - Small tagline text above the title</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        description
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>string - Description text below subtitle</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        startSlot
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>ReactNode - Content slot on the left side</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        endSlot
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>ReactNode - Content slot on the right side</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        divider
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>boolean - Adds a divider line at the bottom</Text>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell>
                      <Text size='2' weight='medium'>
                        size
                      </Text>
                    </Table.Cell>
                    <Table.Cell>
                      <Text size='2'>'small' | 'medium' | 'large' - Size of the header</Text>
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              </Table.Root>
            </div>
          </Flex>

          {/* Card as Link */}
          <CardHeader cardTitle='Card as Link (asChild)' divider />
          <Flex direction='column' gap='4'>
            <Text size='2' color='gray'>
              Card can be used as a link using the asChild prop. This allows the entire card to be
              clickable and provides hover states.
            </Text>
            <Flex gap='4' wrap='wrap'>
              <Box maxWidth='350px' style={{ width: '100%' }}>
                <Card asChild variant='surface'>
                  <Link href='#' style={{ textDecoration: 'none', display: 'block' }}>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text as='div' size='2' weight='bold'>
                          Quick start
                        </Text>
                        <Text as='div' color='gray' size='2'>
                          Start building your next project in minutes
                        </Text>
                      </Flex>
                    </CardContent>
                  </Link>
                </Card>
              </Box>
              <Box maxWidth='350px' style={{ width: '100%' }}>
                <Card asChild variant='classic'>
                  <Link href='#' style={{ textDecoration: 'none', display: 'block' }}>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text as='div' size='2' weight='bold'>
                          Classic Link Card
                        </Text>
                        <Text as='div' color='gray' size='2'>
                          This card uses classic variant as a link
                        </Text>
                      </Flex>
                    </CardContent>
                  </Link>
                </Card>
              </Box>
              <Box maxWidth='350px' style={{ width: '100%' }}>
                <Card asChild variant='ghost'>
                  <Link href='#' style={{ textDecoration: 'none', display: 'block' }}>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text as='div' size='2' weight='bold'>
                          Ghost Link Card
                        </Text>
                        <Text as='div' color='gray' size='2'>
                          This card uses ghost variant as a link
                        </Text>
                      </Flex>
                    </CardContent>
                  </Link>
                </Card>
              </Box>
            </Flex>
            <Text size='1' color='gray' style={{ fontStyle: 'italic' }}>
              Hover over the cards above to see the hover states. The entire card should be
              clickable.
            </Text>
          </Flex>
        </Flex>
      </Section>
    </Container>
  );
}
