import Link from 'next/link';
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  DataList,
  StatusChip,
} from '@/components/ui';
import { normalizeStatus } from '@/components/ui/StatusChip/config';
import type { User } from '@/types/AppData';

interface UserCardProps {
  user: User;
  currentOrganizationId?: string;
}

export function UserCard({ user, currentOrganizationId }: UserCardProps) {
  const languagesSource: string[] = [];

  if (Array.isArray(user.languages)) {
    languagesSource.push(...user.languages);
  }

  if (Array.isArray(user.details?.languages)) {
    languagesSource.push(...user.details.languages);
  }

  const uniqueLanguages = Array.from(
    new Set(languagesSource.filter((language) => typeof language === 'string' && language.trim())),
  );

  // Get current organization role from athena_roles
  let currentOrgRole: string | undefined;
  if (currentOrganizationId && user.athena_roles) {
    currentOrgRole = user.athena_roles[currentOrganizationId];
  }

  // Normalize orgRole for StatusChip using centralized normalization
  const normalizedOrgRole = currentOrgRole ? normalizeStatus(currentOrgRole) : undefined;

  return (
    <Card
      // style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}
      size='small'
      variant='contained'
      color='secondary'
      disablePadding
      // asChild
    >
      <Card size='small' variant='classic'>
        {/*<Link href={`/users/${user.id}`}>*/}

        <CardHeader
          size='small'
          style={{ paddingBottom: 0, marginBottom: 'auto' }}
          startSlot={
            <Avatar
              src={user.photo_url}
              fallback={user.name?.[0]?.toUpperCase() || 'U'}
              size='medium'
              variant='surface'
              color='secondary'
            />
          }
          cardTitle={
            <Link
              href={`/users/${user.id}`}
              style={{
                display: 'block',
                minWidth: 0,
                maxWidth: '100%',
              }}
            >
              <DataCell underlinedLink noWrapper type='userName' value={user.name} />
            </Link>
          }
          description={
            <DataCell
              noWrapper
              size='3xsmall'
              linkSize='3xsmall'
              type='email'
              value={user.email}
              truncate
            />
          }
        />
      </Card>
      <CardContent
        style={{
          justifySelf: 'flex-end',
          marginTop: 'auto !important',
        }}
      >
        <DataList
          style={{
            display: 'grid',
            minWidth: 0,
            justifySelf: 'flex-end',
            '--label-min-width': 'auto',
            // gridTemplateColumns: '1fr 1fr 1fr',
            // gap: 'var(--space-8)',
          }}
          size='small'
          orientation='horizontal'
          items={[
            {
              label: 'Athena:',
              value: (
                <StatusChip
                  entityType='user'
                  status={user.access_to_athena ? 'access_to_athena' : 'no_athena_access'}
                  size='xsmall'
                />

                /*   {normalizedOrgRole && (
                      <StatusChip
                        entityType='user'
                        status={normalizedOrgRole}
                        size='xsmall'
                        label={currentOrgRole}
                      />
                    )}*/
              ),
            },
            {
              label: 'Role:',
              value: (
                <DataCell
                  noWrapper
                  type='status'
                  badgeSize='xsmall'
                  size='xsmall'
                  entityType='user'
                  value={normalizedOrgRole}
                />
              ),
            },
            {
              label: 'Language(s):',
              value: <DataCell noWrapper size='xsmall' type='languages' value={uniqueLanguages} />,
            },
          ]}
        />

        {/*{uniqueLanguages.length > 0 && (
            <Flex wrap='wrap'>
              {uniqueLanguages.map((language) => (
                <LanguageChip key={language} localeCode={language} size='xsmall' />
              ))}
            </Flex>
          )}*/}
      </CardContent>

      {/*</Link>*/}
    </Card>
  );
}
