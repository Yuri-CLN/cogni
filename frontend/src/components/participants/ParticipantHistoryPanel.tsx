import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ParticipantEvent, ParticipantComment, ParticipantEventType } from '@/types'
import { Clock, Edit, Save, Lock, Unlock, MessageSquare, Send } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface ParticipantHistoryPanelProps {
  events: ParticipantEvent[]
  comments: ParticipantComment[]
  onAddComment: (text: string) => void
}

const EVENT_ICONS: Record<ParticipantEventType, typeof Clock> = {
  entered: Edit,
  changed: Edit,
  saved: Save,
  locked: Lock,
  unlocked: Unlock,
}

const EVENT_LABELS: Record<ParticipantEventType, string> = {
  entered: 'Entered',
  changed: 'Changed',
  saved: 'Saved',
  locked: 'Locked',
  unlocked: 'Unlocked',
}

const EVENT_COLORS: Record<ParticipantEventType, string> = {
  entered: 'text-blue-600',
  changed: 'text-orange-600',
  saved: 'text-green-600',
  locked: 'text-red-600',
  unlocked: 'text-gray-600',
}

export default function ParticipantHistoryPanel({
  events,
  comments,
  onAddComment,
}: ParticipantHistoryPanelProps) {
  const [commentText, setCommentText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitComment = async () => {
    if (!commentText.trim()) return
    
    setIsSubmitting(true)
    try {
      onAddComment(commentText.trim())
      setCommentText('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const allItems = [
    ...events.map(e => ({ ...e, itemType: 'event' as const })),
    ...comments.map(c => ({ ...c, itemType: 'comment' as const })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  return (
    <div className="space-y-6">
      {/* History Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[400px] overflow-y-auto">
            {allItems.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No history yet
              </p>
            ) : (
              allItems.map((item) => {
                if (item.itemType === 'event') {
                  const event = item as ParticipantEvent & { itemType: 'event' }
                  const Icon = EVENT_ICONS[event.type]
                  const label = EVENT_LABELS[event.type]
                  const color = EVENT_COLORS[event.type]

                  return (
                    <div key={event.id} className="flex gap-3 pb-4 border-b border-gray-100 last:border-0">
                      <div className={`flex-shrink-0 ${color}`}>
                        <Icon className="h-4 w-4 mt-0.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {label}
                              {event.field && (
                                <span className="text-gray-600 font-normal">
                                  {' '}field: <span className="font-mono text-xs">{event.field}</span>
                                </span>
                              )}
                            </p>
                            {event.type === 'changed' && event.oldValue !== undefined && event.newValue !== undefined && (
                              <div className="mt-1 text-xs text-gray-600 space-y-1">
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
                  )
                } else {
                  const comment = item as ParticipantComment & { itemType: 'comment' }
                  return (
                    <div key={comment.id} className="flex gap-3 pb-4 border-b border-gray-100 last:border-0">
                      <div className="flex-shrink-0 text-blue-600">
                        <MessageSquare className="h-4 w-4 mt-0.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 mb-1">
                              Comment
                            </p>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {comment.text}
                            </p>
                          </div>
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatDate(comment.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                }
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  handleSubmitComment()
                }
              }}
            />
            <Button
              onClick={handleSubmitComment}
              disabled={!commentText.trim() || isSubmitting}
              size="sm"
              className="w-full"
            >
              <Send className="h-4 w-4 mr-2" />
              Add Comment
            </Button>
            <p className="text-xs text-gray-500">
              Press Cmd/Ctrl + Enter to submit
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
