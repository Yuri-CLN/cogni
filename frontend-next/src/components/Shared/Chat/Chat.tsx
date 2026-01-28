'use client';

import clsx from 'clsx';
import { type FC, type ReactNode, useEffect, useRef, useState } from 'react';
import { ChatEmptyState } from './ChatEmptyState';
import { ChatInput } from './ChatInput';
import { ChatMessage } from './ChatMessage';
import { Card, ScrollArea } from '@/components/ui';
import { type Comment } from '@/types/AppData';

interface ChatProps {
  comments: Comment[];
  variant?: 'normal' | 'condensed';
  className?: string;
  maxHeight?: string;
  replyEnabled?: boolean;
  attachEnabled?: boolean;
  reattachEnabled?: boolean;
  isLocked?: boolean; // For backward compatibility, not used internally
  onSendMessage?: (message: string, attachments?: File[]) => void;
  onAttachFile?: (files: File[]) => void;
  onReattachFiles?: () => void;
  beforeSlot?: ReactNode;
}

export const Chat: FC<ChatProps> = ({
  comments,
  variant = 'normal',
  className,
  maxHeight,
  replyEnabled = false,
  attachEnabled = false,
  reattachEnabled = false,
  onSendMessage,
  onAttachFile,
  onReattachFiles,
  beforeSlot,
}) => {
  const [replyText, setReplyText] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevCommentsLengthRef = useRef<number>(0);

  // Auto-scroll to bottom only when new comments are added
  useEffect(() => {
    // Only scroll if the number of visible comments increased
    if (comments.length > prevCommentsLengthRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    // Update the previous length
    prevCommentsLengthRef.current = comments.length;
  }, [comments]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() && selectedFiles.length === 0) return;

    if (onSendMessage) {
      onSendMessage(replyText.trim(), selectedFiles);
    }

    setReplyText('');
    setSelectedFiles([]);
  };

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles((prev) => [...prev, ...files]);

    if (onAttachFile) {
      onAttachFile(files);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Empty state
  if (!comments || comments.length === 0) {
    return (
      <ChatEmptyState
        replyEnabled={replyEnabled}
        replyText={replyText}
        selectedFiles={selectedFiles}
        onTextChange={setReplyText}
        onFileSelect={handleFileSelect}
        onRemoveFile={removeFile}
        onSubmit={handleSendReply}
        attachEnabled={attachEnabled}
        reattachEnabled={reattachEnabled}
        onReattachFiles={onReattachFiles}
      />
    );
  }

  return (
    <>
      <ScrollArea
        scrollbars='vertical'
        style={{
          flex: '1',
          maxHeight: maxHeight,
        }}
        className={clsx(
          'chat__container',
          variant === 'condensed' && 'chat__container--condensed',
          className,
        )}
      >
        <Card
          isPanel
          size='small'
          className={clsx('chat__messages ', variant)}
          style={{ marginTop: 'auto', flex: '1', display: 'grid' }}
        >
          {beforeSlot}
          {comments.map((comment) => (
            <ChatMessage key={comment.id} comment={comment} variant={variant} />
          ))}
          <div ref={messagesEndRef} />
        </Card>
      </ScrollArea>

      {replyEnabled && (
        <ChatInput
          replyText={replyText}
          selectedFiles={selectedFiles}
          onTextChange={setReplyText}
          onFileSelect={handleFileSelect}
          onRemoveFile={removeFile}
          onSubmit={handleSendReply}
          attachEnabled={attachEnabled}
          reattachEnabled={reattachEnabled}
          onReattachFiles={onReattachFiles}
        />
      )}
    </>
  );
};
