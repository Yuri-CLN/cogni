import Link from 'next/link';
import type { CardProps } from '@/components/ui/Card/Card';
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  DataList,
  Flex,
  Text,
} from '@/components/ui';

export interface ProjectTeamMemberCardMember {
  id: number | string;
  name: string;
  email?: string;
  photo_url?: string;
  assignmentCount: number;
  languages: string[];
}

interface ProjectTeamMemberCardProps extends Omit<CardProps, 'children'> {
  member: ProjectTeamMemberCardMember;
}

export function ProjectTeamMemberCard({
  member,
  className,
  ...cardProps
}: ProjectTeamMemberCardProps) {
  const userHref = `/users/${String(member.id)}`;

  return (
    <Card
      size='small'
      variant='contained'
      color='secondary'
      disablePadding
      className={className ? `project-team__member-card ${className}` : 'project-team__member-card'}
      {...cardProps}
    >
      <Card size='small' variant='classic' className='project-team__member-card-inner'>
        <CardHeader
          size='small'
          className='project-team__member-card-header'
          startSlot={
            <Avatar
              src={member.photo_url}
              fallback={member.name?.[0]?.toUpperCase() || 'U'}
              size='medium'
              variant='surface'
              color='secondary'
            />
          }
          cardTitle={
            <Flex className='project-team__member-card-title' direction='column' gap='1'>
              <Link href={userHref} className='project-team__member-card-name-link'>
                <DataCell underlinedLink noWrapper type='userName' value={member.name} />
              </Link>
              {member.email ? (
                <DataCell
                  noWrapper
                  size='3xsmall'
                  linkSize='3xsmall'
                  type='email'
                  value={member.email}
                  truncate
                />
              ) : (
                <Text size='3xsmall' color='gray'>
                  —
                </Text>
              )}
            </Flex>
          }
        />
      </Card>

      <CardContent className='project-team__member-card-content'>
        <DataList
          className='project-team__member-card-data'
          size='small'
          orientation='horizontal'
          alignValues='end'
          items={[
            {
              label: 'Assignments:',
              value: (
                <DataCell noWrapper type='count' size='xsmall' value={member.assignmentCount} />
              ),
            },
            {
              label: 'Languages:',
              value: <DataCell noWrapper size='xsmall' type='languages' value={member.languages} />,
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}
