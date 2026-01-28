'use client';

import { Select as RadixSelect } from '@radix-ui/themes';
import { IconSearch, IconSelector, IconX } from '@tabler/icons-react';
import clsx from 'clsx';
import React, {
  type CSSProperties,
  forwardRef,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import type { BadgeProps } from '@/components/ui';
import {
  Badge,
  Button,
  Checkbox,
  EmptyContent,
  Flex,
  HelpText,
  Label,
  TextField,
} from '@/components/ui';
import type { BadgeVariant } from '@/components/ui/Badge/Badge';

// Base Select component wrappers (like DropdownMenu pattern)
export const SelectRoot = RadixSelect.Root;
export const SelectTrigger = RadixSelect.Trigger;
export const SelectContent = RadixSelect.Content;
export const SelectSeparator = RadixSelect.Separator;
export const SelectLabel = RadixSelect.Label;
export const SelectGroup = RadixSelect.Group;

// SelectItem with asChild support for ListItem
export const SelectItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof RadixSelect.Item> & {
    asChild?: boolean;
  }
>((props, ref) => <RadixSelect.Item ref={ref} {...props} />);
SelectItem.displayName = 'SelectItem';

// Mapping for design system sizes (same as TextField)
const sizeMapping = {
  xsmall: '1',
  small: '2',
  medium: '2',
  large: '3',
  default: '3',
} as const;

// Mapping for design system variants (same as TextField)
const variantMapping = {
  classic: 'classic',
  surface: 'surface',
  soft: 'soft',
  ghost: 'surface',
  outlined: 'surface',
  // Design system alias: treat "contained" as filled select trigger
  contained: 'surface',
  // Design system alias: treat "filled" as filled select trigger
  filled: 'surface',
} as const;

// Mapping for design system colors (same as TextField)
const colorMapping = {
  default: 'gray',
  error: 'ruby',
} as const;

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /**
   * Secondary line displayed under the label.
   * Can be a string or a custom ReactNode (e.g. DataCell-based metadata row).
   */
  secondary?: ReactNode;
  /**
   * Optional plain-text version of `secondary` used for search/filtering
   * (useful when `secondary` is a ReactNode).
   */
  secondaryText?: string;
}

const getSecondaryTextForSearch = (opt: SelectOption): string => {
  if (typeof opt.secondary === 'string') return opt.secondary;
  if (typeof opt.secondaryText === 'string') return opt.secondaryText;
  if (typeof opt.secondary === 'number') return String(opt.secondary);
  return '';
};

export interface SelectProps {
  label?: string;
  placeholder?: string | ReactNode;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  size?: keyof typeof sizeMapping;
  color?: keyof typeof colorMapping;
  variant?: keyof typeof variantMapping;
  error?: boolean;
  helpText?: string;
  errorMessage?: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  renderItem?: (option: SelectOption, isSelected: boolean) => ReactNode;
  icon?: ReactNode;
  iconComponent?: React.ComponentType<{ className?: string; style?: CSSProperties }>;
  startIcon?: ReactNode;
  allowEmpty?: boolean;
  emptyValue?: string | null | undefined;
  emptyOptionLabel?: string | ReactNode;
}

