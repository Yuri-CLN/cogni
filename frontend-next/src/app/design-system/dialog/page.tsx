'use client';

import { IconX } from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';

export default function DialogDemoPage() {
  const [openBasic, setOpenBasic] = useState(false);
  const [openWithHeader, setOpenWithHeader] = useState(false);
  const [openFullscreen, setOpenFullscreen] = useState(false);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Dialog Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Dialog component for modal dialogs. Supports different sizes, fullscreen mode, and
              structured layout with Header, Body, and Footer components.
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
                  Simple Dialog with Title, Description, and Close button.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <DialogRoot open={openBasic} onOpenChange={setOpenBasic}>
                    <DialogTrigger>
                      <Button variant='outlined'>Open Basic Dialog</Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Basic Dialog</DialogTitle>
                      <DialogDescription>
                        This is a basic dialog example with title and description.
                      </DialogDescription>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>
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
                  Dialog supports different sizes: small, medium, large, xlarge, and none. All
                  dialogs should use DialogFooter for proper layout.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <DialogRoot>
                    <DialogTrigger>
                      <Button size='small' variant='outlined'>
                        Small
                      </Button>
                    </DialogTrigger>
                    <DialogContent size='small'>
                      <DialogTitle>Small Dialog</DialogTitle>
                      <DialogDescription>This is a small dialog.</DialogDescription>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button size='small' variant='outlined' color='default'>
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined'>Medium</Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Medium Dialog</DialogTitle>
                      <DialogDescription>This is a medium dialog (default size).</DialogDescription>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined'>Large</Button>
                    </DialogTrigger>
                    <DialogContent size='large'>
                      <DialogTitle>Large Dialog</DialogTitle>
                      <DialogDescription>
                        This is a large dialog with more space for content.
                      </DialogDescription>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined'>XLarge</Button>
                    </DialogTrigger>
                    <DialogContent size='xlarge'>
                      <DialogTitle>Extra Large Dialog</DialogTitle>
                      <DialogDescription>
                        This is an extra large dialog with maximum space for content.
                      </DialogDescription>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Close
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Header, Body, Footer */}
          <Card>
            <CardHeader>
              <CardTitle>With Header, Body, Footer</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Dialog with structured layout using Header, Body, and Footer components.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <DialogRoot open={openWithHeader} onOpenChange={setOpenWithHeader}>
                    <DialogTrigger>
                      <Button variant='outlined'>Open Structured Dialog</Button>
                    </DialogTrigger>
                    <DialogContent size='large'>
                      <DialogHeader
                        title='Settings'
                        subtitle='Manage your application settings'
                        endSlot={
                          <DialogClose>
                            <Button variant='outlined' color='default' size='small' isIconOnly>
                              <IconX size={16} />
                            </Button>
                          </DialogClose>
                        }
                      />
                      <DialogBody>
                        <Flex direction='column' gap='4'>
                          <Text>
                            This is the dialog body with scrollable content. You can add any content
                            here, and it will scroll if it exceeds the available space.
                          </Text>
                          {Array.from({ length: 20 }).map((_, i) => (
                            <Text key={i} size='2' color='gray'>
                              Content item {i + 1}
                            </Text>
                          ))}
                        </Flex>
                      </DialogBody>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </DialogClose>
                        <Button variant='contained'>Save Changes</Button>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Fullscreen */}
          <Card>
            <CardHeader>
              <CardTitle>Fullscreen Dialog</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Fullscreen dialog that takes up the entire viewport.
                </Text>
                <Flex gap='3' wrap='wrap'>
                  <DialogRoot open={openFullscreen} onOpenChange={setOpenFullscreen}>
                    <DialogTrigger>
                      <Button variant='outlined'>Open Fullscreen Dialog</Button>
                    </DialogTrigger>
                    <DialogContent fullscreen>
                      <DialogHeader
                        title='Fullscreen Dialog'
                        subtitle='This dialog takes up the entire viewport'
                        endSlot={
                          <DialogClose>
                            <Button variant='outlined' color='default' size='small' isIconOnly>
                              <IconX size={16} />
                            </Button>
                          </DialogClose>
                        }
                      />
                      <DialogBody>
                        <Flex direction='column' gap='4'>
                          <Text>
                            This is a fullscreen dialog. It takes up the entire viewport and is
                            useful for complex forms or detailed views.
                          </Text>
                          {Array.from({ length: 30 }).map((_, i) => (
                            <Text key={i} size='2' color='gray'>
                              Fullscreen content item {i + 1}
                            </Text>
                          ))}
                        </Flex>
                      </DialogBody>
                      <DialogFooter align='right'>
                        <DialogClose>
                          <Button variant='outlined' color='default'>
                            Cancel
                          </Button>
                        </DialogClose>
                        <Button variant='contained'>Confirm</Button>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Footer Alignment */}
          <Card>
            <CardHeader>
              <CardTitle>Footer Alignment</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Dialog footer supports different alignment options: left, center, right, and
                  between.
                </Text>
                <Flex direction='column' gap='3'>
                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined' size='small'>
                        Left Aligned Footer
                      </Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Left Aligned</DialogTitle>
                      <DialogDescription>Footer buttons aligned to the left.</DialogDescription>
                      <DialogFooter align='left'>
                        <Button variant='contained'>Primary</Button>
                        <Button variant='outlined' color='default'>
                          Secondary
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined' size='small'>
                        Center Aligned Footer
                      </Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Center Aligned</DialogTitle>
                      <DialogDescription>Footer buttons aligned to the center.</DialogDescription>
                      <DialogFooter align='center'>
                        <Button variant='contained'>Primary</Button>
                        <Button variant='outlined' color='default'>
                          Secondary
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined' size='small'>
                        Right Aligned Footer (Default)
                      </Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Right Aligned</DialogTitle>
                      <DialogDescription>
                        Footer buttons aligned to the right (default).
                      </DialogDescription>
                      <DialogFooter align='right'>
                        <Button variant='contained'>Primary</Button>
                        <Button variant='outlined' color='default'>
                          Secondary
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>

                  <DialogRoot>
                    <DialogTrigger>
                      <Button variant='outlined' size='small'>
                        Space Between Footer
                      </Button>
                    </DialogTrigger>
                    <DialogContent size='medium'>
                      <DialogTitle>Space Between</DialogTitle>
                      <DialogDescription>
                        Footer buttons with space-between alignment.
                      </DialogDescription>
                      <DialogFooter align='between'>
                        <Button variant='outlined' color='default'>
                          Cancel
                        </Button>
                        <Flex gap='2'>
                          <Button variant='outlined'>Secondary</Button>
                          <Button variant='contained'>Primary</Button>
                        </Flex>
                      </DialogFooter>
                    </DialogContent>
                  </DialogRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
