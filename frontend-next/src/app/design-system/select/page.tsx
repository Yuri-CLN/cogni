'use client';

import { IconDownload, IconFile, IconFolder, IconSettings, IconUser } from '@tabler/icons-react';
import React, { useState } from 'react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Flex,
  Heading,
  MultiSelect,
  Section,
  Select,
  type SelectOption,
  Text,
} from '@/components/ui';

const basicOptions: SelectOption[] = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
  { value: 'option4', label: 'Option 4' },
];

const optionsWithIcons: SelectOption[] = [
  { value: 'file', label: 'File', startIcon: <IconFile /> },
  { value: 'folder', label: 'Folder', startIcon: <IconFolder /> },
  { value: 'download', label: 'Download', startIcon: <IconDownload /> },
  { value: 'settings', label: 'Settings', startIcon: <IconSettings /> },
];

const optionsWithSecondary: SelectOption[] = [
  {
    value: 'user1',
    label: 'John Doe',
    secondary: 'john.doe@example.com',
    startIcon: <IconUser />,
  },
  {
    value: 'user2',
    label: 'Jane Smith',
    secondary: 'jane.smith@example.com',
    startIcon: <IconUser />,
  },
  {
    value: 'user3',
    label: 'Bob Johnson',
    secondary: 'bob.johnson@example.com',
    startIcon: <IconUser />,
  },
];

const sizes = ['xsmall', 'small', 'medium', 'large'] as const;
const variants = ['classic', 'surface', 'soft', 'ghost', 'outlined'] as const;
const colors = ['default', 'error'] as const;

export default function SelectDemoPage() {
  const [selectedValue, setSelectedValue] = useState<string>('');
  const [multiSelectedValues, setMultiSelectedValues] = useState<string[]>([]);
  const [multiSelectWithIcons, setMultiSelectWithIcons] = useState<string[]>([]);
  const [multiSelectMaxTags, setMultiSelectMaxTags] = useState<string[]>([]);
  const [multiSelectSoft, setMultiSelectSoft] = useState<string[]>([]);
  const [multiSelectSolid, setMultiSelectSolid] = useState<string[]>([]);
  const [multiSelectOutlined, setMultiSelectOutlined] = useState<string[]>([]);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Select Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Select component with multiple sizes, variants, colors, and support for icons and
              secondary text. Includes MultiSelect for multiple selection.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Simple select with basic options.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select Option'
                    placeholder='Choose an option...'
                    options={basicOptions}
                    value={selectedValue}
                    onValueChange={setSelectedValue}
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Sizes */}
          <Card>
            <CardHeader>
              <CardTitle>Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available sizes of the Select component.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '400px' }}>
                  {sizes.map((size) => (
                    <Flex key={size} direction='column' gap='2'>
                      <Flex align='center' gap='2'>
                        <Badge variant='soft' color='primary' size='small'>
                          {size}
                        </Badge>
                      </Flex>
                      <Select
                        label={`Size: ${size}`}
                        placeholder={`Select ${size}...`}
                        options={basicOptions}
                        size={size}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available variants of the Select component.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '400px' }}>
                  {variants.map((variant) => (
                    <Flex key={variant} direction='column' gap='2'>
                      <Flex align='center' gap='2'>
                        <Badge variant='soft' color='primary' size='small'>
                          {variant}
                        </Badge>
                      </Flex>
                      <Select
                        label={`Variant: ${variant}`}
                        placeholder={`Select ${variant}...`}
                        options={basicOptions}
                        variant={variant}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors */}
          <Card>
            <CardHeader>
              <CardTitle>Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select component with different colors, including error state.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '400px' }}>
                  {colors.map((color) => (
                    <Flex key={color} direction='column' gap='2'>
                      <Flex align='center' gap='2'>
                        <Badge
                          variant='soft'
                          color={color === 'error' ? 'error' : 'primary'}
                          size='small'
                        >
                          {color}
                        </Badge>
                      </Flex>
                      <Select
                        label={`Color: ${color}`}
                        placeholder={`Select ${color}...`}
                        options={basicOptions}
                        color={color}
                        error={color === 'error'}
                      />
                    </Flex>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Icons */}
          <Card>
            <CardHeader>
              <CardTitle>With Icons</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select options with start icons for better visual identification.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select Item'
                    placeholder='Choose an item...'
                    options={optionsWithIcons}
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Secondary Text */}
          <Card>
            <CardHeader>
              <CardTitle>With Secondary Text</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select options with secondary text for additional information.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select User'
                    placeholder='Choose a user...'
                    options={optionsWithSecondary}
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* With Help Text and Error */}
          <Card>
            <CardHeader>
              <CardTitle>With Help Text and Error</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select component with help text and error states.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select Option'
                    placeholder='Choose an option...'
                    options={basicOptions}
                    helpText='This is a helpful message'
                  />
                  <Select
                    label='Select Option (Error)'
                    placeholder='Choose an option...'
                    options={basicOptions}
                    error={true}
                    errorMessage='This field is required'
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Required Field */}
          <Card>
            <CardHeader>
              <CardTitle>Required Field</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select component with required indicator.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select Option'
                    placeholder='Choose an option...'
                    options={basicOptions}
                    required
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Disabled State */}
          <Card>
            <CardHeader>
              <CardTitle>Disabled State</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select component in disabled state.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '400px' }}>
                  <Select
                    label='Select Option'
                    placeholder='Choose an option...'
                    options={basicOptions}
                    disabled
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* MultiSelect */}
          <Card>
            <CardHeader>
              <CardTitle>MultiSelect</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MultiSelect component for selecting multiple options. Selected values are
                  displayed as badges above the select.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '500px' }}>
                  <MultiSelect
                    label='Select Multiple Options'
                    placeholder='Choose options...'
                    options={basicOptions}
                    value={multiSelectedValues}
                    onValueChange={setMultiSelectedValues}
                  />
                  <MultiSelect
                    label='Select Multiple (with Icons)'
                    placeholder='Choose options...'
                    options={optionsWithIcons}
                    value={multiSelectWithIcons}
                    onValueChange={setMultiSelectWithIcons}
                    badgeVariant='soft'
                    badgeColor='primary'
                  />
                  <MultiSelect
                    label='Select Multiple (Max Tags)'
                    placeholder='Choose options...'
                    options={basicOptions}
                    value={multiSelectMaxTags}
                    onValueChange={setMultiSelectMaxTags}
                    maxTags={2}
                    badgeVariant='soft'
                    badgeColor='success'
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* MultiSelect Variants */}
          <Card>
            <CardHeader>
              <CardTitle>MultiSelect Badge Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MultiSelect with different badge variants and colors.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '500px' }}>
                  <MultiSelect
                    label='Badge Variant: Soft'
                    placeholder='Choose options...'
                    options={basicOptions}
                    value={multiSelectSoft}
                    onValueChange={setMultiSelectSoft}
                    badgeVariant='soft'
                    badgeColor='primary'
                  />
                  <MultiSelect
                    label='Badge Variant: Solid'
                    placeholder='Choose options...'
                    options={basicOptions}
                    value={multiSelectSolid}
                    onValueChange={setMultiSelectSolid}
                    badgeVariant='solid'
                    badgeColor='success'
                  />
                  <MultiSelect
                    label='Badge Variant: Outlined'
                    placeholder='Choose options...'
                    options={basicOptions}
                    value={multiSelectOutlined}
                    onValueChange={setMultiSelectOutlined}
                    badgeVariant='outlined'
                    badgeColor='primary'
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
