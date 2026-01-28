'use client';

import React, { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Flex,
  Heading,
  Section,
  Text,
  TextField,
} from '@/components/ui';
import { CountingNumber } from '@/components/ui/CountingNumber';

export default function CountingNumberDemoPage() {
  const [customNumber, setCustomNumber] = useState(1000);
  const [customFromNumber, setCustomFromNumber] = useState(0);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              CountingNumber Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Animated number counter component that smoothly transitions from one value to another.
              Supports decimal places, padding, custom separators, and viewport-based animations.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple counting animation from 0 to target number.
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Count to 100:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={100} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Count to 1,000:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1000} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Count to 10,000:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={10000} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Custom From Number */}
          <Card size='none'>
            <CardHeader cardTitle='Custom Starting Value' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Start counting from a custom value instead of 0.
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      From 50 to 150:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={150} fromNumber={50} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      From 1000 to 5000:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={5000} fromNumber={1000} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Decimal Places */}
          <Card size='none'>
            <CardHeader cardTitle='Decimal Places' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Display numbers with decimal places for precise values.
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      2 decimal places:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={99.99} decimalPlaces={2} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      1 decimal place:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={87.5} decimalPlaces={1} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      3 decimal places:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={123.456} decimalPlaces={3} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Padding */}
          <Card size='none'>
            <CardHeader cardTitle='Number Padding' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Pad numbers with leading zeros to maintain consistent width.
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Without padding:
                    </Text>
                    <Text size='large' weight='bold' style={{ fontFamily: 'monospace' }}>
                      <CountingNumber number={42} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      With padding (4 digits):
                    </Text>
                    <Text size='large' weight='bold' style={{ fontFamily: 'monospace' }}>
                      <CountingNumber number={42} padStart />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      With padding (5 digits):
                    </Text>
                    <Text size='large' weight='bold' style={{ fontFamily: 'monospace' }}>
                      <CountingNumber number={123} padStart />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Custom Decimal Separator */}
          <Card size='none'>
            <CardHeader cardTitle='Custom Decimal Separator' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Use custom separator for decimal numbers (e.g., comma for European format).
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Comma separator:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1234.56} decimalPlaces={2} decimalSeparator=',' />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Default dot separator:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1234.56} decimalPlaces={2} decimalSeparator='.' />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Transition Options */}
          <Card size='none'>
            <CardHeader cardTitle='Animation Transitions' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Customize animation spring parameters for different effects.
                </Text>
                <Flex direction='column' gap='3'>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Fast (high stiffness):
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1000} transition={{ stiffness: 200, damping: 30 }} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Slow (low stiffness):
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1000} transition={{ stiffness: 30, damping: 50 }} />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Bouncy (low damping):
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={1000} transition={{ stiffness: 100, damping: 10 }} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* InView Options */}
          <Card size='none'>
            <CardHeader cardTitle='Viewport-Based Animation' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Animation triggers when the component enters the viewport. Scroll down to see the
                  effect.
                </Text>
                <Flex direction='column' gap='6' style={{ minHeight: '400px' }}>
                  <div style={{ height: '200px' }} />
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Trigger on view (default):
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={9999} inView />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Trigger with margin:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={8888} inView inViewMargin='-100px' />
                    </Text>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Trigger multiple times:
                    </Text>
                    <Text size='large' weight='bold'>
                      <CountingNumber number={7777} inView inViewOnce={false} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Interactive Demo */}
          <Card size='none'>
            <CardHeader cardTitle='Interactive Demo' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Test the component with custom values.
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex gap='3' align='center' wrap='wrap'>
                    <Flex direction='column' gap='2' style={{ minWidth: '200px' }}>
                      <Text size='2' weight='medium'>
                        Target Number:
                      </Text>
                      <TextField
                        type='number'
                        value={customNumber}
                        onChange={(e) => setCustomNumber(Number(e.target.value))}
                        style={{ width: '150px' }}
                      />
                    </Flex>
                    <Flex direction='column' gap='2' style={{ minWidth: '200px' }}>
                      <Text size='2' weight='medium'>
                        From Number:
                      </Text>
                      <TextField
                        type='number'
                        value={customFromNumber}
                        onChange={(e) => setCustomFromNumber(Number(e.target.value))}
                        style={{ width: '150px' }}
                      />
                    </Flex>
                    <Flex align='end'>
                      <Button
                        onClick={() => {
                          setCustomNumber(Math.floor(Math.random() * 10000));
                          setCustomFromNumber(Math.floor(Math.random() * 1000));
                        }}
                      >
                        Randomize
                      </Button>
                    </Flex>
                  </Flex>
                  <Flex gap='3' align='center'>
                    <Text size='2' weight='medium' style={{ minWidth: '200px' }}>
                      Result:
                    </Text>
                    <Text size='xlarge' weight='bold'>
                      <CountingNumber number={customNumber} fromNumber={customFromNumber} />
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Combined Examples */}
          <Card size='none'>
            <CardHeader cardTitle='Combined Examples' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Real-world usage examples combining multiple features.
                </Text>
                <Flex direction='column' gap='4'>
                  <Card size='small' variant='surface'>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text size='2' color='textSecondary'>
                          Total Users
                        </Text>
                        <Text size='xlarge' weight='bold' color='textPrimary'>
                          <CountingNumber number={12345} padStart />
                        </Text>
                      </Flex>
                    </CardContent>
                  </Card>
                  <Card size='small' variant='surface'>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text size='2' color='textSecondary'>
                          Revenue
                        </Text>
                        <Text size='xlarge' weight='bold' color='success'>
                          $<CountingNumber number={98765.43} decimalPlaces={2} />
                        </Text>
                      </Flex>
                    </CardContent>
                  </Card>
                  <Card size='small' variant='surface'>
                    <CardContent>
                      <Flex direction='column' gap='2'>
                        <Text size='2' color='textSecondary'>
                          Completion Rate
                        </Text>
                        <Text size='xlarge' weight='bold' color='primary'>
                          <CountingNumber number={87.5} decimalPlaces={1} />%
                        </Text>
                      </Flex>
                    </CardContent>
                  </Card>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
