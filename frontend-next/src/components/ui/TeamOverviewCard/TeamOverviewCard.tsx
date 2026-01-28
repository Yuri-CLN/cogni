'use client';

import { IconActivity, IconUserPlus, IconUsers, IconWorld } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Card, CardContent, CardHeader, LocaleTag } from '@/components/ui';
import type { User } from '@/types/AppData';

interface UserLanguageBreakdown {
  language: string;
  languageCode: string;
  count: number;
  percentage: number;
}

interface TeamOverviewCardProps {
  localUsers: User[];
  nLocales: unknown[];
  userLanguageBreakdown: UserLanguageBreakdown[];
  projectLanguageBreakdown: UserLanguageBreakdown[];
}

export const TeamOverviewCard: React.FC<TeamOverviewCardProps> = ({
  localUsers,
  userLanguageBreakdown,
  projectLanguageBreakdown,
}) => {
  useRouter();

  return (
    <Card>
      <CardHeader
        startSlot={<IconUsers />}
        cardTitle=' Team Overview'
        // onClick={() => router.push('/users')}
      />
      <CardContent style={{ padding: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* User Statistics Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}
          >
            {/* Total Users */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'var(--accent-2)',
                borderRadius: '8px',
                border: '1px solid var(--accent-6)',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    color: 'var(--accent-11)',
                    marginBottom: '4px',
                  }}
                >
                  {localUsers.length}
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    color: 'var(--accent-10)',
                  }}
                >
                  Total Users
                </div>
              </div>
              <IconUsers size={32} style={{ color: 'var(--accent-9)' }} />
            </div>

            {/* Active Users */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'var(--green-2)',
                borderRadius: '8px',
                border: '1px solid var(--green-6)',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    color: 'var(--green-11)',
                    marginBottom: '4px',
                  }}
                >
                  {
                    localUsers.filter((user) => {
                      if (!user.athena_last_login_at) return false;
                      const lastLogin = new Date(user.athena_last_login_at);
                      const oneMonthAgo = new Date();
                      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                      return lastLogin >= oneMonthAgo;
                    }).length
                  }
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    color: 'var(--green-10)',
                  }}
                >
                  Active Users
                </div>
              </div>
              <IconActivity size={32} style={{ color: 'var(--green-9)' }} />
            </div>

            {/* New Users */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px',
                background: 'var(--green-2)',
                borderRadius: '8px',
                border: '1px solid var(--green-6)',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    color: 'var(--green-11)',
                    marginBottom: '4px',
                  }}
                >
                  {
                    localUsers.filter((user) => {
                      if (!user.created_at) return false;
                      const createdAt = new Date(user.created_at);
                      const thisMonth = new Date();
                      thisMonth.setDate(1);
                      thisMonth.setHours(0, 0, 0, 0);
                      return createdAt >= thisMonth;
                    }).length
                  }
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    color: 'var(--green-10)',
                  }}
                >
                  New Users
                </div>
              </div>
              <IconUserPlus size={32} style={{ color: 'var(--green-9)' }} />
            </div>
          </div>

          {/* Language Breakdown - Team and Project Languages */}
          <div>
            {/* Team Languages */}
            <Card style={{ marginBottom: '16px' }}>
              <CardHeader startSlot={<IconWorld />} cardTitle='Team Languages' style={{}}>
                Team Languages
              </CardHeader>

              {/* Enhanced Horizontal Stacked Bar with Labels Above and Below */}
              <CardContent
                style={{
                  position: 'relative',
                  marginBottom: '16px',
                }}
              >
                {/* Tags Above Bar - Hidden by Default */}
                <div
                  style={{
                    height: '18px',
                    position: 'relative',
                    marginBottom: '4px',
                  }}
                >
                  {userLanguageBreakdown.map((item, index) => {
                    const startPosition = userLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    return (
                      <div
                        key={`tag-${item.language}`}
                        id={`tag-${index}`}
                        style={{
                          position: 'absolute',
                          left: `${startPosition + item.percentage / 2}%`,
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          justifyContent: 'center',
                          opacity: 0,
                          transition: 'opacity 0.2s ease',
                        }}
                      >
                        <LocaleTag
                          localeCode={item.languageCode}
                          size='small'
                          style={{
                            backgroundColor: 'var(--gray-1)',
                            borderColor: 'var(--gray-4)',
                            color: 'var(--gray-11)',
                            fontSize: '8px',
                            padding: '1px 4px',
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Bar Chart */}
                <div
                  style={{
                    height: '32px',
                    background: 'var(--gray-2)',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    position: 'relative',
                    border: '1px solid var(--gray-5)',
                  }}
                >
                  {userLanguageBreakdown.map((item, index) => {
                    const startPosition = userLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    // Use indigo system colors
                    const colors = [
                      '#e0e7ff', // indigo-1
                      '#c7d2fe', // indigo-2
                      '#a5b4fc', // indigo-3
                      '#818cf8', // indigo-4
                      '#6366f1', // indigo-5
                      '#4f46e5', // indigo-6
                      '#4338ca', // indigo-7
                      '#3730a3', // indigo-8
                      '#312e81', // indigo-9
                      '#1e1b4b', // indigo-10
                    ];

                    return (
                      <div
                        key={item.language}
                        data-segment-index={index}
                        style={{
                          position: 'absolute',
                          left: `${startPosition}%`,
                          width: `${Math.max(item.percentage, 1)}%`,
                          height: '100%',
                          background: colors[index % colors.length],
                          transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'pointer',
                          minWidth: '4px',
                          animation: `slideInFromLeft 0.8s ease-out ${index * 0.1}s both`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.filter = 'brightness(1.1)';
                          e.currentTarget.style.zIndex = '10';

                          // Show corresponding tag
                          const tag = document.getElementById(`tag-${index}`);
                          if (tag) {
                            tag.style.opacity = '1';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.filter = 'brightness(1)';
                          e.currentTarget.style.zIndex = '1';

                          // Hide corresponding tag
                          const tag = document.getElementById(`tag-${index}`);
                          if (tag) {
                            tag.style.opacity = '0';
                          }
                        }}
                      />
                    );
                  })}
                </div>

                {/* Numbers and Percentages Below Bar */}
                <div
                  style={{
                    height: '32px',
                    position: 'relative',
                    marginTop: '4px',
                  }}
                >
                  {userLanguageBreakdown.map((item, index) => {
                    const startPosition = userLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    return (
                      <div
                        key={`percentage-${item.language}`}
                        style={{
                          position: 'absolute',
                          left: `${startPosition + item.percentage / 2}%`,
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '10px',
                            color: 'var(--gray-12)',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                          }}
                        >
                          {item.count}
                        </div>
                        <div
                          style={{
                            fontSize: '8px',
                            color: 'var(--gray-10)',
                            fontWeight: '500',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                          }}
                        >
                          {item.percentage}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Project Languages */}
            <Card size='small'>
              <CardHeader startSlot={<IconWorld />} cardTitle='Project Languages' divider />

              {/* Enhanced Horizontal Stacked Bar with Labels Above and Below */}
              <div
                style={{
                  position: 'relative',
                  marginBottom: '16px',
                }}
              >
                {/* Tags Above Bar - Hidden by Default */}
                <div
                  style={{
                    height: '18px',
                    position: 'relative',
                    marginBottom: '4px',
                  }}
                >
                  {projectLanguageBreakdown.map((item, index) => {
                    const startPosition = projectLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    return (
                      <div
                        key={`tag-${item.language}`}
                        id={`project-tag-${index}`}
                        style={{
                          position: 'absolute',
                          left: `${startPosition + item.percentage / 2}%`,
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          justifyContent: 'center',
                          opacity: 0,
                          transition: 'opacity 0.2s ease',
                        }}
                      >
                        <LocaleTag
                          localeCode={item.languageCode}
                          size='small'
                          style={{
                            backgroundColor: 'var(--gray-1)',
                            borderColor: 'var(--gray-4)',
                            color: 'var(--gray-11)',
                            fontSize: '8px',
                            padding: '1px 4px',
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Bar Chart */}
                <div
                  style={{
                    height: '32px',
                    background: 'var(--gray-2)',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    position: 'relative',
                    border: '1px solid var(--gray-5)',
                  }}
                >
                  {projectLanguageBreakdown.map((item, index) => {
                    const startPosition = projectLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    // Use indigo system colors
                    const colors = [
                      '#e0e7ff', // indigo-1
                      '#c7d2fe', // indigo-2
                      '#a5b4fc', // indigo-3
                      '#818cf8', // indigo-4
                      '#6366f1', // indigo-5
                      '#4f46e5', // indigo-6
                      '#4338ca', // indigo-7
                      '#3730a3', // indigo-8
                      '#312e81', // indigo-9
                      '#1e1b4b', // indigo-10
                    ];

                    return (
                      <div
                        key={item.language}
                        data-segment-index={index}
                        style={{
                          position: 'absolute',
                          left: `${startPosition}%`,
                          width: `${Math.max(item.percentage, 1)}%`,
                          height: '100%',
                          background: colors[index % colors.length],
                          transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'pointer',
                          minWidth: '4px',
                          animation: `slideInFromLeft 0.8s ease-out ${index * 0.1}s both`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.filter = 'brightness(1.1)';
                          e.currentTarget.style.zIndex = '10';

                          // Show corresponding tag
                          const tag = document.getElementById(`project-tag-${index}`);
                          if (tag) {
                            tag.style.opacity = '1';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.filter = 'brightness(1)';
                          e.currentTarget.style.zIndex = '1';

                          // Hide corresponding tag
                          const tag = document.getElementById(`project-tag-${index}`);
                          if (tag) {
                            tag.style.opacity = '0';
                          }
                        }}
                      />
                    );
                  })}
                </div>

                {/* Numbers and Percentages Below Bar */}
                <div
                  style={{
                    height: '32px',
                    position: 'relative',
                    marginTop: '4px',
                  }}
                >
                  {projectLanguageBreakdown.map((item, index) => {
                    const startPosition = projectLanguageBreakdown
                      .slice(0, index)
                      .reduce((sum, d) => sum + d.percentage, 0);

                    return (
                      <div
                        key={`percentage-${item.language}`}
                        style={{
                          position: 'absolute',
                          left: `${startPosition + item.percentage / 2}%`,
                          transform: 'translateX(-50%)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '10px',
                            color: 'var(--gray-12)',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                          }}
                        >
                          {item.count}
                        </div>
                        <div
                          style={{
                            fontSize: '8px',
                            color: 'var(--gray-10)',
                            fontWeight: '500',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                          }}
                        >
                          {item.percentage}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamOverviewCard;
