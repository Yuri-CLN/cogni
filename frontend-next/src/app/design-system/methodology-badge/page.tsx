'use client';

import React from 'react';
import type { CustomMethodologyComponents } from '@/components/Shared/FileUpload/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Flex,
  Heading,
  Section,
  Table,
  Text,
  Tooltip,
} from '@/components/ui';
import { MethodologyBadge } from '@/components/ui/MethodologyBadge';
import { METHODOLOGIES } from '@/config/common';

export default function MethodologyBadgeDemoPage() {
  // Custom methodology examples
  const customExamples: Array<{
    label: string;
    components: CustomMethodologyComponents;
  }> = [
    {
      label: 'Basic Custom (Forward only)',
      components: {
        forward: 1,
        backwards: 0,
        reconciliation: false,
        resolution: false,
        review: false,
        certificate: false,
        customSteps: '',
      },
    },
    {
      label: 'Custom with Review',
      components: {
        forward: 1,
        backwards: 0,
        reconciliation: false,
        resolution: false,
        review: true,
        certificate: false,
        customSteps: '',
      },
    },
    {
      label: 'Custom with Backwards',
      components: {
        forward: 1,
        backwards: 1,
        reconciliation: false,
        resolution: true,
        review: true,
        certificate: true,
        customSteps: '',
      },
    },
    {
      label: 'Complex Custom',
      components: {
        forward: 2,
        backwards: 1,
        reconciliation: true,
        resolution: true,
        review: true,
        certificate: true,
        customSteps: '',
      },
    },
  ];

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              MethodologyBadge Component Demo
            </Heading>
            <Text size='2' color='gray'>
              Badge component for displaying translation methodologies. Shows methodology tier or
              full label with optional tooltip containing description and components. Built on top
              of StatusChip component with methodology-specific configuration.
            </Text>
          </div>

          {/* All Methodologies */}
          <Card size='none'>
            <CardHeader cardTitle='All Methodologies' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  All available methodologies displayed with default settings (tier mode, tooltip
                  enabled). Hover over badges to see full methodology information.
                </Text>
                <Flex gap='4' wrap='wrap' align='center'>
                  {METHODOLOGIES.map((methodology) => (
                    <MethodologyBadge key={methodology.value} methodology={methodology.value} />
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Display Modes */}
          <Card>
            <CardHeader>
              <CardTitle>Display Modes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MethodologyBadge supports two display modes: <code>tier</code> (shows short tier
                  like &quot;Basic&quot;, &quot;Tier 1&quot;) and <code>label</code> (shows full
                  methodology label).
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px 1fr 1fr' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Methodology</Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          Tier Mode
                        </Table.HeaderCell>
                        <Table.HeaderCell style={{ textAlign: 'center' }}>
                          Label Mode
                        </Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {METHODOLOGIES.map((methodology) => (
                        <Table.Row key={methodology.value}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {methodology.tier}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <Tooltip content={`Tier mode: ${methodology.tier}`}>
                              <div className='flex justify-center'>
                                <MethodologyBadge
                                  methodology={methodology.value}
                                  displayMode='tier'
                                />
                              </div>
                            </Tooltip>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            <Tooltip content={`Label mode: ${methodology.label}`}>
                              <div className='flex justify-center'>
                                <MethodologyBadge
                                  methodology={methodology.value}
                                  displayMode='label'
                                />
                              </div>
                            </Tooltip>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Tooltip Options */}
          <Card>
            <CardHeader>
              <CardTitle>Tooltip Options</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    With Tooltip (default)
                  </Text>
                  <Text size='2' color='gray' className='mb-4'>
                    By default, MethodologyBadge shows a tooltip with methodology description when
                    hovered. Set <code>showTooltip=true</code> (default) to enable.
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    {METHODOLOGIES.slice(0, 4).map((methodology) => (
                      <MethodologyBadge
                        key={methodology.value}
                        methodology={methodology.value}
                        showTooltip={true}
                      />
                    ))}
                  </Flex>
                </div>

                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    Without Tooltip
                  </Text>
                  <Text size='2' color='gray' className='mb-4'>
                    Set <code>showTooltip=false</code> to disable tooltip.
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    {METHODOLOGIES.slice(0, 4).map((methodology) => (
                      <MethodologyBadge
                        key={methodology.value}
                        methodology={methodology.value}
                        showTooltip={false}
                      />
                    ))}
                  </Flex>
                </div>

                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    Tooltip with Components
                  </Text>
                  <Text size='2' color='gray' className='mb-4'>
                    Set <code>showComponents=true</code> to display methodology components as badges
                    in the tooltip. This shows which translation steps are included in each
                    methodology.
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    {METHODOLOGIES.slice(0, 4).map((methodology) => (
                      <MethodologyBadge
                        key={methodology.value}
                        methodology={methodology.value}
                        showTooltip={true}
                        showComponents={true}
                      />
                    ))}
                  </Flex>
                  <Text size='1' color='gray' className='mt-2'>
                    Hover over badges above to see components displayed in tooltip.
                  </Text>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Custom Methodology */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Methodology</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Custom methodology allows flexible configuration of translation components. Use{' '}
                  <code>customComponents</code> prop to define which components are included and
                  their counts.
                </Text>
                <Flex direction='column' gap='4'>
                  {customExamples.map((example, index) => (
                    <div key={index}>
                      <Text size='2' weight='medium' className='mb-2'>
                        {example.label}:
                      </Text>
                      <Flex gap='4' wrap='wrap' align='center'>
                        <MethodologyBadge
                          methodology='methodology_custom'
                          customComponents={example.components}
                          showTooltip={true}
                          showComponents={true}
                        />
                      </Flex>
                    </div>
                  ))}
                </Flex>
                <Text size='1' color='gray' className='mt-2'>
                  Hover over custom badges to see their component configuration in tooltip.
                </Text>
              </Flex>
            </CardContent>
          </Card>

          {/* Size Variations */}
          <Card>
            <CardHeader>
              <CardTitle>Size Variations</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MethodologyBadge inherits size prop from StatusChip. Available sizes: xsmall,
                  small, medium, large.
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='120px repeat(4, 1fr)' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Size</Table.HeaderCell>
                        {METHODOLOGIES.slice(0, 4).map((methodology) => (
                          <Table.HeaderCell key={methodology.value} style={{ textAlign: 'center' }}>
                            {methodology.tier}
                          </Table.HeaderCell>
                        ))}
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {(['xsmall', 'small', 'medium', 'large'] as const).map((size) => (
                        <Table.Row key={size}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {size}
                            </Text>
                          </Table.Cell>
                          {METHODOLOGIES.slice(0, 4).map((methodology) => (
                            <Table.Cell
                              key={`${size}-${methodology.value}`}
                              style={{ textAlign: 'center' }}
                            >
                              <Tooltip content={`Size: ${size}, Methodology: ${methodology.tier}`}>
                                <div className='flex justify-center'>
                                  <MethodologyBadge methodology={methodology.value} size={size} />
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

          {/* Component Props Reference */}
          <Card>
            <CardHeader>
              <CardTitle>Component Props Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  MethodologyBadge extends StatusChip props and adds methodology-specific
                  configuration:
                </Text>
                <div className='overflow-x-auto'>
                  <Table.Root columns='200px 1fr' noScrollArea>
                    <Table.Header>
                      <Table.Row>
                        <Table.HeaderCell>Prop</Table.HeaderCell>
                        <Table.HeaderCell>Description</Table.HeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            methodology
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            Required. Methodology value (e.g., &quot;methodology_basic&quot;)
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            displayMode
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            &quot;tier&quot; | &quot;label&quot;. Default: &quot;tier&quot;.
                            Controls whether to show short tier or full label.
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            showTooltip
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            boolean. Default: true. Enable/disable tooltip on hover.
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            showComponents
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            boolean. Default: true. Show methodology components as badges in
                            tooltip.
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            customComponents
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            CustomMethodologyComponents. Required for custom methodology. Defines
                            component counts and flags.
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            label
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            string. Override display text. Takes priority over displayMode.
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                      <Table.Row>
                        <Table.Cell>
                          <Text size='2' weight='medium'>
                            size
                          </Text>
                        </Table.Cell>
                        <Table.Cell>
                          <Text size='2'>
                            Inherited from StatusChip. &quot;xsmall&quot; | &quot;small&quot; |
                            &quot;medium&quot; | &quot;large&quot;
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                    </Table.Body>
                  </Table.Root>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Usage Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Basic usage with tier display:
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    <MethodologyBadge methodology='methodology_basic' />
                    <MethodologyBadge methodology='methodology_tier1' />
                    <MethodologyBadge methodology='methodology_tier2' />
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Full label display:
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    <MethodologyBadge methodology='methodology_basic' displayMode='label' />
                    <MethodologyBadge methodology='methodology_tier1' displayMode='label' />
                    <MethodologyBadge methodology='methodology_tier2' displayMode='label' />
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    With components in tooltip:
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    <MethodologyBadge
                      methodology='methodology_tier3'
                      showTooltip={true}
                      showComponents={true}
                    />
                    <MethodologyBadge
                      methodology='methodology_tier4'
                      showTooltip={true}
                      showComponents={true}
                    />
                    <MethodologyBadge
                      methodology='methodology_tier5'
                      showTooltip={true}
                      showComponents={true}
                    />
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Custom methodology with components:
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    <MethodologyBadge
                      methodology='methodology_custom'
                      customComponents={{
                        forward: 2,
                        backwards: 1,
                        reconciliation: true,
                        resolution: true,
                        review: true,
                        certificate: true,
                        customSteps: '',
                      }}
                      showTooltip={true}
                      showComponents={true}
                    />
                  </Flex>
                </div>

                <div>
                  <Text size='2' weight='medium' className='mb-2'>
                    Different sizes:
                  </Text>
                  <Flex gap='4' wrap='wrap' align='center'>
                    <MethodologyBadge methodology='methodology_tier2' size='xsmall' />
                    <MethodologyBadge methodology='methodology_tier2' size='small' />
                    <MethodologyBadge methodology='methodology_tier2' size='medium' />
                    <MethodologyBadge methodology='methodology_tier2' size='large' />
                  </Flex>
                </div>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
