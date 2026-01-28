'use client';

import { Flex } from '@radix-ui/themes';
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconEdit,
  IconPlus,
  IconSettings,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardHeader,
  Container,
  Heading,
  Section,
  Text,
} from '@/components/ui';
import type { ButtonGroupSize, ButtonGroupVariant } from '@/components/ui/ButtonGroup';

const sizes: ButtonGroupSize[] = ['xsmall', 'small', 'medium', 'large'];
const variants: ButtonGroupVariant[] = [
  'contained',
  'outlined',
  'text',
  'link',
  'classic',
  'soft',
  'surface',
  'ghost',
];

export default function ButtonGroupDemoPage() {
  const [selectedValue, setSelectedValue] = useState<string>('option1');

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              ButtonGroup Component Demo
            </Heading>
            <Text size='2' color='gray'>
              ButtonGroup component groups Button components together, forcing a common variant and
              modifying border styles for visual grouping. Colors remain controlled by individual
              buttons.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple ButtonGroup with outlined variant (default).
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary'>Button 1</Button>
                    <Button color='primary'>Button 2</Button>
                    <Button color='primary'>Button 3</Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardHeader cardTitle='Variants' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different variants applied to all buttons in the group. The variant is forced on
                  all buttons, but colors remain individual.
                </Text>
                <Flex direction='column' gap='4'>
                  {variants.map((variant) => (
                    <Flex key={variant} direction='column' gap='2'>
                      <Text size='1' color='gray'>
                        {variant}
                      </Text>
                      <ButtonGroup variant={variant} dividers>
                        <Button color='primary'>First 1</Button>
                        <Button color='primary'>Middle</Button>
                        <Button color='primary'>Last</Button>
                      </ButtonGroup>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors */}
          <Card>
            <CardHeader cardTitle='Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different colors for buttons in the group. Each button can have its own color.
                </Text>
                <Flex direction='column' gap='4'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary'>Primary</Button>
                    <Button color='success'>Success</Button>
                    <Button color='warning'>Warning</Button>
                    <Button color='error'>Error</Button>
                  </ButtonGroup>
                  <ButtonGroup variant='contained'>
                    <Button color='primary'>Primary</Button>
                    <Button color='success'>Success</Button>
                    <Button color='warning'>Warning</Button>
                    <Button color='error'>Error</Button>
                  </ButtonGroup>
                  <ButtonGroup variant='soft'>
                    <Button color='primary'>Primary</Button>
                    <Button color='secondary'>Secondary</Button>
                    <Button color='default'>Default</Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card>
            <CardHeader cardTitle='Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different sizes of ButtonGroup. All buttons in the group will have the same size.
                </Text>
                <Flex direction='column' gap='4'>
                  {sizes.map((size) => (
                    <Flex key={size} direction='column' gap='2'>
                      <Text size='1' color='gray'>
                        {size}
                      </Text>
                      <ButtonGroup size={size} variant='outlined'>
                        <Button color='primary'>First</Button>
                        <Button color='primary'>Middle</Button>
                        <Button color='primary'>Last</Button>
                      </ButtonGroup>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Icons */}
          <Card>
            <CardHeader cardTitle='With Icons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with buttons containing icons.
                </Text>
                <Flex direction='column' gap='4'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary' startIcon={<IconPlus size={16} />}>
                      Add
                    </Button>
                    <Button color='primary' startIcon={<IconEdit size={16} />}>
                      Edit
                    </Button>
                    <Button color='primary' startIcon={<IconCopy size={16} />}>
                      Copy
                    </Button>
                    <Button color='error' startIcon={<IconTrash size={16} />}>
                      Delete
                    </Button>
                  </ButtonGroup>
                  <ButtonGroup variant='contained'>
                    <Button color='success' startIcon={<IconCheck size={16} />}>
                      Accept
                    </Button>
                    <Button color='error' startIcon={<IconX size={16} />}>
                      Reject
                    </Button>
                  </ButtonGroup>
                  <ButtonGroup variant='soft'>
                    <Button color='primary' startIcon={<IconSettings size={16} />}>
                      Settings
                    </Button>
                    <Button color='primary' endIcon={<IconArrowRight size={16} />}>
                      Next
                    </Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Disabled State */}
          <Card>
            <CardHeader cardTitle='Disabled State' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with disabled buttons.
                </Text>
                <Flex direction='column' gap='4'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary' disabled>
                      Disabled
                    </Button>
                    <Button color='primary' disabled>
                      Disabled
                    </Button>
                    <Button color='primary' disabled>
                      Disabled
                    </Button>
                  </ButtonGroup>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary'>Enabled</Button>
                    <Button color='primary' disabled>
                      Disabled
                    </Button>
                    <Button color='primary'>Enabled</Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Two Buttons */}
          <Card>
            <CardHeader cardTitle='Two Buttons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with only two buttons.
                </Text>
                <Flex direction='column' gap='4'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary'>Yes</Button>
                    <Button color='secondary'>No</Button>
                  </ButtonGroup>
                  <ButtonGroup variant='contained'>
                    <Button color='success'>Accept</Button>
                    <Button color='error'>Reject</Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Many Buttons */}
          <Card>
            <CardHeader cardTitle='Many Buttons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with many buttons.
                </Text>
                <Flex direction='column' gap='4'>
                  <ButtonGroup variant='outlined'>
                    <Button color='primary'>1</Button>
                    <Button color='primary'>2</Button>
                    <Button color='primary'>3</Button>
                    <Button color='primary'>4</Button>
                    <Button color='primary'>5</Button>
                    <Button color='primary'>6</Button>
                  </ButtonGroup>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Interactive Example */}
          <Card>
            <CardHeader cardTitle='Interactive Example' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with controlled selection (simulated).
                </Text>
                <ButtonGroup variant='outlined'>
                  <Button
                    color={selectedValue === 'option1' ? 'primary' : 'default'}
                    onClick={() => setSelectedValue('option1')}
                  >
                    Option 1
                  </Button>
                  <Button
                    color={selectedValue === 'option2' ? 'primary' : 'default'}
                    onClick={() => setSelectedValue('option2')}
                  >
                    Option 2
                  </Button>
                  <Button
                    color={selectedValue === 'option3' ? 'primary' : 'default'}
                    onClick={() => setSelectedValue('option3')}
                  >
                    Option 3
                  </Button>
                </ButtonGroup>
                <Text size='1' color='gray'>
                  Selected: {selectedValue}
                </Text>
              </Flex>
            </CardContent>
          </Card>

          {/* Grid Layout - Equal Width */}
          <Card>
            <CardHeader cardTitle='Grid Layout - Equal Width Buttons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with grid layout ensures all buttons have equal width. Use{' '}
                  <code>layout="grid"</code> prop.
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Flex layout (default)
                    </Text>
                    <ButtonGroup variant='outlined' layout='flex'>
                      <Button color='primary'>Short</Button>
                      <Button color='primary'>Much Longer Button Text</Button>
                      <Button color='primary'>Medium</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Grid layout (equal width)
                    </Text>
                    <ButtonGroup variant='outlined' layout='grid'>
                      <Button color='primary'>Short</Button>
                      <Button color='primary'>Much Longer Button Text</Button>
                      <Button color='primary'>Medium</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Grid layout with different variants
                    </Text>
                    <ButtonGroup variant='contained' layout='grid'>
                      <Button color='success'>Yes</Button>
                      <Button color='error'>No</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Grid layout with many buttons
                    </Text>
                    <ButtonGroup variant='soft' layout='grid'>
                      <Button color='primary'>1</Button>
                      <Button color='primary'>2</Button>
                      <Button color='primary'>3</Button>
                      <Button color='primary'>4</Button>
                      <Button color='primary'>5</Button>
                    </ButtonGroup>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Dividers */}
          <Card>
            <CardHeader cardTitle='With Dividers' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ButtonGroup with dividers between buttons. Use <code>dividers</code> prop to add
                  vertical dividers. You can customize divider color and size.
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Outlined variant with dividers
                    </Text>
                    <ButtonGroup variant='outlined' dividers>
                      <Button color='primary'>First</Button>
                      <Button color='primary'>Middle</Button>
                      <Button color='primary'>Last</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Contained variant with dividers
                    </Text>
                    <ButtonGroup variant='contained' dividers>
                      <Button color='success'>Yes</Button>
                      <Button color='error'>No</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Soft variant with dividers
                    </Text>
                    <ButtonGroup variant='soft' dividers>
                      <Button color='primary'>Option 1</Button>
                      <Button color='primary'>Option 2</Button>
                      <Button color='primary'>Option 3</Button>
                      <Button color='primary'>Option 4</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Classic variant with dividers
                    </Text>
                    <ButtonGroup variant='classic' dividers>
                      <Button color='primary'>First</Button>
                      <Button color='primary'>Middle</Button>
                      <Button color='primary'>Last</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Grid layout with dividers
                    </Text>
                    <ButtonGroup variant='outlined' layout='grid' dividers>
                      <Button color='primary'>Short</Button>
                      <Button color='primary'>Much Longer Button Text</Button>
                      <Button color='primary'>Medium</Button>
                    </ButtonGroup>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Custom divider color
                    </Text>
                    <ButtonGroup variant='outlined' dividers dividerColor='primary'>
                      <Button color='primary'>First</Button>
                      <Button color='primary'>Middle</Button>
                      <Button color='primary'>Last</Button>
                    </ButtonGroup>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
