'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  FileFormatIcon,
  Flex,
  Grid,
  Heading,
  Section,
  Text,
} from '@/components/ui';

const sizes: Array<'2xsmall' | 'xsmall' | 'small' | 'medium' | 'large'> = [
  '2xsmall',
  'xsmall',
  'small',
  'medium',
  'large',
];

const colors: Array<
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'sky'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'gray'
  | 'error'
  | 'success'
  | 'warning'
  | 'info'
  | 'primary'
  | 'secondary'
> = [
  'red',
  'orange',
  'yellow',
  'green',
  'sky',
  'blue',
  'purple',
  'pink',
  'gray',
  'error',
  'success',
  'warning',
  'info',
  'primary',
  'secondary',
];

const fileExamples = [
  { format: 'PDF', mimeType: 'application/pdf', fileName: 'document.pdf' },
  { format: 'DOC', mimeType: 'application/msword', fileName: 'document.doc' },
  { format: 'XLS', mimeType: 'application/vnd.ms-excel', fileName: 'spreadsheet.xls' },
  { format: 'PPT', mimeType: 'application/vnd.ms-powerpoint', fileName: 'presentation.ppt' },
  { format: 'TXT', mimeType: 'text/plain', fileName: 'text.txt' },
  { format: 'CSV', mimeType: 'text/csv', fileName: 'data.csv' },
  { format: 'HTML', mimeType: 'text/html', fileName: 'page.html' },
  { format: 'CSS', mimeType: 'text/css', fileName: 'styles.css' },
  { format: 'JS', mimeType: 'text/javascript', fileName: 'script.js' },
  { format: 'ZIP', mimeType: 'application/zip', fileName: 'archive.zip' },
  { format: 'JPG', mimeType: 'image/jpeg', fileName: 'image.jpg' },
  { format: 'PNG', mimeType: 'image/png', fileName: 'image.png' },
  { format: 'MP3', mimeType: 'audio/mpeg', fileName: 'audio.mp3' },
  { format: 'MP4', mimeType: 'video/mp4', fileName: 'video.mp4' },
];

