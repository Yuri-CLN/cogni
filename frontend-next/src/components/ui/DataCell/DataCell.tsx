'use client';

import clsx from 'clsx';
import React from 'react';
import ActionCell, { ActionCellSkeleton } from './ActionCell';
import ActionsCell from './ActionsCell';
import AvatarCell from './AvatarCell';
import BadgeCell from './BadgeCell';
import BooleanCell, { BooleanCellSkeleton } from './BooleanCell';
import ChipsCell, { ChipsCellSkeleton } from './ChipsCell';
import CountCell, { CountCellSkeleton } from './CountCell';
import CustomCell from './CustomCell';
import DateCell from './DateCell';
import DateTimeCell, { DateTimeCellSkeleton } from './DateTimeCell';
import EmailCell, { EmailCellSkeleton } from './EmailCell';
import FileAttachmentsCell, { FileAttachmentsCellSkeleton } from './FileAttachmentsCell';
import FileFormatCell, { FileFormatCellSkeleton } from './FileFormatCell';
import FileNameCell, { FileNameCellSkeleton } from './FileNameCell';
import FilePathCell from './FilePathCell';
import FileSizeCell, { FileSizeCellSkeleton } from './FileSizeCell';
import FilesCountCell, { FilesCountCellSkeleton } from './FilesCountCell';
import FilesWordsCell, { FilesWordsCellSkeleton } from './FilesWordsCell';
import IconCell from './IconCell';
import IdCell, { IdCellSkeleton } from './IdCell';
import LanguagesCell, { LanguagesCellSkeleton } from './LanguagesCell';
import MessageCell, { MessageCellSkeleton } from './MessageCell';
import MilestoneTimelineCell from './MilestoneTimelineCell';
import MimeTypeCell, { MimeTypeCellSkeleton } from './MimeTypeCell';
import NumberCell, { NumberCellSkeleton } from './NumberCell';
import OrganizationCell, { OrganizationCellSkeleton } from './OrganizationCell';
import PriceCell, { PriceCellSkeleton } from './PriceCell';
import PriorityCell, { PriorityCellSkeleton } from './PriorityCell';
import ProjectCell, { ProjectCellSkeleton } from './ProjectCell';
import RoleCell, { RoleCellSkeleton } from './RoleCell';
import StatusCell, { StatusCellSkeleton } from './StatusCell';
import TargetDateCell, { TargetDateCellSkeleton } from './TargetDateCell';
import TextCell, { TextCellSkeleton } from './TextCell';
import TypeAndLanguageCell, { TypeAndLanguageCellSkeleton } from './TypeAndLanguageCell';
import UserCell, { UserCellSkeleton } from './UserCell';
import UserNameCell, { UserNameCellSkeleton } from './UserNameCell';
import WordsCountCell, { WordsCountCellSkeleton } from './WordsCountCell';
import { Flex, Skeleton, type TextSize } from '@/components/ui';
import type { EntityType } from '@/components/ui/StatusChip';

export type DataCellType =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'time'
  | 'boolean'
  | 'badge'
  | 'status'
  | 'avatar'
  | 'icon'
  | 'actions'
  | 'action'
  | 'message'
  | 'user'
  | 'fileSize'
  | 'fileFormat'
  | 'fileName'
  | 'filePath'
  | 'mimeType'
  | 'id'
  | 'count'
  | 'chips'
  | 'project'
  | 'languages'
  | 'filesWords'
  | 'filesCount'
  | 'fileAttachments'
  | 'wordsCount'
  | 'price'
  | 'email'
  | 'role'
  | 'priority'
  | 'targetDate'
  | 'organization'
  | 'userName'
  | 'typeAndLanguage'
  | 'milestoneTimeline'
  | 'custom';

