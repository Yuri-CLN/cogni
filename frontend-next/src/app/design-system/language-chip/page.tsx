'use client';

import { Flex, Tooltip } from '@radix-ui/themes';
import { IconLanguage, IconWorld } from '@tabler/icons-react';
import React from 'react';
import type { BadgeColor, BadgeSize, BadgeVariant } from '@/components/ui';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Section,
  Table,
  Text,
} from '@/components/ui';
import { LanguageChip } from '@/components/ui/LanguageChip';
import { PRESET_LOCALES } from '@/config/common';

const variants: BadgeVariant[] = ['solid', 'soft', 'surface', 'outlined', 'dashed'];
const colors: BadgeColor[] = ['default', 'primary', 'success', 'warning', 'error', 'info'];
const sizes: BadgeSize[] = ['xsmall', 'small', 'medium', 'large'];

// Sample locale codes from PRESET_LOCALES
const sampleLocales = [
  'en-US',
  'en-GB',
  'fr-FR',
  'de-DE',
  'it-IT',
  'es-ES',
  'zh-CN',
  'ar-AE',
  'pt-PT',
  'nl-NL',
  'pl-PL',
  'cs-CZ',
  'hu-HU',
  'ro-RO',
  'bg-BG',
  'sv-SE',
  'no-NO',
  'da-DK',
  'fi-FI',
  'el-GR',
];

