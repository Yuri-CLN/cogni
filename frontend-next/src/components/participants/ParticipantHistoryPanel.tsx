'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { Button } from '@/components/ui';
import { TextArea } from '@/components/ui/TextArea/TextArea';
import { ParticipantEvent, ParticipantComment, ParticipantEventType } from '@/types/projects';
import { 
  IconClock, 
  IconEdit, 
  IconDeviceFloppy, 
  IconLock, 
  IconLockOpen, 
  IconMessage, 
  IconSend 
} from '@tabler/icons-react';
import { formatDate } from '@/lib/utils';

interface ParticipantHistoryPanelProps {
  events: ParticipantEvent[];
  comments: ParticipantComment[];
  onAddComment: (text: string) => void;
}

const EVENT_ICONS: Record<ParticipantEventType, typeof IconClock> = {
  entered: IconEdit,
  changed: IconEdit,
  saved: IconDeviceFloppy,
  locked: IconLock,
  unlocked: IconLockOpen,
};

const EVENT_LABELS: Record<ParticipantEventType, string> = {
  entered: 'Entered',
  changed: 'Changed',
  saved: 'Saved',
  locked: 'Locked',
  unlocked: 'Unlocked',
};

const EVENT_COLORS: Record<ParticipantEventType, string> = {
  entered: 'text-blue-600',
  changed: 'text-orange-600',
  saved: 'text-green-600',
  locked: 'text-red-600',
  unlocked: 'text-gray-600',
};

export default function ParticipantHistoryPanel({
  events,
  comments,
  onAddComment,
}: ParticipantHistoryPanelProps) {
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return;
    
    setIsSubmitting(true);
    try {
      onAddComment(commentText.trim());
      setCommentText('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const allItems = [
    ...events.map(e => ({ ...e, itemType: 'event' as const })),
    ...comments.map(c => ({ ...c, itemType: 'comment' as const })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* History Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <IconClock className="h-5 w-5" />
            History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ maxHeight: '400px', overflowY: 'auto', paddingLeft: 'var(--space-3)' }}>
            {allItems.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No history yet
              </p>
            ) : (
              <div style={{ position: 'relative' }}>
                {/* Timeline line */}
                <div style={{
                  position: 'absolute',
                  left: '8px',
                  top: '8px',
                  bottom: '8px',
                  width: '2px',
                  backgroundColor: 'var(--gray-4)',
                }} />
                
                {allItems.map((item, index) => {
                  if (item.itemType === 'event') {
                    const event = item as ParticipantEvent & { itemType: 'event' };
                    const EventIcon = EVENT_ICONS[event.type];
                    const label = EVENT_LABELS[event.type];
                    const color = EVENT_COLORS[event.type];

                    return (
                      <div key={event.id} style={{ position: 'relative', paddingBottom: 'var(--space-4)', paddingLeft: 'var(--space-6)' }}>
                        {/* Timeline dot */}
                        <div style={{
                          position: 'absolute',
                          left: '2px',
                          top: '4px',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-panel)',
                          border: `2px solid var(--gray-6)`,
                          zIndex: 1,
                        }} />
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <EventIcon className={`h-4 w-4 ${color}`} />
                                <p className="text-sm font-medium text-gray-900">
                                  {label}
                                  {event.field && (
                                    <span className="text-gray-600 font-normal">
                                      {' '}field: <span className="font-mono text-xs">{event.field}</span>
                                    </span>
                                  )}
                                </p>
                              </div>
                              {event.type === 'changed' && event.oldValue !== undefined && event.newValue !== undefined && (
                                <div className="mt-1 text-xs text-gray-600 space-y-1 ml-6">
                                  <div>
                                    <span className="font-medium">From:</span>{' '}
                                    <span className="font-mono bg-red-50 px-1 rounded">
                                      {String(event.oldValue)}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-medium">To:</span>{' '}
                                    <span className="font-mono bg-green-50 px-1 rounded">
                                      {String(event.newValue)}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                              {formatDate(event.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    const comment = item as ParticipantComment & { itemType: 'comment' };
                    return (
                      <div key={comment.id} style={{ position: 'relative', paddingBottom: 'var(--space-4)', paddingLeft: 'var(--space-6)' }}>
                        {/* Timeline dot */}
                        <div style={{
                          position: 'absolute',
                          left: '2px',
                          top: '4px',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-panel)',
                          border: `2px solid var(--blue-6)`,
                          zIndex: 1,
                        }} />
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <IconMessage className="h-4 w-4 text-blue-600" />
                                <p className="text-sm font-medium text-gray-900 mb-1">
                                  Comment
                                </p>
                              </div>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap ml-6">
                                {comment.text}
                              </p>
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                              {formatDate(comment.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <IconMessage className="h-5 w-5" />
            Comments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <TextArea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleSubmitComment();
                }
              }}
            />
            <Button
              onClick={handleSubmitComment}
              disabled={!commentText.trim() || isSubmitting}
              size="sm"
              className="w-full"
              startIcon={<IconSend size={16} />}
            >
              Add Comment
            </Button>
            <p className="text-xs text-gray-500">
              Press Cmd/Ctrl + Enter to submit
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