/**
 * High-level Select component with built-in options rendering.
 * For more control, use SelectRoot, SelectTrigger, SelectContent, SelectItem directly.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      label,
      placeholder = 'Select option...',
      required,
      value,
      defaultValue,
      onValueChange,
      options = [],
      size = 'large',
      color = 'default',
      variant = 'outlined',
      error = false,
      helpText,
      errorMessage,
      className,
      style,
      disabled = false,
      renderItem,
      icon,
      iconComponent,
      startIcon,
      allowEmpty = false,
      emptyValue = '',
      emptyOptionLabel = '—',
      ...props
    },
    ref,
  ) => {
    const selectId = useId();
    const mappedSize = sizeMapping[size] || sizeMapping.default;
    const mappedVariant = variantMapping[variant] || variantMapping.outlined;
    const mappedColor = error ? colorMapping.error : colorMapping[color] || colorMapping.default;

    // Convert placeholder to string if it's a ReactNode for RadixSelect.Trigger
    const placeholderText = typeof placeholder === 'string' ? placeholder : 'Select option...';

    // Use a special marker value for empty option (Radix UI doesn't allow empty string)
    const EMPTY_VALUE_MARKER = '__SELECT_EMPTY_VALUE__';

    // Normalize emptyValue to string for comparison
    const emptyValueString = String(emptyValue ?? '');

    // Check if current value equals emptyValue
    // Compare both as strings for consistency
    const isEmptyValue =
      allowEmpty && (value === emptyValueString || (value == null && emptyValue == null));

    // Get selected option label
    const selectedOption =
      value && !isEmptyValue ? options.find((opt) => opt.value === value) : null;
    const displayValue = isEmptyValue ? null : selectedOption?.label || null;

    // Normalize value for RadixSelect (use marker for empty value)
    const normalizedValue = isEmptyValue ? EMPTY_VALUE_MARKER : value;

    // Render icon
    const _renderIcon = () => {
      if (icon) {
        return icon;
      }
      if (iconComponent) {
        const IconComponent = iconComponent;
        return (
          <IconComponent
            className='select-chevron'
            style={{
              flexShrink: 0,
              marginLeft: '8px',
            }}
          />
        );
      }
      return (
        <IconSelector
          size={16}
          className='select-chevron'
          style={{
            flexShrink: 0,
            marginLeft: '8px',
          }}
        />
      );
    };
    void _renderIcon;

    return (
      <Flex direction='column' className={clsx('select-wrapper', className)} style={style}>
        {label && (
          <Label htmlFor={selectId} required={required}>
            {label}
          </Label>
        )}

        <SelectRoot
          value={normalizedValue}
          defaultValue={defaultValue}
          onValueChange={(newValue) => {
            // Convert empty option marker value back to emptyValue type
            if (allowEmpty && newValue === EMPTY_VALUE_MARKER) {
              // Convert emptyValue to string for onValueChange callback
              // (emptyValue can be '', null, or undefined, but callback expects string)
              const emptyValueForCallback = emptyValue == null ? '' : String(emptyValue);
              onValueChange?.(emptyValueForCallback);
            } else {
              onValueChange?.(newValue);
            }
          }}
          disabled={disabled}
          size={mappedSize}
        >
          <SelectTrigger
            ref={ref}
            id={selectId}
            placeholder={placeholderText}
            variant={mappedVariant}
            color={mappedColor}
            radius='large'
            className={clsx(
              'select-trigger',
              `select-trigger_color--${color}`,
              `select-trigger_size--${size}`,
              `select-trigger_variant--${variant}`,
              { error },
            )}
            data-error={error}
            {...props}
          >
            {startIcon && (
              <span
                style={{
                  display: 'contents',
                }}
              >
                {startIcon}
              </span>
            )}
            {displayValue || (typeof placeholder === 'string' ? placeholder : null)}
          </SelectTrigger>
          <SelectContent variant='soft' className='select-content' side='bottom' align='start'>
            {allowEmpty && (
              <SelectItem
                key={EMPTY_VALUE_MARKER}
                value={EMPTY_VALUE_MARKER}
                className={clsx('select-item__wrapper', 'list-item', isEmptyValue && 'active')}
              >
                {renderItem ? (
                  renderItem(
                    {
                      value: EMPTY_VALUE_MARKER,
                      label:
                        typeof emptyOptionLabel === 'string' || typeof emptyOptionLabel === 'number'
                          ? String(emptyOptionLabel)
                          : '',
                    },
                    isEmptyValue,
                  )
                ) : (
                  <div className='list-item__content'>
                    <div className='list-item__primary'>{emptyOptionLabel}</div>
                  </div>
                )}
              </SelectItem>
            )}
            {(Array.isArray(options) ? options : []).map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={clsx(
                  'select-item__wrapper',
                  // 'hover-effect',
                  'list-item',
                  option.disabled && 'select-item_disabled',
                  value === option.value && 'active',
                )}
              >
                {renderItem ? (
                  renderItem(option, value === option.value)
                ) : (
                  <>
                    {option.startIcon && (
                      <span className='list-item__icon list-item__icon--start'>
                        {option.startIcon}
                      </span>
                    )}
                    <div className='list-item__content'>
                      <div className='list-item__primary'>{option.label}</div>
                      {option.secondary && (
                        <div className='list-item__secondary'>{option.secondary}</div>
                      )}
                    </div>
                    {option.endIcon && (
                      <span className='list-item__icon list-item__icon--end'>{option.endIcon}</span>
                    )}
                  </>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>

        {(errorMessage || helpText) && (
          <HelpText error={error} size={size === 'xsmall' ? 'small' : size}>
            {error ? errorMessage : helpText}
          </HelpText>
        )}
      </Flex>
    );
  },
);

Select.displayName = 'Select';

// Component for multiple selection with Badge
export interface MultiSelectProps
  extends Omit<SelectProps, 'value' | 'onValueChange' | 'icon' | 'iconComponent'> {
  value?: string[];
  onValueChange?: (values: string[]) => void;
  onRemoveValue?: (value: string) => void;
  maxTags?: number;
  /**
   * If true and exactly one option is selected, show its label in trigger instead of "1 selected".
   * Useful for compact multi-selects that hide selected badges.
   */
  showSingleSelectedLabelInTrigger?: boolean;
  badgeVariant?: BadgeVariant;
  badgeColor?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  searchable?: boolean;
  badgeProps?: Partial<BadgeProps>;
  badgeComponent?: React.ComponentType<BadgeProps>;
  renderBadge?: (option: SelectOption, onRemove: () => void) => ReactNode;
  renderItem?: (option: SelectOption, isSelected: boolean) => ReactNode;
  icon?: ReactNode;
  iconComponent?: React.ComponentType<{ className?: string; style?: CSSProperties }>;
}

