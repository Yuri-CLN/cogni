'use client';

import { IconAlertTriangle, IconCircleCheck, IconUsers } from '@tabler/icons-react';
import React, { useMemo } from 'react';
import { MissingResourceCard } from './MissingResourceCard';
import { ProjectTeamMemberCard, type ProjectTeamMemberCardMember } from './ProjectTeamMemberCard';
import { Card, CardContent, CardHeader, EmptyContent, Section } from '@/components/ui';
import type { Assignment } from '@/types/AppData';

interface ProjectTeamProps {
  assignments: Assignment[];
}

// Helper function to get file name from assignment
const getFileName = (assignment: Assignment): string => {
  // Try to extract filename from various possible sources
  if (assignment.inbound_file?.file_name) return assignment.inbound_file.file_name;
  if (assignment.title) return assignment.title;
  if (assignment.id) return `Assignment #${assignment.id}`;
  return 'Untitled Assignment';
};

export const ProjectTeam: React.FC<ProjectTeamProps> = ({ assignments }) => {
  // Extract team members from resource_id (not assignee_id)
  const teamMembers = useMemo((): ProjectTeamMemberCardMember[] => {
    const memberMap = new Map<string, ProjectTeamMemberCardMember>();

    assignments.forEach((assignment) => {
      const resourceUser = assignment.resource_user;
      if (resourceUser && resourceUser.id) {
        const memberKey = String(resourceUser.id);
        const existing = memberMap.get(memberKey);
        const language =
          typeof assignment.target_locale === 'string'
            ? assignment.target_locale
            : assignment.target_locale?.code || '';

        if (existing) {
          existing.assignmentCount++;
          if (language && !existing.languages.includes(language)) {
            existing.languages.push(language);
          }
        } else {
          memberMap.set(memberKey, {
            id: resourceUser.id,
            name: resourceUser.name,
            email: resourceUser.email,
            photo_url: resourceUser.photo_url,
            assignmentCount: 1,
            languages: language ? [language] : [],
          });
        }
      }
    });

    return Array.from(memberMap.values()).sort((a, b) => b.assignmentCount - a.assignmentCount);
  }, [assignments]);

  // Find assignments missing resourcing
  const missingResourceAssignments = useMemo((): Assignment[] => {
    return assignments
      .filter((assignment) => !assignment.resource_user || !assignment.resource_user.id)
      .sort((a, b) => {
        if (!a.target_date && !b.target_date) return 0;
        if (!a.target_date) return 1;
        if (!b.target_date) return -1;
        return new Date(a.target_date).getTime() - new Date(b.target_date).getTime();
      });
  }, [assignments]);

  return (
    <Section className='project-team'>
      <div className='project-team__layout'>
        <Card variant='surface' className='project-team__section-card'>
          <CardHeader
            divider
            className='project-team__section-header'
            startSlot={<IconUsers size={18} />}
            cardTitle={`Team Members (${teamMembers.length})`}
          />
          <CardContent className='project-team__section-content'>
            {teamMembers.length > 0 ? (
              <div className='project-team__grid project-team__grid--members'>
                {teamMembers.map((member) => (
                  <ProjectTeamMemberCard key={member.id} member={member} />
                ))}
              </div>
            ) : (
              <EmptyContent
                withIconBox
                variant='surface'
                size='medium'
                state='default'
                title='No team members yet'
                description='No team members are assigned to resources for this project.'
                icon={<IconUsers size={18} />}
              />
            )}
          </CardContent>
        </Card>

        <Card className='project-team__section-card'>
          <CardHeader
            divider
            className='project-team__section-header'
            startSlot={<IconAlertTriangle size={18} />}
            cardTitle={`Missing Resources (${missingResourceAssignments.length})`}
          />
          <CardContent className='project-team__section-content'>
            {missingResourceAssignments.length > 0 ? (
              <div className='project-team__grid project-team__grid--missing'>
                {missingResourceAssignments.map((assignment) => (
                  <MissingResourceCard
                    key={assignment.id}
                    assignment={assignment}
                    fileName={getFileName(assignment)}
                  />
                ))}
              </div>
            ) : (
              <EmptyContent
                withIconBox
                variant='surface'
                size='medium'
                state='success'
                title='All set'
                description='All assignments have resources assigned.'
                icon={<IconCircleCheck size={18} />}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </Section>
  );
};
