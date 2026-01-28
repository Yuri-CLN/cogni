'use client';

import type { FC } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Badge, Card, CardHeader, EmptyContent, LocaleTag } from '@/components/ui';
import type { AppIcon } from '@/types/icons';
import { IconClock, IconFileText, IconFlag, IconTarget } from '@tabler/icons-react';

interface TimelineCardProps {
  projectRequest: IProjectRequest;
}

export const TimelineCard: FC<TimelineCardProps> = ({ projectRequest }) => {
  const timeline = projectRequest.parameters?.timeline;
  const filesToTranslate = projectRequest.parameters?.files_to_translate || [];
  if (!timeline) return null;

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Group milestones by date and create timeline events
  const timelineEvents: Array<{
    type: string;
    date: string;
    title: string;
    icon: AppIcon;
    items: Array<{ name: string; files?: string[]; languages?: string[] }>;
  }> = [];

  // Add bid due date
  if (timeline.bid_due_date) {
    timelineEvents.push({
      type: 'bid_due',
      date: timeline.bid_due_date,
      title: 'Bid Due Date',
      icon: IconClock,
      items: [],
    });
  }

  // Group milestones by date
  const milestonesByDate = (timeline.milestones || []).reduce(
    (acc, milestone) => {
      const date = milestone.due_date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(milestone);
      return acc;
    },
    {} as Record<
      string,
      Array<{ name: string; due_date: string; files?: string[]; languages?: string[] }>
    >,
  );

  // Add grouped milestones
  Object.entries(milestonesByDate).forEach(([date, milestones]) => {
    timelineEvents.push({
      type: 'milestone',
      date: date,
      title: milestones.length > 1 ? `Milestones (${milestones.length})` : milestones[0].name,
      icon: IconTarget,
      items: milestones, // Always include items to show files/languages
    });
  });

  // Add project due date
  if (timeline.project_due_date) {
    timelineEvents.push({
      type: 'project_due',
      date: timeline.project_due_date,
      title: 'Project Due Date',
      icon: IconFlag,
      items: [],
    });
  }

  // Sort events by date
  timelineEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <Card
      className='review-bid-page__card'
      isPanel
      disablePadding
      disableNegativeMargins
      size='none'
      style={{ display: 'flex', gap: 'var(--space-2)' }}
    >
      <CardHeader
        // startSlot={<Calendar />}
        align='center'
        size='xsmall'
        cardTitle={
          <>
            Timeline{' '}
            {timeline.rush_job && (
              <Badge ml='2' size='xsmall' variant='surface' color='warning'>
                Rush Job
              </Badge>
            )}
          </>
        }
      />

      <div style={{ position: 'relative' }}>
        {/* Vertical line */}
        <div
          style={{
            position: 'absolute',
            left: '19px',
            top: '16px',
            bottom: '16px',
            width: '2px',
            backgroundColor: 'var(--gray-6)',
            zIndex: 1,
          }}
        />

        {/* Timeline events */}
        <div style={{ paddingLeft: '0px' }}>
          {timelineEvents.map((event, index) => {
            const IconComponent = event.icon;
            const isLastEvent = index === timelineEvents.length - 1;

            return (
              <div
                key={`${event.type}-${event.date}`}
                style={{
                  position: 'relative',
                  paddingBottom: isLastEvent ? '0' : '24px',
                }}
              >
                {/* Icon */}
                <div
                  style={{
                    position: 'absolute',
                    left: '8px',
                    top: '2px',
                    width: '24px',
                    height: '24px',
                    backgroundColor:
                      event.type === 'bid_due'
                        ? 'var(--success-9)'
                        : event.type === 'milestone'
                          ? 'var(--warning-9)'
                          : 'var(--accent-9)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2,
                    border: '2px solid white',
                  }}
                >
                  <IconComponent size={12} color='white' />
                </div>

                {/* Content */}
                <div style={{ marginLeft: '48px' }}>
                  {/* Date and title */}
                  <div style={{ marginBottom: '4px' }}>
                    <div
                      style={{
                        fontSize: '12px',
                        color: 'var(--gray-10)',
                        fontWeight: '500',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {formatDate(event.date)}
                    </div>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: 'var(--gray-12)',
                        marginTop: '2px',
                      }}
                    >
                      {event.title}
                    </div>
                  </div>

                  {/* Items - show for all milestones (including single ones) */}
                  {event.items.length > 0 && (
                    <div>
                      {event.items.map((item, itemIndex) => {
                        const showName = event.items.length > 1; // Only show name if multiple milestones
                        return (
                          <div
                            key={itemIndex}
                            style={{
                              marginBottom: itemIndex < event.items.length - 1 ? '12px' : '0',
                            }}
                          >
                            {showName && (
                              <div
                                style={{
                                  fontSize: '13px',
                                  color: 'var(--gray-11)',
                                  fontWeight: '500',
                                  marginBottom: '4px',
                                }}
                              >
                                {item.name}
                              </div>
                            )}

                            {/* Show associated files and languages */}
                            <div
                              style={{
                                marginTop: showName ? '6px' : '4px',
                                fontSize: '12px',
                                color: 'var(--gray-10)',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '8px',
                                alignItems: 'center',
                              }}
                            >
                              {item.files?.length || item.languages?.length ? (
                                <>
                                  {item.files && item.files.length > 0 && (
                                    <span
                                      style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                      <IconFileText size={12} />
                                      {item.files
                                        .map(
                                          (fileId) =>
                                            filesToTranslate.find((f) => f.file_uuid === fileId)
                                              ?.filename,
                                        )
                                        .filter(Boolean)
                                        .join(', ')}
                                    </span>
                                  )}
                                  {item.languages && item.languages.length > 0 && (
                                    <div
                                      style={{
                                        display: 'flex',
                                        gap: '4px',
                                        flexWrap: 'wrap',
                                        alignItems: 'center',
                                      }}
                                    >
                                      {item.languages.map((lang) => (
                                        <LocaleTag
                                          key={lang}
                                          localeCode={lang}
                                          size='small'
                                          variant='table'
                                        />
                                      ))}
                                    </div>
                                  )}
                                </>
                              ) : (
                                <span style={{ color: 'var(--gray-9)', fontStyle: 'italic' }}>
                                  no details
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {timelineEvents.length === 0 && (
          <EmptyContent
            withIconBox
            icon={<IconClock />}
            size='small'
            tagline='No timeline information available'
          ></EmptyContent>
        )}
      </div>
    </Card>
  );
};
