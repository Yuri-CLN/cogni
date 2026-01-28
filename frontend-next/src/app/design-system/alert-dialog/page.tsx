'use client';

import { IconAlertTriangle, IconInfoCircle, IconLogout, IconTrash } from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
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

export default function AlertDialogDemoPage() {
  const [openDelete, setOpenDelete] = useState(false);
  const [openLogout, setOpenLogout] = useState(false);
  const [openInfo, setOpenInfo] = useState(false);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              AlertDialog Component Demo
            </Heading>
            <Text size='2' color='gray'>
              AlertDialog component for important actions requiring user confirmation. Provides
              modal dialogs with title, description, and action buttons.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple AlertDialog with title, description, and action buttons.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <AlertDialogRoot open={openDelete} onOpenChange={setOpenDelete}>
                    <AlertDialogTrigger>
                      <Button variant='outlined' color='error'>
                        Delete Item
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogTitle>Delete Item</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this item? This action cannot be undone.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained' color='error'>
                            Delete
                          </Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>

                  <AlertDialogRoot open={openLogout} onOpenChange={setOpenLogout}>
                    <AlertDialogTrigger>
                      <Button variant='outlined'>Logout</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogTitle>Logout</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to logout? You will need to login again to access your
                        account.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained'>Logout</Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>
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
                  AlertDialog with icons for visual emphasis.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <AlertDialogRoot>
                    <AlertDialogTrigger>
                      <Button variant='outlined' color='error'>
                        <IconTrash size={16} />
                        Delete with Icon
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <Flex align='center' gap='3' mb='2'>
                        <IconAlertTriangle size={24} color='var(--red-9)' />
                        <AlertDialogTitle>Delete Item</AlertDialogTitle>
                      </Flex>
                      <AlertDialogDescription>
                        This action will permanently delete the item. This cannot be undone.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained' color='error'>
                            Delete
                          </Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>

                  <AlertDialogRoot>
                    <AlertDialogTrigger>
                      <Button variant='outlined'>
                        <IconLogout size={16} />
                        Logout with Icon
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <Flex align='center' gap='3' mb='2'>
                        <IconInfoCircle size={24} color='var(--accent-9)' />
                        <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                      </Flex>
                      <AlertDialogDescription>
                        You are about to logout from your account. Are you sure you want to
                        continue?
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained'>Logout</Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Different Sizes */}
          <Card>
            <CardHeader>
              <CardTitle>Different Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  AlertDialog supports different sizes through Radix UI size prop.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <AlertDialogRoot>
                    <AlertDialogTrigger>
                      <Button size='small' variant='outlined'>
                        Small Dialog
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent size='1'>
                      <AlertDialogTitle>Small Dialog</AlertDialogTitle>
                      <AlertDialogDescription>
                        This is a small AlertDialog example.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button size='small' variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button size='small' variant='contained'>
                            Confirm
                          </Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>

                  <AlertDialogRoot>
                    <AlertDialogTrigger>
                      <Button variant='outlined'>Medium Dialog</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent size='2'>
                      <AlertDialogTitle>Medium Dialog</AlertDialogTitle>
                      <AlertDialogDescription>
                        This is a medium AlertDialog example with more content.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained'>Confirm</Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>

                  <AlertDialogRoot>
                    <AlertDialogTrigger>
                      <Button size='large' variant='outlined'>
                        Large Dialog
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent size='3'>
                      <AlertDialogTitle>Large Dialog</AlertDialogTitle>
                      <AlertDialogDescription>
                        This is a large AlertDialog example with even more content and space for
                        detailed descriptions.
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button size='large' variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button size='large' variant='contained'>
                            Confirm
                          </Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Controlled State */}
          <Card>
            <CardHeader>
              <CardTitle>Controlled State</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  AlertDialog can be controlled using open and onOpenChange props.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <AlertDialogRoot open={openInfo} onOpenChange={setOpenInfo}>
                    <AlertDialogTrigger>
                      <Button variant='outlined'>Controlled Dialog</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogTitle>Information</AlertDialogTitle>
                      <AlertDialogDescription>
                        This AlertDialog is controlled by React state. The open state is:{' '}
                        {openInfo ? 'open' : 'closed'}
                      </AlertDialogDescription>
                      <Flex gap='3' mt='4' justify='end'>
                        <AlertDialogCancel>
                          <Button variant='outlined' color='default'>
                            Close
                          </Button>
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Button variant='contained'>OK</Button>
                        </AlertDialogAction>
                      </Flex>
                    </AlertDialogContent>
                  </AlertDialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
