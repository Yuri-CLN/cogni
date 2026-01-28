'use client';

import { Flex, Tooltip } from '@radix-ui/themes';
import React from 'react';
import { BreakdownBar } from '@/components/ProjectsDashboard/BreakdownBar';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Section,
  Text,
} from '@/components/ui';
import { StatusChip } from '@/components/ui/StatusChip';
import {
  defaultStatusMapping,
  type EntityType,
  entityTypeOverrides,
  getStatusChartStyles,
  getStatusIconColorVar,
  getStatusIconNode,
  getStatusOrder,
  normalizeStatus,
} from '@/components/ui/StatusChip/config';
import { useAccentColor } from '@/hooks/useAccentColor';

const coreChartEntityTypes: EntityType[] = ['bid', 'project', 'assignment'];

function getOrderedCoreStatuses(entityType: EntityType): string[] {
  if (!coreChartEntityTypes.includes(entityType)) return [];
  const overrides = entityTypeOverrides[entityType] || {};

  // Build a unique list based on normalized keys (avoid duplicates like "ready-for-review")
  const byNormalized = new Map<string, string>();
  for (const raw of Object.keys(overrides)) {
    const normalized = normalizeStatus(raw);
    if (!normalized) continue;
    if (!byNormalized.has(normalized)) byNormalized.set(normalized, raw);
  }

  return Array.from(byNormalized.values()).sort(
    (a, b) => getStatusOrder(a, entityType) - getStatusOrder(b, entityType),
  );
}

function getUniqueOverrideStatuses(entityType: EntityType): string[] {
  const overrides = entityTypeOverrides[entityType] || {};
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of Object.keys(overrides)) {
    const normalized = normalizeStatus(raw);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(raw);
  }

  return result;
}

function StatusPreview({
  status,
  entityType,
  accentColor,
}: {
  status: string;
  entityType?: EntityType;
  accentColor: string;
}) {
  const iconNode = getStatusIconNode(status, entityType);
  const iconColor = getStatusIconColorVar(status, entityType, accentColor, 11);
  const showChart = entityType ? coreChartEntityTypes.includes(entityType) : false;
  const chartStyles = showChart ? getStatusChartStyles(status, entityType, accentColor) : null;

  return (
    <Flex align='center' gap='3'>
      <StatusChip entityType={entityType} status={status} size='large' />

      <Tooltip content='Icon-only preview (dropdown/list items)'>
        <span style={{ color: iconColor, display: 'inline-flex', alignItems: 'center' }}>
          {iconNode}
        </span>
      </Tooltip>

      {chartStyles && (
        <Tooltip content='Chart swatch (fill/stroke derived from StatusChip)'>
          <span
            style={{
              width: 16,
              height: 16,
              display: 'inline-block',
              backgroundColor: chartStyles.fill,
              border: chartStyles.stroke
                ? `${chartStyles.strokeWidth ?? 1}px ${chartStyles.strokeDasharray ? 'dashed' : 'solid'} ${chartStyles.stroke}`
                : 'none',
              borderRadius: 4,
              boxSizing: 'border-box',
            }}
          />
        </Tooltip>
      )}
    </Flex>
  );
}

function BreakdownBarPreview({
  title,
  entityType,
  accentColor,
}: {
  title: string;
  entityType: EntityType;
  accentColor: string;
}) {
  const statuses = getOrderedCoreStatuses(entityType);
  if (statuses.length === 0) return null;

  const data = statuses
    .map((status) => {
      const iconNode = getStatusIconNode(status, entityType);
      const iconColor = getStatusIconColorVar(status, entityType, accentColor, 11);
      const chartStyles = getStatusChartStyles(status, entityType, accentColor);
      return {
        status,
        label: status,
        count: 10,
        percentage: 100 / statuses.length,
        color: iconColor,
        faceColor: iconColor,
        iconNode: iconNode ?? <span />,
        order: getStatusOrder(status, entityType),
        fill: chartStyles.fill,
        stroke: chartStyles.stroke,
        strokeWidth: chartStyles.strokeWidth,
        strokeDasharray: chartStyles.strokeDasharray,
      };
    })
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  return (
    <BreakdownBar
      data={data}
      selectedItem={null}
      onItemClick={() => {}}
      title={title}
      hasAnimated={true}
    />
  );
}

