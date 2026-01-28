'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  CopyToClipboard,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';

export default function CopyToClipboardPage() {
  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          CopyToClipboard
        </Heading>

        <Text className='mb-8'>
          CopyToClipboard component wraps content with a copy button that copies the specified value
          to clipboard. The copy button is hidden by default and appears on hover. Shows success
          feedback with icon change and tooltip message.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <CopyToClipboard value='/path/to/file'>/path/to/file</CopyToClipboard>
                <CopyToClipboard value='https://example.com'>https://example.com</CopyToClipboard>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Different Button Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <CopyToClipboard value='xsmall button' buttonSize='xsmall'>
                  xsmall button
                </CopyToClipboard>
                <CopyToClipboard value='small button' buttonSize='small'>
                  small button
                </CopyToClipboard>
                <CopyToClipboard value='medium button' buttonSize='medium'>
                  medium button
                </CopyToClipboard>
                <CopyToClipboard value='large button' buttonSize='large'>
                  large button
                </CopyToClipboard>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custom Success Message</CardTitle>
            </CardHeader>
            <CardContent>
              <CopyToClipboard value='Custom message' successMessage='Successfully copied!'>
                Custom message
              </CopyToClipboard>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Without Success Message</CardTitle>
            </CardHeader>
            <CardContent>
              <CopyToClipboard value='No success message' showSuccessMessage={false}>
                No success message
              </CopyToClipboard>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Long Text with Truncation</CardTitle>
            </CardHeader>
            <CardContent>
              <div style={{ maxWidth: '300px' }}>
                <CopyToClipboard value='This is a very long text that will be truncated when it exceeds the container width'>
                  This is a very long text that will be truncated when it exceeds the container
                  width
                </CopyToClipboard>
              </div>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
