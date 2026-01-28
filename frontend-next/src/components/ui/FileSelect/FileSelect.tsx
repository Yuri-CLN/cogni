'use client';

import { forwardRef, useMemo } from 'react';
import { Badge, FileFormatIcon, ListItem, Select, type SelectOption, type SelectProps } from '@/components/ui';
import { formatFileSize } from '@/utils/fileUtils';
import { truncateFilename } from '@/utils/stringUtils';

/**
 * Unified file option interface for FileSelect component
 */
export interface FileOption {
  /** Unique file identifier (can be string or number) */
  id: string | number;
  /** File name for display */
  fileName: string;
  /** Optional file size in bytes */
  size?: number;
  /** Optional MIME type */
  mimeType?: string;
  /** Optional group ID for grouping files */
  groupId?: string;
  /** Optional group label (e.g., "Project Files" or "Assignment: ...") */
  groupLabel?: string;
  /** Optional group type */
  groupType?: 'project' | 'assignment';
  /** Optional attachment ID for compatibility */
  attachment_id?: number;
  /** Optional file_name for compatibility */
  file_name?: string;
  /** Optional name for compatibility */
  name?: string;
}

export interface FileSelectProps extends Omit<SelectProps, 'options'> {
  /** Array of files to display */
  files: FileOption[];
  /** Enable grouping by groupId (default: true) */
  groupBy?: boolean;
  /** Show group headers (default: true) */
  showGroupHeaders?: boolean;
}

type FileSelectOption = SelectOption & { file?: FileOption };

/**
 * FileSelect - Select component for choosing a single file
 *
 * Automatically determines file icons based on file extensions and supports grouping.
 * Works similar to LanguageSelect but for files.
 *
 * @example
 * ```tsx
 * <FileSelect
 *   label="Input File"
 *   files={fileOptions}
 *   value={selectedFileId}
 *   onValueChange={setSelectedFileId}
 * />
 * ```
 */
export const FileSelect = forwardRef<HTMLButtonElement, FileSelectProps>(
  ({ renderItem, value, files, groupBy = true, showGroupHeaders = true, ...selectProps }, ref) => {
    // Convert files to SelectOption format with automatic icon detection
    const options = useMemo(() => {
      const selectOptions: FileSelectOption[] = [];

      if (groupBy && showGroupHeaders) {
        // Group files by groupId
        const groupedFiles = new Map<string, FileOption[]>();

        files.forEach((file) => {
          const groupKey = file.groupId || 'ungrouped';
          if (!groupedFiles.has(groupKey)) {
            groupedFiles.set(groupKey, []);
          }
          groupedFiles.get(groupKey)!.push(file);
        });

        // Add group headers and files
        groupedFiles.forEach((groupFiles, groupKey) => {
          if (groupKey !== 'ungrouped' && groupFiles.length > 0) {
            const firstFile = groupFiles[0];
            selectOptions.push({
              value: `group_${firstFile.groupType || 'file'}_${groupKey}`,
              label: firstFile.groupLabel || `Group ${groupKey}`,
              disabled: true,
            });

            // Add files in this group
            groupFiles.forEach((file) => {
              const fileValue = file.groupId
                ? `${file.groupType || 'file'}_${file.groupId}_${file.id}`
                : String(file.id);

              selectOptions.push({
                value: fileValue,
                label: `  ${truncateFilename(file.fileName, 50, 25, 25)}`,
                // Store file data for renderItem
                file: file,
              });
            });
          } else {
            // Ungrouped files
            groupFiles.forEach((file) => {
              const fileValue = String(file.id);

              selectOptions.push({
                value: fileValue,
                label: truncateFilename(file.fileName, 50, 25, 25),
                // Store file data for renderItem
                file: file,
              });
            });
          }
        });
      } else {
        // No grouping - just add all files
        files.forEach((file) => {
          const fileValue = file.groupId
            ? `${file.groupType || 'file'}_${file.groupId}_${file.id}`
            : String(file.id);

          selectOptions.push({
            value: fileValue,
            label: truncateFilename(file.fileName, 50, 25, 25),
            // Store file data for renderItem
            file: file,
          });
        });
      }

      return selectOptions;
    }, [files, groupBy, showGroupHeaders]);

    // Find selected file for trigger display
    const selectedFile = useMemo(() => {
      if (!value) return null;

      // Try to find file by value
      // Value can be in format "group_type_groupId_fileId" or just "fileId"
      let fileId: string | number | null = null;

      if (value.includes('_')) {
        // Format: "group_type_groupId_fileId" - extract last part
        const parts = value.split('_');
        if (parts.length >= 3) {
          fileId = parts[parts.length - 1];
        }
      } else {
        fileId = value;
      }

      if (!fileId) return null;

      return (
        files.find(
          (file) =>
            String(file.id) === String(fileId) ||
            (file.groupId && value === `${file.groupType || 'file'}_${file.groupId}_${file.id}`),
        ) || null
      );
    }, [value, files]);

    // Custom renderItem that shows file icon on the left and file size on the right
    const fileRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      return (option: SelectOption) => {
        // Check if this is a group header (disabled option)
        if (option.disabled) {
          return <ListItem primary={option.label} />;
        }

        // Get file from option (stored during options creation) or find by value
        const file =
          (option as FileSelectOption).file ||
          files.find((f) => {
            const fileValue = f.groupId
              ? `${f.groupType || 'file'}_${f.groupId}_${f.id}`
              : String(f.id);
            return fileValue === option.value;
          });

        if (!file) {
          // File not found - just show label
          return <ListItem primary={option.label} />;
        }

        // Render file icon on the left and file size badge on the right
        return (
          <ListItem
            disableHoverEffect
            startIcon={
              <FileFormatIcon fileName={file.fileName} mimeType={file.mimeType} size='2xsmall' />
            }
            primary={option.label}
            endIcon={
              file.size !== undefined &&
              file.size > 0 && (
                <Badge size='xsmall' variant='surface' color='secondary'>
                  {formatFileSize(file.size)}
                </Badge>
              )
            }
          />
        );
      };
    }, [files, renderItem]);

    // Get file icon for trigger startIcon
    const triggerStartIcon = useMemo(() => {
      if (!selectedFile) return undefined;

      return (
        <FileFormatIcon
          fileName={selectedFile.fileName}
          mimeType={selectedFile.mimeType}
          size='2xsmall'
        />
      );
    }, [selectedFile]);

    return (
      <Select
        ref={ref}
        {...selectProps}
        value={value}
        options={options}
        renderItem={fileRenderItem}
        startIcon={triggerStartIcon}
      />
    );
  },
);

FileSelect.displayName = 'FileSelect';
