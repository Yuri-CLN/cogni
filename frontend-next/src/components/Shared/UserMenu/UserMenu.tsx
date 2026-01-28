'use client';

import { Flex } from '@radix-ui/themes';
import {
  IconBuilding,
  IconChevronDown,
  IconChevronRight,
  IconHelpCircle,
  IconLogout2,
  IconReplaceUser,
  IconShield,
  IconUser,
} from '@tabler/icons-react';
import { clsx } from 'clsx';
import React, { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/Layout';
import {
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ListItem,
  Text,
  VisuallyHidden,
} from '@/components/ui';
import { useZendeskAuth } from '@/hooks/useZendeskAuth';
import type { User } from '@/types/AppData';

interface UserMenuProps {
  user: User | null;
  modules?: string[];
  onNavigate?: (href: string) => void;
  onLogout?: () => void;
  variant?: 'header' | 'sidebar';
}

/**
 * UserMenu - Unified user menu component for both header and sidebar.
 * Use variant prop to differentiate between header and sidebar layouts.
 */
export const UserMenu: React.FC<UserMenuProps> = ({
  user,
  modules = [],
  onLogout,
  variant = 'header',
}) => {
  const { ZendeskForm, handleZendeskAuth } = useZendeskAuth();
  const isMockMode = process.env.NEXT_PUBLIC_MOCK_AUTH === 'true';
  // Check if user has access to "pm" or "core" modules
  // Show "Select System" if modules array contains "pm" or "core"
  const allowedModules: Array<'pm' | 'core'> = ['pm', 'core'];
  const canChooseSystem = allowedModules.some((module) => modules.includes(module));
  const isSidebarVariant = variant === 'sidebar';
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Determine display user with proper fallbacks
  // Prevent hydration mismatch by using consistent fallback on server
  const displayUser = isMounted
    ? user
      ? {
          name:
            user.name ||
            user.first_name ||
            user.last_name ||
            user.email ||
            (isMockMode ? 'Mock User' : 'Mocked User'),
          email: user.email || 'mockeduser@gmail.com',
          photo_url: user.photo_url || '',
          organization: user.account?.organization?.name || '',
          role: user.account?.role?.name || '',
        }
      : isMockMode
        ? {
            name: 'Mock User',
            email: 'mockeduser@gmail.com',
            photo_url: '',
            organization: '',
            role: '',
          }
        : { name: 'User Not Found', email: '', photo_url: '', organization: '', role: '' }
    : {
        // Consistent fallback for server-side rendering
        name: 'Loading...',
        email: '',
        photo_url: '',
        organization: '',
        role: '',
      };

  const handleSupportClick = async () => {
    await handleZendeskAuth();
  };

  const handleSelectSystemClick = () => {
    window.location.href = '/source-choose/';
  };

  // Render trigger based on variant
  const renderTrigger = () => {
    if (isSidebarVariant) {
      return (
        <Button asChild variant='surface' color='secondary'>
          <ListItem
            startIcon={
              <Avatar
                size='small'
                color='default'
                highContrast
                variant='surface'
                src={displayUser.photo_url}
                alt={displayUser.name}
                fallback={<IconUser className='user-menu__avatar-fallback' />}
                className='user-menu__avatar'
              />
            }
            primary={displayUser.name}
            secondary={displayUser.email}
            className={clsx(
              'user-menu__trigger',
              variant === 'sidebar' && 'user-menu__trigger--sidebar',
            )}
            primaryProps={{
              truncate: true,
              size: '3xsmall',
              color: 'textPrimary',
              className: 'user-menu__name',
            }}
            secondaryProps={{
              truncate: true,
              // as: 'span',
              size: '3xsmall',
              color: 'textSecondary',
              className: 'user-menu__email',
            }}
            selected={isOpen}
            endIcon={<IconChevronRight className='user-menu__chevron' />}
          />
        </Button>
      );
    }

    // Header variant trigger
    return (
      <Button className='user-menu__trigger' type='button' size='small' asChild>
        <ListItem
          startIcon={
            <Avatar
              size='small'
              color='default'
              highContrast
              variant='surface'
              src={displayUser.photo_url}
              alt={displayUser.name}
              fallback={<IconUser className='user-menu__avatar-fallback' />}
              className='user-menu__avatar'
            />
          }
          endIcon={<IconChevronDown className='user-menu__chevron' />}
          selected={isOpen}
          contentProps={{
            style: {
              gap: 'var(--space-0)',
            },
          }}
          primary={
            displayUser.name && (
              <Text
                truncate
                as='span'
                size='xsmall'
                color='textPrimary'
                className='user-menu__name'
              >
                {displayUser.name}
              </Text>
            )
          }
          secondary={
            displayUser.email && (
              <Text
                truncate
                as='span'
                size='3xsmall'
                color='textSecondary'
                className='user-menu__email'
              >
                {displayUser.email}
              </Text>
            )
          }
        />
      </Button>
    );
  };

  return (
    <>
      <ZendeskForm />
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger>{renderTrigger()}</DropdownMenuTrigger>
        <DropdownMenuContent
          variant='soft'
          className='user-menu__dropdown'
          align={isSidebarVariant ? 'start' : 'end'}
          side={isSidebarVariant ? 'right' : undefined}
        >
          {(displayUser.name || displayUser.email) && (
            <>
              <ListItem
                disableHoverEffect
                className='user-menu__dropdown-header'
                size='xsmall'
                primary={displayUser.name}
                secondary={displayUser.email}
              />
              {(displayUser.organization || displayUser.role) && (
                <>
                  {displayUser.organization && (
                    <DropdownMenuItem asChild>
                      <ListItem
                        disableHoverEffect
                        size='xsmall'
                        startIcon={<IconBuilding className='user-menu__icon' />}
                        secondary='Organization'
                        endIcon={
                          <Badge size='small' variant='soft' color='secondary'>
                            {displayUser.organization}
                          </Badge>
                        }
                      />
                    </DropdownMenuItem>
                  )}
                  {displayUser.role && (
                    <DropdownMenuItem asChild>
                      <ListItem
                        disableHoverEffect
                        size='xsmall'
                        startIcon={<IconShield className='user-menu__icon' />}
                        secondary='Role'
                        endIcon={
                          <Badge size='small' variant='soft' color='secondary'>
                            {displayUser.role}
                          </Badge>
                        }
                      />
                    </DropdownMenuItem>
                  )}
                </>
              )}
              <DropdownMenuSeparator />
            </>
          )}
          <>
            <Flex direction='column' px='2'>
              <VisuallyHidden>
                <Text size='3xsmall' color='secondary' style={{ marginBottom: 'var(--space-2)' }}>
                  Theme
                </Text>
              </VisuallyHidden>
              <ThemeToggle variant='segmented' showSystem={true} />
            </Flex>
            <DropdownMenuSeparator />
          </>

          {canChooseSystem && (
            <DropdownMenuItem asChild onSelect={handleSelectSystemClick}>
              <ListItem
                startIcon={<IconReplaceUser className='user-menu__icon' />}
                primary='Select System'
              />
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild onSelect={() => void handleSupportClick()}>
            <ListItem
              startIcon={<IconHelpCircle className='user-menu__icon' />}
              primary='Support'
            />
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild onSelect={onLogout}>
            <ListItem
              startIcon={<IconLogout2 className='user-menu__icon' />}
              primary='Logout'
              className='user-menu__logout'
            />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
