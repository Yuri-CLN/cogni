'use client';

import type {
  CustomCell,
  CustomRenderer,
  GridCell,
  GridColumn,
  GridMouseEventArgs,
  Item,
} from '@glideapps/glide-data-grid';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { IconChartBar, IconSearch, IconTable } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { LANGUAGES } from '@/config/common';
import type { Project } from '@/types/AppData';
import { formatRelativeTime, formatTargetDate } from '@/utils/dateUtils';
import { getStatusConfig } from '@/utils/statusConfig';
import { calculateTotalWordCount, formatWordCountCompact } from '@/utils/wordCountUtils';
import '@glideapps/glide-data-grid/dist/index.css';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

// Define custom cell type for language tags
interface LanguageTagsCell extends CustomCell {
  kind: GridCellKind.Custom;
  data: {
    kind: 'language-tags';
    languages: Array<{ code: string; name: string }>;
  };
  copyData: string;
  readonly: boolean;
}

// Define custom cell type for status badge
interface StatusBadgeCell extends CustomCell {
  kind: GridCellKind.Custom;
  data: {
    kind: 'status-badge';
    label: string;
    bgColor: string;
    textColor: string;
    iconName: string;
  };
  copyData: string;
  readonly: boolean;
}

// `LANGUAGES` is an object literal without an index signature, so use a safe map view.
const LANGUAGE_MAP: Record<string, string> = LANGUAGES as Record<string, string>;

function getLanguageDisplayName(code: string): string {
  const baseCode = code.split('-')[0];
  const langName = LANGUAGE_MAP[baseCode];
  if (langName) {
    return code.includes('-') ? `${langName} (${code})` : langName;
  }
  return code;
}

function isLanguageTagsCell(cell: CustomCell): cell is LanguageTagsCell {
  const data = (cell as unknown as { data?: unknown }).data;
  return isRecord(data) && data.kind === 'language-tags' && Array.isArray(data.languages);
}

function isStatusBadgeCell(cell: CustomCell): cell is StatusBadgeCell {
  const data = (cell as unknown as { data?: unknown }).data;
  return isRecord(data) && data.kind === 'status-badge';
}

// Helper function to convert LAB color to RGB hex
const labToRgb = (labString: string): string => {
  // Parse LAB values - format: "lab(L% a b)"
  const match = labString.match(/lab\(([\d.]+)%?\s+([-\d.]+)\s+([-\d.]+)\)/);
  if (!match) return labString;

  const L = parseFloat(match[1]);
  const a = parseFloat(match[2]);
  const b = parseFloat(match[3]);

  // LAB to XYZ conversion
  let y = (L + 16) / 116;
  let x = a / 500 + y;
  let z = y - b / 200;

  x = 0.95047 * (x * x * x > 0.008856 ? x * x * x : (x - 16 / 116) / 7.787);
  y = 1.0 * (y * y * y > 0.008856 ? y * y * y : (y - 16 / 116) / 7.787);
  z = 1.08883 * (z * z * z > 0.008856 ? z * z * z : (z - 16 / 116) / 7.787);

  // XYZ to RGB
  let r = x * 3.2406 + y * -1.5372 + z * -0.4986;
  let g = x * -0.9689 + y * 1.8758 + z * 0.0415;
  let bl = x * 0.0557 + y * -0.204 + z * 1.057;

  r = r > 0.0031308 ? 1.055 * Math.pow(r, 1 / 2.4) - 0.055 : 12.92 * r;
  g = g > 0.0031308 ? 1.055 * Math.pow(g, 1 / 2.4) - 0.055 : 12.92 * g;
  bl = bl > 0.0031308 ? 1.055 * Math.pow(bl, 1 / 2.4) - 0.055 : 12.92 * bl;

  // Clamp and convert to 0-255
  r = Math.max(0, Math.min(1, r)) * 255;
  g = Math.max(0, Math.min(1, g)) * 255;
  bl = Math.max(0, Math.min(1, bl)) * 255;

  // Convert to hex
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
};

