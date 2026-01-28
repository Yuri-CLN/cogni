'use client';

import { IconHelpCircle, IconInfoCircle } from '@tabler/icons-react';
import React from 'react';
import { useUserCellViewMode } from './useUserCellViewMode';
import {
  Avatar,
  Badge,
  Flex,
  Hint,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Link,
  Separator,
  Skeleton,
  Text,
  type TextSize,
  VisuallyHidden,
} from '@/components/ui';
import type { AvatarSize } from '@/components/ui/Avatar/Avatar';

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

interface UserCellProps {
  value?: unknown;
  user?: {
    id: string | number;
    first_name?: string;
    last_name?: string;
    name?: string;
    email?: string;
    avatar?: string;
    photo_url?: string;
  };
  showEmail?: boolean;
  iconSize?: AvatarSize | string | number;
  size?: 'small' | 'medium' | 'large' | TextSize; // For avatar size determination (legacy) or text size
  render?: () => React.ReactNode;
  disableHoverCard?: boolean;
  maxVisible?: number;
  chipSize?: 'xsmall' | 'small' | 'medium';
  avatarOnly?: boolean;
  viewMode?: 'compact' | 'full'; // Force specific view mode, if not set allows toggle via global hook
}

function UserCell({
  value,
  user,
  showEmail = true,
  size,
  render,
  disableHoverCard = false,
  maxVisible = 2,
  chipSize = 'xsmall',
  iconSize,
  avatarOnly = false,
  viewMode: forcedViewMode,
}: UserCellProps) {
  // Use global hook for synchronized view mode across all UserCell components
  // Only use hook if not in avatarOnly mode and viewMode is not forced
  const { viewMode: globalViewMode, setViewMode } = useUserCellViewMode();

  // Determine effective view mode - use forced mode if provided, otherwise use global
  const effectiveViewMode = forcedViewMode ?? globalViewMode;
  const isForcedMode = forcedViewMode !== undefined;

  // Determine text size - if size is TextSize (not legacy 'small'|'medium'|'large'), use it; otherwise use default
  const textSize: TextSize = (() => {
    // If size is not provided, use default
    if (!size) {
      return '2xsmall';
    }

    // Legacy avatar sizes that should NOT be used as text size
    // These are used only for avatar size determination
    const legacyAvatarSizes: ('small' | 'medium' | 'large')[] = ['small', 'medium', 'large'];

    // If size is a legacy avatar size, don't use it as text size - use default instead
    if (legacyAvatarSizes.includes(size as 'small' | 'medium' | 'large')) {
      return '2xsmall';
    }

    // Otherwise, treat size as TextSize and use it
    // This covers all TextSize values like '3xsmall', '2xsmall', 'xsmall', 'default', 'large', etc.
    return size;
  })();

  // Normalize iconSize - handle both AvatarSize and string/number from DataCell
  const normalizedIconSize: AvatarSize = (() => {
    if (iconSize) {
      // If iconSize is already AvatarSize (string), use it
      if (typeof iconSize === 'string') {
        const validSizes: AvatarSize[] = [
          '3xsmall',
          '2xsmall',
          'xsmall',
          'small',
          'medium',
          'large',
          'xlarge',
          'xxlarge',
          'xxxlarge',
          'huge',
          'massive',
        ];
        if (validSizes.includes(iconSize as AvatarSize)) {
          return iconSize as AvatarSize;
        }
      }
    }
    // Fallback based on size prop (only if it's legacy size)
    // Legacy sizes are 'small', 'medium', 'large' - but 'medium' also exists in TextSize
    // So we check if size is explicitly one of legacy sizes
    if (size === 'small' || size === 'large') {
      return size === 'small' ? 'small' : 'large';
    }
    // If size is 'medium', it could be legacy or TextSize - use 'small' as safe default for avatar
    // If size is TextSize (like '2xsmall', '3xsmall', etc), use 'small' as default for avatar
    // If size is not provided, use 'small' as default for avatar
    return 'small';
  })();

  if (render) {
    return <>{render()}</>;
  }

  // Handle array of users
  if (Array.isArray(value)) {
    const users = value.filter(
      (item): item is UserCellProps['user'] =>
        typeof item === 'object' &&
        item !== null &&
        ('id' in item || 'name' in item || 'email' in item),
    );

    if (users.length === 0) {
      return (
        <Text size='2xsmall' color='gray'>
          —
        </Text>
      );
    }

    const visibleUsers = users.slice(0, maxVisible);
    const remainingCount = users.length - maxVisible;

    const getUserDisplayName = (userData: UserCellProps['user']) => {
      if (!userData) return 'Unknown';
      const firstName = userData.first_name || '';
      const lastName = userData.last_name || '';
      const name = userData.name || '';
      return name || `${firstName} ${lastName}`.trim() || userData.email || 'Unknown';
    };

    const getUserInitials = (userData: UserCellProps['user']) => {
      if (!userData) return '??';
      const firstName = userData.first_name || '';
      const lastName = userData.last_name || '';
      if (firstName && lastName) {
        return `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase();
      }
      const name = userData.name || '';
      return name.slice(0, 2).toUpperCase() || '??';
    };

    return (
      <Flex gap='1' wrap='wrap' align='center' className='data-cell__user'>
        {visibleUsers.map((userData, index) => {
          const displayName = getUserDisplayName(userData);
          const avatarSrc = userData?.avatar || userData?.photo_url;
          const initials = getUserInitials(userData);

          return (
            <Badge
              key={index}
              variant='surface'
              size={chipSize}
              startIcon={
                <Avatar
                  variant='surface'
                  src={avatarSrc}
                  alt={displayName}
                  size={normalizedIconSize || '2xsmall'}
                >
                  {initials}
                </Avatar>
              }
            >
              {displayName}
            </Badge>
          );
        })}
        {remainingCount > 0 && (
          <HoverCardRoot>
            <HoverCardTrigger>
              <Badge
                variant='surface'
                color='primary'
                size={chipSize}
                style={{ cursor: 'pointer' }}
              >
                +{remainingCount}
              </Badge>
            </HoverCardTrigger>
            <HoverCardContent size='2'>
              <Flex direction='column' gap='2'>
                <Text size='3xsmall' weight='medium'>
                  All users ({users.length})
                </Text>
                <Flex gap='1' wrap='wrap'>
                  {users.map((userData, index) => {
                    const displayName = getUserDisplayName(userData);
                    const avatarSrc = userData?.avatar || userData?.photo_url;
                    const initials = getUserInitials(userData);

                    return (
                      <Badge
                        key={index}
                        variant='surface'
                        size={chipSize}
                        startIcon={
                          <Avatar
                            variant='surface'
                            src={avatarSrc}
                            alt={displayName}
                            size={normalizedIconSize || 'xsmall'}
                          >
                            {initials}
                          </Avatar>
                        }
                      >
                        {displayName}
                      </Badge>
                    );
                  })}
                </Flex>
              </Flex>
            </HoverCardContent>
          </HoverCardRoot>
        )}
      </Flex>
    );
  }

  // Original logic for single user
  // Extract user data from user prop first, then fallback to value
  // If user prop is provided, use it (even if value is a string)
  const userData: UserCellProps['user'] | undefined =
    user ?? (isRecord(value) ? (value as UserCellProps['user']) : undefined);

  // Use normalized iconSize for avatar size
  const avatarSize = normalizedIconSize;

  // Avatar-only mode: show only avatar with hover card
  // Check this BEFORE checking if userData exists, so we can show avatar with question mark
  if (avatarOnly) {
    // If no user data, show dashed avatar with question mark icon
    if (!userData) {
      // Calculate icon size based on avatar size
      const iconSizeMap: Record<AvatarSize, number> = {
        '3xsmall': 8,
        '2xsmall': 10,
        xsmall: 10,
        small: 14,
        medium: 16,
        large: 18,
        xlarge: 20,
        xxlarge: 22,
        xxxlarge: 24,
        huge: 26,
        massive: 28,
      };
      const helpIconSize = iconSizeMap[avatarSize] || 14;

      if (disableHoverCard) {
        return (
          <Avatar variant='dashed' size={avatarSize}>
            <IconHelpCircle size={helpIconSize} style={{ color: 'var(--gray-9)' }} />
          </Avatar>
        );
      }

      return (
        <HoverCardRoot>
          <HoverCardTrigger asChild>
            <div style={{ display: 'inline-block', cursor: 'pointer' }}>
              <Avatar variant='dashed' size={avatarSize}>
                <IconHelpCircle size={helpIconSize} style={{ color: 'var(--gray-9)' }} />
              </Avatar>
            </div>
          </HoverCardTrigger>
          <HoverCardContent size='2'>
            <Flex direction='column' gap='2' style={{ width: '100%', minWidth: '200px' }}>
              <Text size='xsmall' weight='medium' color='gray'>
                No user assigned
              </Text>
            </Flex>
          </HoverCardContent>
        </HoverCardRoot>
      );
    }

    const firstName = userData.first_name || '';
    const lastName = userData.last_name || '';
    const email = userData.email || '';
    const name = userData.name || '';

    const fullName = name || `${firstName} ${lastName}`.trim() || 'Unknown';
    const displayName = fullName || email || 'Unknown';
    const avatarSrc = userData.avatar || userData.photo_url;
    const avatarAlt = displayName;
    const initials =
      firstName && lastName
        ? `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase()
        : displayName.slice(0, 2).toUpperCase();

    const hoverCardContent = (
      <Flex
        direction='column'
        gap='3'
        style={{ width: '100%', minWidth: '300px', maxWidth: '340px' }}
      >
        <Flex align='center' gap='2'>
          <Avatar variant='surface' src={avatarSrc} alt={avatarAlt} size={avatarSize}>
            {initials}
          </Avatar>
          <Flex direction='column' gap='0'>
            <Text size='xsmall' weight='medium'>
              {displayName}
            </Text>
            {email && (
              <Link
                href={`mailto:${email}`}
                size='xsmall'
                color='blue'
                onClick={(e) => e.stopPropagation()}
              >
                {email}
              </Link>
            )}
          </Flex>
        </Flex>
      </Flex>
    );

    if (disableHoverCard) {
      return (
        <Avatar variant='surface' src={avatarSrc} alt={avatarAlt} size={avatarSize}>
          {initials}
        </Avatar>
      );
    }

    return (
      <HoverCardRoot>
        <HoverCardTrigger asChild>
          <div style={{ display: 'inline-block', cursor: 'pointer' }}>
            <Avatar variant='surface' src={avatarSrc} alt={avatarAlt} size={avatarSize}>
              {initials}
            </Avatar>
          </div>
        </HoverCardTrigger>
        <HoverCardContent size='2'>{hoverCardContent}</HoverCardContent>
      </HoverCardRoot>
    );
  }

  // Fallback: if value is a string and no user prop, just display it as text
  if (!userData && typeof value === 'string' && value.trim() !== '') {
    return (
      <Text size='2xsmall' weight='medium'>
        {value}
      </Text>
    );
  }

  if (!userData) {
    return (
      <Text size='2xsmall' color='gray'>
        Unknown user
      </Text>
    );
  }

  const firstName = userData.first_name || '';
  const lastName = userData.last_name || '';
  const email = userData.email || '';
  const name = userData.name || '';

  const fullName = name || `${firstName} ${lastName}`.trim() || 'Unknown';

  const displayName = fullName || email || 'Unknown';
  const avatarSrc = userData.avatar || userData.photo_url;
  const avatarAlt = displayName;
  const initials =
    firstName && lastName
      ? `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

  // Handle click to toggle view mode
  // Only allow toggle if viewMode is not forced
  const handleClick = () => {
    // Don't allow toggle if mode is forced
    if (isForcedMode) {
      return;
    }
    const newMode = globalViewMode === 'compact' ? 'full' : 'compact';
    setViewMode(newMode);
  };

  // Hover card content
  const hoverCardContent = (
    <Flex
      direction='column'
      gap='3'
      style={{ width: '100%', minWidth: '300px', maxWidth: '340px' }}
    >
      <Flex align='center' gap='2'>
        <Avatar variant='surface' src={avatarSrc} alt={avatarAlt} size={avatarSize}>
          {initials}
        </Avatar>
        <Flex direction='column' gap='0'>
          <Text size='xsmall' weight='medium'>
            {displayName}
          </Text>
          {email && (
            <Link
              href={`mailto:${email}`}
              size='2xsmall'
              color='blue'
              onClick={(e) => e.stopPropagation()}
            >
              {email}
            </Link>
          )}
        </Flex>
      </Flex>
      <Separator />
      {!isForcedMode && <Hint icon={<IconInfoCircle />}>Click to change view</Hint>}
    </Flex>
  );

  // Determine cursor style - only pointer if toggle is allowed
  const cursorStyle = isForcedMode ? 'default' : 'pointer';

  // Cell content based on view mode
  const cellContent =
    effectiveViewMode === 'compact' ? (
      <Flex
        align='center'
        gap='2'
        className='data-cell__user data-cell--has-hover-card'
        style={{ cursor: cursorStyle }}
        onClick={handleClick}
      >
        <VisuallyHidden>
          <Avatar
            variant='surface'
            src={avatarSrc}
            alt={avatarAlt}
            size={normalizedIconSize || 'xsmall'}
          >
            {initials}
          </Avatar>
        </VisuallyHidden>
        <Flex direction='column' gap='0'>
          {showEmail && email ? (
            <Text size={textSize} className='hasHoverCard'>
              {email}
            </Text>
          ) : (
            <Text size={textSize} weight='medium' className='hasHoverCard'>
              {displayName}
            </Text>
          )}
        </Flex>
      </Flex>
    ) : (
      <Flex
        align='center'
        gap='2'
        className='data-cell__user data-cell--has-hover-card'
        style={{ cursor: cursorStyle }}
        onClick={handleClick}
      >
        <Avatar variant='surface' src={avatarSrc} alt={avatarAlt} size={avatarSize}>
          {initials}
        </Avatar>
        <Flex direction='column' gap='0'>
          <Text size={textSize} weight='medium' className='hasHoverCard'>
            {displayName}
          </Text>
          {showEmail && email && (
            <Text size={textSize} color='gray'>
              {email}
            </Text>
          )}
        </Flex>
      </Flex>
    );

  // Wrap with HoverCard if not disabled
  if (disableHoverCard) {
    return cellContent;
  }

  return (
    <HoverCardRoot>
      <HoverCardTrigger asChild>{cellContent}</HoverCardTrigger>
      <HoverCardContent size='2'>{hoverCardContent}</HoverCardContent>
    </HoverCardRoot>
  );
}

export function UserCellSkeleton() {
  return (
    <Flex align='center' gap='2'>
      <Skeleton style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
      <Flex direction='column' gap='1'>
        <Skeleton style={{ width: '120px', height: '14px', borderRadius: '4px' }} />
        <Skeleton style={{ width: '100px', height: '12px', borderRadius: '4px' }} />
      </Flex>
    </Flex>
  );
}

export default UserCell;
