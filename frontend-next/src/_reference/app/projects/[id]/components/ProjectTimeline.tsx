'use client';

import { IconChartBar, IconChevronDown, IconChevronRight, IconClock } from '@tabler/icons-react';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AssignmentDetailsModal } from '@/components/Features';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import {
  AssignmentTypeBadge,
  Avatar,
  Card,
  CardContent,
  CardHeader,
  EmptyContent,
  FileFormatIcon,
  LocaleTag,
  MilestoneDetailsModal,
  SegmentedControl,
  StatusChip,
  Tooltip,
} from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { useAppSelector } from '@/store/hooks';
import { selectIsSidebarOpen } from '@/store/selectors/sidebarSelectors';
import type { Assignment, GroupedCommunications, Project } from '@/types/AppData';
import type { TMilestone, TMilestoneGroup } from '@/types/bidTypes';
import { formatTargetDate } from '@/utils/dateUtils';
import { isZendeskLocaleId, mapLocaleIdToCodeSync } from '@/utils/localeUtils';
import { truncateFilename } from '@/utils/stringUtils';
import { useAccentColor } from '@/hooks/useAccentColor';
import { getStatusChartStyles, getStatusIconColorVar } from '@/components/ui/StatusChip/config';

// Gantt Chart Component
interface GanttChartProps {
  assignments: Assignment[];
  project: Project; // Project data to access target languages
  onAssignmentClick: (assignment: Assignment) => void;
  onMilestoneClick: (milestone: TMilestone) => void;
  getMilestoneGroupName: (milestone: TMilestone) => string;
}

