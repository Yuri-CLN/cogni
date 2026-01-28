'use client';

import React, { useState } from 'react';
import type { CheckboxGroupRootProps } from '@/components/ui';
import {
  Card,
  CardContent,
  CardHeader,
  CheckboxGroupItem,
  CheckboxGroupRoot,
  Container,
  Flex,
  Heading,
  Label,
  Section,
  Text,
} from '@/components/ui';

const sampleOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
];

export default function CheckboxGroupDemoPage() {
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
              CheckboxGroup Component Demo
            </Heading>
            <Text size='2' color='gray'>
              CheckboxGroup component provides controlled checkbox groups with validation. Supports
              multiple sizes, variants, and colors.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Basic CheckboxGroup with default settings.
                </Text>
                <CheckboxGroupRoot value={selectedValues} onValueChange={setSelectedValues}>
                  {sampleOptions.map((option) => (
                    <Flex key={option.value} align='center' gap='2'>
                      <CheckboxGroupItem value={option.value} id={`basic-${option.value}`} />
                      <Label htmlFor={`basic-${option.value}`}>
                        <Text size='2'>{option.label}</Text>
                      </Label>
                    </Flex>
                  ))}
                </CheckboxGroupRoot>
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
                    <CheckboxGroupRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='1'
                    >
                      {sampleOptions.map((option) => (
                        <Flex key={option.value} align='center' gap='2'>
                          <CheckboxGroupItem value={option.value} id={`size1-${option.value}`} />
                          <Label htmlFor={`size1-${option.value}`}>
                            <Text size='2'>{option.label}</Text>
                          </Label>
                        </Flex>
                      ))}
                    </CheckboxGroupRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 2 (Medium)
                    </Text>
                    <CheckboxGroupRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='2'
                    >
                      {sampleOptions.map((option) => (
                        <Flex key={option.value} align='center' gap='2'>
                          <CheckboxGroupItem value={option.value} id={`size2-${option.value}`} />
                          <Label htmlFor={`size2-${option.value}`}>
                            <Text size='2'>{option.label}</Text>
                          </Label>
                        </Flex>
                      ))}
                    </CheckboxGroupRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Size 3 (Large)
                    </Text>
                    <CheckboxGroupRoot
                      value={sizeSelected}
                      onValueChange={setSizeSelected}
                      size='3'
                    >
                      {sampleOptions.map((option) => (
                        <Flex key={option.value} align='center' gap='2'>
                          <CheckboxGroupItem value={option.value} id={`size3-${option.value}`} />
                          <Label htmlFor={`size3-${option.value}`}>
                            <Text size='2'>{option.label}</Text>
                          </Label>
                        </Flex>
                      ))}
                    </CheckboxGroupRoot>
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
                    <CheckboxGroupRoot
                      value={variantSelected}
                      onValueChange={setVariantSelected}
                      variant='surface'
                    >
                      {sampleOptions.map((option) => (
                        <Flex key={option.value} align='center' gap='2'>
                          <CheckboxGroupItem
                            value={option.value}
                            id={`variant-surface-${option.value}`}
                          />
                          <Label htmlFor={`variant-surface-${option.value}`}>
                            <Text size='2'>{option.label}</Text>
                          </Label>
                        </Flex>
                      ))}
                    </CheckboxGroupRoot>
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Classic Variant
                    </Text>
                    <CheckboxGroupRoot
                      value={variantSelected}
                      onValueChange={setVariantSelected}
                      variant='classic'
                    >
                      {sampleOptions.map((option) => (
                        <Flex key={option.value} align='center' gap='2'>
                          <CheckboxGroupItem
                            value={option.value}
                            id={`variant-classic-${option.value}`}
                          />
                          <Label htmlFor={`variant-classic-${option.value}`}>
                            <Text size='2'>{option.label}</Text>
                          </Label>
                        </Flex>
                      ))}
                    </CheckboxGroupRoot>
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
                  Available color options for the CheckboxGroup component.
                </Text>
                <Flex direction='column' gap='4'>
                  {['gray', 'blue', 'green', 'red', 'amber', 'purple'].map((color) => (
                    <Flex key={color} direction='column' gap='2'>
                      <Text size='1' color='gray' style={{ textTransform: 'capitalize' }}>
                        {color}
                      </Text>
                      <CheckboxGroupRoot
                        value={colorSelected}
                        onValueChange={setColorSelected}
                        color={color as CheckboxGroupRootProps['color']}
                      >
                        {sampleOptions.map((option) => (
                          <Flex key={option.value} align='center' gap='2'>
                            <CheckboxGroupItem
                              value={option.value}
                              id={`color-${color}-${option.value}`}
                            />
                            <Label htmlFor={`color-${color}-${option.value}`}>
                              <Text size='2'>{option.label}</Text>
                            </Label>
                          </Flex>
                        ))}
                      </CheckboxGroupRoot>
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
                  CheckboxGroup in disabled state.
                </Text>
                <CheckboxGroupRoot
                  value={disabledSelected}
                  onValueChange={setDisabledSelected}
                  disabled
                >
                  {sampleOptions.map((option) => (
                    <Flex key={option.value} align='center' gap='2'>
                      <CheckboxGroupItem value={option.value} id={`disabled-${option.value}`} />
                      <Label htmlFor={`disabled-${option.value}`}>
                        <Text size='2'>{option.label}</Text>
                      </Label>
                    </Flex>
                  ))}
                </CheckboxGroupRoot>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