export default function FileFormatIconPage() {
  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          FileFormatIcon
        </Heading>

        <Text className='mb-8'>
          FileFormatIcon component displays file format badges with automatic detection from MIME
          types or file names. Supports manual configuration of format, size, and color, or
          automatic detection from file information.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Automatic Detection by MIME Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                {fileExamples.map((file) => (
                  <Flex
                    key={file.mimeType}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileFormatIcon mimeType={file.mimeType} size='medium' />
                    <Text size='2' className='text-center'>
                      {file.format}
                    </Text>
                    <Text size='1' color='gray' className='text-center'>
                      {file.mimeType}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Automatic Detection by File Name</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                {fileExamples.map((file) => (
                  <Flex
                    key={file.fileName}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileFormatIcon fileName={file.fileName} size='medium' />
                    <Text size='2' className='text-center'>
                      {file.fileName}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manual Format Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                {['PDF', 'DOC', 'XLS', 'PPT', 'TXT', 'ZIP', 'JPG', 'MP3'].map((format) => (
                  <Flex
                    key={format}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileFormatIcon format={format} size='medium' />
                    <Text size='2'>{format}</Text>
                  </Flex>
                ))}
              </Grid>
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
                    <Text size='2' className='mb-2'>
                      {size}
                    </Text>
                    <Flex gap='4' align='center'>
                      <FileFormatIcon format='PDF' size={size} />
                      <FileFormatIcon format='DOC' size={size} />
                      <FileFormatIcon format='XLS' size={size} />
                      <FileFormatIcon format='ZIP' size={size} />
                    </Flex>
                  </Flex>
                ))}
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={{ initial: '2', md: '5' }} gap='4'>
                {colors.map((color) => (
                  <Flex
                    key={color}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileFormatIcon format='FILE' color={color} size='medium' />
                    <Text size='2' className='text-center capitalize'>
                      {color}
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Icons (showIcon prop)</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                {fileExamples.slice(0, 8).map((file) => (
                  <Flex
                    key={file.mimeType}
                    direction='column'
                    gap='2'
                    align='center'
                    className='p-4 border rounded'
                  >
                    <FileFormatIcon mimeType={file.mimeType} size='medium' showIcon />
                    <Text size='2' className='text-center'>
                      {file.format} (icon)
                    </Text>
                  </Flex>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Combined Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Flex gap='4' align='center' wrap='wrap'>
                  <FileFormatIcon fileName='report.pdf' size='large' />
                  <FileFormatIcon fileName='data.xlsx' size='large' />
                  <FileFormatIcon fileName='image.png' size='large' />
                  <FileFormatIcon fileName='video.mp4' size='large' />
                </Flex>
                <Text size='2' color='gray'>
                  Automatic detection from file names with different formats
                </Text>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custom SVG Icons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <Flex direction='column' gap='2'>
                  <Text size='3' weight='medium'>
                    DOCX with Microsoft Word custom icon
                  </Text>
                  <Text size='2' color='gray'>
                    Custom SVG icons can be added for specific file types. The DOCX format uses a
                    custom Microsoft Word logo icon.
                  </Text>
                  <Flex gap='4' align='center' wrap='wrap' className='mt-2'>
                    <FileFormatIcon fileName='document.docx' size='medium' />
                    <FileFormatIcon fileName='document.docx' size='small' />
                    <FileFormatIcon fileName='document.docx' size='large' />
                  </Flex>
                </Flex>
                <Flex direction='column' gap='2'>
                  <Text size='3' weight='medium'>
                    Comparison: Standard vs Custom Icon
                  </Text>
                  <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon
                        mimeType='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                        size='medium'
                      />
                      <Text size='2' className='text-center'>
                        DOCX (custom SVG)
                      </Text>
                    </Flex>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon mimeType='application/msword' size='medium' />
                      <Text size='2' className='text-center'>
                        DOC (standard)
                      </Text>
                    </Flex>
                  </Grid>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Folder Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <Flex direction='column' gap='4'>
                  <Text size='3' weight='medium'>
                    Folder States
                  </Text>
                  <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon type='folder' folderState='empty' size='medium' />
                      <Text size='2' className='text-center'>
                        Empty Folder
                      </Text>
                    </Flex>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon type='folder' folderState='filled' size='medium' />
                      <Text size='2' className='text-center'>
                        Folder with Files
                      </Text>
                    </Flex>
                  </Grid>
                </Flex>

                <Flex direction='column' gap='4'>
                  <Text size='3' weight='medium'>
                    Folder with Custom Label
                  </Text>
                  <Grid columns={{ initial: '2', md: '4' }} gap='4'>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon
                        type='folder'
                        folderState='filled'
                        folderLabel='PROJ'
                        size='medium'
                      />
                      <Text size='2' className='text-center'>
                        Label: PROJ
                      </Text>
                    </Flex>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon
                        type='folder'
                        folderState='filled'
                        folderLabel='DOCS'
                        size='medium'
                      />
                      <Text size='2' className='text-center'>
                        Label: DOCS
                      </Text>
                    </Flex>
                    <Flex direction='column' gap='2' align='center' className='p-4 border rounded'>
                      <FileFormatIcon
                        type='folder'
                        folderState='filled'
                        folderLabel='IMG'
                        size='medium'
                      />
                      <Text size='2' className='text-center'>
                        Label: IMG
                      </Text>
                    </Flex>
                  </Grid>
                </Flex>

                <Flex direction='column' gap='4'>
                  <Text size='3' weight='medium'>
                    Folder Sizes
                  </Text>
                  <Flex direction='column' gap='4'>
                    {sizes.map((size) => (
                      <Flex key={size} direction='column' gap='2' align='center'>
                        <Text size='2' className='mb-2'>
                          {size}
                        </Text>
                        <Flex gap='4' align='center'>
                          <FileFormatIcon type='folder' folderState='empty' size={size} />
                          <FileFormatIcon type='folder' folderState='filled' size={size} />
                          <FileFormatIcon
                            type='folder'
                            folderState='filled'
                            folderLabel='PROJ'
                            size={size}
                          />
                        </Flex>
                      </Flex>
                    ))}
                  </Flex>
                </Flex>

                <Flex direction='column' gap='4'>
                  <Text size='3' weight='medium'>
                    Folder Colors
                  </Text>
                  <Grid columns={{ initial: '2', md: '5' }} gap='4'>
                    {colors.slice(0, 10).map((color) => (
                      <Flex
                        key={color}
                        direction='column'
                        gap='2'
                        align='center'
                        className='p-4 border rounded'
                      >
                        <FileFormatIcon
                          type='folder'
                          folderState='filled'
                          color={color}
                          size='medium'
                        />
                        <Text size='2' className='text-center capitalize'>
                          {color}
                        </Text>
                      </Flex>
                    ))}
                  </Grid>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