// Helper function to convert CSS variable to actual color
const getCSSVariableValue = (variable: string): string => {
  if (typeof window === 'undefined') return '#ffffff';
  if (!variable.startsWith('var(')) return variable;

  const varName = variable.match(/var\((--[^)]+)\)/)?.[1];
  if (!varName) return variable;

  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();

  // If empty, return sensible defaults based on variable name
  if (!value) {
    console.warn(`CSS variable ${varName} not found, using default`);
    // Light theme defaults
    if (varName.includes('gray-1')) return '#ffffff';
    if (varName.includes('gray-2')) return '#fafafa';
    if (varName.includes('gray-3')) return '#f5f5f5';
    if (varName.includes('gray-4')) return '#e5e5e5';
    if (varName.includes('gray-5')) return '#d4d4d4';
    if (varName.includes('gray-6')) return '#a3a3a3';
    if (varName.includes('gray-9')) return '#525252';
    if (varName.includes('gray-10')) return '#404040';
    if (varName.includes('gray-11')) return '#262626';
    if (varName.includes('gray-12')) return '#171717';
    if (varName.includes('accent')) return '#3b82f6';
    return '#ffffff';
  }

  // Convert LAB colors to RGB hex
  if (value.startsWith('lab(')) {
    return labToRgb(value);
  }

  return value;
};