const GanttChart: React.FC<GanttChartProps> = ({
  assignments,
  project,
  onAssignmentClick,
  onMilestoneClick,
  getMilestoneGroupName: getGroupName,
}) => {
  const { nLocales } = useAppData();
  const accentColor = useAccentColor();

  // State for tracking collapsed files/languages
  const [collapsedFiles, setCollapsedFiles] = useState<Set<string>>(new Set());
  const [collapsedLanguages, setCollapsedLanguages] = useState<Set<string>>(new Set());

  // Group assignments by file and then by project target language
  const groupedAssignments = useMemo(() => {
    const groups: Record<string, Record<string, Assignment[]>> = {};

    // Get project target languages
    const projectTargetLanguages = project?.translate || [];

    assignments.forEach((assignment) => {
      const fileName = assignment.inbound_file?.file_name || 'Unknown File';

      // Extract source and target locale codes
      const getLocaleCode = (
        locale: string | { code: string; name?: string } | undefined,
      ): string => {
        if (!locale) return '';
        if (typeof locale === 'string') return locale;
        if (typeof locale === 'object' && 'code' in locale) return locale.code;
        return '';
      };

      const sourceLocale = getLocaleCode(assignment.source_locale);
      const targetLocale = getLocaleCode(assignment.target_locale);

      // Find which project target language this assignment belongs to
      // Assignment belongs to a language if either source or target matches
      let assignedLanguage = 'Common';

      for (const projectLang of projectTargetLanguages) {
        if (sourceLocale === projectLang || targetLocale === projectLang) {
          assignedLanguage = projectLang;
          break;
        }
      }

      if (!groups[fileName]) {
        groups[fileName] = {};
      }
      if (!groups[fileName][assignedLanguage]) {
        groups[fileName][assignedLanguage] = [];
      }
      groups[fileName][assignedLanguage].push(assignment);
    });

    return groups;
  }, [assignments, project]);

  // Calculate date range
  const dateRange = useMemo(() => {
    const allDates: Date[] = [];

    // Add assignment dates
    if (assignments.length > 0) {
      const assignmentDates = assignments
        .map((a) => {
          const created = new Date(a.created_at);
          const target = a.target_date
            ? new Date(a.target_date)
            : new Date(created.getTime() + 3 * 24 * 60 * 60 * 1000); // +3 days default
          return [created, target];
        })
        .flat();
      allDates.push(...assignmentDates);
    }

    // Add milestone dates
    if (project?.parameters?.timeline?.milestones) {
      const milestoneDates = (project.parameters.timeline.milestones as TMilestone[])
        .map((milestone: TMilestone) => {
          const milestoneDateString = milestone.due_date;
          if (milestoneDateString) {
            const milestoneDate = new Date(milestoneDateString);
            if (!isNaN(milestoneDate.getTime())) {
              return milestoneDate;
            }
          }
          return null;
        })
        .filter((date): date is Date => date !== null);
      allDates.push(...milestoneDates);
    }

    if (allDates.length === 0) return { start: new Date(), end: new Date() };

    const start = new Date(Math.min(...allDates.map((d) => d.getTime())));
    const end = new Date(Math.max(...allDates.map((d) => d.getTime())));

    return { start, end };
  }, [assignments, project?.parameters?.timeline?.milestones]);

  const dayMs = 1000 * 60 * 60 * 24;
  const dayRangeStart = useMemo(() => {
    return new Date(
      dateRange.start.getFullYear(),
      dateRange.start.getMonth(),
      dateRange.start.getDate(),
    );
  }, [dateRange.start]);

  const dayRangeEndExclusive = useMemo(() => {
    return new Date(
      dateRange.end.getFullYear(),
      dateRange.end.getMonth(),
      dateRange.end.getDate() + 1,
    );
  }, [dateRange.end]);

  // Calculate today position - using exact time to show current moment
  const todayPosition = useMemo(() => {
    const now = new Date();
    const totalDays = Math.max(
      1,
      Math.ceil((dayRangeEndExclusive.getTime() - dayRangeStart.getTime()) / dayMs),
    );

    // Calculate exact elapsed time from day boundary, so noon is mid-day
    const elapsedDays = (now.getTime() - dayRangeStart.getTime()) / dayMs;
    const position = (elapsedDays / totalDays) * 100;

    // Only show if today is within the date range
    if (position < 0 || position > 100) return null;
    return Math.max(2, Math.min(98, position));
  }, [dayRangeEndExclusive, dayRangeStart, dayMs]);

  // Get full language name from locale code
  const getLanguageName = (localeCode: string): string => {
    if (localeCode === 'Common') return 'Common';

    // Try to find in nLocales
    interface LocaleItem {
      code?: string | { code?: string };
      value?: string;
      label?: string;
    }

    const locale = nLocales?.find((l: LocaleItem) => {
      const codeValue =
        typeof l.code === 'string'
          ? l.code
          : typeof l.code === 'object' && l.code?.code
            ? l.code.code
            : undefined;
      if (typeof codeValue === 'string' && codeValue === localeCode) return true;
      return typeof l.value === 'string' && l.value === localeCode;
    }) as LocaleItem | undefined;

    if (locale && typeof locale.label === 'string') return locale.label;

    // Fallback to formatted code
    return localeCode.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // Helper functions for collapse functionality
  const toggleFileCollapse = (fileName: string) => {
    setCollapsedFiles((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(fileName)) {
        newSet.delete(fileName);
      } else {
        newSet.add(fileName);
      }
      return newSet;
    });
  };

  const toggleLanguageCollapse = (fileName: string, languageCode: string) => {
    const key = `${fileName}-${languageCode}`;
    setCollapsedLanguages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  // Get milestones for a specific file and language
  const getMilestonesForFileAndLanguage = (fileName: string, localeCode: string): TMilestone[] => {
    if (!project?.parameters?.timeline?.milestones) {
      return [];
    }

    // Find the project file UUID that matches the fileName
    const projectFile = project.parameters.files_to_translate?.find(
      (file) => file.file_name === fileName || ('filename' in file && file.filename === fileName),
    );

    if (!projectFile) {
      return [];
    }

    const filteredMilestones = (project.parameters.timeline.milestones as TMilestone[]).filter(
      (milestone: TMilestone) => {
        // Check if milestone files array contains the project file UUID
        const fileMatch =
          milestone.files &&
          milestone.files.includes(projectFile.file_uuid || String(projectFile.id));

        // Check if milestone languages array contains the locale code
        const languageMatch = milestone.languages && milestone.languages.includes(localeCode);

        return fileMatch && languageMatch;
      },
    );

    return filteredMilestones;
  };

  // Get assignment type display name
  const getAssignmentTypeName = (assignment: Assignment): string => {
    const assignmentType = assignment.assignment_type;
    if (!assignmentType) return 'Unknown';

    // Handle object format {value: "assignment_translation", name: "Translation"}
    if (
      typeof assignmentType === 'object' &&
      assignmentType !== null &&
      'name' in assignmentType &&
      typeof assignmentType.name === 'string'
    ) {
      return assignmentType.name;
    }

    // Handle string format "assignment_translation"
    if (typeof assignmentType === 'string') {
      return assignmentType
        .replace('assignment_', '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
    }

    // Handle primitive types
    if (typeof assignmentType === 'number' || typeof assignmentType === 'boolean') {
      const typeString = String(assignmentType);
      return typeString
        .replace('assignment_', '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
    }

    // For any other object type, return Unknown to avoid [object Object] stringification
    return 'Unknown';
  };

  // Get resource name
  const getResourceName = (assignment: Assignment): string => {
    if (assignment.resource_user?.name) {
      return assignment.resource_user.name;
    }
    if (assignment.assignee?.name) {
      return assignment.assignee.name;
    }
    return '';
  };

  // Calculate position and width for assignment bars
  const getAssignmentBarStyle = (assignment: Assignment) => {
    const start = new Date(assignment.created_at);
    const hasTargetDate = !!assignment.target_date;
    const end = assignment.target_date
      ? new Date(assignment.target_date)
      : new Date(start.getTime() + 3 * 24 * 60 * 60 * 1000);

    const totalDays = Math.ceil(
      (dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24),
    );
    const startOffset = Math.ceil(
      (start.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24),
    );
    const duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    const leftPercent = (startOffset / totalDays) * 100;
    const widthPercent = (duration / totalDays) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${widthPercent}%`,
      minWidth: '20px', // Ensure minimum visibility
      hasTargetDate, // Add flag to indicate if assignment has target date
    };
  };

  // Generate date headers
  const generateDateHeaders = () => {
    const totalDays = Math.max(
      1,
      Math.ceil((dayRangeEndExclusive.getTime() - dayRangeStart.getTime()) / dayMs),
    );
    const step = Math.max(1, Math.floor(totalDays / 10)); // Show max 10 date markers

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))`,
          height: '100%',
          width: '100%',
        }}
      >
        {Array.from({ length: totalDays }).map((_, i) => {
          const date = new Date(dayRangeStart.getTime() + i * dayMs);
          const showLabel = i % step === 0;

          return (
            <div
              key={i}
              style={{
                position: 'relative',
                height: '100%',
                borderLeft: '1px solid var(--gray-6)',
              }}
            >
              {showLabel && (
                <div
                  style={{
                    position: 'absolute',
                    paddingLeft: '8px',
                    top: 0,
                    width: '100%',
                    height: '100%',
                    fontSize: '0.75rem',
                    color: 'var(--gray-9)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '400px',
        position: 'relative',
      }}
    >
      {/* Date Headers */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '40px',
          backgroundColor: 'var(--gray-2)',
          borderBottom: '2px solid var(--gray-6)',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '200px', // Space for row labels
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
          }}
        >
          {generateDateHeaders()}
          {/* Today marker */}
          {todayPosition !== null && (
            <div
              style={{
                position: 'absolute',
                height: '40px',
                width: '2px',
                backgroundColor: '#f59e0b',
                top: '0',
                left: `${todayPosition}%`,
                transform: 'translateX(-50%)',
                zIndex: 15,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-22px',
                  fontSize: '0.75rem',
                  color: '#ffffff',
                  transform: 'translateX(-50%)',
                  whiteSpace: 'nowrap',
                  fontWeight: '600',
                  backgroundColor: '#f59e0b',
                  borderRadius: '6px',
                  padding: '2px 6px',
                }}
              >
                Today
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gantt Rows */}
      <div
        style={{
          position: 'relative',
          minHeight: '300px',
        }}
      >
        {/* Today marker vertical line through all rows */}
        {todayPosition !== null && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '200px',
              width: 'calc(100% - 200px)',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 2,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: `${todayPosition}%`,
                width: '2px',
                height: '100%',
                backgroundColor: '#f59e0b',
                transform: 'translateX(-50%)',
              }}
            />
          </div>
        )}
        {Object.entries(groupedAssignments).map(([fileName, languageGroups]) => (
          <div key={fileName}>
            {/* File Header */}
            <div
              style={{
                backgroundColor: 'var(--gray-3)',
                padding: '8px 16px',
                fontWeight: '600',
                color: 'var(--gray-12)',
                borderBottom: '1px solid var(--gray-6)',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
              onClick={() => toggleFileCollapse(fileName)}
            >
              {collapsedFiles.has(fileName) ? (
                <IconChevronRight size={16} />
              ) : (
                <IconChevronDown size={16} />
              )}
              <FileFormatIcon
                format={getFileInfoFromExtension(fileName.split('.').pop() || '')?.format}
                color={getFileInfoFromExtension(fileName.split('.').pop() || '')?.color}
                icon={getFileInfoFromExtension(fileName.split('.').pop() || '')?.icon}
                size='2xsmall'
              />
              {fileName}
              {collapsedFiles.has(fileName) && (
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-9)',
                    fontWeight: 'normal',
                    marginLeft: 'auto',
                  }}
                >
                  {Object.values(languageGroups).flat().length} assignments
                </span>
              )}
            </div>

            {/* Language Rows */}
            {!collapsedFiles.has(fileName) &&
              Object.entries(languageGroups).map(([localeCode, languageAssignments], langIndex) => {
                // Calculate dynamic row height based on number of assignments and milestones
                const baseHeight = 28; // Base height for language label
                const assignmentHeight = 20; // Actual assignment bar height
                const assignmentMargin = 2; // Subtle margin between assignments
                const topPadding = 8; // Top padding for language labels

                // Calculate exact height accounting for all spacing
                const totalAssignmentHeight =
                  languageAssignments.length > 0
                    ? languageAssignments.length * assignmentHeight +
                      (languageAssignments.length - 1) * assignmentMargin
                    : 0;

                // Total height = top padding + base height + assignments (milestones are in same row, no extra height needed)
                // If collapsed, only show the language label height
                const calculatedHeight = collapsedLanguages.has(`${fileName}-${localeCode}`)
                  ? topPadding + baseHeight
                  : topPadding + baseHeight + totalAssignmentHeight;

                return (
                  <div
                    key={`${fileName}-${localeCode}`}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start', // Back to flex-start to prevent floating
                      height: `${calculatedHeight}px`, // Exact height, no minimum
                      borderBottom: '1px solid var(--gray-4)', // Keep horizontal lines between languages
                      backgroundColor: langIndex % 2 === 0 ? 'var(--background)' : 'var(--gray-1)',
                      minWidth: '100%',
                    }}
                  >
                    {/* Language Label */}
                    <div
                      style={{
                        width: '200px',
                        minWidth: '200px',
                        maxWidth: '200px',
                        flex: '0 0 200px',
                        padding: '8px 16px',
                        fontSize: '0.875rem',
                        color: 'var(--gray-11)',
                        fontWeight: '500',
                        borderRight: '1px solid var(--gray-6)', // Add border to make width visible
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: 'inherit',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                        position: 'relative',
                        zIndex: 2,
                      }}
                      onClick={() => toggleLanguageCollapse(fileName, localeCode)}
                    >
                      {collapsedLanguages.has(`${fileName}-${localeCode}`) ? (
                        <IconChevronRight size={14} style={{ marginRight: '4px' }} />
                      ) : (
                        <IconChevronDown size={14} style={{ marginRight: '4px' }} />
                      )}
                      <span>{getLanguageName(localeCode)}</span>
                    </div>

                    {/* Collapsed State - Show line for grouped assignments */}
                    {collapsedLanguages.has(`${fileName}-${localeCode}`) && (
                      <div
                        style={{
                          position: 'relative',
                          height: `${calculatedHeight}px`,
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          flex: 1,
                          minWidth: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {(() => {
                          if (languageAssignments.length === 0) return null;

                          // Calculate the overall date range for all assignments in this language group
                          const dates = languageAssignments
                            .map((a) => {
                              const created = new Date(a.created_at);
                              const target = a.target_date
                                ? new Date(a.target_date)
                                : new Date(created.getTime() + 3 * 24 * 60 * 60 * 1000);
                              return [created, target];
                            })
                            .flat();

                          const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
                          const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));

                          // Calculate position and width based on timeline scale (same method as individual assignment bars)
                          const totalDays = Math.ceil(
                            (dateRange.end.getTime() - dateRange.start.getTime()) /
                              (1000 * 60 * 60 * 24),
                          );
                          const startOffsetDays = Math.ceil(
                            (minDate.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24),
                          );
                          const durationDays = Math.ceil(
                            (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24),
                          );

                          const leftPercent = (startOffsetDays / totalDays) * 100;
                          const widthPercent = (durationDays / totalDays) * 100;
                          const width = Math.max(widthPercent, 2); // Minimum 2% width

                          // Get the most common status color for the line
                          const statusCounts: Record<string, number> = {};
                          languageAssignments.forEach((a) => {
                            const status =
                              typeof a.custom_status === 'string' ? a.custom_status : 'No Status';
                            statusCounts[status] = (statusCounts[status] || 0) + 1;
                          });
                          const mostCommonStatus = Object.keys(statusCounts).reduce((a, b) =>
                            statusCounts[a] > statusCounts[b] ? a : b,
                          );
                          void mostCommonStatus;

                          return (
                            <div
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: `${leftPercent}%`,
                                width: `${width}%`,
                                height: '20px',
                                backgroundColor: 'var(--gray-9)', // Secondary dark
                                border: `1px solid var(--gray-10)`, // Secondary dark border
                                borderRadius: '4px',
                                transform: 'translateY(-50%)',
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0 6px',
                                fontSize: '0.75rem',
                                color: 'var(--gray-1)', // Light text for dark background
                                fontWeight: '500',
                                cursor: 'pointer',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                zIndex: 1,
                              }}
                              title={`${languageAssignments.length} assignments: ${minDate.toLocaleDateString()} - ${maxDate.toLocaleDateString()}`}
                            >
                              {languageAssignments.length} assignments
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Assignment Bars */}
                    {!collapsedLanguages.has(`${fileName}-${localeCode}`) && (
                      <div
                        style={{
                          flex: 1,
                          position: 'relative',
                          height: `${calculatedHeight}px`,
                          padding: '0',
                          minWidth: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {languageAssignments.map((assignment, assignmentIndex) => {
                          const barStyle = getAssignmentBarStyle(assignment);
                          const status =
                            typeof assignment.custom_status === 'string'
                              ? assignment.custom_status
                              : assignment.custom_status_label || assignment.status || 'No Status';
                          const chartStyles = getStatusChartStyles(
                            status,
                            'assignment',
                            accentColor,
                          );
                          const textColor = getStatusIconColorVar(
                            status,
                            'assignment',
                            accentColor,
                            11,
                          );
                          const assignmentTypeName = getAssignmentTypeName(assignment);
                          const resourceName = getResourceName(assignment);

                          return (
                            <div
                              key={assignment.id}
                              style={{
                                position: 'absolute',
                                top: `${assignmentIndex * (20 + 2) + 8}px`, // Add top padding
                                height: '20px', // Increased height
                                left: barStyle.left,
                                width: barStyle.width,
                                minWidth: barStyle.minWidth,
                                borderRadius: '4px', // Consistent rounded corners for all assignments
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0 6px',
                                fontSize: '0.75rem',
                                color: textColor,
                                fontWeight: '500',
                                cursor: 'pointer',
                                zIndex: 1,
                                // Add fuzzy right edge for assignments without target date
                                ...(barStyle.hasTargetDate
                                  ? {
                                      backgroundColor: chartStyles.fill,
                                      border: chartStyles.stroke
                                        ? `${chartStyles.strokeWidth ?? 1}px ${
                                            chartStyles.strokeDasharray ? 'dashed' : 'solid'
                                          } ${chartStyles.stroke}`
                                        : 'none',
                                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                    }
                                  : {
                                      backgroundColor: chartStyles.fill,
                                      border: chartStyles.stroke
                                        ? `${chartStyles.strokeWidth ?? 1}px ${
                                            chartStyles.strokeDasharray ? 'dashed' : 'solid'
                                          } ${chartStyles.stroke}`
                                        : 'none',
                                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                      mask: `linear-gradient(90deg, black 0%, black 50%, transparent 100%)`,
                                      WebkitMask: `linear-gradient(90deg, black 0%, black 50%, transparent 100%)`,
                                    }),
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                console.log('Assignment clicked:', assignment.id);
                                onAssignmentClick(assignment);
                              }}
                              title={`#${assignment.id} - ${assignmentTypeName}${resourceName ? ` (${resourceName})` : ''}`}
                            >
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <span style={{ fontWeight: '600' }}>#{assignment.id}</span>
                                <span>{assignmentTypeName}</span>
                                {resourceName && (
                                  <span
                                    style={{
                                      fontSize: '0.7rem',
                                      opacity: 0.9,
                                      fontStyle: 'italic',
                                    }}
                                  >
                                    ({resourceName})
                                  </span>
                                )}
                              </span>
                            </div>
                          );
                        })}

                        {/* Milestones */}
                        {(() => {
                          const milestones = getMilestonesForFileAndLanguage(fileName, localeCode);

                          return milestones
                            .map((milestone: TMilestone, milestoneIndex: number) => {
                              // Debug milestone structure
                              console.log('🔍 Milestone structure:', milestone);
                              console.log('🔍 Group lookup result:', getGroupName(milestone));

                              // Validate and parse milestone date
                              const milestoneDateString = milestone.due_date;
                              if (!milestoneDateString) {
                                return null;
                              }

                              const milestoneDate = new Date(milestoneDateString);
                              if (isNaN(milestoneDate.getTime())) {
                                return null;
                              }

                              const totalDays = Math.ceil(
                                (dateRange.end.getTime() - dateRange.start.getTime()) /
                                  (1000 * 60 * 60 * 24),
                              );
                              const milestoneOffset = Math.ceil(
                                (milestoneDate.getTime() - dateRange.start.getTime()) /
                                  (1000 * 60 * 60 * 24),
                              );
                              const leftPercent = (milestoneOffset / totalDays) * 100;

                              return (
                                <div key={`milestone-${milestone.id || milestoneIndex}`}>
                                  {/* Diamond marker */}
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: `${languageAssignments.length * (20 + 2) + 8}px`, // Same row for all milestones
                                      left: `${leftPercent}%`,
                                      width: '10px',
                                      height: '10px',
                                      backgroundColor: 'var(--gray-10)',
                                      transform: 'translateX(-50%) rotate(45deg)',
                                      zIndex: 3,
                                      boxShadow: '0 0 2px rgba(0,0,0,0.3)',
                                      cursor: 'pointer',
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      console.log('Milestone clicked:', milestone.id);
                                      onMilestoneClick(milestone);
                                    }}
                                    title={`${getGroupName(milestone)}: ${milestone.name || 'Untitled'} - ${milestoneDate.toLocaleDateString()}`}
                                  />
                                  {/* Dashed vertical line */}
                                  <div
                                    style={{
                                      position: 'absolute',
                                      top: '0',
                                      left: `${leftPercent}%`,
                                      width: '3px', // Much broader line
                                      height: `${languageAssignments.length * (20 + 2) + 8}px`, // End exactly at marker
                                      borderLeft: '3px dashed var(--gray-10)',
                                      transform: 'translateX(-50%)',
                                      zIndex: 1,
                                      opacity: 0.7,
                                    }}
                                  />
                                </div>
                              );
                            })
                            .filter(Boolean);
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
};

interface ProjectTimelineProps {
  assignments: Assignment[];
  communications: GroupedCommunications | null;
  project: Project; // Project data to access target languages
  projectId: string;
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void;
}

export const ProjectTimeline: React.FC<ProjectTimelineProps> = ({
  assignments,
  communications: _communications, // eslint-disable-line @typescript-eslint/no-unused-vars
  project,
  projectId,
  onAssignmentUpdate,
}) => {
  console.log('ProjectTimeline: Received assignments:', assignments.length);
  console.log('ProjectTimeline: Sample assignment resource_user:', assignments[0]?.resource_user);
  console.log('ProjectTimeline: Project object:', project);
  console.log('ProjectTimeline: Project parameters:', project?.parameters);
  console.log('ProjectTimeline: Project timeline:', project?.parameters?.timeline);
  console.log('ProjectTimeline: Project milestones:', project?.parameters?.timeline?.milestones);
  console.log(
    'ProjectTimeline: Project milestone groups:',
    project?.parameters?.timeline?.milestone_groups,
  );
  const { nLocales } = useAppData();
  const isSidebarOpen = useAppSelector(selectIsSidebarOpen);
  const accentColor = useAccentColor();
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<TMilestone | null>(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [timelineView, setTimelineView] = useState<'timeline' | 'gantt'>('gantt');

  // Get milestone group name by looking up the milestone in milestone groups
  const getMilestoneGroupName = (milestone: TMilestone): string => {
    if (!project?.parameters?.timeline?.milestone_groups) {
      return 'Milestone Group';
    }

    // Find the milestone group that contains this milestone
    const milestoneGroup = (project.parameters.timeline.milestone_groups as TMilestoneGroup[]).find(
      (group: TMilestoneGroup) =>
        group.milestoneIds &&
        group.milestoneIds.includes(milestone.milestone_id || milestone.id || ''),
    );

    return milestoneGroup?.name || 'Milestone Group';
  };

  // Refs for measuring precise positions - per language section
  const containerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const markerRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // State for line coordinates per language
  const [linesByLanguage, setLinesByLanguage] = useState<
    Record<string, { id: number; x1: number; y1: number; x2: number; y2: number }[]>
  >({});

  // Get file name from inbound_file (new API response)
  const getFileName = (assignment: Assignment): string | null => {
    return assignment.inbound_file?.file_name || null;
  };

  // Timeline calculations
  const { startDate, endDate, now, groupedByLanguage } = useMemo(() => {
    const now = new Date();
    const assignmentDates = assignments
      .map((a) =>
        a.target_date
          ? new Date(a.target_date)
          : new Date(new Date(a.created_at).getTime() + 3 * 24 * 60 * 60 * 1000),
      )
      .filter(Boolean);

    if (assignmentDates.length === 0) {
      return {
        startDate: now,
        endDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        now,
        groupedByLanguage: {},
      };
    }

    const minDate = new Date(Math.min(...assignmentDates.map((d) => d.getTime())));
    const maxDate = new Date(Math.max(...assignmentDates.map((d) => d.getTime())));

    // Add padding
    const padding = Math.max(
      (maxDate.getTime() - minDate.getTime()) * 0.1,
      7 * 24 * 60 * 60 * 1000,
    );
    const startDate = new Date(Math.min(minDate.getTime() - padding, now.getTime() - padding));
    const endDate = new Date(maxDate.getTime() + padding);

    // Group by language
    const grouped = assignments.reduce(
      (groups, assignment) => {
        // Handle both string and object formats for target_locale
        const locale = assignment.target_locale
          ? typeof assignment.target_locale === 'string'
            ? assignment.target_locale
            : assignment.target_locale.code
          : 'unknown';
        if (!groups[locale]) {
          groups[locale] = [];
        }
        groups[locale].push(assignment);
        return groups;
      },
      {} as Record<string, Assignment[]>,
    );

    return { startDate, endDate, now, groupedByLanguage: grouped };
  }, [assignments]);

  // Calculate line coordinates for a specific language section
  const recalcLinesForLanguage = useCallback(
    (localeKey: string, languageAssignments: Assignment[]) => {
      const container = containerRefs.current[localeKey];
      if (!container) return [];

      const containerBB = container.getBoundingClientRect();
      const newLines: { id: number; x1: number; y1: number; x2: number; y2: number }[] = [];

      languageAssignments.forEach((assignment) => {
        const marker = markerRefs.current[assignment.id];
        const card = cardRefs.current[assignment.id];

        if (marker && card) {
          const markerBB = marker.getBoundingClientRect();
          const cardBB = card.getBoundingClientRect();

          newLines.push({
            id: assignment.id,
            // Center of the marker circle
            x1: markerBB.left + markerBB.width / 2 - containerBB.left,
            y1: markerBB.top + markerBB.height / 2 - containerBB.top,
            // Center of the card's top border
            x2: cardBB.left + cardBB.width / 2 - containerBB.left,
            y2: cardBB.top - containerBB.top,
          });
        }
      });

      return newLines;
    },
    [],
  );

  // Calculate all lines for all languages
  const recalcAllLines = useCallback(() => {
    // Add a small delay to ensure DOM elements are fully rendered
    setTimeout(() => {
      const newLinesByLanguage: Record<
        string,
        { id: number; x1: number; y1: number; x2: number; y2: number }[]
      > = {};

      Object.entries(groupedByLanguage).forEach(([localeKey, languageAssignments]) => {
        newLinesByLanguage[localeKey] = recalcLinesForLanguage(localeKey, languageAssignments);
      });

      setLinesByLanguage(newLinesByLanguage);
    }, 50); // Small delay to ensure DOM is ready
  }, [groupedByLanguage, recalcLinesForLanguage]);

  // Recalculate on mount, resize, and scroll
  useLayoutEffect(() => {
    recalcAllLines();
    window.addEventListener('resize', recalcAllLines);

    // Add scroll listeners to all scroll containers (the ones with horizontal scroll)
    const scrollListeners: (() => void)[] = [];
    Object.values(scrollContainerRefs.current).forEach((scrollContainer) => {
      if (scrollContainer) {
        const listener = () => recalcAllLines();
        scrollContainer.addEventListener('scroll', listener, { passive: true });
        scrollListeners.push(() => scrollContainer.removeEventListener('scroll', listener));
      }
    });

    return () => {
      window.removeEventListener('resize', recalcAllLines);
      scrollListeners.forEach((cleanup) => cleanup());
    };
  }, [recalcAllLines, timelineView]);

  const getTimelinePosition = (date: Date, start: Date, end: Date): number => {
    const total = end.getTime() - start.getTime();
    const elapsed = date.getTime() - start.getTime();
    return Math.max(0, Math.min(100, (elapsed / total) * 100));
  };

  if (assignments.length === 0) {
    return (
      <Card>
        <EmptyContent
          withIconBox
          icon={<IconClock />}
          title='No Timeline Data'
          description='Create assignments with target dates to see the timeline'
        />
      </Card>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        overflowX: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* View Selector */}
      <Card isPanel disablePadding>
        <CardHeader
          size='none'
          cardTitle='Timeline'
          description='View the timeline of assignments in a project'
          style={{ marginBottom: 'var(--space-4)' }}
          endSlot={
            <SegmentedControl
              items={[
                { value: 'gantt', label: 'Gantt Chart', icon: <IconChartBar size={18} /> },
                { value: 'timeline', label: 'Timeline', icon: <IconClock size={18} /> },
              ]}
              value={timelineView}
              onValueChange={(value) => setTimelineView(value as 'timeline' | 'gantt')}
              size='medium'
              variant='surface'
            />
          }
        />
      </Card>

      {/* Timeline View */}
      {timelineView === 'timeline' && (
        <>
          <CardContent
            style={{
              width: '100%',
              padding: 'var(--space-6) 0',
              boxSizing: 'border-box',
            }}
          >
            {Object.entries(groupedByLanguage).map(([localeKey, languageAssignments]) => {
              // Get locale display name
              const localeCode = isZendeskLocaleId(localeKey)
                ? mapLocaleIdToCodeSync(localeKey)
                : localeKey;

              interface LocaleItem {
                value?: string | number;
                code?: string | { code?: string };
                id?: string | number;
                label?: string;
                customFields?: { code?: string };
              }

              const locale = (nLocales as LocaleItem[] | undefined)?.find((l: LocaleItem) => {
                if (typeof l.value === 'string' && l.value === localeKey) return true;
                const codeValue =
                  typeof l.code === 'string'
                    ? l.code
                    : typeof l.code === 'object' && l.code?.code
                      ? l.code.code
                      : undefined;
                if (typeof codeValue === 'string' && codeValue === localeCode) return true;
                if (typeof l.id === 'string' && l.id === localeKey) return true;
                if (
                  l.customFields &&
                  typeof l.customFields.code === 'string' &&
                  l.customFields.code === localeCode
                )
                  return true;
                return false;
              });

              const localeDisplayName =
                (locale && typeof locale.label === 'string' ? locale.label : null) ||
                (locale && typeof locale.value === 'string' ? locale.value : null) ||
                localeCode;

              return (
                <div
                  key={localeKey}
                  ref={(el) => {
                    containerRefs.current[localeKey] = el;
                  }}
                  style={{
                    marginBottom: '48px',
                    width: isSidebarOpen ? 'calc(100vw - 450px)' : 'calc(100vw - 180px)',
                    maxWidth: isSidebarOpen ? 'calc(100vw - 450px)' : 'calc(100vw - 180px)',
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                    position: 'relative',
                  }}
                >
                  <h3
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: '600',
                      color: 'var(--gray-12)',
                      marginBottom: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      maxWidth: '100%',
                      overflow: 'hidden',
                    }}
                  >
                    <LocaleTag localeCode={localeCode} size='small' />
                    {localeDisplayName} ({languageAssignments.length} assignment
                    {languageAssignments.length !== 1 ? 's' : ''})
                  </h3>

                  {/* Fixed Timeline Track */}
                  <div
                    style={{
                      position: 'relative',
                      height: '32px',
                      marginBottom: '24px',
                      width: '100%',
                      overflow: 'hidden',
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* Timeline base line */}
                    <div
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '2px',
                        backgroundColor: 'var(--gray-6)',
                        top: '16px',
                      }}
                    />

                    {/* Today marker */}
                    <div
                      style={{
                        position: 'absolute',
                        height: '32px',
                        width: '2px',
                        backgroundColor: '#f59e0b',
                        top: '0',
                        left: `${Math.max(2, Math.min(98, getTimelinePosition(now, startDate, endDate)))}%`,
                        transform: 'translateX(-50%)',
                        zIndex: 10,
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: '36px',
                          fontSize: '0.75rem',
                          color: '#f59e0b',
                          transform: 'translateX(-50%)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Today
                      </div>
                    </div>

                    {/* Assignment markers */}
                    {languageAssignments.map((assignment) => {
                      // Use target_date if available, otherwise use created_at + 3 days
                      const assignmentDate = assignment.target_date
                        ? new Date(assignment.target_date)
                        : new Date(
                            new Date(assignment.created_at).getTime() + 3 * 24 * 60 * 60 * 1000,
                          );
                      const position = Math.max(
                        2,
                        Math.min(98, getTimelinePosition(assignmentDate, startDate, endDate)),
                      );
                      const status = assignment.custom_status_label || assignment.status || '';
                      const chartStyles = getStatusChartStyles(status, 'assignment', accentColor);

                      return (
                        <div
                          key={assignment.id}
                          ref={(el) => {
                            markerRefs.current[assignment.id] = el;
                          }}
                          style={{
                            position: 'absolute',
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            backgroundColor: chartStyles.fill,
                            border: chartStyles.stroke
                              ? `${chartStyles.strokeWidth ?? 2}px ${
                                  chartStyles.strokeDasharray ? 'dashed' : 'solid'
                                } ${chartStyles.stroke}`
                              : 'none',
                            top: '8px',
                            left: `${position}%`,
                            transform: 'translateX(-50%)',
                            cursor: 'pointer',
                            zIndex: 5,
                          }}
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setShowAssignmentModal(true);
                          }}
                          title={`Assignment #${assignment.id} - ${status}`}
                        />
                      );
                    })}
                  </div>

                  {/* Scrollable Assignment Cards Container */}
                  <div
                    ref={(el) => {
                      scrollContainerRefs.current[localeKey] = el;
                    }}
                    className='timeline-scroll-container'
                    style={{
                      width: '100%',
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      paddingBottom: '16px',
                      paddingTop: '16px',
                      boxSizing: 'border-box',
                      // Custom scrollbar styling for Firefox
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'var(--gray-6) var(--gray-2)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        gap: '16px',
                        width: 'max-content',
                      }}
                    >
                      {languageAssignments.map((assignment) => {
                        const fileName = getFileName(assignment);
                        const isOverdue =
                          assignment.target_date &&
                          new Date(assignment.target_date) < now &&
                          assignment.status !== 'closed' &&
                          assignment.status !== 'solved';

                        return (
                          <Card
                            key={assignment.id}
                            ref={(el) => {
                              cardRefs.current[assignment.id] = el;
                            }}
                            variant='surface'
                            color={isOverdue ? 'error' : 'default'}
                            style={{
                              flexShrink: 0,
                              width: '200px',
                              cursor: 'pointer',
                              padding: '16px',
                            }}
                            onClick={() => {
                              setSelectedAssignment(assignment);
                              setShowAssignmentModal(true);
                            }}
                          >
                            {/* Assignment ID and Status */}
                            <div
                              style={{
                                fontSize: '0.875rem',
                                fontWeight: '600',
                                color: 'var(--gray-12)',
                                marginBottom: '8px',
                              }}
                            >
                              Assignment #{assignment.id}
                            </div>

                            {/* Due Date */}
                            {assignment.target_date && (
                              <div
                                style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--gray-10)',
                                  marginBottom: '8px',
                                }}
                              >
                                Due: {formatTargetDate(assignment.target_date).formatted}
                              </div>
                            )}

                            {/* File Name */}
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--gray-9)',
                                marginBottom: '8px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              title={fileName || undefined}
                            >
                              {fileName ? truncateFilename(fileName) : 'No file'}
                            </div>

                            {/* Assignment Type */}
                            <div
                              style={{
                                marginBottom: '8px',
                              }}
                            >
                              <AssignmentTypeBadge
                                assignmentType={assignment.assignment_type}
                                size='small'
                              />
                            </div>

                            {/* Resource */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '8px',
                              }}
                            >
                              {assignment.resource_user ? (
                                <Tooltip
                                  content={`${assignment.resource_user.name}${assignment.resource_user.email ? ` (${assignment.resource_user.email})` : ''}`}
                                >
                                  <div>
                                    <Avatar
                                      src={assignment.resource_user.photo_url}
                                      fallback={
                                        assignment.resource_user.name?.[0]?.toUpperCase() || 'R'
                                      }
                                      size='xsmall'
                                    />
                                  </div>
                                </Tooltip>
                              ) : (
                                <span
                                  style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--gray-9)',
                                    fontStyle: 'italic',
                                  }}
                                >
                                  —
                                </span>
                              )}
                            </div>

                            {/* Status Badge */}
                            <StatusChip
                              entityType='assignment'
                              status={
                                (typeof assignment.custom_status === 'string'
                                  ? assignment.custom_status
                                  : typeof assignment.custom_status === 'object' &&
                                      assignment.custom_status !== null
                                    ? ((
                                        assignment.custom_status as {
                                          label?: string;
                                          name?: string;
                                        }
                                      ).label ??
                                      (
                                        assignment.custom_status as {
                                          label?: string;
                                          name?: string;
                                        }
                                      ).name ??
                                      '')
                                    : '') ||
                                (typeof assignment.custom_status_label === 'string'
                                  ? assignment.custom_status_label
                                  : typeof assignment.custom_status_label === 'object' &&
                                      assignment.custom_status_label !== null
                                    ? ((
                                        assignment.custom_status_label as {
                                          label?: string;
                                          name?: string;
                                        }
                                      ).label ??
                                      (
                                        assignment.custom_status_label as {
                                          label?: string;
                                          name?: string;
                                        }
                                      ).name ??
                                      '')
                                    : '') ||
                                assignment.status ||
                                ''
                              }
                              size='small'
                            />
                          </Card>
                        );
                      })}
                    </div>
                  </div>

                  {/* Connecting Lines */}
                  <svg
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                      zIndex: 1,
                    }}
                  >
                    {(linesByLanguage[localeKey] || []).map((line) => (
                      <line
                        key={line.id}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke='var(--gray-6)'
                        strokeWidth='1'
                        strokeDasharray='2,2'
                      />
                    ))}
                  </svg>
                </div>
              );
            })}
          </CardContent>
        </>
      )}

      {/* Gantt Chart View */}
      {timelineView === 'gantt' && (
        <>
          <style>{`
            .gantt-scroll-container::-webkit-scrollbar {
              width: 8px;
            }
            .gantt-scroll-container::-webkit-scrollbar-track {
              background: var(--gray-2);
              border-radius: 4px;
            }
            .gantt-scroll-container::-webkit-scrollbar-thumb {
              background: var(--gray-6);
              border-radius: 4px;
            }
            .gantt-scroll-container::-webkit-scrollbar-thumb:hover {
              background: var(--gray-8);
            }
          `}</style>
          <div
            className='gantt-scroll-container'
            style={{
              width: '100%',
              // maxHeight: '70vh',
              overflowY: 'auto',
              backgroundColor: 'var(--background)',
              borderRadius: '8px',
              border: '1px solid var(--gray-6)',
              // Custom scrollbar styling for Firefox
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--gray-6) var(--gray-2)',
              marginTop: '12px',
            }}
          >
            <GanttChart
              assignments={assignments}
              project={project}
              onAssignmentClick={(assignment) => {
                setSelectedAssignment(assignment);
                setShowAssignmentModal(true);
              }}
              onMilestoneClick={(milestone) => {
                setSelectedMilestone(milestone);
                setShowMilestoneModal(true);
              }}
              getMilestoneGroupName={getMilestoneGroupName}
            />
          </div>
        </>
      )}

      {/* Assignment Details Modal */}
      {selectedAssignment && (
        <AssignmentDetailsModal
          assignment={selectedAssignment}
          isOpen={showAssignmentModal}
          onClose={() => {
            setShowAssignmentModal(false);
            setSelectedAssignment(null);
          }}
          projectId={projectId}
          onAssignmentUpdate={(updatedAssignment) => {
            console.log('ProjectTimeline: Assignment updated, calling parent callback');
            setShowAssignmentModal(false);
            setSelectedAssignment(null);
            // Call parent callback to refresh assignments from cache
            if (onAssignmentUpdate) {
              console.log('ProjectTimeline: Calling onAssignmentUpdate callback');
              onAssignmentUpdate(updatedAssignment);
            } else {
              console.log('ProjectTimeline: No onAssignmentUpdate callback provided');
            }
          }}
        />
      )}

      {/* Milestone Details Modal */}
      {selectedMilestone && (
        <MilestoneDetailsModal
          isOpen={showMilestoneModal}
          onClose={() => {
            setShowMilestoneModal(false);
            setSelectedMilestone(null);
          }}
          milestone={selectedMilestone}
          projectId={projectId}
          projectAssignments={assignments}
          onMilestoneUpdate={() => {
            // Optional: Add milestone update callback if needed
            console.log('Milestone updated');
          }}
        />
      )}
    </div>
  );
};
