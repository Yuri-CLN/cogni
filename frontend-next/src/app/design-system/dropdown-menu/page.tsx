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
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Flex,
  Heading,
  ListItem,
  Section,
  Text,
} from '@/components/ui';

export default function DropdownMenuDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              DropdownMenu Component Demo
            </Heading>
            <Text size='2' color='gray'>
              DropdownMenu component with support for ListItem through asChild prop. Supports
              sub-menus, groups, labels, and separators.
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
                  Simple dropdown menu with basic items.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>Open Menu</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Item 1</DropdownMenuItem>
                      <DropdownMenuItem>Item 2</DropdownMenuItem>
                      <DropdownMenuItem>Item 3</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='soft' isIconOnly>
                        <IconDots />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Delete</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Settings</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
                  DropdownMenu items using ListItem component through asChild prop for consistent
                  styling and structure.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>Actions</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem
                          startIcon={<IconEdit />}
                          primary='Edit'
                          secondary='Modify this item'
                        />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem
                          startIcon={<IconCopy />}
                          primary='Copy'
                          secondary='Duplicate this item'
                        />
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <ListItem
                          startIcon={<IconTrash />}
                          primary='Delete'
                          secondary='Remove this item'
                        />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='soft' isIconOnly>
                        <IconDots />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconSettings />} primary='Settings' />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconUser />} primary='Profile' />
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconLogout />} primary='Logout' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Groups and Labels */}
          <Card>
            <CardHeader>
              <CardTitle>With Groups and Labels</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  DropdownMenu with grouped items and labels for better organization.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>File Menu</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>File</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <ListItem startIcon={<IconFile />} primary='New File' />
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <ListItem startIcon={<IconFolder />} primary='Open Folder' />
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Export</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <ListItem startIcon={<IconDownload />} primary='Download' />
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
                  DropdownMenu with nested sub-menus for hierarchical navigation.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>More Options</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconEdit />} primary='Edit' />
                      </DropdownMenuItem>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger asChild>
                          <ListItem
                            startIcon={<IconSettings />}
                            primary='Settings'
                            endIcon={<IconChevronRight />}
                          />
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem asChild>
                            <ListItem primary='General' />
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <ListItem primary='Advanced' />
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <ListItem primary='Privacy' />
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconTrash />} primary='Delete' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Different Trigger Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Different Trigger Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Various button variants and styles as dropdown triggers.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='solid'>Solid Button</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>Outlined Button</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='ghost'>Ghost Button</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='soft' isIconOnly>
                        <IconDots />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 1' />
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <ListItem primary='Option 2' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
                  Complete example with all features: groups, labels, separators, sub-menus, and
                  ListItem integration.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant='outlined'>User Menu</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Account</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <ListItem
                            startIcon={<IconUser />}
                            primary='Profile'
                            secondary='View your profile'
                          />
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <ListItem
                            startIcon={<IconSettings />}
                            primary='Settings'
                            secondary='Manage preferences'
                          />
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger asChild>
                            <ListItem
                              startIcon={<IconFile />}
                              primary='Files'
                              endIcon={<IconChevronRight />}
                            />
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent>
                            <DropdownMenuItem asChild>
                              <ListItem primary='Upload' />
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <ListItem primary='Download' />
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <ListItem primary='Share' />
                            </DropdownMenuItem>
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <ListItem startIcon={<IconLogout />} primary='Logout' />
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
