'use client';

import { IconPaperclip, IconPlus, IconSend } from '@tabler/icons-react';
import { type ChangeEvent, type FC, type FormEvent, useRef } from 'react';
import { ChatFileList } from './ChatFileList';
import { Box, Button, Card, Flex, TextArea, Tooltip } from '@/components/ui';

export interface ChatInputProps {
  replyText: string;
  selectedFiles: File[];
  onTextChange: (text: string) => void;
  onFileSelect: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  onSubmit: (e: FormEvent) => void;
  attachEnabled?: boolean;
  reattachEnabled?: boolean;
  onReattachFiles?: () => void;
  placeholder?: string;
}

export const ChatInput: FC<ChatInputProps> = ({
  replyText,
  selectedFiles,
  onTextChange,
  onFileSelect,
  onRemoveFile,
  onSubmit,
  attachEnabled = false,
  reattachEnabled = false,
  onReattachFiles,
  placeholder = 'Type a message to submit',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    onFileSelect(files);

    // Reset file input to allow selecting the same file again
    if (e.target) {
      e.target.value = '';
    }
  };

  return (
    <Card
      isPanel
      color='secondary'
      divider='top'
      size='small'
      variant='soft'
      className='chat__input-section'
      asChild
    >
      <form onSubmit={onSubmit}>
        <Flex direction='column' gap='1' className='chat__input-row'>
          {/* Textarea area */}
          <Box style={{ width: '100%' }}>
            <TextArea
              value={replyText}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder={placeholder}
              rows={3}
              variant='classic'
              color='secondary'
            />
            <ChatFileList files={selectedFiles} onRemove={onRemoveFile} />
          </Box>

          {/* Buttons row */}
          <Flex justify='between' align='center' gap='1' className='chat__input-buttons'>
            {/* Left side buttons */}
            <Flex gap='1' align='center' className='chat__input-buttons-left'>
              {/* Attach button */}
              {attachEnabled && (
                <>
                  <input
                    ref={fileInputRef}
                    type='file'
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <Button
                    type='button'
                    onClick={() => fileInputRef.current?.click()}
                    variant='outlined'
                    size='xsmall'
                    startIcon={<IconPaperclip />}
                  >
                    Attach
                  </Button>
                </>
              )}

              {/* Reattach button */}
              {reattachEnabled && (
                <Button
                  type='button'
                  onClick={onReattachFiles}
                  variant='outlined'
                  size='xsmall'
                  startIcon={<IconPlus />}
                >
                  Reattach
                </Button>
              )}
            </Flex>

            {/* Send button */}
            <Box>
              {!replyText.trim() ? (
                <Tooltip content='Cannot send empty message'>
                  <Box style={{ display: 'inline-block' }}>
                    <Button
                      type='submit'
                      disabled={!replyText.trim()}
                      variant='contained'
                      color='secondary'
                      size='small'
                      startIcon={<IconSend />}
                    >
                      Send
                    </Button>
                  </Box>
                </Tooltip>
              ) : (
                <Button
                  type='submit'
                  disabled={!replyText.trim()}
                  variant='contained'
                  color='secondary'
                  size='small'
                  startIcon={<IconSend />}
                >
                  Send
                </Button>
              )}
            </Box>
          </Flex>
        </Flex>
      </form>
    </Card>
  );
};
