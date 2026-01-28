'use client';

import clsx from 'clsx';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { Flex, Text, type TextSize } from '@/components/ui';
import { formatTargetDate } from '@/utils/dateUtils';
import { getStatusConfig } from '@/utils/statusConfig';

type MilestoneLike = {
  due_date?: string;
  target_date?: string;
  status?: string;
  custom_status?: string | { label?: string };
  milestone_status?: string;
  task_id?: number;
};

export type MilestoneTimelineCellValue = {
  milestones: MilestoneLike[];
  projectId: number;
  groupId: string | number;
};

interface MilestoneTimelineCellProps {
  value?: unknown;
  className?: string;
  size?: TextSize;
}

function isMilestoneTimelineCellValue(value: unknown): value is MilestoneTimelineCellValue {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.projectId === 'number' &&
    (typeof v.groupId === 'string' || typeof v.groupId === 'number') &&
    Array.isArray(v.milestones)
  );
}

function normalizeStatusLabel(raw: string): string {
  return String(raw).toUpperCase().replace(/[_-]/g, ' ').trim();
}

function getMilestoneDateLabel(m: MilestoneLike): string {
  const dateToUse = m.due_date || m.target_date;
  const hasValidDate =
    dateToUse &&
    typeof dateToUse === 'string' &&
    dateToUse.trim() !== '' &&
    dateToUse !== 'null' &&
    dateToUse !== 'undefined';
  const targetInfo = hasValidDate ? formatTargetDate(dateToUse) : null;
  const formatted = targetInfo?.formatted;
  if (!hasValidDate || !formatted || formatted === 'Invalid date' || formatted === 'No date set') {
    return 'No date';
  }
  return formatted;
}

function MilestoneTimelineCell({ value, className, size = '2xsmall' }: MilestoneTimelineCellProps) {
  const model = isMilestoneTimelineCellValue(value) ? value : null;
  const milestones = model?.milestones ?? [];

  const computed = useMemo(() => {
    if (!model || milestones.length === 0) {
      return {
        kind: 'empty' as const,
      };
    }

    if (milestones.length === 1) {
      const milestone = milestones[0]!;
      const isDrafted = milestone.milestone_status === 'drafted';
      const isCreated = milestone.milestone_status === 'created';

      const customStatusLabel =
        typeof milestone.custom_status === 'object'
          ? milestone.custom_status?.label
          : milestone.custom_status;
      const effectiveStatus = isDrafted ? 'Drafted' : customStatusLabel || milestone.status || '';
      const statusConfig = getStatusConfig(normalizeStatusLabel(effectiveStatus));
      const StatusIcon = statusConfig.icon;

      const href =
        isCreated && milestone.task_id
          ? `/client-projects/${model.projectId}?tab=milestones&milestone=${milestone.task_id}`
          : null;

      return {
        kind: 'single' as const,
        isDrafted,
        href,
        bgColor: isDrafted ? 'var(--gray-3)' : statusConfig.bgColor,
        fgColor: isDrafted ? 'var(--gray-9)' : statusConfig.color,
        opacity: isDrafted ? 0.5 : 1,
        title: href ? 'Open milestone' : undefined,
        StatusIcon,
        dateLabel: getMilestoneDateLabel(milestone),
      };
    }

    const createdCount = milestones.filter((m) => m.milestone_status === 'created').length;
    const draftedCount = milestones.filter((m) => m.milestone_status === 'drafted').length;
    const hasCreated = createdCount > 0;

    const allStatuses = milestones.map((m) => {
      const isDrafted = m.milestone_status === 'drafted';
      const customStatusLabel =
        typeof m.custom_status === 'object' ? m.custom_status?.label : m.custom_status;
      const effectiveStatus = isDrafted ? 'Drafted' : customStatusLabel || m.status;
      return normalizeStatusLabel(String(effectiveStatus || ''));
    });

    let worstStatusConfig = getStatusConfig('DRAFTED');
    for (const status of allStatuses) {
      const config = getStatusConfig(status);
      if (config.order && (!worstStatusConfig.order || config.order > worstStatusConfig.order)) {
        worstStatusConfig = config;
      }
    }

    const dateStrings = milestones
      .map((m) => m.due_date || m.target_date)
      .filter(
        (dateStr): dateStr is string =>
          typeof dateStr === 'string' &&
          dateStr.trim() !== '' &&
          dateStr !== 'null' &&
          dateStr !== 'undefined',
      )
      .filter((dateStr) => !isNaN(new Date(dateStr).getTime()))
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    let displayDate = 'No dates';
    if (dateStrings.length > 0) {
      const first = formatTargetDate(dateStrings[0]).formatted;
      if (dateStrings.length === 1) {
        displayDate = first;
      } else {
        const last = formatTargetDate(dateStrings[dateStrings.length - 1]).formatted;
        displayDate = `${first} - ${last}`;
      }
    }

    const href = hasCreated
      ? `/client-projects/${model.projectId}?tab=milestones&group=${model.groupId}`
      : null;

    return {
      kind: 'multi' as const,
      href,
      bgColor: hasCreated ? worstStatusConfig.bgColor : 'var(--gray-3)',
      fgColor: hasCreated ? worstStatusConfig.color : 'var(--gray-9)',
      opacity: hasCreated ? 1 : 0.5,
      title: `${milestones.length} milestones (${createdCount} created, ${draftedCount} drafted)`,
      dateLabel: displayDate,
      countLabel: `(${milestones.length})`,
    };
  }, [milestones, model]);

  if (computed.kind === 'empty') {
    return (
      <Text size={size} color='gray' className={clsx(className)}>
        —
      </Text>
    );
  }

  const content =
    computed.kind === 'single' ? (
      <Flex align='center' justify='center' gap='2'>
        <computed.StatusIcon size={18} className='client-projects-timeline__milestone-icon' />
        <Text size={size} weight='medium' className='client-projects-timeline__milestone-text'>
          {computed.dateLabel}
        </Text>
      </Flex>
    ) : (
      <Flex direction='column' align='center' justify='center' gap='0'>
        <Text size={size} weight='medium' className='client-projects-timeline__milestone-text'>
          {computed.dateLabel}
        </Text>
        <Text
          size='3xsmall'
          weight='bold'
          className='client-projects-timeline__milestone-text client-projects-timeline__milestone-text--count'
        >
          {computed.countLabel}
        </Text>
      </Flex>
    );

  const box = (
    <div
      className={clsx('client-projects-timeline__milestone-cell', className)}
      style={
        {
          ['--milestone-bg' as any]: computed.bgColor,
          ['--milestone-fg' as any]: computed.fgColor,
          ['--milestone-opacity' as any]: computed.opacity,
        } as React.CSSProperties
      }
      title={computed.title}
    >
      {content}
    </div>
  );

  if (computed.href) {
    return (
      <Link href={computed.href} className='client-projects-timeline__milestone-link'>
        {box}
      </Link>
    );
  }

  return box;
}

export default MilestoneTimelineCell;
