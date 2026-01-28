import { TextField as RadixTextField } from '@radix-ui/themes';
import clsx from 'clsx';
import { IconCalendar } from '@tabler/icons-react';
import type { ChangeEvent, CSSProperties, FocusEvent, InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef, useId } from 'react';

import { DatePickerIso, HelpText, Label } from '@/components/ui';

// Mapping for design system sizes
const sizeMapping = {
  xsmall: '1',
  small: '1',
  medium: '2',
  default: '2',
  large: '3',
  xlarge: '3',
} as const;

// Mapping for design system variants
const variantMapping = {
  classic: 'classic',
  surface: 'surface',
  soft: 'soft',
  ghost: 'surface',
  outlined: 'surface',
  // Design system alias: treat "contained" as filled input
  contained: 'surface',
  // Design system alias: treat "filled" as filled input
  filled: 'surface',
} as const;

// Mapping for design system colors to Radix UI colors
const colorMapping = {
  default: 'gray',
  primary: 'blue',
  secondary: 'gray',
  error: 'red',
} as const;

// Only allowed types for Radix TextField
export type TextFieldType =
  | 'number'
  | 'hidden'
  | 'search'
  | 'time'
  | 'text'
  | 'email'
  | 'tel'
  | 'url'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'password'
  | 'week';

export interface TextFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'color' | 'type' | 'value' | 'defaultValue' | 'style'
  > {
  label?: string;
  placeholder?: string;
  required?: boolean;
  startSlot?: ReactNode;
  endSlot?: ReactNode;
  size?: keyof typeof sizeMapping;
  color?: keyof typeof colorMapping;
  variant?: keyof typeof variantMapping;
  error?: boolean;
  helpText?: string;
  errorMessage?: string;
  className?: string;
  style?: CSSProperties;
  type?: TextFieldType;
  value?: string | number;
  defaultValue?: string | number;
  minDate?: string;
  maxDate?: string;
  /**
   * Opt-in: render a React Aria DatePicker for `type="date"` instead of the native input.
   * This keeps the default behavior unchanged unless explicitly enabled.
   */
  useDatePicker?: boolean;
}

/**
 * TextField component is a design system adapter for Radix TextField.
 * It supports slots, design system props mapping, and is ready for extension.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      placeholder,
      required,
      startSlot,
      endSlot,
      size = 'large',
      color = 'default',
      variant = 'outlined',
      error = false,
      helpText,
      errorMessage,
      className,
      style,
      type = 'text',
      value,
      defaultValue,
      minDate,
      maxDate,
      // Default behavior change: use React Aria DatePicker for `type="date"` everywhere.
      // Set `useDatePicker={false}` to keep the native date input.
      useDatePicker = true,
      ...props
    },
    ref,
  ) => {
    const inputId = useId();
    const mappedSize = sizeMapping[size] || sizeMapping.default;
    const mappedVariant = variantMapping[variant] || variantMapping.outlined;
    const mappedColor = error ? colorMapping.error : colorMapping[color] || colorMapping.default;

    // Automatically add calendar icon for date inputs if no endSlot is provided
    const isDateInput =
      type === 'date' || type === 'datetime-local' || type === 'month' || type === 'week';

    // Opt-in: use React Aria DatePicker for `type="date"` (ISO string API).
    // We intentionally keep other date-like types on the native input for now.
    if (useDatePicker && type === 'date') {
      const stringValue = value !== undefined ? String(value) : undefined;
      const stringDefaultValue = defaultValue !== undefined ? String(defaultValue) : undefined;
      const datePickerSize = (size === 'xsmall' ? 'small' : size === 'xlarge' ? 'large' : size) as
        | 'small'
        | 'medium'
        | 'large'
        | 'default';
      const datePickerVariant = (
        variant === 'contained' || variant === 'filled' ? 'surface' : variant
      ) as 'classic' | 'surface' | 'soft' | 'ghost' | 'outlined';

      return (
        <DatePickerIso
          label={label}
          required={required}
          size={datePickerSize}
          variant={datePickerVariant}
          color={color}
          error={error}
          helpText={helpText}
          errorMessage={errorMessage}
          className={className}
          style={style}
          isDisabled={props.disabled}
          isReadOnly={props.readOnly}
          name={props.name}
          value={stringValue}
          defaultValue={stringDefaultValue}
          minValue={minDate}
          maxValue={maxDate}
          onChange={(next) => {
            // Preserve existing TextField API by emitting a ChangeEvent-like object.
            const syntheticEvent = {
              target: { value: next },
              currentTarget: { value: next },
            } as unknown as ChangeEvent<HTMLInputElement>;
            props.onChange?.(syntheticEvent);
          }}
          onBlur={(e) => props.onBlur?.(e as unknown as FocusEvent<HTMLInputElement>)}
        />
      );
    }
    const finalEndSlot =
      endSlot ||
      (isDateInput ? (
        <IconCalendar
          size={16}
          style={{ color: 'var(--gray-9)', cursor: 'pointer' }}
          onClick={(e) => {
            e.preventDefault();
            const input = e.currentTarget.closest('.textfield')?.querySelector('input');
            if (input) {
              input.showPicker?.();
            }
          }}
        />
      ) : undefined);

    return (
      <div className={clsx('textfield-wrapper', className)} style={style}>
        {label && (
          <Label htmlFor={inputId} className={clsx({ required })}>
            {label} {required && <span className='textfield__required'>*</span>}
          </Label>
        )}
        <RadixTextField.Root
          id={inputId}
          placeholder={placeholder}
          color={mappedColor}
          size={mappedSize}
          variant={mappedVariant}
          radius='large'
          ref={ref}
          className={clsx(
            `textfield_size--${size}`,
            `textfield_variant--${variant}`,
            { error },
            'textfield',
            {
              'textfield--date': isDateInput,
            },
          )}
          data-error={error}
          type={type}
          value={value}
          defaultValue={defaultValue}
          min={isDateInput ? minDate : undefined}
          max={isDateInput ? maxDate : undefined}
          {...props}
        >
          {startSlot && <RadixTextField.Slot>{startSlot}</RadixTextField.Slot>}
          {finalEndSlot && <RadixTextField.Slot>{finalEndSlot}</RadixTextField.Slot>}
        </RadixTextField.Root>
        {(errorMessage || helpText) && (
          <HelpText error={error}>{error ? errorMessage : helpText}</HelpText>
        )}
      </div>
    );
  },
);

TextField.displayName = 'TextField';
