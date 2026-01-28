'use client';

import { parseDate } from '@internationalized/date';
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  DateField,
  DatePicker,
  DatePickerIso,
  Flex,
  Heading,
  MultiSelect,
  Section,
  Select,
  type SelectOption,
  Table,
  Text,
  TextArea,
  TextField,
} from '@/components/ui';

// Design system prop options
const sizes = ['small', 'medium', 'large', 'default'] as const;
const variants = ['classic', 'surface', 'soft', 'ghost', 'outlined'] as const;
const colors = ['default', 'error'] as const;
const dateColors = ['default', 'primary', 'secondary', 'error'] as const;
const states = [
  { key: 'normal', label: 'Normal' },
  { key: 'error', label: 'Error' },
  { key: 'disabled', label: 'Disabled' },
  { key: 'required', label: 'Required' },
  { key: 'helpText', label: 'With Help Text' },
] as const;

// Options for Select/MultiSelect
const basicOptions: SelectOption[] = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
  { value: 'option4', label: 'Option 4' },
];

export default function FormComponentsPage() {
  // State for interactive components
  const [selectValues, setSelectValues] = useState<Record<string, string>>({});
  const [multiSelectValues, setMultiSelectValues] = useState<Record<string, string[]>>({});
  const [isoDate, setIsoDate] = useState<string>('2026-01-15');

  // Generate unique keys for each table cell state
  const getSelectKey = (row: string, col: string) => `select-${row}-${col}`;
  const getMultiSelectKey = (row: string, col: string) => `multiselect-${row}-${col}`;

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Form Components Comparison
            </Heading>
            <Text size='2' color='gray'>
              Side-by-side comparison of TextField, TextArea, Select, and MultiSelect components
              across different sizes, variants, colors, and states.
            </Text>
          </div>

          {/* Sizes Table */}
          <Card>
            <CardHeader>
              <CardTitle>Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available sizes for TextField, TextArea, Select, and MultiSelect components.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(4, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextArea
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>Select</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          MultiSelect
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sizes.map((size) => (
                        <Table.Row key={size}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                placeholder={`Size: ${size}`}
                                size={size}
                                variant='outlined'
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextArea
                                placeholder={`Size: ${size}`}
                                size={size}
                                variant='outlined'
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <Select
                                placeholder={`Size: ${size}`}
                                options={basicOptions}
                                size={size}
                                variant='outlined'
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <MultiSelect
                                placeholder={`Size: ${size}`}
                                options={basicOptions}
                                size={size}
                                variant='outlined'
                                value={multiSelectValues[getMultiSelectKey(size, 'sizes')] || []}
                                onValueChange={(values) =>
                                  setMultiSelectValues({
                                    ...multiSelectValues,
                                    [getMultiSelectKey(size, 'sizes')]: values,
                                  })
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Variants Table */}
          <Card>
            <CardHeader>
              <CardTitle>Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available variants for TextField, TextArea, Select, and MultiSelect
                  components.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(4, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Variant</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextArea
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>Select</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          MultiSelect
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {variants.map((variant) => (
                        <Table.Row key={variant}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {variant}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                placeholder={`Variant: ${variant}`}
                                size='large'
                                variant={variant}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextArea
                                placeholder={`Variant: ${variant}`}
                                size='large'
                                variant={variant}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <Select
                                placeholder={`Variant: ${variant}`}
                                options={basicOptions}
                                size='large'
                                variant={variant}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <MultiSelect
                                placeholder={`Variant: ${variant}`}
                                options={basicOptions}
                                size='large'
                                variant={variant}
                                value={
                                  multiSelectValues[getMultiSelectKey(variant, 'variants')] || []
                                }
                                onValueChange={(values) =>
                                  setMultiSelectValues({
                                    ...multiSelectValues,
                                    [getMultiSelectKey(variant, 'variants')]: values,
                                  })
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors Table */}
          <Card>
            <CardHeader>
              <CardTitle>Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Available colors for TextField, TextArea, Select, and MultiSelect components.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(4, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Color</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextArea
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>Select</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          MultiSelect
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {colors.map((color) => (
                        <Table.Row key={color}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {color}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                placeholder={`Color: ${color}`}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextArea
                                placeholder={`Color: ${color}`}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <Select
                                placeholder={`Color: ${color}`}
                                options={basicOptions}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <MultiSelect
                                placeholder={`Color: ${color}`}
                                options={basicOptions}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                value={multiSelectValues[getMultiSelectKey(color, 'colors')] || []}
                                onValueChange={(values) =>
                                  setMultiSelectValues({
                                    ...multiSelectValues,
                                    [getMultiSelectKey(color, 'colors')]: values,
                                  })
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* States Table */}
          <Card>
            <CardHeader>
              <CardTitle>States</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Different states for TextField, TextArea, Select, and MultiSelect components.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(4, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>State</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextArea
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>Select</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          MultiSelect
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {states.map((state) => (
                        <Table.Row key={state.key}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {state.label}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                placeholder={`State: ${state.label}`}
                                size='large'
                                variant='outlined'
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'This field has an error' : undefined
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextArea
                                placeholder={`State: ${state.label}`}
                                size='large'
                                variant='outlined'
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'This field has an error' : undefined
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <Select
                                placeholder={`State: ${state.label}`}
                                options={basicOptions}
                                size='large'
                                variant='outlined'
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'This field has an error' : undefined
                                }
                                value={selectValues[getSelectKey(state.key, 'states')]}
                                onValueChange={(value) =>
                                  setSelectValues({
                                    ...selectValues,
                                    [getSelectKey(state.key, 'states')]: value,
                                  })
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <MultiSelect
                                placeholder={`State: ${state.label}`}
                                options={basicOptions}
                                size='large'
                                variant='outlined'
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'This field has an error' : undefined
                                }
                                value={
                                  multiSelectValues[getMultiSelectKey(state.key, 'states')] || []
                                }
                                onValueChange={(values) =>
                                  setMultiSelectValues({
                                    ...multiSelectValues,
                                    [getMultiSelectKey(state.key, 'states')]: values,
                                  })
                                }
                                style={{ minWidth: '200px' }}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Additional: xsmall size for Select/Multiselect */}
          <Card>
            <CardHeader>
              <CardTitle>Extra Small Size (Select & MultiSelect Only)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select and MultiSelect components support an extra small (xsmall) size that is not
                  available for TextField.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '600px' }}>
                  <Select
                    label='Select (xsmall)'
                    placeholder='Select option...'
                    options={basicOptions}
                    size='xsmall'
                    variant='outlined'
                  />
                  <MultiSelect
                    label='MultiSelect (xsmall)'
                    placeholder='Select options...'
                    options={basicOptions}
                    size='xsmall'
                    variant='outlined'
                    value={multiSelectValues['xsmall-extra'] || []}
                    onValueChange={(values) =>
                      setMultiSelectValues({
                        ...multiSelectValues,
                        'xsmall-extra': values,
                      })
                    }
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Additional: TextField and TextArea colors */}
          <Card>
            <CardHeader>
              <CardTitle>TextField & TextArea Additional Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  TextField and TextArea components support additional colors (primary, secondary)
                  that are not available for Select and MultiSelect.
                </Text>
                <Flex gap='4' wrap='wrap' style={{ maxWidth: '600px' }}>
                  <TextField
                    label='TextField (primary)'
                    placeholder='Primary color'
                    size='large'
                    variant='outlined'
                    color='primary'
                  />
                  <TextField
                    label='TextField (secondary)'
                    placeholder='Secondary color'
                    size='large'
                    variant='outlined'
                    color='secondary'
                  />
                  <TextArea
                    label='TextArea (primary)'
                    placeholder='Primary color'
                    size='large'
                    variant='outlined'
                    color='primary'
                  />
                  <TextArea
                    label='TextArea (secondary)'
                    placeholder='Secondary color'
                    size='large'
                    variant='outlined'
                    color='secondary'
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Date Inputs (TextField date + DatePicker)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Visual comparison of date inputs. `TextField` with `type=&quot;date&quot;` uses
                  the React Aria DatePicker integration (via `useDatePicker`) and should match
                  `DatePickerIso` / `DatePicker` when given the same size, variant, and color.
                </Text>

                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(5, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (text)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (type=date)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePickerIso (ISO)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePicker (DateValue)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DateField (DateValue)
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {sizes.map((size) => (
                        <Table.Row key={`date-size-${size}`}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField text size ${size}`}
                                placeholder='Text'
                                size={size}
                                variant='outlined'
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField date size ${size}`}
                                type='date'
                                useDatePicker
                                size={size}
                                variant='outlined'
                                value={isoDate}
                                onChange={(e) => setIsoDate(e.target.value)}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePickerIso
                                aria-label={`DatePickerIso size ${size}`}
                                size={size}
                                variant='outlined'
                                value={isoDate}
                                onChange={setIsoDate}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePicker
                                aria-label={`DatePicker size ${size}`}
                                size={size}
                                variant='outlined'
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DateField
                                aria-label={`DateField size ${size}`}
                                size={size}
                                variant='outlined'
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>

                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(5, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Variant</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (text)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (type=date)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePickerIso (ISO)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePicker (DateValue)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DateField (DateValue)
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {variants.map((variant) => (
                        <Table.Row key={`date-variant-${variant}`}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {variant}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField text variant ${variant}`}
                                placeholder='Text'
                                size='large'
                                variant={variant}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField date variant ${variant}`}
                                type='date'
                                useDatePicker
                                size='large'
                                variant={variant}
                                value={isoDate}
                                onChange={(e) => setIsoDate(e.target.value)}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePickerIso
                                aria-label={`DatePickerIso variant ${variant}`}
                                size='large'
                                variant={variant}
                                value={isoDate}
                                onChange={setIsoDate}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePicker
                                aria-label={`DatePicker variant ${variant}`}
                                size='large'
                                variant={variant}
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DateField
                                aria-label={`DateField variant ${variant}`}
                                size='large'
                                variant={variant}
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>

                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(5, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Color</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (text)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (type=date)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePickerIso (ISO)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePicker (DateValue)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DateField (DateValue)
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {dateColors.map((color) => (
                        <Table.Row key={`date-color-${color}`}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {color}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField text color ${color}`}
                                placeholder='Text'
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField date color ${color}`}
                                type='date'
                                useDatePicker
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                value={isoDate}
                                onChange={(e) => setIsoDate(e.target.value)}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePickerIso
                                aria-label={`DatePickerIso color ${color}`}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                value={isoDate}
                                onChange={setIsoDate}
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePicker
                                aria-label={`DatePicker color ${color}`}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DateField
                                aria-label={`DateField color ${color}`}
                                size='large'
                                variant='outlined'
                                color={color}
                                error={color === 'error'}
                                defaultValue={parseDate('2026-01-15')}
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>

                <div className='overflow-x-auto'>
                  <Table.Root columns='200px repeat(5, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>State</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (text)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          TextField (type=date)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePickerIso (ISO)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DatePicker (DateValue)
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          DateField (DateValue)
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {states.map((state) => (
                        <Table.Row key={`date-state-${state.key}`}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {state.label}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField text state ${state.key}`}
                                placeholder='Text'
                                size='large'
                                variant='outlined'
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'This field has an error' : undefined
                                }
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <TextField
                                aria-label={`TextField date state ${state.key}`}
                                type='date'
                                useDatePicker
                                size='large'
                                variant='outlined'
                                value={isoDate}
                                onChange={(e) => setIsoDate(e.target.value)}
                                error={state.key === 'error'}
                                disabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'Please pick a valid date' : undefined
                                }
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePickerIso
                                aria-label={`DatePickerIso state ${state.key}`}
                                size='large'
                                variant='outlined'
                                value={isoDate}
                                onChange={setIsoDate}
                                error={state.key === 'error'}
                                isDisabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'Please pick a valid date' : undefined
                                }
                                style={{ minWidth: '220px' }}
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DatePicker
                                aria-label={`DatePicker state ${state.key}`}
                                size='large'
                                variant='outlined'
                                defaultValue={parseDate('2026-01-15')}
                                error={state.key === 'error'}
                                isDisabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'Please pick a valid date' : undefined
                                }
                              />
                            </div>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <div className='flex justify-center'>
                              <DateField
                                aria-label={`DateField state ${state.key}`}
                                size='large'
                                variant='outlined'
                                defaultValue={parseDate('2026-01-15')}
                                error={state.key === 'error'}
                                isDisabled={state.key === 'disabled'}
                                required={state.key === 'required'}
                                helpText={
                                  state.key === 'helpText' ? 'This is helpful text' : undefined
                                }
                                errorMessage={
                                  state.key === 'error' ? 'Please pick a valid date' : undefined
                                }
                              />
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
