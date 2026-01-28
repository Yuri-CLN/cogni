import { TextArea as RadixTextArea } from '@radix-ui/themes';
import clsx from 'clsx';
import React, { type CSSProperties, forwardRef, type TextareaHTMLAttributes, useId } from 'react';
import { HelpText, Label } from '@/components/ui';

// Mapping for design system sizes
const sizeMapping = {
  small: '1',
  medium: '2',
  large: '3',
  default: '3',
} as const;

// Mapping for design system variants
const variantMapping = {
  classic: 'classic',
  surface: 'surface',
  soft: 'soft',
  ghost: 'surface',
  outlined: 'surface',
  // Design system alias: treat "contained" as filled textarea
  contained: 'surface',
  // Design system alias: treat "filled" as filled textarea
  filled: 'surface',
} as const;

// Mapping for design system colors to Radix UI colors
const colorMapping = {
  default: 'gray',
  primary: 'blue',
  secondary: 'gray',
  error: 'red',
} as const;

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size' | 'color' | 'style'> {
  label?: string;
  placeholder?: string;
  required?: boolean;
  size?: keyof typeof sizeMapping;
  color?: keyof typeof colorMapping;
  variant?: keyof typeof variantMapping;
  error?: boolean;
  helpText?: string;
  errorMessage?: string;
  className?: string;
  style?: CSSProperties;
  value?: string;
  defaultValue?: string;
}

/**
 * TextArea component is a design system adapter for Radix TextArea.
 * It supports design system props mapping and is ready for extension.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      label,
      placeholder,
      required,
      size = 'large',
      color = 'default',
      variant = 'outlined',
      error = false,
      helpText,
      errorMessage,
      className,
      style,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const inputId = useId();
    const mappedSize = sizeMapping[size] || sizeMapping.default;
    const mappedVariant = variantMapping[variant] || variantMapping.outlined;
    const mappedColor = error ? colorMapping.error : colorMapping[color] || colorMapping.default;

    return (
      <div className={clsx('textarea-wrapper', className)} style={style}>
        {label && (
          <Label htmlFor={inputId} className={clsx({ required })}>
            {label} {required && <span className='textarea__required'>*</span>}
          </Label>
        )}
        <RadixTextArea
          id={inputId}
          placeholder={placeholder}
          color={mappedColor}
          size={mappedSize}
          variant={mappedVariant}
          radius='large'
          ref={ref}
          className={clsx(
            `textarea_size--${size}`,
            `textarea_variant--${variant}`,
            { error },
            'textarea',
          )}
          data-error={error}
          data-gramm='false'
          value={value}
          defaultValue={defaultValue}
          {...props}
        />
        {(errorMessage || helpText) && (
          <HelpText error={error}>{error ? errorMessage : helpText}</HelpText>
        )}
      </div>
    );
  },
);

TextArea.displayName = 'TextArea';
