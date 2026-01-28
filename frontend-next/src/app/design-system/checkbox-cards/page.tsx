'use client';

import React, { useState } from 'react';
import type { CheckboxCardsRootProps } from '@/components/ui';
import {
  Card,
  CardContent,
  CardHeader,
  CheckboxCardsItem,
  CheckboxCardsRoot,
  Container,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';

const sampleOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
];

export default function CheckboxCardsDemoPage() {
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [sizeSelected, setSizeSelected] = useState<string[]>([]);
  const [variantSelected, setVariantSelected] = useState<string[]>([]);
  const [colorSelected, setColorSelected] = useState<string[]>([]);
  const [disabledSelected, setDisabledSelected] = useState<string[]>([]);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              CheckboxCards Component Demo
            </Heading>
            <Text size='2' color='gray'>
              CheckboxCards component provides card-based checkbox groups with custom styling.
              Supports multiple sizes, variants, and colors.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Basic CheckboxCards with default settings.
                </Text>
                <CheckboxCardsRoot value={selectedValues} onValueChange={setSelectedValues}>
                  {sampleOptions.map((option) => (
                    <CheckboxCardsItem key={option.value} value={option.value}>
                      <Text size='2'>{option.label}</Text>
                    </CheckboxCardsItem>
                  ))}
                </CheckboxCardsRoot>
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
                    <CheckboxCardsRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='1'
                    >
                      {sampleOptions.map((option) => (
                        <CheckboxCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </CheckboxCardsItem>
                      ))}
                    </CheckboxCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 2 (Medium)
                    </Text>
                    <CheckboxCardsRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='2'
                    >
                      {sampleOptions.map((option) => (
                        <CheckboxCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </CheckboxCardsItem>
                      ))}
                    </CheckboxCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 3 (Large)
                    </Text>
                    <CheckboxCardsRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='3'
                    >
                      {sampleOptions.map((option) => (
                        <CheckboxCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </CheckboxCardsItem>
                      ))}
                    </CheckboxCardsRoot>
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
                    <CheckboxCardsRoot
                      value={variantSelected}
                      onValueChange={setVariantSelected}
                      variant='surface'
                    >
                      {sampleOptions.map((option) => (
                        <CheckboxCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </CheckboxCardsItem>
                      ))}
                    </CheckboxCardsRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Classic Variant
                    </Text>
                    <CheckboxCardsRoot
                      value={variantSelected}
                      onValueChange={setVariantSelected}
                      variant='classic'
                    >
                      {sampleOptions.map((option) => (
                        <CheckboxCardsItem key={option.value} value={option.value}>
                          <Text size='2'>{option.label}</Text>
                        </CheckboxCardsItem>
                      ))}
                    </CheckboxCardsRoot>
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
                  Available color options for the CheckboxCards component.
                </Text>
                <Flex direction='column' gap='4'>
                  {['gray', 'blue', 'green', 'red', 'amber', 'purple'].map((color) => (
                    <Flex key={color} direction='column' gap='2'>
                      <Text size='1' color='gray' style={{ textTransform: 'capitalize' }}>
                        {color}
                      </Text>
                      <CheckboxCardsRoot
                        value={colorSelected}
                        onValueChange={setColorSelected}
                        color={color as CheckboxCardsRootProps['color']}
                      >
                        {sampleOptions.map((option) => (
                          <CheckboxCardsItem key={option.value} value={option.value}>
                            <Text size='2'>{option.label}</Text>
                          </CheckboxCardsItem>
                        ))}
                      </CheckboxCardsRoot>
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
                  CheckboxCards in disabled state.
                </Text>
                <CheckboxCardsRoot
                  value={disabledSelected}
                  onValueChange={setDisabledSelected}
                  disabled
                >
                  {sampleOptions.map((option) => (
                    <CheckboxCardsItem key={option.value} value={option.value}>
                      <Text size='2'>{option.label}</Text>
                    </CheckboxCardsItem>
                  ))}
                </CheckboxCardsRoot>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
