'use client';

import { IconCheck, IconPaperclip, IconPencil, IconPlus, IconX } from '@tabler/icons-react';
import clsx from 'clsx';
import React from 'react';
import {
  Button,
  Callout,
  Checkbox,
  DataCell,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  EmptyContent,
  FileFormatIcon,
  Flex,
  IconButton,
  ListItem,
  Text,
  TextArea,
  TextField,
} from '@/components/ui';
import type { Assignment, CommentAttachment } from '@/types/AppData';

interface FileReattachPopupProps {
  isOpen: boolean;
  onClose: () => void;
  filesByAssignment: Record<
    string,
    {
      assignment: Assignment;
      assignmentTitle: string;
      attachments: Array<CommentAttachment & { created_at?: string }>;
    }
  >;
  selectedFiles: string[];
  onSelectionChange: (selectedFiles: string[]) => void;
  onReattach: (renameMap: Record<string, string>, commentMessage: string) => void;
  loading?: boolean;
  title?: string;
}

export const FileReattachPopup: React.FC<FileReattachPopupProps> = ({
  isOpen,
  onClose,
  filesByAssignment,
  selectedFiles,
  onSelectionChange,
  onReattach,
  loading = false,
  title = 'Reattach Files',
}) => {
  const [fileRenameMap, setFileRenameMap] = React.useState<Record<string, string>>({});
  const [commentMessage, setCommentMessage] = React.useState('');
  const [editingFiles, setEditingFiles] = React.useState<Record<string, boolean>>({});

  const isAnyFileEditing = React.useMemo(
    () => Object.values(editingFiles).some(Boolean),
    [editingFiles],
  );

  // Handle ESC key to prevent closing dialog when editing file name
  const handleEscapeKeyDown = React.useCallback(
    (event: KeyboardEvent) => {
      if (isAnyFileEditing) {
        event.preventDefault();
      }
    },
    [isAnyFileEditing],
  );

  const handleFileToggle = (fileId: string) => {
    if (selectedFiles.includes(fileId)) {
      onSelectionChange(selectedFiles.filter((id) => id !== fileId));
      // Clear rename and edit state when unselecting
      setFileRenameMap((prev) => {
        const newMap = { ...prev };
        delete newMap[fileId];
        return newMap;
      });
      setEditingFiles((prev) => {
        const newMap = { ...prev };
        delete newMap[fileId];
        return newMap;
      });
    } else {
      onSelectionChange([...selectedFiles, fileId]);
    }
  };

  const handleFileRename = (fileId: string, newName: string) => {
    setFileRenameMap((prev) => ({
      ...prev,
      [fileId]: newName,
    }));
  };

  const handleEditClick = (fileId: string) => {
    setEditingFiles((prev) => ({
      ...prev,
      [fileId]: true,
    }));
  };

  const handleEditComplete = (fileId: string) => {
    setEditingFiles((prev) => ({
      ...prev,
      [fileId]: false,
    }));
  };

  const handleEditCancel = (fileId: string) => {
    setEditingFiles((prev) => ({
      ...prev,
      [fileId]: false,
    }));
    // Clear the rename if canceling
    setFileRenameMap((prev) => {
      const newMap = { ...prev };
      delete newMap[fileId];
      return newMap;
    });
  };

  const handleReattach = () => {
    onReattach(fileRenameMap, commentMessage);
  };

  const renderFileMetaSecondary = (file: CommentAttachment & { created_at?: string }) => {
    const Separator = () => (
      <Text size='3xsmall' color='textSecondary'>
        ·
      </Text>
    );

    return (
      <Flex gap='2' align='center' wrap='wrap' className='file-reattach-popup__file-meta'>
        <DataCell type='id' value={file.id} noWrapper />
        <Separator />
        <Flex gap='1' align='center' wrap='nowrap'>
          <Text size='3xsmall' color='textSecondary'>
            Size:
          </Text>
          <Text size='3xsmall' as='span'>
            <DataCell type='fileSize' size='3xsmall' bytes={file.size} noWrapper />
          </Text>
        </Flex>
        {file.created_at ? (
          <>
            <Separator />
            <Flex gap='1' align='center' wrap='nowrap'>
              <Text size='3xsmall' color='textSecondary'>
                Added:
              </Text>
              <DataCell
                type='datetime'
                value={file.created_at}
                relative={false}
                // disableHoverCard
                noWrapper
                size='3xsmall'
              />
            </Flex>
          </>
        ) : null}
      </Flex>
    );
  };

  const handleToggleFromCheckbox = (fileId: string) => {
    // Avoid toggling while editing: checkbox click should not change selection state mid-rename
    if (editingFiles[fileId]) return;
    handleFileToggle(fileId);
  };

  return (
    <DialogRoot open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size='medium'
        onEscapeKeyDown={handleEscapeKeyDown}
        className='file-reattach-popup'
      >
        <DialogHeader
          title={title}
          startSlot={<IconPaperclip size={20} />}
          endSlot={
            <DialogClose>
              <IconButton variant='ghost' size='small' aria-label='Close dialog'>
                <IconX />
              </IconButton>
            </DialogClose>
          }
        />

        <DialogBody>
          {Object.keys(filesByAssignment).length === 0 ? (
            <EmptyContent
              size='small'
              title='No files available'
              description='There are no files available for reattachment.'
              withIconBox
              icon={<IconPaperclip />}
            />
          ) : (
            Object.entries(filesByAssignment).map(([assignmentId, groupData]) => (
              <div key={assignmentId} className='file-reattach-popup__group'>
                <Flex gap='2' align='center' className='file-reattach-popup__group-header'>
                  <Text
                    size='3xsmall'
                    color='textSecondary'
                    className='file-reattach-popup__group-id'
                  >
                    #{groupData.assignment.id}
                  </Text>
                  <Text size='2xsmall' weight='medium' className='file-reattach-popup__group-title'>
                    {groupData.assignmentTitle}
                  </Text>
                </Flex>

                <div className='file-reattach-popup__list'>
                  {groupData.attachments.map((file) => {
                    const fileId = file.id.toString();
                    const isSelected = selectedFiles.includes(fileId);
                    const isEditing = editingFiles[fileId];
                    const currentName = fileRenameMap[fileId] || file.file_name;

                    const endIcon = (
                      <Flex gap='1' align='center' className='file-reattach-popup__row-actions'>
                        {isSelected && !isEditing && (
                          <Button
                            isIconOnly
                            variant='text'
                            size='small'
                            aria-label='Rename file'
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleEditClick(fileId);
                            }}
                          >
                            <IconPencil />
                          </Button>
                        )}

                        {/* <span
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >*/}
                        <Checkbox
                          size='large'
                          checked={isSelected}
                          disabled={loading || isEditing}
                          onCheckedChange={() => handleToggleFromCheckbox(fileId)}
                        />
                        {/*</span>*/}
                      </Flex>
                    );

                    return (
                      <ListItem
                        startIcon={
                          <FileFormatIcon
                            fileName={currentName}
                            mimeType={file.content_type}
                            size='small'
                          />
                        }
                        selected={isSelected}
                        key={file.id}
                        className={clsx(
                          'file-reattach-popup__row',
                          // isSelected && 'file-reattach-popup__row--selected',
                          // isEditing && 'file-reattach-popup__row--editing',
                        )}
                        onClick={() => {
                          if (isEditing) return;
                          handleFileToggle(fileId);
                        }}
                      >
                        <Flex gap='2' align='center' className='file-reattach-popup__row-inner'>
                          <div className='file-reattach-popup__row-content'>
                            {isEditing ? (
                              <TextField
                                value={currentName}
                                size='medium'
                                variant='contained'
                                startSlot={<IconPencil />}
                                endSlot={
                                  <span
                                    onPointerDown={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                  >
                                    <Flex gap='1' align='center'>
                                      <Button
                                        isIconOnly
                                        variant='text'
                                        color='success'
                                        size='xsmall'
                                        aria-label='Save'
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleEditComplete(fileId);
                                        }}
                                      >
                                        <IconCheck />
                                      </Button>
                                      <Button
                                        isIconOnly
                                        color='error'
                                        variant='text'
                                        size='xsmall'
                                        aria-label='Cancel'
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleEditCancel(fileId);
                                        }}
                                      >
                                        <IconX />
                                      </Button>
                                    </Flex>
                                  </span>
                                }
                                onChange={(e) => handleFileRename(fileId, e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleEditComplete(fileId);
                                  } else if (e.key === 'Escape') {
                                    e.preventDefault();
                                    handleEditCancel(fileId);
                                  }
                                }}
                                autoFocus
                              />
                            ) : (
                              <Text
                                size='2xsmall'
                                weight='medium'
                                className='file-reattach-popup__row-title'
                              >
                                {currentName}
                              </Text>
                            )}

                            <div className='file-reattach-popup__row-secondary'>
                              {renderFileMetaSecondary(file)}
                            </div>
                          </div>

                          <div className='file-reattach-popup__row-end'>{endIcon}</div>
                        </Flex>
                      </ListItem>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {/* Comment Message Section */}
          {selectedFiles.length > 0 && (
            <div className='file-reattach-popup__comment'>
              <Callout size='small' variant='surface'>
                Optional: add a comment explaining why these files were reattached.
              </Callout>
              <TextArea
                label='Comment message (optional)'
                value={commentMessage}
                onChange={(e) => setCommentMessage(e.target.value)}
                placeholder='Add a comment to explain the file reattachment...'
                rows={3}
              />
            </div>
          )}
        </DialogBody>

        <DialogFooter>
          <Flex mr='auto' align='center'>
            <Text size='2xsmall'>
              {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
            </Text>
          </Flex>
          <Flex gap='2' align='center'>
            <DialogClose>
              <Button variant='outlined' disabled={loading}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant='contained'
              onClick={handleReattach}
              disabled={selectedFiles.length === 0 || loading}
              loading={loading}
              startIcon={<IconPlus size={16} />}
            >
              {loading
                ? 'Reattaching...'
                : `Reattach ${selectedFiles.length} File${selectedFiles.length !== 1 ? 's' : ''}`}
            </Button>
          </Flex>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};
