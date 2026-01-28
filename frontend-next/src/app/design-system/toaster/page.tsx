'use client';

import React, { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import {
  Button,
  Card,
  CardContent,
  Container,
  DataList,
  Flex,
  Heading,
  Section,
  Text,
  TextField,
} from '@/components/ui';

export default function DesignSystemToasterPage() {
  const [customTitle, setCustomTitle] = useState('This is a custom toast title');
  const [customDescription, setCustomDescription] = useState(
    'Additional description for the toast',
  );

  const showSuccessToast = () => {
    toast.success('Operation completed successfully!', {
      description: 'Your files have been uploaded successfully.',
      duration: 5000,
    });
  };

  const showErrorToast = () => {
    toast.error('Upload failed!', {
      description: 'Please check your connection and try again.',
      duration: 5000,
    });
  };

  const showWarningToast = () => {
    toast.warning('Warning: Large file detected', {
      description: 'This file is larger than 100MB and may take longer to upload.',
      duration: 5000,
    });
  };

  const showInfoToast = () => {
    toast.info('New feature available!', {
      description: 'You can now drag and drop multiple files at once.',
      duration: 5000,
    });
  };

  const showLoadingToast = () => {
    const toastId = toast.loading('Processing your request...', {
      description: 'Please wait while we upload your files.',
    });

    setTimeout(() => {
      toast.dismiss(toastId);
      toast.success('Processing completed!', {
        description: 'All files have been processed successfully.',
      });
    }, 3000);
  };

  const showCustomToast = () => {
    toast.success(customTitle, {
      description: customDescription,
      duration: 5000,
    });
  };

  const showMultipleToasts = () => {
    toast.success('First toast - Success');

    setTimeout(() => {
      toast.error('Second toast - Error');
    }, 500);

    setTimeout(() => {
      toast.warning('Third toast - Warning');
    }, 1000);

    setTimeout(() => {
      toast.info('Fourth toast - Info');
    }, 1500);

    setTimeout(() => {
      toast.success('Fifth toast - Final success');
    }, 2000);
  };

  const dismissAllToasts = () => {
    toast.dismiss();
  };

  const showLongToast = () => {
    toast.success(
      'This is a very long toast message that demonstrates how the toast component handles long text content. It should wrap properly and maintain good readability.',
      {
        description:
          'This is also a very long description that shows how the toast handles extended descriptions with multiple lines of text.',
        duration: 8000,
      },
    );
  };

  const showToastWithEmoji = () => {
    toast.success('🎉 Upload completed!', {
      description: 'All files have been successfully uploaded to the server.',
      duration: 5000,
    });
  };

  return (
    <Container pt='4' pb='8' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Toaster
            </Heading>
            <Text size='2' color='gray'>
              Interactive showcase for Sonner-based toasts.
            </Text>
          </div>

          <Card>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Quick Toast Actions
                  </Text>
                  <Flex gap='2' wrap='wrap'>
                    <Button size='small' variant='soft' color='success' onClick={showSuccessToast}>
                      Success Toast
                    </Button>
                    <Button size='small' variant='soft' color='error' onClick={showErrorToast}>
                      Error Toast
                    </Button>
                    <Button size='small' variant='soft' color='warning' onClick={showWarningToast}>
                      Warning Toast
                    </Button>
                    <Button size='small' variant='soft' color='info' onClick={showInfoToast}>
                      Info Toast
                    </Button>
                    <Button size='small' variant='soft' color='blue' onClick={showLoadingToast}>
                      Loading Toast
                    </Button>
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Custom Toast
                  </Text>
                  <Flex direction='column' gap='2'>
                    <TextField
                      size='small'
                      placeholder='Enter custom title'
                      value={customTitle}
                      onChange={(event) => setCustomTitle(event.target.value)}
                    />
                    <TextField
                      size='small'
                      placeholder='Enter custom description'
                      value={customDescription}
                      onChange={(event) => setCustomDescription(event.target.value)}
                    />
                    <Flex>
                      <Button size='small' variant='soft' onClick={showCustomToast}>
                        Show Custom Toast
                      </Button>
                    </Flex>
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Advanced Actions
                  </Text>
                  <Flex gap='2' wrap='wrap'>
                    <Button size='small' variant='soft' onClick={showMultipleToasts}>
                      Show Multiple Toasts
                    </Button>
                    <Button size='small' variant='soft' onClick={dismissAllToasts}>
                      Dismiss All Toasts
                    </Button>
                    <Button size='small' variant='soft' onClick={showLongToast}>
                      Show Long Toast
                    </Button>
                    <Button size='small' variant='soft' onClick={showToastWithEmoji}>
                      Show Toast with Emoji
                    </Button>
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Toast Information
                  </Text>
                  <DataList
                    items={[
                      { label: 'Toast Position', value: 'Bottom center' },
                      { label: 'Max Toasts', value: '5 (default)' },
                      { label: 'Default Duration', value: '4000ms' },
                      { label: 'Theme', value: 'Light' },
                    ]}
                    size='small'
                  />
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Code Examples
                  </Text>
                  <div
                    style={{
                      backgroundColor: 'var(--gray-2)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-2)',
                    }}
                  >
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      <code>
                        {`Basic toast:
toast.success('Success message');

Toast with options:
toast.success('Message', {
  description: 'Description',
  duration: 5000,
});

Loading toast:
const id = toast.loading('Loading...');
setTimeout(() => toast.dismiss(id), 3000);`}
                      </code>
                    </pre>
                  </div>
                </div>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
