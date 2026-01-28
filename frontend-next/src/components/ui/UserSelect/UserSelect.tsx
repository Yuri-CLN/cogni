'use client';

import { forwardRef, useMemo } from 'react';
import { Avatar, ListItem, Select, type SelectOption, type SelectProps } from '@/components/ui';

export interface UserOption {
  value: string;
  label: string;
  secondary?: string;
  avatar?: string;
  name?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  photo_url?: string;
}

export interface UserSelectProps extends Omit<SelectProps, 'options' | 'renderItem'> {
  /** User options with avatar support */
  options: UserOption[];
  /** Placeholder text when no user is selected */
  placeholder?: string;
  /** Label for empty option (e.g., "No resource assigned") */
  emptyOptionLabel?: string;
  /** Value for empty option */
  emptyValue?: string;
  /** Whether to show email as secondary text */
  showEmail?: boolean;
}

/**
 * UserSelect - Select component for choosing users with avatars
 *
 * Displays users with avatars, names, and optional email addresses.
 * Supports empty option for "no user selected" state.
 *
 * @example
 * ```tsx
 * <UserSelect
 *   label="Resource"
 *   value={selectedUserId}
 *   onValueChange={setSelectedUserId}
 *   options={userOptions}
 *   emptyOptionLabel="No resource assigned"
 *   emptyValue="none"
 * />
 * ```
 */
export const UserSelect = forwardRef<HTMLButtonElement, UserSelectProps>(
  (
    {
      options,
      value,
      placeholder = 'Select user...',
      emptyOptionLabel = 'No resource assigned',
      emptyValue = 'none',
      showEmail = true,
      ...selectProps
    },
    ref,
  ) => {
    // Prepare options without empty option (Select component handles it via allowEmpty)
    const selectOptions = useMemo(() => {
      return options.map((option) => ({
        value: option.value,
        label: option.label || option.name || option.email || `User #${option.value}`,
        secondary: showEmail ? option.secondary || option.email : undefined,
        avatar: option.avatar || option.photo_url,
        name: option.name,
        email: option.email,
        first_name: option.first_name,
        last_name: option.last_name,
      }));
    }, [options, showEmail]);

    // Custom renderItem that shows avatar, name, and email
    // Note: Empty option is handled by Select component via allowEmpty, so we only render user options here
    const renderItem = useMemo(() => {
      return (option: SelectOption, isSelected: boolean) => {
        void isSelected;
        // Empty option (handled by Select with internal marker) should render without avatar
        if (option.value === '__SELECT_EMPTY_VALUE__') {
          return <ListItem primary={option.label} />;
        }
        const optionExt = option as (typeof selectOptions)[0];
        // User option - with avatar
        const avatarSrc = optionExt.avatar;
        const displayName = optionExt.label || optionExt.name || optionExt.email || 'Unknown';
        const firstName = optionExt.first_name || '';
        const lastName = optionExt.last_name || '';
        const initials =
          firstName && lastName
            ? `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase()
            : displayName.slice(0, 2).toUpperCase();

        return (
          <ListItem
            align='center'
            disableHoverEffect
            gap='2'
            style={{ width: '100%' }}
            startIcon={
              <Avatar
                variant='surface'
                src={avatarSrc}
                alt={displayName}
                size='small'
                style={{ flexShrink: 0 }}
              >
                {initials}
              </Avatar>
            }
            primary={displayName}
            secondary={optionExt.secondary}
            primaryProps={{
              size: '2xsmall',
            }}
            secondaryProps={{ size: '3xsmall' }}
          />
        );
      };
    }, [selectOptions]);

    // Get selected option for trigger icon (only for non-empty values)
    const selectedOption = useMemo(() => {
      if (!value || value === emptyValue) return null;
      return selectOptions.find((opt) => opt.value === value);
    }, [value, selectOptions, emptyValue]);

    // Render trigger with avatar if user is selected
    const triggerStartIcon = useMemo(() => {
      if (!selectedOption || selectedOption.value === emptyValue) return undefined;

      const avatarSrc = selectedOption.avatar;
      const displayName = selectedOption.label || selectedOption.name || 'Unknown';
      const firstName = selectedOption.first_name || '';
      const lastName = selectedOption.last_name || '';
      const initials =
        firstName && lastName
          ? `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase()
          : displayName.slice(0, 2).toUpperCase();

      return (
        <Avatar
          variant='surface'
          src={avatarSrc}
          alt={displayName}
          size='small'
          style={{ flexShrink: 0 }}
        >
          {initials}
        </Avatar>
      );
    }, [selectedOption, emptyValue]);

    return (
      <Select
        ref={ref}
        {...selectProps}
        value={value}
        options={selectOptions}
        renderItem={renderItem}
        startIcon={triggerStartIcon}
        placeholder={placeholder}
        allowEmpty={true}
        emptyValue={emptyValue}
        emptyOptionLabel={emptyOptionLabel}
      />
    );
  },
);

UserSelect.displayName = 'UserSelect';