export interface DataCellProps {
  type?: DataCellType;
  value?: unknown;
  className?: string;
  style?: React.CSSProperties;
  render?: () => React.ReactNode;
  // Type-specific props
  format?: string; // for dates, numbers
  variant?: string; // for badges, buttons
  size?: TextSize;
  linkSize?: TextSize;
  color?: string;
  // Additional props for specific cell types
  actions?: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  }>;
  src?: string; // for avatar
  alt?: string; // for avatar
  icon?: React.ReactNode; // for icon cell and boolean cell
  iconSize?: number | string;
  user?: {
    id: string | number;
    first_name?: string;
    last_name?: string;
    name?: string;
    email?: string;
    avatar?: string;
    photo_url?: string;
  }; // for user cell and userName cell
  showEmail?: boolean; // for user cell
  disableHoverCard?: boolean; // for user cell
  avatarOnly?: boolean; // for user cell - show only avatar with hover card
  viewMode?: 'compact' | 'full'; // for user cell - force specific view mode
  avatar?: string; // for userName cell - direct avatar URL
  showAvatar?: boolean; // for userName cell - flag to show avatar
  bytes?: number; // for fileSize cell
  precision?: number; // for fileSize cell
  filename?: string; // for fileName, fileFormat cells
  extension?: string; // for fileFormat cell
  mimeType?: string; // for fileName, mimeType cells
  showIcon?: boolean; // for fileName cell
  showTooltip?: boolean; // optional tooltip for certain variants (e.g. wordsCount)
  truncate?: boolean; // for fileName, text cells
  endSlot?: React.ReactNode; // for fileName and project cells
  compact?: boolean; // for fileName cell - compact mode with badges
  showGroup?: boolean; // for mimeType cell
  showTime?: boolean; // for date, datetime cells
  relative?: boolean; // for datetime, time, targetDate cells
  serverTimezone?: string; // for datetime cells (default: America/New_York)
  // For chips type
  maxVisible?: number; // maximum number of visible chips
  chipSize?: 'xsmall' | 'small' | 'medium'; // size of chips
  chipColor?: string; // color of chips
  chipVariant?: string; // variant of chips
  // For fileAttachments type
  badgeSize?: 'xsmall' | 'small' | 'medium'; // size of file attachment badges
  // For badge type
  startIcon?: React.ReactNode; // start icon for badge
  endIcon?: React.ReactNode; // end icon for badge
  highContrast?: boolean; // high contrast for badge
  // For status type
  entityType?: EntityType; // entity type for status mapping
  status?: string; // explicit status value (if different from value)
  label?: string; // custom label override for status
  // For action type
  actionMap?: Record<
    string,
    {
      color?: string;
      icon?: React.ReactNode;
      label?: string;
    }
  >;
  // For message type
  messageType?: 'error' | 'warning' | 'success' | 'info' | 'default'; // message type
  messageMaxWidth?: string; // max width for message
  // Render without Flex wrapper (useful for DataList and other contexts)
  noWrapper?: boolean;
  // Show cell content only on row hover
  showOnHover?: boolean;
  // Add dotted underline decoration for link cells
  underlinedLink?: boolean;
  // Link navigation props
  href?: string; // URL for Next.js Link or anchor tag
  asLink?: 'next' | 'anchor'; // Type of link (default: 'next' for Next.js Link)
  target?: string; // Target for anchor links (e.g., '_blank')
  // For organization type
  emptyText?: string; // Placeholder/empty state text when value is empty
  // For price type
  isHuge?: boolean; // Special case for huge price display (larger font and bold weight)
  // For typeAndLanguage type
  assignment?: unknown; // Assignment object for typeAndLanguage cell
  // Click handler for cells with underlinedLink (without href)
  onClick?: (e: React.MouseEvent) => void;
}

