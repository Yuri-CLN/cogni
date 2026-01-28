'use client';

import {
  IconAlertTriangle,
  IconCheck,
  IconDatabase,
  IconFileSearch,
  IconFolder,
} from '@tabler/icons-react';
import React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyContent,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';

const states: Array<'default' | 'error' | 'warning' | 'info'> = [
  'default',
  'error',
  'warning',
  'info',
];

const variants: Array<'default' | 'outlined' | 'surface' | 'ghost'> = [
  'default',
  'outlined',
  'surface',
  'ghost',
];

const sizes: Array<'small' | 'medium' | 'large'> = ['small', 'medium', 'large'];

export default function EmptyContentPage() {
  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          EmptyContent
        </Heading>

        <Text className='mb-8'>
          EmptyContent component displays empty states with customizable icons, titles,
          descriptions, and actions. Supports different states, variants, sizes, and animation
          options.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyContent
                title='No items found'
                description='There are no items to display at this time.'
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different States</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                {states.map((state) => (
                  <div key={state} className='border rounded p-4'>
                    <EmptyContent
                      title={`${state.charAt(0).toUpperCase() + state.slice(1)} State`}
                      description={`This is an example of ${state} state`}
                      state={state}
                      icon={<IconFileSearch />}
                    />
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                {variants.map((variant) => (
                  <div key={variant} className='border rounded p-4'>
                    <EmptyContent
                      title={`${variant.charAt(0).toUpperCase() + variant.slice(1)} Variant`}
                      description={`This is an example of ${variant} variant`}
                      variant={variant}
                      icon={<IconFolder />}
                    />
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                {sizes.map((size) => (
                  <div key={size} className='border rounded p-4'>
                    <EmptyContent
                      title={`${size.charAt(0).toUpperCase() + size.slice(1)} Size`}
                      description={`This is an example of ${size} size`}
                      size={size}
                      icon={<IconDatabase />}
                    />
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With IconBox</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                {states.map((state) => (
                  <div key={state} className='border rounded p-4'>
                    <EmptyContent
                      title={`With IconBox - ${state}`}
                      description='This example shows EmptyContent with IconBox wrapper'
                      state={state}
                      withIconBox
                      icon={<IconFileSearch />}
                    />
                  </div>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Custom Icons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <EmptyContent
                  title='No files found'
                  description='Upload your first file to get started'
                  icon={<IconFileSearch />}
                />
                <EmptyContent
                  title='Success'
                  description='Operation completed successfully'
                  state='info'
                  icon={<IconCheck />}
                />
                <EmptyContent
                  title='Warning'
                  description='Please review the following items'
                  state='warning'
                  icon={<IconAlertTriangle />}
                />
                <EmptyContent
                  title='Error occurred'
                  description='Something went wrong. Please try again.'
                  state='error'
                  icon={<IconAlertTriangle />}
                />
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Actions (Children)</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyContent
                title='No projects yet'
                description='Create your first project to get started'
                icon={<IconFolder />}
              >
                <Flex gap='2' justify='center'>
                  <Button>Create Project</Button>
                  <Button variant='outlined'>Learn More</Button>
                </Flex>
              </EmptyContent>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Without Animation</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyContent
                title='Static Content'
                description='This example has animation disabled'
                icon={<IconFileSearch />}
                disableAnimation
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Complex Example</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyContent
                title='No data available'
                description={
                  <div>
                    <Text>This is a more complex description with</Text>
                    <Text>
                      <strong>formatted text</strong> and multiple lines.
                    </Text>
                  </div>
                }
                state='info'
                variant='outlined'
                size='large'
                withIconBox
                icon={<IconDatabase />}
              >
                <Flex direction='column' gap='2' align='center'>
                  <Button>Refresh Data</Button>
                  <Button variant='ghost' size='small'>
                    Contact Support
                  </Button>
                </Flex>
              </EmptyContent>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Icon Animation Modes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div className='border rounded p-4'>
                  <Text size='2' className='mb-2'>
                    Icon Animation Mode: 'icon' (default)
                  </Text>
                  <EmptyContent
                    title='Icon Animation'
                    description='Only the icon animates'
                    withIconBox
                    iconAnimationMode='icon'
                    icon={<IconFileSearch />}
                  />
                </div>
                <div className='border rounded p-4'>
                  <Text size='2' className='mb-2'>
                    Icon Animation Mode: 'box'
                  </Text>
                  <EmptyContent
                    title='Box Animation'
                    description='The entire IconBox animates'
                    withIconBox
                    iconAnimationMode='box'
                    icon={<IconFileSearch />}
                  />
                </div>
              </Flex>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
