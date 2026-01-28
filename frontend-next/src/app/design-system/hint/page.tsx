'use client';

import { Flex } from '@radix-ui/themes';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCheck,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Container,
  Heading,
  Hint,
  HintIcon,
  HintRoot,
  Section,
  Text,
  TextField,
} from '@/components/ui';

export default function HintDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Hint Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Hint component for displaying helper text with optional icon. Supports error and
              disabled states. The component automatically controls icon size for consistency.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple hint text without icon. Used for displaying helper information or
                  instructions.
                </Text>
                <Flex direction='column' gap='3'>
                  <Hint>This is a basic hint without an icon</Hint>
                  <Hint>
                    Another hint message that can be quite long and wrap to multiple lines if needed
                  </Hint>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Icons */}
          <Card size='none'>
            <CardHeader cardTitle='With Icons' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Hint component with various icons. The icon size is automatically controlled by
                  the component for consistency.
                </Text>
                <Flex direction='column' gap='3'>
                  <Hint icon={<IconInfoCircle />}>Information hint with info icon</Hint>
                  <Hint icon={<IconAlertCircle />}>Alert hint with alert icon</Hint>
                  <Hint icon={<IconCheck />}>Success hint with check icon</Hint>
                  <Hint icon={<IconX />}>Error hint with X icon</Hint>
                  <Hint icon={<IconAlertTriangle />}>Warning hint with triangle icon</Hint>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* States */}
          <Card size='none'>
            <CardHeader cardTitle='States' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Hint component supports disabled and error states for different use cases.
                </Text>
                <Flex direction='column' gap='3'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Default state:
                    </Text>
                    <Hint icon={<IconInfoCircle />}>This is a default hint message</Hint>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Disabled state:
                    </Text>
                    <Hint icon={<IconInfoCircle />} disabled>
                      This hint is disabled and appears grayed out
                    </Hint>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Error state:
                    </Text>
                    <Hint icon={<IconAlertCircle />} hasError>
                      This hint shows an error state with red color
                    </Hint>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Icon Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Icon Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different icon sizes can be specified. The default size is 16px.
                </Text>
                <Flex direction='column' gap='3'>
                  <Hint icon={<IconInfoCircle />} iconSize={12}>
                    Small icon (12px)
                  </Hint>
                  <Hint icon={<IconInfoCircle />} iconSize={16}>
                    Default icon (16px)
                  </Hint>
                  <Hint icon={<IconInfoCircle />} iconSize={20}>
                    Medium icon (20px)
                  </Hint>
                  <Hint icon={<IconInfoCircle />} iconSize={24}>
                    Large icon (24px)
                  </Hint>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Form Examples */}
          <Card size='none'>
            <CardHeader cardTitle='Form Examples' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Examples of using Hint component in forms to provide helpful information and
                  validation messages.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '500px' }}>
                  <div>
                    <TextField label='Email Address' placeholder='Enter your email' type='email' />
                    <Hint icon={<IconInfoCircle />} className='mt-2'>
                      We'll never share your email with anyone else
                    </Hint>
                  </div>
                  <div>
                    <TextField label='Password' placeholder='Enter your password' type='password' />
                    <Hint icon={<IconInfoCircle />} className='mt-2'>
                      Password must be at least 8 characters long
                    </Hint>
                  </div>
                  <div>
                    <TextField label='Username' placeholder='Enter username' error />
                    <Hint icon={<IconAlertCircle />} hasError className='mt-2'>
                      Username is already taken. Please choose another one.
                    </Hint>
                  </div>
                  <div>
                    <TextField label='Phone Number' placeholder='Enter phone number' disabled />
                    <Hint icon={<IconInfoCircle />} disabled className='mt-2'>
                      This field is currently disabled
                    </Hint>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Legacy Components */}
          <Card size='none'>
            <CardHeader cardTitle='Legacy Components (Deprecated)' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Legacy compound components (HintRoot and HintIcon) are available for backward
                  compatibility but are deprecated. Use the main Hint component instead.
                </Text>
                <Flex direction='column' gap='3'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Using HintRoot and HintIcon:
                    </Text>
                    <HintRoot>
                      <HintIcon>
                        <IconInfoCircle />
                      </HintIcon>
                      <Text size='2'>This is a legacy hint using compound components</Text>
                    </HintRoot>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Legacy with error state:
                    </Text>
                    <HintRoot hasError>
                      <HintIcon hasError>
                        <IconAlertCircle />
                      </HintIcon>
                      <Text size='2'>Legacy hint with error state</Text>
                    </HintRoot>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Legacy with disabled state:
                    </Text>
                    <HintRoot disabled>
                      <HintIcon disabled>
                        <IconInfoCircle />
                      </HintIcon>
                      <Text size='2'>Legacy hint with disabled state</Text>
                    </HintRoot>
                  </div>
                </Flex>
                <Text size='1' color='gray' className='mt-2'>
                  Note: These legacy components are deprecated. Please use the main Hint component
                  with icon prop instead.
                </Text>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