function ProgressBarPreview({
  title,
  entityType,
  accentColor,
}: {
  title: string;
  entityType: EntityType;
  accentColor: string;
}) {
  const statuses = getOrderedCoreStatuses(entityType);
  if (statuses.length === 0) return null;

  const segments = statuses.map((status) => {
    const chartStyles = getStatusChartStyles(status, entityType, accentColor);
    return { status, chartStyles };
  });

  return (
    <Card>
      <CardHeader cardTitle={title} />
      <CardContent>
        <div
          style={{
            width: '100%',
            height: 12,
            display: 'flex',
            overflow: 'hidden',
            borderRadius: 8,
            background: 'var(--gray-3)',
          }}
        >
          {segments.map((seg) => (
            <div
              key={seg.status}
              style={{
                flex: `0 0 ${100 / segments.length}%`,
                backgroundColor: seg.chartStyles.fill,
              }}
              title={seg.status}
            />
          ))}
        </div>
        <Text size='1' color='gray' className='mt-2'>
          Segments use <code>getStatusChartStyles()</code> colors (same source as StatusChip).
        </Text>
      </CardContent>
    </Card>
  );
}

export default function StatusChipDemoPage() {
  const accentColor = useAccentColor();
  const allDefaultStatuses = Object.keys(defaultStatusMapping);
  const entityTypes = Object.keys(entityTypeOverrides) as EntityType[];

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              StatusChip Visual Registry
            </Heading>
            <Text size='2' color='gray'>
              Single source of truth for status visuals across the app. Each status has a chip
              (badge), an icon-only preview (dropdown/list items), and (for bid/project/assignment)
              a chart swatch derived from the same tokens.
            </Text>
          </div>

          {/* Chart previews (real components) */}
          <Card>
            <CardHeader>
              <CardTitle>Chart previews (driven by StatusChip tokens)</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <Text size='2' color='gray'>
                  These are the actual UI patterns we use in the app (dashboard breakdown bars and
                  progress segments). They should visually match the chips.
                </Text>

                <BreakdownBarPreview
                  title='Projects by Status (BreakdownBar)'
                  entityType='project'
                  accentColor={accentColor}
                />
                <BreakdownBarPreview
                  title='Bids by Status (BreakdownBar)'
                  entityType='bid'
                  accentColor={accentColor}
                />
                <BreakdownBarPreview
                  title='Assignments by Status (BreakdownBar)'
                  entityType='assignment'
                  accentColor={accentColor}
                />

                <ProgressBarPreview
                  title='Assignment status progress (Project Overview style)'
                  entityType='assignment'
                  accentColor={accentColor}
                />
              </Flex>
            </CardContent>
          </Card>

          {/* Default Status Mappings */}
          <Card>
            <CardHeader cardTitle='Default Status Mappings' />
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Base mappings used when an entity type has no override.
                </Text>
                <Flex direction='column' gap='3'>
                  {allDefaultStatuses.map((status) => (
                    <Tooltip key={`default-${status}`} content={`status: ${status}`}>
                      <div>
                        <StatusPreview status={status} accentColor={accentColor} />
                      </div>
                    </Tooltip>
                  ))}
                </Flex>
              </Flex>
            </CardContent>
          </Card>

          {/* Entity Type Overrides */}
          {entityTypes.map((entityType) => {
            const statuses = getUniqueOverrideStatuses(entityType);
            return (
              <Card key={entityType}>
                <CardHeader>
                  <CardTitle>
                    Entity Type Overrides: <code>{entityType}</code>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Flex direction='column' gap='4'>
                    <Text size='2' color='gray'>
                      Statuses mapped specifically for <code>{entityType}</code>. Icon-only preview
                      matches dropdown/list items. Chart swatches are shown only for
                      bid/project/assignment.
                    </Text>
                    <Flex direction='column' gap='3'>
                      {statuses.map((status) => (
                        <Tooltip
                          key={`${entityType}-${status}`}
                          content={`entityType: ${entityType} | status: ${status}`}
                        >
                          <div>
                            <StatusPreview
                              status={status}
                              entityType={entityType}
                              accentColor={accentColor}
                            />
                          </div>
                        </Tooltip>
                      ))}
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>
            );
          })}

          {/* Fallback for Unknown Statuses */}
          <Card>
            <CardHeader>
              <CardTitle>Fallback for Unknown Statuses</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  When a status is not found in the mapping, StatusChip displays a distinct fallback
                  style. This makes it clear that the status needs to be configured.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <StatusChip status='unknown_status_1' />
                  <StatusChip status='UNKNOWN_STATUS_2' />
                  <StatusChip entityType='bid' status='NOT_MAPPED_STATUS' />
                  <StatusChip status='some_random_status' size='large' />
                </Flex>
                <Text size='1' color='gray' className='mt-2'>
                  All unknown statuses use the question mark icon and &quot;(needs mapping)&quot;
                  label.
                </Text>
              </Flex>
            </CardContent>
          </Card>

          {/* Status Styling Principles */}
          <Card>
            <CardHeader>
              <CardTitle>Status Styling Principles</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='6'>
                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    Color - Type of Status
                  </Text>
                  <Text size='2' color='gray' className='mb-4'>
                    Color represents the semantic meaning of the status:
                  </Text>
                  <Flex direction='column' gap='3'>
                    <Flex gap='3' align='center'>
                      <StatusChip status='error' variant='surface' />
                      <Text size='2'>
                        <strong>error / destructive</strong> - errors, critical or blocking states
                      </Text>
                    </Flex>
                    <Flex gap='3' align='center'>
                      <StatusChip status='success' variant='surface' />
                      <Text size='2'>
                        <strong>success</strong> - successful completion, positive outcomes
                      </Text>
                    </Flex>
                    <Flex gap='3' align='center'>
                      <StatusChip status='warning' variant='surface' />
                      <Text size='2'>
                        <strong>warning</strong> - warnings, needs attention
                      </Text>
                    </Flex>
                    <Flex gap='3' align='center'>
                      <StatusChip status='info' variant='surface' />
                      <Text size='2'>
                        <strong>info</strong> - informational or neutral states
                      </Text>
                    </Flex>
                    <Flex gap='3' align='center'>
                      <StatusChip status='default' variant='surface' />
                      <Text size='2'>
                        <strong>default / gray</strong> - standard or unspecified states
                      </Text>
                    </Flex>
                  </Flex>
                </div>

                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    Variant (Border) - Completion Level
                  </Text>
                  <Text size='2' color='gray' className='mb-4'>
                    Variant reflects completion level. Progression from start to completion:
                  </Text>
                  <Flex direction='column' gap='4'>
                    <div>
                      <Flex gap='3' align='center' className='mb-2'>
                        <StatusChip status='pending' color='info' variant='dashed' />
                        <Text size='2' weight='medium'>
                          1. dashed - Start of a process
                        </Text>
                      </Flex>
                      <Text size='1' color='gray' className='ml-8'>
                        Dashed border indicates an early stage.
                      </Text>
                    </div>
                    <div>
                      <Flex gap='3' align='center' className='mb-2'>
                        <StatusChip status='processing' color='info' variant='soft' />
                        <Text size='2' weight='medium'>
                          2. soft - In progress
                        </Text>
                      </Flex>
                      <Text size='1' color='gray' className='ml-8'>
                        Soft background suggests active execution.
                      </Text>
                    </div>
                    <div>
                      <Flex gap='3' align='center' className='mb-2'>
                        <StatusChip status='completed' color='success' variant='surface' />
                        <Text size='2' weight='medium'>
                          3. surface - Near completion
                        </Text>
                      </Flex>
                      <Text size='1' color='gray' className='ml-8'>
                        Surface with a light border suggests final stage.
                      </Text>
                    </div>
                    <div>
                      <Flex gap='3' align='center' className='mb-2'>
                        <StatusChip status='approved' color='success' variant='solid' />
                        <Text size='2' weight='medium'>
                          4. solid / outlined - Completed state
                        </Text>
                      </Flex>
                      <Text size='1' color='gray' className='ml-8'>
                        Fully completed status: solid for emphasis, outlined for a crisp final
                        state.
                      </Text>
                    </div>
                  </Flex>
                </div>

                <div>
                  <Text size='3' weight='bold' className='mb-3'>
                    Examples of Progression
                  </Text>
                  <Flex direction='column' gap='3'>
                    <div>
                      <Text size='2' weight='medium' className='mb-2'>
                        Success progression:
                      </Text>
                      <Flex gap='2' wrap='wrap' align='center'>
                        <StatusChip status='pending' color='success' variant='dashed' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='processing' color='success' variant='soft' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='completed' color='success' variant='surface' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='approved' color='success' variant='solid' />
                      </Flex>
                    </div>
                    <div>
                      <Text size='2' weight='medium' className='mb-2'>
                        Error progression:
                      </Text>
                      <Flex gap='2' wrap='wrap' align='center'>
                        <StatusChip status='pending' color='error' variant='dashed' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='processing' color='error' variant='soft' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='failed' color='error' variant='surface' />
                        <Text size='1' color='gray'>
                          →
                        </Text>
                        <StatusChip status='cancelled' color='error' variant='solid' />
                      </Flex>
                    </div>
                  </Flex>
                </div>
              </Flex>
            </CardContent>
          </Card>

          {/* Override Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Override Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Text size='2' color='gray'>
                  Examples of overriding mapped values with explicit props. Explicit props have the
                  highest priority and override both entity-specific overrides and default mappings.
                </Text>
                <Flex gap='4' wrap='wrap'>
                  <StatusChip
                    entityType='bid'
                    status='PENDING'
                    color='primary'
                    label='Custom Color'
                  />
                  <StatusChip
                    entityType='bid'
                    status='NEW'
                    variant='outlined'
                    label='Custom Variant'
                  />
                  <StatusChip status='completed' size='large' label='Custom Size' />
                  <StatusChip
                    status='pending'
                    color='success'
                    variant='solid'
                    label='Fully Overridden'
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