// Helper function to draw different icon shapes based on icon name
const drawStatusIcon = (
  ctx: CanvasRenderingContext2D,
  iconName: string,
  x: number,
  y: number,
  size: number,
  color: string,
) => {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  switch (iconName) {
    case 'CircleDashed': // Draft, Open
      // Draw dashed circle
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;

    case 'Play': // In Progress
      // Draw triangle (play icon)
      ctx.beginPath();
      ctx.moveTo(x - size / 3, y - size / 2);
      ctx.lineTo(x + size / 2, y);
      ctx.lineTo(x - size / 3, y + size / 2);
      ctx.closePath();
      ctx.fill();
      break;

    case 'CheckCircle': // Completed, Done
      // Draw circle with checkmark
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      // Draw checkmark
      ctx.beginPath();
      ctx.moveTo(x - size / 4, y);
      ctx.lineTo(x - size / 8, y + size / 4);
      ctx.lineTo(x + size / 3, y - size / 4);
      ctx.stroke();
      break;

    case 'Archive': // Closed
      // Draw box
      ctx.strokeRect(x - size / 2, y - size / 2, size, size);
      break;

    case 'AlertCircle': // New, Ready for Review
      // Draw circle with exclamation
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      // Draw exclamation mark
      ctx.fillRect(x - 0.5, y - size / 4, 1, size / 3);
      ctx.fillRect(x - 0.5, y + size / 4, 1, 1);
      break;

    case 'Send': // Submitted
      // Draw paper plane / send icon
      ctx.beginPath();
      // Triangle body
      ctx.moveTo(x - size / 2, y - size / 3);
      ctx.lineTo(x + size / 2, y);
      ctx.lineTo(x - size / 2, y + size / 3);
      ctx.lineTo(x - size / 4, y);
      ctx.closePath();
      ctx.fill();
      break;

    case 'Pause': // On Hold
      // Draw pause bars
      ctx.fillRect(x - size / 3, y - size / 2, size / 4, size);
      ctx.fillRect(x + size / 12, y - size / 2, size / 4, size);
      break;

    case 'Users': // Recruiting Freelancer
      // Draw two circles (people)
      ctx.beginPath();
      ctx.arc(x - size / 4, y, size / 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + size / 4, y, size / 3, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 'Clock': // Awaiting
      // Draw clock
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      // Draw clock hands
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - size / 3);
      ctx.moveTo(x, y);
      ctx.lineTo(x + size / 4, y);
      ctx.stroke();
      break;

    case 'Loader2': // Pending
      // Draw loading spinner (partial circle)
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 1.5);
      ctx.stroke();
      break;

    case 'CircleX': // Cancelled
      // Draw circle with X
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      // Draw X
      ctx.beginPath();
      ctx.moveTo(x - size / 4, y - size / 4);
      ctx.lineTo(x + size / 4, y + size / 4);
      ctx.moveTo(x + size / 4, y - size / 4);
      ctx.lineTo(x - size / 4, y + size / 4);
      ctx.stroke();
      break;

    case 'CircleStop': // Blocked
      // Draw circle with square inside
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(x - size / 4, y - size / 4, size / 2, size / 2);
      break;

    default:
      // Default: filled circle
      ctx.beginPath();
      ctx.arc(x, y, size / 3, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
};

// Custom renderer for language tags
const createLanguageTagsRenderer = (_themeKey: number): CustomRenderer<LanguageTagsCell> => ({
  kind: GridCellKind.Custom,
  isMatch: (cell: CustomCell): cell is LanguageTagsCell => isLanguageTagsCell(cell),
  draw: (args, cell) => {
    const { ctx, rect, theme, hoverAmount: _hoverAmount } = args;
    const { languages } = cell.data;

    if (languages.length === 0) {
      return true;
    }

    ctx.save();

    const padding = 8;
    const tagHeight = 22;
    const tagPadding = 6;
    const tagMargin = 4;
    const tagRadius = 4;
    const y = rect.y + (rect.height - tagHeight) / 2;

    // Get actual colors from CSS variables (fresh on each draw)
    const bgColor = getCSSVariableValue('var(--gray-3)');
    const textColor = getCSSVariableValue('var(--gray-12)');
    const borderColor = getCSSVariableValue('var(--gray-6)');

    ctx.font = `400 11px ${theme.fontFamily}`;

    let x = rect.x + padding;
    const maxWidth = rect.width - padding * 2;
    let drawnCount = 0;

    // Draw up to 3 tags, then show "+N more"
    for (let i = 0; i < Math.min(3, languages.length); i++) {
      const lang = languages[i];
      const text = lang.code;
      const textWidth = ctx.measureText(text).width;
      const tagWidth = textWidth + tagPadding * 2;

      // Check if we have room for this tag
      if (x + tagWidth > rect.x + maxWidth) {
        break;
      }

      // Draw tag background with border
      ctx.beginPath();
      ctx.roundRect(x, y, tagWidth, tagHeight, tagRadius);
      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw text
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x + tagWidth / 2, y + tagHeight / 2);

      x += tagWidth + tagMargin;
      drawnCount++;
    }

    // Show "+N more" if there are remaining languages
    if (languages.length > drawnCount) {
      const moreText = `+${languages.length - drawnCount}`;
      const moreWidth = ctx.measureText(moreText).width + tagPadding * 2;

      if (x + moreWidth <= rect.x + maxWidth) {
        ctx.fillStyle = getCSSVariableValue('var(--gray-11)');
        ctx.textAlign = 'left';
        ctx.fillText(moreText, x, y + tagHeight / 2);
      }
    }

    ctx.restore();

    return true;
  },
  provideEditor: () => undefined,
  onPaste: () => undefined,
});

