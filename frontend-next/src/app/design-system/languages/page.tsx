'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Flex,
  Heading,
  Section,
  Text,
} from '@/components/ui';
import LanguagesCell from '@/components/ui/DataCell/LanguagesCell';
import { LanguageChip } from '@/components/ui/LanguageChip';
import { LanguageMultiSelect } from '@/components/ui/LanguageMultiSelect';
import { LanguagePair } from '@/components/ui/LanguagePair';
import { LanguageSelect } from '@/components/ui/LanguageSelect';

// Sample locale codes for demonstrations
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

export default function LanguagesDesignSystemPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedLanguages2, setSelectedLanguages2] = useState<string[]>([]);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Language Components Demo
            </Heading>
            <Text size='2' color='gray'>
              Comprehensive showcase of all language-related components including LanguageSelect,
              LanguageMultiSelect, LanguageChip, LanguagesCell, and LanguagePair. These components
              work together to provide a complete language selection and display system.
            </Text>
          </div>

          {/* LanguageSelect */}
          <Card>
            <CardHeader>
              <CardTitle>LanguageSelect</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Select component for choosing a single language/locale. Automatically uses locales
                  from AppDataContext and displays them with LanguageChip.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '400px' }}>
                  <LanguageSelect
                    label='Select Language'
                    placeholder='Choose a language...'
                    value={selectedLanguage}
                    onValueChange={setSelectedLanguage}
                  />
                  <LanguageSelect
                    label='Select Language (Small)'
                    placeholder='Choose a language...'
                    size='small'
                  />
                  <LanguageSelect
                    label='Select Language (Required)'
                    placeholder='Choose a language...'
                    required
                  />
                  <LanguageSelect
                    label='Select Language (Disabled)'
                    placeholder='Choose a language...'
                    disabled
                  />
                </Flex>
                {selectedLanguage && (
                  <Text size='2' color='gray'>
                    Selected: <strong>{selectedLanguage}</strong>
                  </Text>
                )}
              </Flex>
            </CardContent>
          </Card>

          {/* LanguageMultiSelect */}
          <Card>
            <CardHeader>
              <CardTitle>LanguageMultiSelect</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MultiSelect component for choosing multiple languages/locales. Selected values are
                  displayed as LanguageChip badges.
                </Text>
                <Flex direction='column' gap='4' style={{ maxWidth: '500px' }}>
                  <LanguageMultiSelect
                    label='Select Languages'
                    placeholder='Choose languages...'
                    value={selectedLanguages}
                    onValueChange={setSelectedLanguages}
                  />
                  <LanguageMultiSelect
                    label='Select Languages (Max Tags: 2)'
                    placeholder='Choose languages...'
                    value={selectedLanguages2}
                    onValueChange={setSelectedLanguages2}
                    maxTags={2}
                    badgeVariant='soft'
                    badgeColor='primary'
                  />
                  <LanguageMultiSelect
                    label='Select Languages (Disabled)'
                    placeholder='Choose languages...'
                    disabled
                  />
                </Flex>
                {selectedLanguages.length > 0 && (
                  <Text size='2' color='gray'>
                    Selected: <strong>{selectedLanguages.join(', ')}</strong>
                  </Text>
                )}
              </Flex>
            </CardContent>
          </Card>

          {/* LanguageChip */}
          <Card>
            <CardHeader>
              <CardTitle>LanguageChip</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Language badge component for displaying locale codes. Hover over chips to see
                  tooltips with full language names.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  {sampleLocales.slice(0, 12).map((locale) => (
                    <LanguageChip key={locale} localeCode={locale} />
                  ))}
                </Flex>
                <Flex direction='column' gap='3'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Different Sizes:
                    </Text>
                    <Flex gap='3' wrap='wrap'>
                      <LanguageChip localeCode='en-US' size='xsmall' />
                      <LanguageChip localeCode='fr-FR' size='small' />
                      <LanguageChip localeCode='de-DE' size='medium' />
                      <LanguageChip localeCode='es-ES' size='large' />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Different Variants:
                    </Text>
                    <Flex gap='3' wrap='wrap'>
                      <LanguageChip localeCode='en-US' variant='solid' />
                      <LanguageChip localeCode='fr-FR' variant='soft' />
                      <LanguageChip localeCode='de-DE' variant='surface' />
                      <LanguageChip localeCode='es-ES' variant='outlined' />
                      <LanguageChip localeCode='it-IT' variant='dashed' />
                    </Flex>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* LanguagesCell */}
          <Card>
            <CardHeader>
              <CardTitle>LanguagesCell</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Component for displaying multiple languages in tables or data lists. Shows a
                  limited number of visible chips with a "+N" badge for remaining languages.
                </Text>
                <Flex direction='column' gap='4'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Single Language:
                    </Text>
                    <LanguagesCell value='en-US' />
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Multiple Languages (maxVisible: 2):
                    </Text>
                    <LanguagesCell
                      value={['en-US', 'fr-FR', 'de-DE', 'es-ES', 'it-IT']}
                      maxVisible={2}
                    />
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Multiple Languages (maxVisible: 5):
                    </Text>
                    <LanguagesCell
                      value={['en-US', 'fr-FR', 'de-DE', 'es-ES', 'it-IT', 'pl-PL']}
                      maxVisible={5}
                    />
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Different Chip Sizes:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagesCell value={['en-US', 'fr-FR', 'de-DE']} chipSize='xsmall' />
                      <LanguagesCell value={['en-US', 'fr-FR', 'de-DE']} chipSize='small' />
                      <LanguagesCell value={['en-US', 'fr-FR', 'de-DE']} chipSize='medium' />
                    </Flex>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* LanguagePair */}
          <Card>
            <CardHeader>
              <CardTitle>LanguagePair</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Component for displaying language translation pairs. Shows source language, an
                  arrow, and one or more target languages. Perfect for displaying translation
                  workflows.
                </Text>
                <Flex direction='column' gap='4'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Single Target:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagePair source='en-US' target='fr-FR' />
                      <LanguagePair source='en-US' target='de-DE' chipSize='small' />
                      <LanguagePair source='en-US' target='es-ES' chipVariant='soft' />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Multiple Targets:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagePair source='en-US' target={['fr-FR', 'de-DE', 'es-ES']} />
                      <LanguagePair
                        source='en-US'
                        target={['fr-FR', 'de-DE', 'es-ES', 'it-IT', 'pl-PL']}
                        chipSize='small'
                      />
                      <LanguagePair
                        source='en-GB'
                        target={['fr-FR', 'de-DE', 'es-ES', 'it-IT', 'pl-PL', 'cs-CZ', 'hu-HU']}
                        chipVariant='soft'
                      />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Different Sizes:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagePair source='en-US' target='fr-FR' chipSize='xsmall' />
                      <LanguagePair source='en-US' target='fr-FR' chipSize='small' />
                      <LanguagePair source='en-US' target='fr-FR' chipSize='medium' />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Different Variants:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagePair source='en-US' target='fr-FR' chipVariant='solid' />
                      <LanguagePair source='en-US' target='fr-FR' chipVariant='soft' />
                      <LanguagePair source='en-US' target='fr-FR' chipVariant='surface' />
                      <LanguagePair source='en-US' target='fr-FR' chipVariant='outlined' />
                    </Flex>
                  </div>
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Integration Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Integration Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Examples of how these components work together in real-world scenarios.
                </Text>
                <Flex direction='column' gap='4'>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Translation Workflow Display:
                    </Text>
                    <Flex direction='column' gap='3'>
                      <LanguagePair source='en-US' target={['fr-FR', 'de-DE', 'es-ES']} />
                      <LanguagePair source='en-GB' target={['fr-FR', 'it-IT']} />
                      <LanguagePair source='de-DE' target='en-US' />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Language Selection Form:
                    </Text>
                    <Flex direction='column' gap='3' style={{ maxWidth: '500px' }}>
                      <LanguageSelect
                        label='Source Language'
                        placeholder='Select source language...'
                      />
                      <LanguageMultiSelect
                        label='Target Languages'
                        placeholder='Select target languages...'
                      />
                    </Flex>
                  </div>
                  <div>
                    <Text size='2' weight='medium' className='mb-2'>
                      Table Cell Display:
                    </Text>
                    <Flex direction='column' gap='2'>
                      <LanguagesCell value={['en-US', 'fr-FR', 'de-DE', 'es-ES']} maxVisible={2} />
                      <LanguagesCell value={['en-US', 'fr-FR']} maxVisible={2} />
                      <LanguagesCell value='en-US' />
                    </Flex>
                    <LanguageChip localeCode='en-US' extended />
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
