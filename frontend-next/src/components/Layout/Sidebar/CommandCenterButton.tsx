'use client';

import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { SidebarMenuItem } from './SidebarMenuItem';
import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  EmptyContent,
  Kbd,
  Text,
  TextField,
} from '@/components/ui';
import { menuItems } from '@/constants/mainMenu';
import { useZendeskAuth } from '@/hooks/useZendeskAuth';
import { filterMenuItemsByPermissions } from '@/permissions';
import { useAppSelector } from '@/store/hooks';
import { selectPermissions } from '@/store/selectors/userSelectors';
import { IconArrowsUpDown, IconHelpCircle, IconSearch } from '@tabler/icons-react';

export function CommandCenterButton() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const permissions = useAppSelector(selectPermissions);
  const { ZendeskForm, handleZendeskAuth } = useZendeskAuth();

  // Open with Cmd+K (Mac) or Ctrl+K (Windows/Linux)
  useHotkeys(
    'mod+k',
    (e) => {
      e.preventDefault();
      setOpen((v) => !v);
    },
    {
      enableOnFormTags: ['input', 'textarea'],
      enableOnContentEditable: false,
      preventDefault: true,
    },
    [open],
  );

  // Open with / (only when modal is closed and not in input field)
  useHotkeys(
    '/',
    (e) => {
      if (!open) {
        e.preventDefault();
        setOpen(true);
      }
    },
    {
      enableOnFormTags: false,
      enableOnContentEditable: false,
      preventDefault: true,
      scopes: ['command-center'],
    },
    [open],
  );

  // Reset search and focus on open
  useEffect(() => {
    if (open) {
      setSearch('');
      setSelected(-1);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // Use all menu items (including hidden) for command center, but filter by permissions
  const allMenuItems = menuItems.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const filteredByPermissions = filterMenuItemsByPermissions(allMenuItems, permissions);

  // Filter menu items by search
  const filteredMenuItems = filteredByPermissions.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase()),
  );

  // Check if Support already exists in filtered items
  const hasSupport = filteredMenuItems.some((item) => item.path === '/support');

  // Add Support item if search matches or is empty (Quick Access) and it's not already in the list
  const searchLower = search.toLowerCase();
  const supportMatches = !search || 'support'.includes(searchLower) || 'help'.includes(searchLower);

  const supportItem =
    supportMatches && !hasSupport
      ? {
          path: '/support',
          label: 'Support',
          icon: IconHelpCircle,
          isSupport: true,
        }
      : null;

  const filtered = supportItem ? [...filteredMenuItems, supportItem] : filteredMenuItems;

  // Close with Escape
  useHotkeys(
    'escape',
    () => {
      if (open) {
        setOpen(false);
      }
    },
    {
      enableOnFormTags: ['input', 'textarea'],
      enableOnContentEditable: false,
      enabled: open,
      preventDefault: true,
    },
    [open],
  );

  // Navigation with arrows
  useHotkeys(
    'arrowdown',
    (e) => {
      if (open && filtered.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setSelected((i) => {
          if (i === -1) return 0;
          return (i + 1) % filtered.length;
        });
      }
    },
    {
      enableOnFormTags: true,
      enableOnContentEditable: true,
      enabled: open,
      preventDefault: true,
    },
    [open, filtered.length],
  );

  useHotkeys(
    'arrowup',
    (e) => {
      if (open && filtered.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        setSelected((i) => {
          if (i === -1) return filtered.length - 1;
          return (i - 1 + filtered.length) % filtered.length;
        });
      }
    },
    {
      enableOnFormTags: true,
      enableOnContentEditable: true,
      enabled: open,
      preventDefault: true,
    },
    [open, filtered.length],
  );

  // Handle Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (selected >= 0 && filtered[selected]) {
        const selectedItem = filtered[selected];
        if ('isSupport' in selectedItem && selectedItem.isSupport) {
          void handleZendeskAuth();
          setOpen(false);
          setSearch('');
        } else {
          router.push(selectedItem.path);
          setOpen(false);
          setSearch('');
        }
      }
    }
  };

  // Reset selected element when search changes
  useEffect(() => {
    setSelected(-1);
  }, [search]);

  // Click on item
  const handleSelect = (item: (typeof filtered)[number]) => {
    if ('isSupport' in item && item.isSupport) {
      void handleZendeskAuth();
      setOpen(false);
      setSearch('');
    } else {
      router.push(item.path);
      setOpen(false);
      setSearch('');
    }
  };

  // Handle keyboard events on dialog content wrapper
  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
    }
  };

  return (
    <>
      <ZendeskForm />
      <Button
        className='command-center__btn'
        variant='contained'
        color='default'
        size='small'
        title='Open Command Center (Cmd+K or /)'
        onClick={() => setOpen(true)}
        startIcon={<IconSearch />}
        endIcon={<Kbd>⌘K</Kbd>}
      >
        Search...
      </Button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Content
          className='command-center__modal'
          size='small'
          onOpenAutoFocus={() => inputRef.current?.focus()}
        >
          <DialogHeader title='Quick Navigation' />

          <DialogBody
            disableScrollArea
            className='command-center__container'
            onKeyDown={handleDialogKeyDown}
          >
            <TextField
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Search pages and commands...'
              size='large'
              variant='outlined'
              startSlot={<IconSearch />}
              className='command-center__search'
            />

            <div className='command-center__results'>
              {!search && (
                <Text
                  size='caption'
                  color='textTertiary'
                  as='div'
                  className='command-center__section-title'
                >
                  Quick Access
                </Text>
              )}

              {search && filtered.length > 0 && (
                <Text
                  size='caption'
                  color='textTertiary'
                  as='div'
                  className='command-center__section-title'
                >
                  {filtered.length} result{filtered.length !== 1 ? 's' : ''} for &ldquo;{search}
                  &rdquo;
                </Text>
              )}

              {filtered.length === 0 && search && (
                <EmptyContent
                  icon={<IconSearch />}
                  withIconBox
                  size='small'
                  title={`No results found for "${search}"`}
                  description='Try searching for pages, features, or commands'
                />
              )}

              {filtered.map((item, idx) => {
                return (
                  <div
                    key={'isSupport' in item ? 'support' : item.path}
                    className={clsx('command-center__result-item', {
                      'command-center__result-item_active': idx === selected,
                    })}
                  >
                    <SidebarMenuItem
                      icon={item.icon}
                      label={item.label}
                      href={undefined}
                      active={idx === selected}
                      onClick={() => handleSelect(item)}
                    />
                  </div>
                );
              })}
            </div>
          </DialogBody>
          <DialogFooter className='command-center__shortcuts'>
            <Badge size='xsmall' startIcon={<IconArrowsUpDown />} variant='soft'>
              to navigate
            </Badge>
            <Badge
              size='xsmall'
              // startIcon={<IconArrowBack />}
              variant='soft'
            >
              ENTER to select
            </Badge>

            <Badge size='xsmall' variant='soft'>
              ESC to close
            </Badge>
          </DialogFooter>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