// Custom renderer for status badge
const createStatusBadgeRenderer = (_themeKey: number): CustomRenderer<StatusBadgeCell> => ({
  kind: GridCellKind.Custom,
  isMatch: (cell: CustomCell): cell is StatusBadgeCell => isStatusBadgeCell(cell),
  draw: (args, cell) => {
    const { ctx, rect, theme } = args;
    const { label, bgColor, textColor, iconName } = cell.data;

    // Get actual colors from CSS variables (fresh on each draw)
    const actualBgColor = getCSSVariableValue(bgColor);
    const actualTextColor = getCSSVariableValue(textColor);

    // Draw rounded rectangle badge
    const padding = 8;
    const iconSize = 12;
    const iconPadding = 6;
    const height = 24;
    const radius = 12;
    const x = rect.x + padding;
    const y = rect.y + (rect.height - height) / 2;

    ctx.save();

    // Measure text to determine badge width
    ctx.font = `500 12px ${theme.fontFamily}`;
    const textWidth = ctx.measureText(label).width;
    const badgeWidth = textWidth + padding * 2 + iconSize + iconPadding;

    // Draw rounded rectangle background
    ctx.beginPath();
    ctx.roundRect(x, y, badgeWidth, height, radius);
    ctx.fillStyle = actualBgColor;
    ctx.fill();

    // Draw icon based on status
    const iconX = x + padding + iconSize / 2;
    const iconY = y + height / 2;
    drawStatusIcon(ctx, iconName, iconX, iconY, iconSize, actualTextColor);

    // Draw text
    ctx.fillStyle = actualTextColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + padding + iconSize + iconPadding, y + height / 2);

    ctx.restore();

    return true;
  },
  provideEditor: () => undefined,
});

interface ProjectsTableGridProps {
  projects: Project[];
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  viewMode?: 'table' | 'dashboard';
  onViewModeChange?: (mode: 'table' | 'dashboard') => void;
  showOnlyControls?: boolean;
}