function DataCell({
  type = 'text',
  value,
  className,
  style,
  render,
  format,
  variant,
  size,
  color,
  actions,
  src,
  alt,
  icon,
  user,
  showEmail,
  disableHoverCard,
  avatarOnly,
  viewMode,
  avatar,
  showAvatar,
  bytes,
  precision,
  filename,
  extension,
  mimeType,
  showIcon,
  truncate,
  endSlot,
  showGroup,
  showTime,
  relative,
  serverTimezone,
  maxVisible,
  chipSize,
  chipColor,
  chipVariant,
  startIcon,
  endIcon,
  highContrast,
  actionMap,
  messageType,
  messageMaxWidth,
  entityType,
  status,
  label,
  noWrapper = false,
  showOnHover = false,
  underlinedLink = false,
  href,
  asLink = 'next',
  target,
  emptyText,
  isHuge,
  iconSize,
  linkSize,
  assignment,
  onClick,
  compact,
  badgeSize,
}: DataCellProps) {
  const cellProps: DataCellProps = {
    value,
    format,
    variant,
    size,
    color,
    style,
    actions,
    src,
    alt,
    icon,
    user,
    showEmail,
    disableHoverCard,
    avatarOnly,
    viewMode,
    avatar,
    showAvatar,
    bytes,
    precision,
    filename,
    extension,
    mimeType,
    showIcon,
    truncate,
    endSlot,
    showGroup,
    showTime,
    relative,
    serverTimezone,
    maxVisible,
    chipSize,
    chipColor,
    chipVariant,
    startIcon,
    endIcon,
    highContrast,
    actionMap,
    compact,
    entityType,
    status,
    label,
    className,
    render,
    underlinedLink,
    href,
    asLink,
    target,
    assignment,
    emptyText,
    onClick,
    isHuge,
    noWrapper,
    iconSize,
    linkSize,
    badgeSize,
  };

  const renderContent = () => {
    if (render) {
      return render();
    }

    switch (type) {
      case 'text':
        return <TextCell {...cellProps} />;
      case 'number':
        return <NumberCell {...cellProps} />;
      case 'date':
        return <DateCell {...cellProps} />;
      case 'datetime':
      case 'time':
        return <DateTimeCell {...cellProps} />;
      case 'boolean':
        return <BooleanCell {...cellProps} />;
      case 'badge':
        return (
          <BadgeCell
            value={value}
            variant={variant}
            size={badgeSize}
            color={typeof color === 'string' ? (color as any) : undefined}
            startIcon={startIcon}
            endIcon={endIcon}
            highContrast={highContrast}
            render={render}
          />
        );
      case 'status':
        return (
          <StatusCell
            value={value}
            entityType={entityType as any}
            status={typeof status === 'string' ? status : undefined}
            color={typeof color === 'string' ? (color as any) : undefined}
            variant={typeof variant === 'string' ? (variant as any) : undefined}
            size={badgeSize}
            startIcon={startIcon}
            endIcon={endIcon}
            label={typeof label === 'string' ? label : undefined}
            className={className}
            render={render}
          />
        );
      case 'avatar':
        return (
          <AvatarCell
            value={value}
            src={src}
            alt={alt}
            size={
              iconSize === 'small' || iconSize === 'medium' || iconSize === 'large'
                ? iconSize
                : undefined
            }
            render={render}
          />
        );
      case 'icon':
        return (
          <IconCell
            value={value}
            icon={icon}
            size={
              iconSize === 'small' || iconSize === 'medium' || iconSize === 'large'
                ? iconSize
                : undefined
            }
            render={render}
          />
        );
      case 'actions':
        return <ActionsCell {...cellProps} />;
      case 'action':
        return <ActionCell {...cellProps} />;
      case 'message':
        return <MessageCell {...cellProps} type={messageType} maxWidth={messageMaxWidth} />;
      case 'user':
        return <UserCell {...cellProps} />;
      case 'fileSize':
        return <FileSizeCell {...cellProps} />;
      case 'fileFormat':
        return <FileFormatCell {...cellProps} />;
      case 'fileName':
        return (
          <FileNameCell
            value={value}
            filename={filename}
            mimeType={mimeType}
            showIcon={showIcon}
            truncate={truncate}
            endSlot={endSlot}
            className={className}
            render={render}
            noWrapper={noWrapper}
            size={size}
            iconSize={iconSize as any}
            underlinedLink={underlinedLink}
            onClick={onClick}
            compact={compact}
            maxVisible={maxVisible}
            chipSize={chipSize}
          />
        );
      case 'filePath':
        return <FilePathCell {...cellProps} />;
      case 'mimeType':
        return <MimeTypeCell {...cellProps} />;
      case 'id':
        return <IdCell {...cellProps} />;
      case 'count':
        return <CountCell {...cellProps} />;
      case 'chips':
        return <ChipsCell {...cellProps} />;
      case 'project':
        return <ProjectCell {...cellProps} />;
      case 'languages':
        return <LanguagesCell {...cellProps} />;
      case 'filesWords':
        return <FilesWordsCell {...cellProps} />;
      case 'filesCount':
        return <FilesCountCell {...cellProps} />;
      case 'fileAttachments':
        return <FileAttachmentsCell {...cellProps} />;
      case 'wordsCount':
        return <WordsCountCell {...cellProps} />;
      case 'price':
        return <PriceCell {...cellProps} />;
      case 'email':
        return <EmailCell {...cellProps} />;
      case 'role':
        return <RoleCell {...cellProps} />;
      case 'priority':
        return <PriorityCell {...cellProps} />;
      case 'targetDate':
        return <TargetDateCell {...cellProps} />;
      case 'organization':
        return <OrganizationCell {...cellProps} />;
      case 'userName':
        return <UserNameCell {...cellProps} />;
      case 'typeAndLanguage':
        return <TypeAndLanguageCell {...cellProps} />;
      case 'milestoneTimeline':
        return <MilestoneTimelineCell value={value} className={className} size={size} />;
      case 'custom':
        return <CustomCell {...cellProps} />;
      default:
        return <TextCell {...cellProps} />;
    }
  };

  const content = renderContent();

  // Apply showOnHover class if needed
  const hoverClassName = showOnHover ? 'data-cell--show-on-hover' : undefined;
  // Apply underlinedLink class if needed
  const underlinedLinkClassName = underlinedLink ? 'data-cell--underlined-link' : undefined;

  // If noWrapper is true, return content directly without Flex wrapper
  // Also use noWrapper for status and badge types to prevent stretching
  if (noWrapper || type === 'status' || type === 'badge') {
    // Apply classes to content wrapper when noWrapper is true
    if (showOnHover || underlinedLink) {
      // Important: allow this wrapper (often a flex-item) to shrink so inner truncation can work.
      // Without `min-width: 0`, long text inside may overflow/clamp without ellipsis.
      return (
        <div className={clsx(hoverClassName, underlinedLinkClassName)} style={{ minWidth: 0 }}>
          {content}
        </div>
      );
    }
    return <>{content}</>;
  }

  // Default behavior: wrap content in Flex
  return (
    <Flex
      className={clsx(
        'data-cell',
        `data-cell_type--${type}`,
        hoverClassName,
        underlinedLinkClassName,
        className,
      )}
      asChild
    >
      {content}
    </Flex>
  );
}

