import dayjs from 'dayjs';
import {
  IconAlertTriangle,
  IconCalendar,
  IconCalendarClock,
  IconCalendarEvent,
  IconCalendarX,
  IconClock,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import type { ChartDataItem } from '../BreakdownBar';
import {
  getStatusChartStyles,
  getStatusConfig as getStatusChipConfig,
  getStatusIconColorVar,
  getStatusIconNode,
  getStatusOrder as getStatusOrderFromChip,
} from '@/components/ui/StatusChip/config';
import { useAccentColor } from '@/hooks/useAccentColor';
import type { Project } from '@/types/AppData';

export const useProjectsDashboard = (projects: Project[]) => {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedTimeline, setSelectedTimeline] = useState<string | null>(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const router = useRouter();
  const accentColor = useAccentColor();

  // Mark as animated after initial render
  useEffect(() => {
    const timer = setTimeout(() => setHasAnimated(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Calculate status breakdown
  const statusData = useMemo((): ChartDataItem[] => {
    const statusCounts: Record<string, number> = {};

    projects.forEach((project) => {
      const status = project.customStatus?.label || project.statusLabel || project.status || 'TODO';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const totalProjects = projects.length;

    return Object.entries(statusCounts)
      .map(([status, count]) => {
        const config = getStatusChipConfig(status, 'project');
        // Get chart styles using the new function that matches Badge styling
        const chartStyles = getStatusChartStyles(status, 'project', accentColor);

        // Override fill for "In Progress" to use accent-3
        const normalizedStatus = status.toUpperCase();
        const fill = normalizedStatus === 'IN PROGRESS' ? 'var(--accent-3)' : chartStyles.fill;

        const iconNode = getStatusIconNode(status, 'project');
        const iconColor = getStatusIconColorVar(status, 'project', accentColor, 11);

        return {
          status,
          label: config.label ?? status,
          count,
          percentage: totalProjects > 0 ? (count / totalProjects) * 100 : 0,
          // Icon-only color should match StatusChip color tokens
          color: iconColor,
          faceColor: iconColor,
          iconNode: iconNode ?? React.createElement(IconAlertTriangle, { size: 14 }),
          order: getStatusOrderFromChip(status, 'project'),
          // Spread chart styles for stroke support
          fill,
          stroke: chartStyles.stroke,
          strokeWidth: chartStyles.strokeWidth,
          strokeDasharray: chartStyles.strokeDasharray,
        };
      })
      .sort((a, b) => a.order - b.order); // Sort by STATUS_CONFIG order
  }, [projects, accentColor]);

  // Calculate timeline breakdown
  const timelineData = useMemo((): ChartDataItem[] => {
    const now = dayjs();
    const timelineCounts = {
      past_due: 0,
      this_week: 0,
      next_week: 0,
      this_month: 0,
      month_plus: 0,
      no_date: 0,
    };

    // Use all projects if no status is selected, or filtered projects if status is selected
    const filteredProjects = selectedStatus
      ? projects.filter((project) => {
          const status =
            project.customStatus?.label || project.statusLabel || project.status || 'TODO';
          return status === selectedStatus;
        })
      : projects;

    filteredProjects.forEach((project) => {
      if (!project.targetDate) {
        timelineCounts.no_date++;
        return;
      }

      const targetDate = dayjs(project.targetDate);
      const daysDiff = targetDate.diff(now, 'days');

      if (daysDiff < 0) {
        timelineCounts.past_due++;
      } else if (daysDiff <= 7) {
        timelineCounts.this_week++;
      } else if (daysDiff <= 14) {
        timelineCounts.next_week++;
      } else if (daysDiff <= 30) {
        timelineCounts.this_month++;
      } else {
        timelineCounts.month_plus++;
      }
    });

    const totalProjects = filteredProjects.length;

    return [
      {
        key: 'past_due',
        label: 'Past Due',
        count: timelineCounts.past_due,
        percentage: totalProjects > 0 ? (timelineCounts.past_due / totalProjects) * 100 : 0,
        color: 'var(--crimson-11)',
        faceColor: 'var(--crimson-11)',
        iconNode: React.createElement(IconAlertTriangle, { size: 14 }),
        fill: 'var(--crimson-3)',
        stroke: 'var(--crimson-6)',
        strokeWidth: 1,
      },
      {
        key: 'this_week',
        label: 'This Week',
        count: timelineCounts.this_week,
        percentage: totalProjects > 0 ? (timelineCounts.this_week / totalProjects) * 100 : 0,
        color: 'var(--ruby-11)',
        faceColor: 'var(--ruby-11)',
        iconNode: React.createElement(IconClock, { size: 14 }),
        fill: 'var(--ruby-3)',
        stroke: 'var(--ruby-6)',
        strokeWidth: 1,
      },
      {
        key: 'next_week',
        label: 'Next Week',
        count: timelineCounts.next_week,
        percentage: totalProjects > 0 ? (timelineCounts.next_week / totalProjects) * 100 : 0,
        color: 'var(--amber-11)',
        faceColor: 'var(--amber-11)',
        iconNode: React.createElement(IconCalendarClock, { size: 14 }),
        fill: 'var(--amber-3)',
        stroke: 'var(--amber-6)',
        strokeWidth: 1,
      },
      {
        key: 'this_month',
        label: '< 1 Month',
        count: timelineCounts.this_month,
        percentage: totalProjects > 0 ? (timelineCounts.this_month / totalProjects) * 100 : 0,
        color: 'var(--blue-11)',
        faceColor: 'var(--blue-11)',
        iconNode: React.createElement(IconCalendarEvent, { size: 14 }),
        fill: 'var(--blue-3)',
        stroke: 'var(--blue-6)',
        strokeWidth: 1,
      },
      {
        key: 'month_plus',
        label: '1+ Months',
        count: timelineCounts.month_plus,
        percentage: totalProjects > 0 ? (timelineCounts.month_plus / totalProjects) * 100 : 0,
        color: 'var(--jade-11)',
        faceColor: 'var(--jade-11)',
        iconNode: React.createElement(IconCalendar, { size: 14 }),
        fill: 'var(--jade-3)',
        stroke: 'var(--jade-6)',
        strokeWidth: 1,
      },
      {
        key: 'no_date',
        label: 'No Date',
        count: timelineCounts.no_date,
        percentage: totalProjects > 0 ? (timelineCounts.no_date / totalProjects) * 100 : 0,
        color: 'var(--gray-11)',
        faceColor: 'var(--gray-11)',
        iconNode: React.createElement(IconCalendarX, { size: 14 }),
        fill: 'var(--gray-3)',
        stroke: 'var(--gray-6)',
        strokeWidth: 1,
      },
    ].filter((item) => item.count > 0); // Only show categories with projects
  }, [projects, selectedStatus]);

  // Get projects for selected filters
  const selectedProjects = useMemo(() => {
    let filtered = projects;

    // Filter by status
    if (selectedStatus) {
      filtered = filtered.filter((project) => {
        const status =
          project.customStatus?.label || project.statusLabel || project.status || 'TODO';
        return status === selectedStatus;
      });
    }

    // Filter by timeline
    if (selectedTimeline) {
      const now = dayjs();
      filtered = filtered.filter((project) => {
        if (selectedTimeline === 'no_date') {
          return !project.targetDate;
        }

        if (!project.targetDate) return false;

        const targetDate = dayjs(project.targetDate);
        const daysDiff = targetDate.diff(now, 'days');

        switch (selectedTimeline) {
          case 'past_due':
            return daysDiff < 0;
          case 'this_week':
            return daysDiff >= 0 && daysDiff <= 7;
          case 'next_week':
            return daysDiff > 7 && daysDiff <= 14;
          case 'this_month':
            return daysDiff > 14 && daysDiff <= 30;
          case 'month_plus':
            return daysDiff > 30;
          default:
            return false;
        }
      });
    }

    // Sort by updated_at descending (most recent first)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.updatedAt || 0).getTime();
      const dateB = new Date(b.updatedAt || 0).getTime();
      return dateB - dateA;
    });
  }, [projects, selectedStatus, selectedTimeline]);

  const handleStatusClick = (status: string) => {
    if (status === 'all') {
      // "All" option clicked - clear all filters
      setSelectedStatus(null);
      setSelectedTimeline(null);
    } else if (selectedStatus === status) {
      // If clicking the already selected status, show all projects
      setSelectedStatus(null);
      setSelectedTimeline(null);
    } else {
      setSelectedStatus(status);
      setSelectedTimeline(null); // Reset timeline when changing status
    }
  };

  const handleTimelineClick = (timeline: string) => {
    if (timeline === 'all') {
      // "All" option clicked - clear timeline filter
      setSelectedTimeline(null);
    } else if (selectedTimeline === timeline) {
      // If clicking the already selected timeline, show all projects for the selected status
      setSelectedTimeline(null);
    } else {
      setSelectedTimeline(timeline);
    }
  };

  const handleProjectCardClick = (projectId: string) => {
    router.push(`/projects/${projectId}`);
  };

  return {
    statusData,
    timelineData,
    selectedProjects,
    selectedStatus,
    selectedTimeline,
    hasAnimated,
    handleStatusClick,
    handleTimelineClick,
    handleProjectCardClick,
  };
};