const ProjectsTableGrid = ({
  projects,
  searchQuery = '',
  onSearchChange,
  viewMode = 'table',
  onViewModeChange,
  showOnlyControls = false,
}: ProjectsTableGridProps) => {
  const router = useRouter();
  const [themeKey, setThemeKey] = useState(0);
  const [columnSizes, setColumnSizes] = useState<{ [key: string]: number }>({});
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<string>('');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Track if component is mounted (for portal)
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Force theme update when CSS variables change
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setThemeKey((prev) => prev + 1);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  // Define columns
  const columns: GridColumn[] = useMemo(
    () => [
      {
        title: 'ID',
        id: 'id',
        width: columnSizes['id'] || 80,
      },
      {
        title: 'Project',
        id: 'project',
        width: columnSizes['project'] || 300,
      },
      {
        title: 'Status',
        id: 'status',
        width: columnSizes['status'] || 140,
      },
      {
        title: 'Words',
        id: 'words',
        width: columnSizes['words'] || 100,
      },
      {
        title: 'Last Modified',
        id: 'lastModified',
        width: columnSizes['lastModified'] || 140,
      },
      {
        title: 'Target Date',
        id: 'targetDate',
        width: columnSizes['targetDate'] || 140,
      },
      {
        title: 'Languages',
        id: 'languages',
        width: columnSizes['languages'] || 200,
      },
    ],
    [columnSizes],
  );

  // Filter projects based on status and language filters
  const filteredProjects = useMemo(() => {
    let filtered = projects;

    if (statusFilter) {
      filtered = filtered.filter((project) => {
        const statusLabel =
          project.statusLabel || project.customStatus?.label || project.status || 'TODO';
        return statusLabel === statusFilter;
      });
    }

    if (languageFilter) {
      filtered = filtered.filter((project) => {
        const languages = project.translate || [];
        return languages.includes(languageFilter);
      });
    }

    return filtered;
  }, [projects, statusFilter, languageFilter]);

  // Get unique statuses from projects
  const uniqueStatuses = useMemo(() => {
    const statuses = new Set<string>();
    projects.forEach((project) => {
      const statusLabel =
        project.statusLabel || project.customStatus?.label || project.status || 'TODO';
      statuses.add(statusLabel);
    });
    return Array.from(statuses).sort();
  }, [projects]);

  // Get unique languages from projects
  const uniqueLanguages = useMemo(() => {
    const languages = new Set<string>();
    projects.forEach((project) => {
      (project.translate || []).forEach((lang) => languages.add(lang));
    });
    return Array.from(languages).sort();
  }, [projects]);

  // Get cell content
  const getCellContent = useCallback(
    (cell: Item): GridCell => {
      const [col, row] = cell;
      const project = filteredProjects[row];

      if (!project) {
        return {
          kind: GridCellKind.Text,
          data: '',
          displayData: '',
          allowOverlay: false,
        };
      }

      const column = columns[col];

      if (!column) {
        return {
          kind: GridCellKind.Text,
          data: '',
          displayData: '',
          allowOverlay: false,
        };
      }

      switch (column.id) {
        case 'id': {
          const projectId = project.id || '';
          return {
            kind: GridCellKind.Text,
            data: `${projectId}`,
            displayData: `${projectId}`,
            allowOverlay: false,
          } as GridCell;
        }

        case 'status': {
          const statusLabel =
            project.statusLabel || project.customStatus?.label || project.status || 'TODO';
          const statusConfig = getStatusConfig(statusLabel);

          const cell: StatusBadgeCell = {
            kind: GridCellKind.Custom,
            data: {
              kind: 'status-badge',
              label: statusConfig.label,
              bgColor: statusConfig.bgColor,
              textColor: statusConfig.color,
              iconName: statusConfig.iconName,
            },
            allowOverlay: false,
            copyData: statusConfig.label,
            readonly: true,
          };
          return cell;
        }

        case 'project': {
          const name = project.name || 'Untitled Project';
          const description = project.description || '';
          const cell: GridCell = {
            kind: GridCellKind.Text,
            data: name,
            displayData: description ? `${name}\n${description}` : name,
            allowOverlay: false,
          };
          return cell;
        }

        case 'words': {
          const wordCount = calculateTotalWordCount(project);
          const displayText = wordCount > 0 ? formatWordCountCompact(wordCount) : '0';
          return {
            kind: GridCellKind.Text,
            data: displayText,
            displayData: displayText,
            allowOverlay: false,
          };
        }

        case 'lastModified': {
          const lastModified = project.updatedAt || project.lastChange;
          return {
            kind: GridCellKind.Text,
            data: lastModified || '',
            displayData: lastModified ? formatRelativeTime(lastModified) : 'Unknown',
            allowOverlay: false,
          };
        }

        case 'targetDate': {
          const targetInfo = formatTargetDate(project.targetDate || '');
          return {
            kind: GridCellKind.Text,
            data: project.targetDate || '',
            displayData: targetInfo.formatted,
            allowOverlay: false,
            themeOverride: targetInfo.isOverdue
              ? { textDark: 'var(--red-11)' }
              : targetInfo.isToday
                ? { textDark: 'var(--orange-11)' }
                : targetInfo.isSoon
                  ? { textDark: 'var(--amber-11)' }
                  : undefined,
          };
        }

        case 'languages': {
          const languageCodes = project.translate || [];

          const languages = languageCodes.map((code) => ({
            code,
            name: getLanguageDisplayName(code),
          }));

          // Create tooltip text with all language names
          // const tooltipText = languages.map(l => `${l.code}: ${l.name}`).join('\n');

          const cell: LanguageTagsCell = {
            kind: GridCellKind.Custom,
            data: {
              kind: 'language-tags',
              languages,
            },
            allowOverlay: true,
            copyData: languages.map((l) => `${l.code}: ${l.name}`).join(', '),
            readonly: true,
          };
          return cell;
        }

        default:
          return {
            kind: GridCellKind.Text,
            data: '',
            displayData: '',
            allowOverlay: false,
          };
      }
    },
    [filteredProjects, columns],
  );

  // Handle cell click - navigate to project
  const onCellClicked = useCallback(
    (cell: Item) => {
      const [, row] = cell;
      const project = filteredProjects[row];
      if (project) {
        router.push(`/projects/${project.id}`);
      }
    },
    [filteredProjects, router],
  );

  // Handle column resize
  const onColumnResize = useCallback((column: GridColumn, newSize: number) => {
    setColumnSizes((prev) => ({
      ...prev,
      [column.id as string]: newSize,
    }));
  }, []);

  // Handle item hover for tooltips - now using manual tooltip overlay
  const [tooltipInfo, setTooltipInfo] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);

  const onItemHovered = useCallback(
    (args: GridMouseEventArgs) => {
      if (!args.kind || args.kind === 'out-of-bounds') {
        setTooltipInfo(null);
        return;
      }

      const [col, row] = args.location;
      const column = columns[col];

      // Show tooltip for language cells
      if (column?.id === 'languages') {
        const project = filteredProjects[row];

        if (project && project.translate && project.translate.length > 0) {
          const languageCodes = project.translate;
          const languages = languageCodes.map((code) => ({
            code,
            name: getLanguageDisplayName(code),
          }));

          const tooltipText = languages.map((l) => `${l.code}: ${l.name}`).join('\n');

          setTooltipInfo({
            text: tooltipText,
            x: args.bounds.x,
            y: args.bounds.y + args.bounds.height + 4,
          });
          return;
        }
      }

      setTooltipInfo(null);
    },
    [filteredProjects, columns],
  );

  // Theme computed from CSS variables (updates when theme changes)
  const gridTheme = useMemo(() => {
    // Force recompute when themeKey changes (CSS variables may change with theme)
    void themeKey;
    const theme = {
      accentColor: getCSSVariableValue('var(--accent-9)'),
      accentLight: getCSSVariableValue('var(--accent-3)'),
      textDark: getCSSVariableValue('var(--gray-12)'),
      textLight: getCSSVariableValue('var(--gray-11)'),
      textMedium: getCSSVariableValue('var(--gray-10)'),
      textHeader: getCSSVariableValue('var(--gray-12)'),
      bgIconHeader: getCSSVariableValue('var(--gray-9)'),
      fgIconHeader: getCSSVariableValue('var(--gray-1)'),
      bgCell: getCSSVariableValue('var(--gray-1)'),
      bgCellMedium: getCSSVariableValue('var(--gray-2)'),
      bgHeader: getCSSVariableValue('var(--gray-3)'),
      bgHeaderHasFocus: getCSSVariableValue('var(--gray-4)'),
      bgHeaderHovered: getCSSVariableValue('var(--gray-4)'),
      borderColor: 'transparent', // Remove vertical borders
      horizontalBorderColor: getCSSVariableValue('var(--gray-5)'),
      fontFamily: 'Inter, system-ui, sans-serif',
    };
    return theme;
  }, [themeKey]);

  // Custom renderer that updates with theme
  const languageTagsRenderer = useMemo(() => createLanguageTagsRenderer(themeKey), [themeKey]);
  const statusBadgeRenderer = useMemo(() => createStatusBadgeRenderer(themeKey), [themeKey]);

  if (projects.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-11)' }}>
        No projects to display
      </div>
    );
  }

  return (
    <>
      {/* Custom tooltip for language cells - rendered via portal */}
      {isMounted && tooltipInfo && <LanguageTooltip info={tooltipInfo} />}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        /* Custom scrollbar styles for glide-data-grid */
        .dvn-scroller::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        .dvn-scroller::-webkit-scrollbar-track {
          background: var(--gray-3);
          border-radius: 3px;
        }
        
        .dvn-scroller::-webkit-scrollbar-thumb {
          background: var(--gray-8);
          border-radius: 3px;
        }
        
        .dvn-scroller::-webkit-scrollbar-thumb:hover {
          background: var(--gray-9);
        }
        
        .dvn-scroller::-webkit-scrollbar-corner {
          background: var(--gray-3);
        }
        
        .filter-dropdown {
          position: absolute;
          background: var(--gray-1);
          border: 1px solid var(--gray-6);
          border-radius: var(--radius);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 8px;
          z-index: 10000;
          max-height: 300px;
          overflow-y: auto;
          min-width: 200px;
        }
        
        .filter-dropdown::-webkit-scrollbar {
          width: 6px;
        }
        
        .filter-dropdown::-webkit-scrollbar-track {
          background: var(--gray-3);
          border-radius: 3px;
        }
        
        .filter-dropdown::-webkit-scrollbar-thumb {
          background: var(--gray-8);
          border-radius: 3px;
        }
        
        .filter-dropdown::-webkit-scrollbar-thumb:hover {
          background: var(--gray-9);
        }
        
        .filter-dropdown-item {
          padding: 8px 12px;
          cursor: pointer;
          border-radius: 4px;
          font-size: 13px;
          white-space: nowrap;
        }
        
        .filter-dropdown-item:hover {
          background: var(--gray-3);
        }
        
        .filter-dropdown-item.active {
          background: var(--accent-3);
          color: var(--accent-11);
          font-weight: 500;
        }
      `,
        }}
      />

      {/* Filter controls */}
      <div
        style={{
          marginBottom: '12px',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {/* Search input */}
        <div style={{ position: 'relative', width: '240px' }}>
          <IconSearch
            size={14}
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--gray-9)',
              pointerEvents: 'none',
            }}
          />
          <input
            type='text'
            placeholder='Search projects...'
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            style={{
              width: '100%',
              height: '32px',
              padding: '0 12px 0 32px',
              fontSize: '13px',
              border: '1px solid var(--gray-6)',
              borderRadius: '6px',
              backgroundColor: 'var(--gray-1)',
              color: 'var(--gray-12)',
              outline: 'none',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--accent-8)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--gray-6)';
            }}
          />
        </div>

        {/* Status filter */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => {
              setShowStatusDropdown(!showStatusDropdown);
              setShowLanguageDropdown(false);
            }}
            style={{
              padding: '6px 12px',
              height: '32px',
              backgroundColor: statusFilter ? 'var(--accent-3)' : 'var(--gray-3)',
              color: statusFilter ? 'var(--accent-11)' : 'var(--gray-12)',
              border: '1px solid var(--gray-6)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Status: {statusFilter || 'All'}
            <span style={{ fontSize: '10px' }}>▼</span>
          </button>

          {showStatusDropdown && (
            <div className='filter-dropdown' style={{ top: '100%', marginTop: '4px' }}>
              <div
                className={`filter-dropdown-item ${!statusFilter ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter('');
                  setShowStatusDropdown(false);
                }}
              >
                All Statuses
              </div>
              {uniqueStatuses.map((status) => (
                <div
                  key={status}
                  className={`filter-dropdown-item ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => {
                    setStatusFilter(status);
                    setShowStatusDropdown(false);
                  }}
                >
                  {status}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Language filter */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => {
              setShowLanguageDropdown(!showLanguageDropdown);
              setShowStatusDropdown(false);
            }}
            style={{
              padding: '6px 12px',
              height: '32px',
              backgroundColor: languageFilter ? 'var(--accent-3)' : 'var(--gray-3)',
              color: languageFilter ? 'var(--accent-11)' : 'var(--gray-12)',
              border: '1px solid var(--gray-6)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Language: {languageFilter || 'All'}
            <span style={{ fontSize: '10px' }}>▼</span>
          </button>

          {showLanguageDropdown && (
            <div className='filter-dropdown' style={{ top: '100%', marginTop: '4px' }}>
              <div
                className={`filter-dropdown-item ${!languageFilter ? 'active' : ''}`}
                onClick={() => {
                  setLanguageFilter('');
                  setShowLanguageDropdown(false);
                }}
              >
                All Languages
              </div>
              {uniqueLanguages.map((lang) => {
                const baseCode = lang.split('-')[0];
                const langName = LANGUAGE_MAP[baseCode] || lang;
                return (
                  <div
                    key={lang}
                    className={`filter-dropdown-item ${languageFilter === lang ? 'active' : ''}`}
                    onClick={() => {
                      setLanguageFilter(lang);
                      setShowLanguageDropdown(false);
                    }}
                  >
                    {lang} - {langName}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* View switcher */}
        <div
          style={{
            display: 'flex',
            gap: '2px',
            alignItems: 'center',
            background: 'var(--gray-3)',
            borderRadius: '6px',
            border: '1px solid var(--gray-6)',
            padding: '2px',
            marginLeft: 'auto',
          }}
        >
          <button
            onClick={() => onViewModeChange?.('table')}
            style={{
              padding: '4px 12px',
              height: '28px',
              fontSize: '13px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: viewMode === 'table' ? 'var(--gray-1)' : 'transparent',
              color: viewMode === 'table' ? 'var(--gray-12)' : 'var(--gray-11)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: viewMode === 'table' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
            }}
          >
            <IconTable size={14} />
            Table
          </button>
          <button
            onClick={() => onViewModeChange?.('dashboard')}
            style={{
              padding: '4px 12px',
              height: '28px',
              fontSize: '13px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: viewMode === 'dashboard' ? 'var(--gray-1)' : 'transparent',
              color: viewMode === 'dashboard' ? 'var(--gray-12)' : 'var(--gray-11)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: viewMode === 'dashboard' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
            }}
          >
            <IconChartBar size={14} />
            Dashboard
          </button>
        </div>

        {/* Clear filters */}
        {(statusFilter || languageFilter) && (
          <button
            onClick={() => {
              setStatusFilter('');
              setLanguageFilter('');
            }}
            style={{
              padding: '6px 12px',
              height: '32px',
              backgroundColor: 'var(--gray-3)',
              color: 'var(--gray-11)',
              border: '1px solid var(--gray-6)',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
        )}

        {/* Results count */}
        {filteredProjects.length !== projects.length && (
          <span style={{ fontSize: '13px', color: 'var(--gray-11)' }}>
            {filteredProjects.length} of {projects.length}
          </span>
        )}
      </div>

      {/* Show table only if not in controls-only mode */}
      {!showOnlyControls && (
        <div
          style={{
            width: '100%',
            height: '600px',
            border: '1px solid var(--gray-6)',
            borderRadius: '8px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <DataEditor
            key={`grid-${themeKey}`}
            getCellContent={getCellContent}
            columns={columns}
            rows={filteredProjects.length}
            onCellClicked={onCellClicked}
            onColumnResize={onColumnResize}
            onItemHovered={onItemHovered}
            smoothScrollX={true}
            smoothScrollY={true}
            rowMarkers='none'
            getCellsForSelection={true}
            rowHeight={50}
            headerHeight={40}
            width='100%'
            height={600}
            freezeColumns={2}
            customRenderers={[statusBadgeRenderer, languageTagsRenderer]}
            theme={gridTheme}
          />
        </div>
      )}
    </>
  );
};

// Tooltip component using Portal
const LanguageTooltip = ({ info }: { info: { text: string; x: number; y: number } }) => {
  const bgColor = getCSSVariableValue('var(--gray-12)');
  const textColor = getCSSVariableValue('var(--gray-1)');

  return createPortal(
    <div
      style={{
        position: 'fixed',
        left: info.x,
        top: info.y,
        zIndex: 99999,
        backgroundColor: bgColor,
        color: textColor,
        padding: '6px 10px',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: 500,
        fontFamily: 'var(--font-family, Inter, system-ui, -apple-system, sans-serif)',
        lineHeight: '1.5',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
        maxWidth: '300px',
        pointerEvents: 'none',
        whiteSpace: 'pre-line',
      }}
    >
      {info.text}
    </div>,
    document.body,
  );
};

export default ProjectsTableGrid;
