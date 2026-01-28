'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  DecorativeBox,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';

export default function DecorativeBoxPage() {
  return (
    <Container size='4'>
      <Section>
        <Heading size='large' className='mb-6'>
          DecorativeBox
        </Heading>

        <Text className='mb-8'>
          DecorativeBox is a decorative container for visual area highlighting, commonly used for
          examples in documentation.
        </Text>

        <div className='space-y-8'>
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <DecorativeBox>
                <Text>This is a decorative box with default styling</Text>
              </DecorativeBox>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>With Custom Content</CardTitle>
            </CardHeader>
            <CardContent>
              <DecorativeBox>
                <Flex direction='column' gap='4' align='center'>
                  <Text size='5' weight='bold'>
                    Custom Content
                  </Text>
                  <Text>You can place any content inside the decorative box</Text>
                </Flex>
              </DecorativeBox>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Multiple Boxes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <DecorativeBox>
                  <Text>First decorative box</Text>
                </DecorativeBox>
                <DecorativeBox>
                  <Text>Second decorative box</Text>
                </DecorativeBox>
                <DecorativeBox>
                  <Text>Third decorative box</Text>
                </DecorativeBox>
              </Flex>
            </CardContent>
          </Card>
        </div>
      </Section>
    </Container>
  );
}