export const MultiSelect = forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      value = [],
      onValueChange,
      onRemoveValue,
      options,
      maxTags,
      showSingleSelectedLabelInTrigger = false,
      badgeVariant = 'surface',
      badgeColor = 'primary',
      placeholder = 'Select options...',
      label,
      required,
      style,
      searchable = true,
      badgeProps,
      badgeComponent,
      renderBadge,
      renderItem,
      icon,
      iconComponent,
      ...props
    },
    ref,
  ) => {
    // Radix Select trigger renders placeholder when SelectRoot `value` is empty.
    // MultiSelect uses SelectRoot as an interaction surface (toggle items), so we keep the actual
    // selected values in `value[]`. To make the trigger show "N selected" instead of placeholder,
    // we bind SelectRoot `value` to a stable marker when there are selections.
    const DISPLAY_VALUE_MARKER = '__MULTISELECT_DISPLAY_VALUE__';

    const handleValueChange = (newValue: string) => {
      if (value.includes(newValue)) {
        // Если элемент уже выбран, убираем его
        const newValues = value.filter((v) => v !== newValue);
        onValueChange?.(newValues);
        onRemoveValue?.(newValue);
      } else {
        // Если элемент не выбран, добавляем его
        const newValues = [...value, newValue];
        onValueChange?.(newValues);
      }
    };

    const handleRemoveValue = (valueToRemove: string) => {
      const newValues = value.filter((v) => v !== valueToRemove);
      onValueChange?.(newValues);
      onRemoveValue?.(valueToRemove);
    };

    const selectedOptions = value
      .map((v) => options.find((opt) => opt.value === v))
      .filter(Boolean) as SelectOption[];
    const [open, setOpen] = useState(false);
    const preventCloseRef = useRef(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Filter options based on search query
    const filteredOptions =
      searchable && searchQuery
        ? options.filter(
            (opt) =>
              opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
              getSecondaryTextForSearch(opt).toLowerCase().includes(searchQuery.toLowerCase()),
          )
        : options;

    // Render icon for MultiSelect
    const _renderMultiSelectIcon = () => {
      if (icon) {
        return icon;
      }
      if (iconComponent) {
        const IconComponent = iconComponent;
        return (
          <IconComponent
            className='select-chevron'
            style={{
              flexShrink: 0,
              marginLeft: '8px',
            }}
          />
        );
      }
      return (
        <IconSelector
          className='select-chevron'
          style={{
            flexShrink: 0,
            marginLeft: '8px',
          }}
        />
      );
    };
    void _renderMultiSelectIcon;

    // Get display text for MultiSelect trigger
    // IMPORTANT: rely on `value.length` (selectedOptions depends on options being present)
    const getDisplayText = () => {
      const selectedCount = Array.isArray(value) ? value.length : 0;

      if (selectedCount === 0) {
        return placeholder;
      }

      if (showSingleSelectedLabelInTrigger && selectedCount === 1) {
        const onlyValue = value[0];
        const opt = options.find((o) => o.value === onlyValue);
        return opt?.label ?? onlyValue ?? placeholder;
      }

      if (options.length > 0 && selectedCount === options.length) {
        return `(All selected) ${selectedCount}`;
      }

      return `${selectedCount} selected`;
    };

    const selectedCount = Array.isArray(value) ? value.length : 0;
    const rootValue = selectedCount > 0 ? DISPLAY_VALUE_MARKER : '';

    return (
      <Flex
        direction='column'
        className={clsx('multi-select-wrapper', props.className)}
        style={style}
      >
        {label && <Label required={required}>{label}</Label>}

        {/* Select for adding/removing values - показывает все опции */}
        <SelectRoot
          value={rootValue}
          disabled={props.disabled}
          size={sizeMapping[props.size || 'large'] || sizeMapping.default}
          open={open}
          onOpenChange={(newOpen) => {
            // Если пытаемся закрыть, но был выбор элемента - предотвращаем закрытие
            if (!newOpen && preventCloseRef.current) {
              preventCloseRef.current = false;
              return; // Не закрываем
            }
            // Clear search query when closing dropdown
            if (!newOpen) {
              setSearchQuery('');
            }
            setOpen(newOpen);
          }}
          onValueChange={(selectedValue) => {
            // Обрабатываем toggle логику при выборе элемента
            if (selectedValue) {
              handleValueChange(selectedValue);
              // Предотвращаем закрытие dropdown после выбора
              preventCloseRef.current = true;
              // Используем setTimeout для гарантированного открытия после обработки
              setTimeout(() => {
                setOpen(true);
              }, 0);
            }
          }}
        >
          <SelectTrigger
            ref={ref}
            placeholder={typeof placeholder === 'string' ? placeholder : 'Select options...'}
            variant={variantMapping[props.variant || 'outlined'] || variantMapping.outlined}
            color={
              props.error
                ? colorMapping.error
                : colorMapping[props.color || 'default'] || colorMapping.default
            }
            radius='large'
            className={clsx(
              'select-trigger',
              `select-trigger_color--${props.color || 'default'}`,
              `select-trigger_size--${props.size || 'large'}`,
              `select-trigger_variant--${props.variant || 'outlined'}`,
              { error: props.error },
            )}
            data-error={props.error}
          >
            {getDisplayText()}
          </SelectTrigger>
          <SelectContent
            variant='soft'
            className='select-content'
            side='bottom'
            align='start'
            position='popper'
            // onOpenAutoFocus={(e) => {
            //   // Prevent auto-focus to avoid repositioning issues when search is enabled
            //   if (searchable) {
            //     e.preventDefault();
            //     // Small delay to ensure the popover is positioned correctly before focusing
            //     setTimeout(() => {
            //       searchInputRef.current?.focus();
            //     }, 100);
            //   }
            // }}
            onEscapeKeyDown={(e) => {
              // Prevent closing when Escape is pressed in search field
              if (
                searchable &&
                searchInputRef.current &&
                document.activeElement === searchInputRef.current
              ) {
                e.preventDefault();
                // Clear search instead of closing
                setSearchQuery('');
                searchInputRef.current.focus();
              }
            }}
          >
            {/* Hidden marker item: makes Radix trigger show a value instead of placeholder */}
            {selectedCount > 0 && (
              <SelectItem value={DISPLAY_VALUE_MARKER} disabled style={{ display: 'none' }}>
                {(() => {
                  const t = getDisplayText();
                  return typeof t === 'string' || typeof t === 'number' ? String(t) : '';
                })()}
              </SelectItem>
            )}
            {searchable && (
              <TextField
                ref={searchInputRef}
                startSlot={<IconSearch />}
                placeholder='Search...'
                size='small'
                style={{ marginBottom: 'var(--space-2)' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  // Prevent closing dropdown on Escape when search field is focused
                  if (e.key === 'Escape') {
                    e.stopPropagation();
                  }
                }}
              />
            )}
            {filteredOptions && filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isOptionSelected = value.includes(option.value);
                return (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={clsx(
                      'select-item__wrapper',
                      'hover-effect',
                      option.disabled && 'select-item_disabled',
                      isOptionSelected && 'active',
                    )}
                  >
                    {renderItem ? (
                      renderItem(option, isOptionSelected)
                    ) : (
                      <>
                        {/* Checkbox and icon layout: checkbox left, icon left of text */}
                        <Flex align='center' gap='2' style={{ flexShrink: 0, marginRight: '12px' }}>
                          <Checkbox
                            checked={isOptionSelected}
                            size='small'
                            color='primary'
                            variant='classic'
                            onCheckedChange={() => {}}
                            style={{ pointerEvents: 'none' }}
                          />
                          {option.startIcon && (
                            <span className='list-item__icon list-item__icon--start'>
                              {option.startIcon}
                            </span>
                          )}
                        </Flex>
                        <div className='list-item__content'>
                          <div className='list-item__primary'>{option.label}</div>
                          {option.secondary && (
                            <div className='list-item__secondary'>{option.secondary}</div>
                          )}
                        </div>
                        {option.endIcon && (
                          <span className='list-item__icon list-item__icon--end'>
                            {option.endIcon}
                          </span>
                        )}
                      </>
                    )}
                  </SelectItem>
                );
              })
            ) : (
              <EmptyContent
                size='small'
                style={{ minHeight: 50 }}
                icon={<IconSearch />}
                description={searchQuery ? 'No options found' : 'No options available'}
              />
            )}
          </SelectContent>
        </SelectRoot>

        {/* Display selected values as Badge
            NOTE: maxTags === 0 is a supported way to hide tags entirely. */}
        {selectedOptions.length > 0 && maxTags !== 0 && (
          <div className='multi-select__tags'>
            {selectedOptions.slice(0, maxTags).map((option) => {
              const handleRemove = () => handleRemoveValue(option.value);

              // Use renderBadge if provided (highest priority)
              if (renderBadge) {
                return (
                  <React.Fragment key={option.value}>
                    {renderBadge(option, handleRemove)}
                  </React.Fragment>
                );
              }

              // Use badgeComponent if provided
              if (badgeComponent) {
                const BadgeComponent = badgeComponent;
                return (
                  <BadgeComponent
                    key={option.value}
                    {...badgeProps}
                    startIcon={option.startIcon}
                    endIcon={
                      !props.disabled && (
                        <Button
                          type='button'
                          isIconOnly
                          size='xsmall'
                          variant='ghost'
                          onClick={handleRemove}
                          // className='multi-select__tag-remove'
                          aria-label={`Remove ${option.label}`}
                        >
                          <IconX />
                        </Button>
                      )
                    }
                    className='multi-select__tag'
                  >
                    {option.label}
                  </BadgeComponent>
                );
              }

              // Default Badge with merged props
              return (
                <Badge
                  key={option.value}
                  variant={badgeVariant}
                  color={badgeColor}
                  size='small'
                  startIcon={option.startIcon}
                  endIcon={
                    !props.disabled && (
                      <Button
                        type='button'
                        isIconOnly
                        size='xsmall'
                        variant='ghost'
                        onClick={handleRemove}
                        className='multi-select__tag-remove'
                        aria-label={`Remove ${option.label}`}
                      >
                        <IconX />
                      </Button>
                    )
                  }
                  className='multi-select__tag'
                  {...badgeProps}
                >
                  {option.label}
                </Badge>
              );
            })}
            {maxTags && selectedOptions.length > maxTags && (
              <Badge
                variant='surface'
                color='gray'
                size='small'
                className='multi-select__tag-overflow'
                {...badgeProps}
              >
                +{selectedOptions.length - maxTags} more
              </Badge>
            )}
          </div>
        )}

        {(props.errorMessage || props.helpText) && (
          <HelpText error={props.error} size={props.size === 'xsmall' ? 'small' : props.size}>
            {props.error ? props.errorMessage : props.helpText}
          </HelpText>
        )}
      </Flex>
    );
  },
);

MultiSelect.displayName = 'MultiSelect';