// Map of cell types to their skeleton components
export const DataCellSkeletons: Record<DataCellType, React.ComponentType | null> = {
  text: TextCellSkeleton,
  number: NumberCellSkeleton,
  date: null, // DateCell skeleton will be added later
  datetime: DateTimeCellSkeleton,
  time: DateTimeCellSkeleton,
  boolean: BooleanCellSkeleton,
  badge: null, // No skeleton defined yet
  status: StatusCellSkeleton,
  avatar: null, // No skeleton defined yet
  icon: null, // No skeleton defined yet
  actions: null, // No skeleton defined yet
  action: ActionCellSkeleton,
  message: MessageCellSkeleton,
  user: UserCellSkeleton,
  fileSize: FileSizeCellSkeleton,
  fileFormat: FileFormatCellSkeleton,
  fileName: FileNameCellSkeleton,
  filePath: null, // FilePathCell doesn't have skeleton
  mimeType: MimeTypeCellSkeleton,
  id: IdCellSkeleton,
  count: CountCellSkeleton,
  chips: ChipsCellSkeleton,
  project: ProjectCellSkeleton,
  languages: LanguagesCellSkeleton,
  filesWords: FilesWordsCellSkeleton,
  filesCount: FilesCountCellSkeleton,
  fileAttachments: FileAttachmentsCellSkeleton,
  wordsCount: WordsCountCellSkeleton,
  price: PriceCellSkeleton,
  email: EmailCellSkeleton,
  role: RoleCellSkeleton,
  priority: PriorityCellSkeleton,
  targetDate: TargetDateCellSkeleton,
  organization: OrganizationCellSkeleton,
  userName: UserNameCellSkeleton,
  typeAndLanguage: TypeAndLanguageCellSkeleton,
  milestoneTimeline: null,
  custom: null, // Custom cells don't have default skeletons
};

// Default skeleton component
export function DefaultDataCellSkeleton() {
  return (
    <Skeleton
      style={{
        width: '120px',
        minWidth: 16,
        height: 16,
        borderRadius: '4px',
      }}
    />
  );
}

export { DataCell };
export { ActionButtonCellSkeleton } from './ActionButtonCell';
