'use client';

import {
  IconChevronRight,
  IconCopy,
  IconDots,
  IconDownload,
  IconEdit,
  IconFile,
  IconFolder,
  IconLogout,
  IconSettings,
  IconTrash,
  IconUser,
} from '@tabler/icons-react';
import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Flex,
  Heading,
  ListItem,
  Section,
  Text,
} from '@/components/ui';

export default function ContextMenuDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              ContextMenu Component Demo
            </Heading>
            <Text size='2' color='gray'>
              ContextMenu component activated by right-click. Supports sub-menus, labels,
              separators, and ListItem integration through asChild prop.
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
                  Right-click on the elements below to see the context menu.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='4'
                        style={{
                          border: '1px dashed var(--gray-6)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                        }}
                      >
                        <Text>Right-click here</Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem>Item 1</ContextMenuItem>
                      <ContextMenuItem>Item 2</ContextMenuItem>
                      <ContextMenuItem>Item 3</ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>

                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Button variant='outlined'>Right-click Button</Button>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem>Edit</ContextMenuItem>
                      <ContextMenuItem>Delete</ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem>Settings</ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With ListItem */}
          <Card>
            <CardHeader>
              <CardTitle>With ListItem (asChild)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ContextMenu items using ListItem component through asChild prop for consistent
                  styling and structure.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='4'
                        style={{
                          border: '1px dashed var(--gray-6)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                          minWidth: '200px',
                        }}
                      >
                        <Text>Right-click for actions</Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem
                          startIcon={<IconEdit />}
                          primary='Edit'
                          secondary='Modify this item'
                        />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem
                          startIcon={<IconCopy />}
                          primary='Copy'
                          secondary='Duplicate this item'
                        />
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem asChild>
                        <ListItem
                          startIcon={<IconTrash />}
                          primary='Delete'
                          secondary='Remove this item'
                        />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>

                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Button variant='soft' isIconOnly>
                        <IconDots />
                      </Button>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconSettings />} primary='Settings' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconUser />} primary='Profile' />
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconLogout />} primary='Logout' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Labels */}
          <Card>
            <CardHeader>
              <CardTitle>With Labels</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ContextMenu with labels for better organization.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='4'
                        style={{
                          border: '1px dashed var(--gray-6)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                          minWidth: '200px',
                        }}
                      >
                        <Text>Right-click for file menu</Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuLabel>File</ContextMenuLabel>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconFile />} primary='New File' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconFolder />} primary='Open Folder' />
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuLabel>Export</ContextMenuLabel>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconDownload />} primary='Download' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Sub Menu */}
          <Card>
            <CardHeader>
              <CardTitle>With Sub Menu</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ContextMenu with nested sub-menus for hierarchical navigation.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='4'
                        style={{
                          border: '1px dashed var(--gray-6)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                          minWidth: '200px',
                        }}
                      >
                        <Text>Right-click for more options</Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconEdit />} primary='Edit' />
                      </ContextMenuItem>
                      <ContextMenuSub>
                        <ContextMenuSubTrigger asChild>
                          <ListItem
                            startIcon={<IconSettings />}
                            primary='Settings'
                            endIcon={<IconChevronRight />}
                          />
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent>
                          <ContextMenuItem asChild>
                            <ListItem primary='General' />
                          </ContextMenuItem>
                          <ContextMenuItem asChild>
                            <ListItem primary='Advanced' />
                          </ContextMenuItem>
                          <ContextMenuItem asChild>
                            <ListItem primary='Privacy' />
                          </ContextMenuItem>
                        </ContextMenuSubContent>
                      </ContextMenuSub>
                      <ContextMenuSeparator />
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconTrash />} primary='Delete' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Different Trigger Elements */}
          <Card>
            <CardHeader>
              <CardTitle>Different Trigger Elements</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  ContextMenu can be triggered on various elements. Right-click on any element
                  below.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Button variant='solid'>Solid Button</Button>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>

                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Button variant='outlined'>Outlined Button</Button>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>

                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Button variant='ghost'>Ghost Button</Button>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>

                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='3'
                        style={{
                          backgroundColor: 'var(--gray-3)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                        }}
                      >
                        <Text>Custom Box</Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Complex Example */}
          <Card>
            <CardHeader>
              <CardTitle>Complex Example</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Complete example with all features: labels, separators, sub-menus, and ListItem
                  integration.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <ContextMenuRoot>
                    <ContextMenuTrigger>
                      <Box
                        p='4'
                        style={{
                          border: '1px dashed var(--gray-6)',
                          borderRadius: '8px',
                          cursor: 'context-menu',
                          userSelect: 'none',
                          minWidth: '250px',
                        }}
                      >
                        <Text weight='medium'>Right-click for user menu</Text>
                        <Text size='2' color='gray'>
                          Complete context menu example
                        </Text>
                      </Box>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuLabel>Account</ContextMenuLabel>
                      <ContextMenuItem asChild>
                        <ListItem
                          startIcon={<IconUser />}
                          primary='Profile'
                          secondary='View your profile'
                        />
                      </ContextMenuItem>
                      <ContextMenuItem asChild>
                        <ListItem
                          startIcon={<IconSettings />}
                          primary='Settings'
                          secondary='Manage preferences'
                        />
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuLabel>Actions</ContextMenuLabel>
                      <ContextMenuSub>
                        <ContextMenuSubTrigger asChild>
                          <ListItem
                            startIcon={<IconFile />}
                            primary='Files'
                            endIcon={<IconChevronRight />}
                          />
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent>
                          <ContextMenuItem asChild>
                            <ListItem primary='Upload' />
                          </ContextMenuItem>
                          <ContextMenuItem asChild>
                            <ListItem primary='Download' />
                          </ContextMenuItem>
                          <ContextMenuItem asChild>
                            <ListItem primary='Share' />
                          </ContextMenuItem>
                        </ContextMenuSubContent>
                      </ContextMenuSub>
                      <ContextMenuSeparator />
                      <ContextMenuItem asChild>
                        <ListItem startIcon={<IconLogout />} primary='Logout' />
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenuRoot>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
