'use client';

import { IconAlertCircle, IconAlertTriangle, IconCheck, IconInfoCircle } from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';
import { Alert, type AlertColor, type AlertSize, type AlertVariant } from '@/components/ui/Alert';

const variants: AlertVariant[] = ['solid', 'soft', 'surface', 'outlined', 'ghost'];

const colors: AlertColor[] = [
  'default',
  'primary',
  'secondary',
  'error',
  'warning',
  'success',
  'info',
  'feature',
];

const sizes: AlertSize[] = ['xsmall', 'small', 'medium', 'large'];

export default function AlertDemoPage() {
  const [closedAlerts, setClosedAlerts] = useState<Set<string>>(new Set());

  const handleClose = (id: string) => {
    setClosedAlerts((prev) => new Set(prev).add(id));
  };

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Alert Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Alert component with multiple variants, colors, and sizes. Supports icons, titles,
              descriptions, actions, and closeable functionality.
            </Text>
          </div>

          {/* Variants and Colors */}
          <Card size='none'>
            <CardHeader cardTitle='Variants and Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All variants and colors grouped by variant. Each variant shows all available
                  colors.
                </Text>
                <Flex direction='column' gap='6'>
                  {variants.map((variant) => (
                    <Card key={variant} variant='ghost'>
                      <CardHeader>
                        <CardTitle>
                          <Text size='4' weight='bold' style={{ textTransform: 'capitalize' }}>
                            {variant}
                          </Text>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Flex direction='column' gap='3'>
                          {colors.map((color) => (
                            <Flex key={color} direction='column' gap='2'>
                              <Flex align='center' gap='2'>
                                <Badge variant='soft' color='gray' size='small'>
                                  {color}
                                </Badge>
                              </Flex>
                              <Alert
                                variant={variant}
                                color={color}
                                size='medium'
                                title='Alert Title'
                                description='This is an alert description'
                              />
                            </Flex>
                          ))}
                        </Flex>
                      </CardContent>
                    </Card>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card>
            <CardHeader>
              <CardTitle>Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available sizes of the Alert component. Each size demonstrates the different
                  dimensions and spacing.
                </Text>
                <Flex direction='column' gap='3'>
                  {sizes.map((size) => (
                    <Flex key={size} direction='column' gap='2'>
                      <Flex align='center' gap='2'>
                        <Badge variant='soft' color='primary' size='small'>
                          {size}
                        </Badge>
                      </Flex>
                      <Alert
                        size={size}
                        variant='soft'
                        color='primary'
                        title='Alert Title'
                        description='This is an alert description showing the size variation'
                      />
                    </Flex>
                  ))}
                </Flex>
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
                  Alert with different icons for various use cases.
                </Text>
                <Flex direction='column' gap='3'>
                  <Alert
                    variant='soft'
                    color='info'
                    icon={<IconInfoCircle />}
                    title='Information Alert'
                    description='This is an informational alert with an icon.'
                  />
                  <Alert
                    variant='soft'
                    color='success'
                    icon={<IconCheck />}
                    title='Success Alert'
                    description='Operation completed successfully.'
                  />
                  <Alert
                    variant='soft'
                    color='error'
                    icon={<IconAlertCircle />}
                    title='Error Alert'
                    description='An error occurred while processing your request.'
                  />
                  <Alert
                    variant='soft'
                    color='warning'
                    icon={<IconAlertTriangle />}
                    title='Warning Alert'
                    description='Please review the following information.'
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Actions */}
          <Card>
            <CardHeader>
              <CardTitle>With Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Alert with action buttons for user interaction.
                </Text>
                <Flex direction='column' gap='3'>
                  <Alert
                    variant='soft'
                    color='primary'
                    title='Action Required'
                    description='You have pending items that require your attention.'
                    actions={
                      <Button size='small' variant='soft' color='primary'>
                        View Details
                      </Button>
                    }
                  />
                  <Alert
                    variant='soft'
                    color='warning'
                    title='Update Available'
                    description='A new version is available. Would you like to update now?'
                    actions={
                      <Flex gap='2'>
                        <Button size='small' variant='soft' color='warning'>
                          Update Now
                        </Button>
                        <Button size='small' variant='ghost' color='gray'>
                          Later
                        </Button>
                      </Flex>
                    }
                  />
                  <Alert
                    variant='soft'
                    color='success'
                    icon={<IconCheck />}
                    title='Changes Saved'
                    description='Your changes have been saved successfully.'
                    actions={
                      <Badge variant='soft' color='success'>
                        Saved
                      </Badge>
                    }
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Closeable */}
          <Card>
            <CardHeader>
              <CardTitle>Closeable Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Alert with close button functionality. Click the X button to dismiss.
                </Text>
                <Flex direction='column' gap='3'>
                  {!closedAlerts.has('close-1') && (
                    <Alert
                      variant='soft'
                      color='info'
                      icon={<IconInfoCircle />}
                      title='Dismissible Alert'
                      description='This alert can be closed by clicking the X button.'
                      closeable
                      onClose={() => handleClose('close-1')}
                    />
                  )}
                  {!closedAlerts.has('close-2') && (
                    <Alert
                      variant='soft'
                      color='warning'
                      icon={<IconAlertTriangle />}
                      title='Important Notice'
                      description='This is an important notice that can be dismissed.'
                      closeable
                      onClose={() => handleClose('close-2')}
                    />
                  )}
                  {!closedAlerts.has('close-3') && (
                    <Alert
                      variant='solid'
                      color='success'
                      icon={<IconCheck />}
                      title='Success Message'
                      description='Operation completed successfully. You can close this alert.'
                      closeable
                      onClose={() => handleClose('close-3')}
                    />
                  )}
                  {closedAlerts.size > 0 && (
                    <Text size='2' color='gray' style={{ fontStyle: 'italic' }}>
                      {closedAlerts.size} alert(s) have been dismissed. Refresh the page to see them
                      again.
                    </Text>
                  )}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Complete Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Complete Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Complete examples showing all features together: icon, title, description,
                  actions, and closeable functionality.
                </Text>
                <Flex direction='column' gap='3'>
                  <Alert
                    variant='soft'
                    color='primary'
                    size='large'
                    icon={<IconInfoCircle />}
                    title='Complete Alert Example'
                    description='This is a complete example with icon, title, description, actions, and close functionality.'
                    actions={
                      <Flex gap='2'>
                        <Button size='small' variant='soft' color='primary'>
                          Primary Action
                        </Button>
                        <Button size='small' variant='ghost' color='gray'>
                          Secondary
                        </Button>
                      </Flex>
                    }
                    closeable
                    onClose={() => console.log('Alert closed')}
                  />
                  <Alert
                    variant='solid'
                    color='error'
                    size='medium'
                    icon={<IconAlertCircle />}
                    title='Error Notification'
                    description='Something went wrong. Please try again or contact support if the problem persists.'
                    actions={
                      <Button size='small' variant='soft' color='error'>
                        Report Issue
                      </Button>
                    }
                    closeable
                    onClose={() => console.log('Error alert closed')}
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
