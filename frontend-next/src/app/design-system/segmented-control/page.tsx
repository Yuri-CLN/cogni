'use client';

import { Flex } from '@radix-ui/themes';
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Container,
  Heading,
  Section,
  SegmentedControl,
  Text,
} from '@/components/ui';
import type {
  SegmentedControlColor,
  SegmentedControlRadius,
  SegmentedControlSize,
} from '@/components/ui/SegmentedControl';

const colors: SegmentedControlColor[] = [
  'default',
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
];
const sizes: SegmentedControlSize[] = ['small', 'medium', 'large'];
const radii: SegmentedControlRadius[] = ['none', 'small', 'medium', 'large', 'full'];

const sampleItems = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
];

export default function SegmentedControlDemoPage() {
  const [variantValue, setVariantValue] = useState({ surface: 'option1', classic: 'option1' });
  const [colorValues, setColorValues] = useState<Record<SegmentedControlColor, string>>({
    default: 'option1',
    primary: 'option1',
    secondary: 'option1',
    success: 'option1',
    warning: 'option1',
    error: 'option1',
  });
  const [sizeValues, setSizeValues] = useState<Record<SegmentedControlSize, string>>({
    small: 'option1',
    medium: 'option1',
    large: 'option1',
  });
  const [radiusValues, setRadiusValues] = useState<Record<SegmentedControlRadius, string>>({
    none: 'option1',
    small: 'option1',
    medium: 'option1',
    large: 'option1',
    full: 'option1',
  });
  const [fullWidthValue, setFullWidthValue] = useState('option1');
  const [disabledValue, setDisabledValue] = useState('option1');
  const [combined1Value, setCombined1Value] = useState('option1');
  const [combined2Value, setCombined2Value] = useState('option1');
  const [combined3Value, setCombined3Value] = useState('option1');

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              SegmentedControl Component Demo
            </Heading>
            <Text size='2' color='gray'>
              SegmentedControl component for switching between views or modes. Supports multiple
              variants, colors, sizes, and radius options.
            </Text>
          </div>

          {/* Variants */}
          <Card size='none'>
            <CardHeader cardTitle='Variants' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Two variants: surface and classic.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Surface
                    </Text>
                    <SegmentedControl
                      items={sampleItems}
                      value={variantValue.surface}
                      onValueChange={(val) => setVariantValue({ ...variantValue, surface: val })}
                      variant='surface'
                    />
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Classic
                    </Text>
                    <SegmentedControl
                      items={sampleItems}
                      value={variantValue.classic}
                      onValueChange={(val) => setVariantValue({ ...variantValue, classic: val })}
                      variant='classic'
                    />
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
                  Available color options for the SegmentedControl component.
                </Text>
                <Flex direction='column' gap='3'>
                  {colors.map((color) => (
                    <Flex key={color} gap='3' align='center'>
                      <Text size='2' style={{ minWidth: '100px' }}>
                        {color}
                      </Text>
                      <SegmentedControl
                        items={sampleItems}
                        value={colorValues[color]}
                        onValueChange={(val) => setColorValues({ ...colorValues, [color]: val })}
                        color={color}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card size='none'>
            <CardHeader cardTitle='Sizes' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Three size options: small, medium, and large.
                </Text>
                <Flex direction='column' gap='3'>
                  {sizes.map((size) => (
                    <Flex key={size} gap='3' align='center'>
                      <Text size='2' style={{ minWidth: '100px' }}>
                        {size}
                      </Text>
                      <SegmentedControl
                        items={sampleItems}
                        value={sizeValues[size]}
                        onValueChange={(val) => setSizeValues({ ...sizeValues, [size]: val })}
                        size={size}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Radius */}
          <Card size='none'>
            <CardHeader cardTitle='Radius' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Border radius options: none, small, medium, large, and full.
                </Text>
                <Flex direction='column' gap='3'>
                  {radii.map((radius) => (
                    <Flex key={radius} gap='3' align='center'>
                      <Text size='2' style={{ minWidth: '100px' }}>
                        {radius}
                      </Text>
                      <SegmentedControl
                        items={sampleItems}
                        value={radiusValues[radius]}
                        onValueChange={(val) => setRadiusValues({ ...radiusValues, [radius]: val })}
                        radius={radius}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Full Width */}
          <Card size='none'>
            <CardHeader cardTitle='Full Width' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  SegmentedControl with fullWidth prop to take up the full width of its container.
                </Text>
                <SegmentedControl
                  items={sampleItems}
                  value={fullWidthValue}
                  onValueChange={setFullWidthValue}
                  fullWidth
                />
              </Flex>
            </CardContent>
          </Card>

          {/* Disabled */}
          <Card size='none'>
            <CardHeader cardTitle='Disabled State' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  SegmentedControl in disabled state.
                </Text>
                <SegmentedControl
                  items={sampleItems}
                  value={disabledValue}
                  onValueChange={setDisabledValue}
                  disabled
                />
              </Flex>
            </CardContent>
          </Card>

          {/* Combined Examples */}
          <Card size='none'>
            <CardHeader cardTitle='Combined Examples' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Examples combining different props.
                </Text>
                <Flex direction='column' gap='4'>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Small, Classic, Primary, Full Width
                    </Text>
                    <SegmentedControl
                      items={sampleItems}
                      value={combined1Value}
                      onValueChange={setCombined1Value}
                      size='small'
                      variant='classic'
                      color='primary'
                      fullWidth
                    />
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Large, Surface, Success, Full Radius
                    </Text>
                    <SegmentedControl
                      items={sampleItems}
                      value={combined2Value}
                      onValueChange={setCombined2Value}
                      size='large'
                      variant='surface'
                      color='success'
                      radius='full'
                    />
                  </Flex>
                  <Flex direction='column' gap='2'>
                    <Text size='1' color='gray'>
                      Medium, Classic, Warning, No Radius, Disabled
                    </Text>
                    <SegmentedControl
                      items={sampleItems}
                      value={combined3Value}
                      onValueChange={setCombined3Value}
                      size='medium'
                      variant='classic'
                      color='warning'
                      radius='none'
                      disabled
                    />
                  </Flex>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
