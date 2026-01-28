'use client';

import React, { useState } from 'react';
import type { RadioCardsRootProps } from '@/components/ui';
import {
  Card,
  CardContent,
  CardHeader,
  Container,
  Flex,
  Heading,
  RadioCardsItem,
  RadioCardsRoot,
  Section,
  Text,
} from '@/components/ui';

const sampleOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
];

export default function RadioCardsDemoPage() {
  const [selectedValue, setSelectedValue] = useState<string>('option1');
  const [sizeValue, setSizeValue] = useState<string>('option1');
  const [variantValue, setVariantValue] = useState<string>('option1');
  const [colorValue, setColorValue] = useState<string>('option1');
  const [disabledValue, setDisabledValue] = useState<string>('option1');

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              RadioCards Component Demo
            </Heading>
            <Text size='2' color='gray'>
              RadioCards component provides card-based radio groups with custom styling. Supports
              multiple sizes, variants, and colors.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Basic RadioCards with default settings.
                </Text>
                <RadioCardsRoot value={selectedValue} onValueChange={setSelectedValue}>
                  {sampleOptions.map((option) => (
                    <RadioCardsItem key={option.value} value={option.value}>
                      <Text size='2'>{option.label}</Text>
                    </RadioCardsItem>
                  ))}
                </RadioCardsRoot>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Three size options: 1 (small), 2 (medium), and 3 (large).
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 1 (Small)
                    </Text>
                    <RadioCardsRoot value={sizeValue} onValueChange={setSizeValue} size='1'>
                      {sampleOptions.map((option) => (
                        <RadioCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </RadioCardsItem>
                      ))}
                    </RadioCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 2 (Medium)
                    </Text>
                    <RadioCardsRoot value={sizeValue} onValueChange={setSizeValue} size='2'>
                      {sampleOptions.map((option) => (
                        <RadioCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </RadioCardsItem>
                      ))}
                    </RadioCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 3 (Large)
                    </Text>
                    <RadioCardsRoot value={sizeValue} onValueChange={setSizeValue} size='3'>
                      {sampleOptions.map((option) => (
                        <RadioCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </RadioCardsItem>
                      ))}
                    </RadioCardsRoot>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card size='none'>
            <CardHeader cardTitle='Variants' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Two variants: surface and classic.
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Surface Variant
                    </Text>
                    <RadioCardsRoot
                      value={variantValue}
                      onValueChange={setVariantValue}
                      variant='surface'
                    >
                      {sampleOptions.map((option) => (
                        <RadioCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </RadioCardsItem>
                      ))}
                    </RadioCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Classic Variant
                    </Text>
                    <RadioCardsRoot
                      value={variantValue}
                      onValueChange={setVariantValue}
                      variant='classic'
                    >
                      {sampleOptions.map((option) => (
                        <RadioCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </RadioCardsItem>
                      ))}
                    </RadioCardsRoot>
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors */}
          <Card size='none'>
            <CardHeader cardTitle='Colors' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Available color options for the RadioCards component.
                </Text>
                <Flex direction='column' gap='4'>
                  {['gray', 'blue', 'green', 'red', 'amber', 'purple'].map((color) => (
                    <Flex key={color} direction='column' gap='2'>
                      <Text size='1' color='gray' style={{ textTransform: 'capitalize' }}>
                        {color}
                      </Text>
                      <RadioCardsRoot
                        value={colorValue}
                        onValueChange={setColorValue}
                        color={color as RadioCardsRootProps['color']}
                      >
                        {sampleOptions.map((option) => (
                          <RadioCardsItem key={option.value} value={option.value}>
                            <Text size='2'>{option.label}</Text>
                          </RadioCardsItem>
                        ))}
                      </RadioCardsRoot>
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Disabled State */}
          <Card size='none'>
            <CardHeader cardTitle='Disabled State' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  RadioCards in disabled state.
                </Text>
                <RadioCardsRoot value={disabledValue} onValueChange={setDisabledValue} disabled>
                  {sampleOptions.map((option) => (
                    <RadioCardsItem key={option.value} value={option.value}>
                      <Text size='2'>{option.label}</Text>
                    </RadioCardsItem>
                  ))}
                </RadioCardsRoot>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
