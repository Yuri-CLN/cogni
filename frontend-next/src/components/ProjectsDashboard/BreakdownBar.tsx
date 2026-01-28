'use client';

import React, { useMemo } from 'react';
import { Card, CardHeader, SegmentedControl } from '@/components/ui';
import type { SegmentedControlItem } from '@/components/ui/SegmentedControl';

export interface ChartDataItem {
  status?: string;
  key?: string;
  label: string;
  count: number;
  percentage: number;
  /**
   * Base icon color for icon-only UIs (e.g. segmented control items).
   * Typically comes from StatusChip tokens (e.g. var(--accent-11)).
   */
  color: string;
  /**
   * Optional override for icon/text color.
   */
  faceColor?: string;
  /**
   * Status icon ReactNode (uses currentColor), suitable for wrapping in a colored span.
   */
  iconNode: React.ReactNode;
  order?: number;
  // Chart styles matching Badge appearance (from getStatusChartStyles)
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

interface BreakdownBarProps {
  data: ChartDataItem[];
  selectedItem: string | null;
  onItemClick: (item: string) => void;
  title: string;
  hasAnimated: boolean;
}

export const BreakdownBar: React.FC<BreakdownBarProps> = ({
  data,
  selectedItem,
  onItemClick,
  title,
  hasAnimated,
}) => {
  // Prepare items for SegmentedControl
  // Use 'all' instead of empty string because Radix UI SegmentedControl doesn't work well with empty strings
  const segmentedItems = useMemo((): SegmentedControlItem[] => {
    const totalCount = data.reduce((sum, item) => sum + item.count, 0);

    const items: SegmentedControlItem[] = [
      {
        value: 'all',
        label: `All (${totalCount})`,
      },
    ];

    data.forEach((item) => {
      const itemKey = item.status ?? item.key ?? '';
      // Use faceColor if available, otherwise use color
      const iconColor = item.faceColor || item.color;
      items.push({
        value: itemKey,
        label: `${item.label} (${item.count})`,
        icon: (
          <span style={{ color: iconColor, display: 'inline-flex', alignItems: 'center' }}>
            {item.iconNode}
          </span>
        ),
      });
    });

    return items;
  }, [data]);

  return (
    <Card size='small' mb='4' color='default' variant='contained'>
      <CardHeader
        cardTitle={title}
        // SegmentedControl Filter
        endSlot={
          <div
            style={{
              animation: !hasAnimated ? 'fadeInUp 0.4s ease-out 0.6s both' : 'none',
            }}
          >
            <SegmentedControl
              items={segmentedItems}
              value={selectedItem || 'all'}
              onValueChange={onItemClick}
              size='small'
              variant='surface'
              fullWidth={true}
            />
          </div>
        }
      />

      {/* Chart Container */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Full-width bar */}
        <div
          style={{
            width: '100%',
            height: '48px',
            display: 'flex',
            gap: '2px',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: 'var(--gray-2)',
            padding: '1px',
          }}
        >
          {data.map((item, index) => {
            const itemKey = item.status ?? item.key ?? '';
            const isSelected = selectedItem === itemKey;

            // Use gray-12 for selected segment, otherwise use fill from chart styles or color
            const backgroundColor = isSelected ? 'var(--gray-12)' : item.fill || item.color;

            // Build border styles - apply stroke styles
            const borderStyles: React.CSSProperties = {};

            // Apply stroke styles from chart styles if available (but not for selected segment)
            if (!isSelected && item.stroke) {
              const strokeWidth = item.strokeWidth !== undefined ? item.strokeWidth : 1;
              const borderStyle = item.strokeDasharray ? 'dashed' : 'solid';

              // Apply stroke to all borders
              borderStyles.border = `${strokeWidth}px ${borderStyle} ${item.stroke}`;

              // Note: CSS doesn't support borderDasharray per side, so dashed style applies to all sides
              // The visual effect will still match the Badge styling intent
            } else {
              // Fallback: no borders if no stroke or if selected
              borderStyles.border = 'none';
            }

            // Add border radius for rounded corners
            borderStyles.borderRadius = '4px';

            return (
              <div
                key={itemKey}
                onClick={() => onItemClick(itemKey)}
                style={{
                  flex: `0 0 ${item.percentage}%`,
                  backgroundColor,
                  ...borderStyles,
                  cursor: 'pointer',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isSelected ? 'scaleY(1)' : 'scaleY(1)',
                  filter: isSelected ? 'brightness(1.1)' : 'brightness(1)',
                  boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                  zIndex: isSelected ? 2 : 1,
                  animation: !hasAnimated
                    ? `barGrow 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s both`
                    : 'none',
                }}
                title={`${item.label}: ${item.count} projects (${item.percentage.toFixed(1)}%)`}
              >
                {/* Content - always show icon and count with accent-a6 background */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 'var(--space-1)',
                    backgroundColor: 'var(--gray-a8)',
                    color: 'var(--gray-contrast)',
                    padding: 'var(--space-1) var(--space-1)',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                    lineHeight: 1,
                    animation: !hasAnimated
                      ? `fadeInUp 0.4s ease-out ${index * 0.1 + 0.3}s both`
                      : 'none',
                  }}
                >
                  <span
                    style={{
                      color: 'var(--accent-contrast)',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {item.iconNode}
                  </span>
                  <span>{item.count}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes barGrow {
          from {
            transform: scaleX(0);
            opacity: 0;
          }
          to {
            transform: scaleX(1);
            opacity: 1;
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </Card>
  );
};