export default function LanguageChipDemoPage() {
  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              LanguageChip Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Language badge component for displaying locale codes. This component replaces the old
              LocaleTag component and uses the Badge component internally. It automatically maps
              locale codes to display names and shows tooltips with full language names. In the
              future, this component will be renamed to LocaleChip for consistency.
            </Text>
          </div>

          {/* Basic Usage */}
          <Card size='none'>
            <CardHeader cardTitle='Basic Usage' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Basic usage with various locale codes. Hover over chips to see tooltips with full
                  language names.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  {sampleLocales.slice(0, 12).map((locale) => (
                    <Tooltip
                      key={locale}
                      content={
                        PRESET_LOCALES[locale as keyof typeof PRESET_LOCALES]?.name || locale
                      }
                    >
                      <LanguageChip localeCode={locale} />
                    </Tooltip>
                  ))}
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
                  All available sizes of the LanguageChip component with different variants.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns={`120px repeat(5, 100px)`} noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        {variants.map((variant) => (
                          <Table.HeaderCell key={variant} style={{ textAlign: 'center' }}>
                            {variant}
                          </Table.HeaderCell>
                        ))}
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
                          {variants.map((variant) => (
                            <Table.Cell key={`${size}-${variant}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Size: ${size}, Variant: ${variant}`}>
                                <div className='flex justify-center'>
                                  <LanguageChip
                                    localeCode='en-US'
                                    size={size}
                                    variant={variant}
                                    color='primary'
                                  />
                                </div>
                              </Tooltip>
                            </Table.Cell>
                          ))}
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Colors and Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Colors and Variants</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All variants and colors in a table format. Rows represent variants, columns
                  represent colors.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns={`150px repeat(${colors.length}, 1fr)`} noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Variant</Table.HeaderCell>
                        {colors.map((color) => (
                          <Table.HeaderCell key={color} style={{ textAlign: 'center' }}>
                            {color}
                          </Table.HeaderCell>
                        ))}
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
                          {colors.map((color) => (
                            <Table.Cell key={`${variant}-${color}`} style={{ textAlign: 'center' }}>
                              <Tooltip content={`Variant: ${variant}, Color: ${color}`}>
                                <div className='flex justify-center'>
                                  <LanguageChip
                                    localeCode='fr-FR'
                                    variant={variant}
                                    color={color}
                                  />
                                </div>
                              </Tooltip>
                            </Table.Cell>
                          ))}
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* With and Without Tooltip */}
          <Card>
            <CardHeader>
              <CardTitle>With and Without Tooltip</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  LanguageChip shows tooltips by default. You can disable them with{' '}
                  <code>showTooltip={false}</code>.
                </Text>
                <Flex direction='column' gap='3'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      With tooltip (default):
                    </Text>
                    <Flex gap='3' wrap='wrap'>
                      <LanguageChip localeCode='en-US' />
                      <LanguageChip localeCode='fr-FR' />
                      <LanguageChip localeCode='de-DE' />
                      <LanguageChip localeCode='zh-CN' />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Without tooltip:
                    </Text>
                    <Flex gap='3' wrap='wrap'>
                      <LanguageChip localeCode='en-US' showTooltip={false} />
                      <LanguageChip localeCode='fr-FR' showTooltip={false} />
                      <LanguageChip localeCode='de-DE' showTooltip={false} />
                      <LanguageChip localeCode='zh-CN' showTooltip={false} />
                    </Flex>
                  </div>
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
                  LanguageChip supports start and end icons. Icons can be placed before or after the
                  locale code.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <LanguageChip
                    localeCode='en-US'
                    variant='solid'
                    color='success'
                    startIcon={<IconLanguage size={14} />}
                  />
                  <LanguageChip
                    localeCode='fr-FR'
                    variant='soft'
                    color='primary'
                    endIcon={<IconWorld size={14} />}
                  />
                  <LanguageChip
                    localeCode='de-DE'
                    variant='outlined'
                    color='info'
                    startIcon={<IconLanguage size={14} />}
                    endIcon={<IconWorld size={14} />}
                  />
                  <LanguageChip
                    localeCode='zh-CN'
                    variant='surface'
                    color='warning'
                    startIcon={<IconLanguage size={14} />}
                  />
                  <LanguageChip
                    localeCode='ar-AE'
                    variant='dashed'
                    color='error'
                    endIcon={<IconWorld size={14} />}
                  />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Custom Labels */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Labels</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  You can override the default label display with a custom label prop. The tooltip
                  will still show the full language name.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <LanguageChip localeCode='en-US' label='English' />
                  <LanguageChip localeCode='fr-FR' label='Français' />
                  <LanguageChip localeCode='de-DE' label='Deutsch' />
                  <LanguageChip localeCode='zh-CN' label='中文' />
                  <LanguageChip localeCode='ar-AE' label='العربية' />
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Custom Locale Codes */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Locale Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  LanguageChip handles custom locale codes with fallback logic. It tries to parse
                  the code parts (language-country-script) and construct a display name. Examples
                  with non-standard locale codes:
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  <LanguageChip localeCode='sq-AL-Taml' />
                  <LanguageChip localeCode='fy-UA-Latn' />
                  <LanguageChip localeCode='custom-locale' />
                  <LanguageChip localeCode='xx-XX' />
                </Flex>
                <Text size='1' color='gray' className='mt-2'>
                  The component will attempt to parse these codes and show appropriate tooltips. If
                  parsing fails, it falls back to showing the code itself.
                </Text>
              </Flex>
            </CardContent>
          </Card>

          {/* Migration from LocaleTag */}
          <Card>
            <CardHeader>
              <CardTitle>Migration from LocaleTag</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  LanguageChip is the replacement for the old LocaleTag component. LocaleTag used
                  custom styles with variants (dashboard, table, detail), while LanguageChip uses
                  the Badge component with a more flexible color and variant system.
                </Text>
                <Flex direction='column' gap='4'>
                  <div>
                    <Text size='3' weight='bold' className='mb-3'>
                      LocaleTag Variants Mapping
                    </Text>
                    <Flex direction='column' gap='3'>
                      <div>
                        <Text size='2' weight='medium' className='mb-2'>
                          LocaleTag variant: <code>dashboard</code> (gray background)
                        </Text>
                        <Text size='1' color='gray' className='mb-2'>
                          Equivalent LanguageChip:
                        </Text>
                        <Flex gap='3' wrap='wrap'>
                          <LanguageChip localeCode='en-US' variant='surface' color='default' />
                          <LanguageChip localeCode='fr-FR' variant='soft' color='gray' />
                        </Flex>
                      </div>
                      <div>
                        <Text size='2' weight='medium' className='mb-2'>
                          LocaleTag variant: <code>table</code> (accent color)
                        </Text>
                        <Text size='1' color='gray' className='mb-2'>
                          Equivalent LanguageChip:
                        </Text>
                        <Flex gap='3' wrap='wrap'>
                          <LanguageChip localeCode='en-US' variant='surface' color='primary' />
                          <LanguageChip localeCode='fr-FR' variant='soft' color='primary' />
                        </Flex>
                      </div>
                      <div>
                        <Text size='2' weight='medium' className='mb-2'>
                          LocaleTag variant: <code>detail</code> (blue color)
                        </Text>
                        <Text size='1' color='gray' className='mb-2'>
                          Equivalent LanguageChip:
                        </Text>
                        <Flex gap='3' wrap='wrap'>
                          <LanguageChip localeCode='en-US' variant='surface' color='info' />
                          <LanguageChip localeCode='fr-FR' variant='soft' color='blue' />
                        </Flex>
                      </div>
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' color='gray'>
                      <strong>Note:</strong> In the future, LanguageChip will be renamed to
                      LocaleChip for consistency. LocaleTag is used in 31 files across the project
                      and will be gradually replaced by LanguageChip.
                    </Text>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
