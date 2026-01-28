'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  FileIcon,
  Flex,
  Grid,
  Heading,
  Section,
  Text,
} from '@/components/ui';

const fileTypes: Array<
  'pdf' | 'doc' | 'xls' | 'txt' | 'image' | 'video' | 'audio' | 'archive' | 'code' | 'default'
> = ['pdf', 'doc', 'xls', 'txt', 'image', 'video', 'audio', 'archive', 'code', 'default'];

const sizes: Array<'small' | 'medium' | 'large'> = ['small', 'medium', 'large'];

export default function FileIconPage() {
  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          FileIcon
        </Heading>

        <Text className='mb-8'>
          FileIcon component displays icons for files and folders with different types and sizes. By
          default, it uses FileFormatIcon for files, which provides automatic format detection.
          Legacy icon mode is available via useLegacyIcon prop. Folders always use the legacy
          IconFolder.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>File Types (Default Mode - FileFormatIcon)</CardTitle>
            </CardHeader>
            <CardContent>
              <Text size='2' color='gray' className='mb-4'>
                By default, FileIcon uses FileFormatIcon which automatically detects file format
                from fileType prop.
              </Text>
              <Grid columns={{ initial: '2', md: '5' }} gap='4'>
                {fileTypes.map((type) => (
                  <Flex
                    key={type}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileIcon type='file' fileType={type} size='medium' />
                    <Text size='2' className='text-center capitalize'>
                      {type}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>File Types (Legacy Mode)</CardTitle>
            </CardHeader>
            <CardContent>
              <Text size='2' color='gray' className='mb-4'>
                Legacy mode uses the old icon logic with simple SVG icons. Enable with useLegacyIcon
                prop.
              </Text>
              <Grid columns={{ initial: '2', md: '5' }} gap='4'>
                {fileTypes.map((type) => (
                  <Flex
                    key={type}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileIcon type='file' fileType={type} size='medium' useLegacyIcon />
                    <Text size='2' className='text-center capitalize'>
                      {type}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Folder Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4' align='center'>
                <FileIcon type='folder' size='large' />
                <Text>Folder icon</Text>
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
                  <Flex key={size} direction='column' gap='2' align='center'>
                    <Text size='2' className='mb-2 capitalize'>
                      {size}
                    </Text>
                    <Flex gap='4' align='center'>
                      <Flex direction='column' gap='2' align='center'>
                        <FileIcon type='file' fileType='pdf' size={size} />
                        <Text size='1'>File</Text>
                      </Flex>
                      <Flex direction='column' gap='2' align='center'>
                        <FileIcon type='folder' size={size} />
                        <Text size='1'>Folder</Text>
                      </Flex>
                    </Flex>
                  </Flex>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Click Handler</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap='4' align='center'>
                <FileIcon
                  type='file'
                  fileType='pdf'
                  size='medium'
                  onClick={() => alert('File clicked!')}
                  style={{ cursor: 'pointer' }}
                />
                <FileIcon
                  type='folder'
                  size='medium'
                  onClick={() => alert('Folder clicked!')}
                  style={{ cursor: 'pointer' }}
                />
                <Text>Click the icons above to see the click handler in action</Text>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comparison: Default vs Legacy</CardTitle>
            </CardHeader>
            <CardContent>
              <Text size='2' color='gray' className='mb-4'>
                Side-by-side comparison of default FileFormatIcon mode and legacy mode.
              </Text>
              <Grid columns={{ initial: '1', md: '2' }} gap='6'>
                {fileTypes.slice(0, 6).map((type) => (
                  <Flex
                    key={type}
                    direction='row'
                    gap='4'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <Flex direction='column' gap='2' align='center'>
                      <FileIcon type='file' fileType={type} size='medium' />
                      <Text size='1' className='text-center'>
                        Default
                      </Text>
                    </Flex>
                    <Flex direction='column' gap='2' align='center'>
                      <FileIcon type='file' fileType={type} size='medium' useLegacyIcon />
                      <Text size='1' className='text-center'>
                        Legacy
                      </Text>
                    </Flex>
                    <Text size='2' className='capitalize flex-1'>
                      {type}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
