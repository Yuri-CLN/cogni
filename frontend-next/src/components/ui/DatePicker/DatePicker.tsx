'use client';

import clsx from 'clsx';
import { IconCalendar } from '@tabler/icons-react';
import React from 'react';
import {
  Button,
  DatePicker as AriaDatePicker,
  type DatePickerProps as AriaDatePickerProps,
  type DateValue,
  Dialog,
  Group,
  I18nProvider,
  Label as AriaLabel,
  Popover,
} from 'react-aria-components';

import { Button as RadixButton, HelpText } from '@/components/ui';
import { RadixThemeWrapper } from '@/components/Theme/RadixThemeWrapper';
import { DateInput } from '@/components/ui/DateField';
import { Calendar } from './Calendar';

export type DatePickerSize = 'small' | 'medium' | 'large' | 'default';
export type DatePickerVariant = 'classic' | 'surface' | 'soft' | 'ghost' | 'outlined';
export type DatePickerColor = 'default' | 'primary' | 'secondary' | 'error';

export interface DatePickerProps<T extends DateValue>
  extends Omit<AriaDatePickerProps<T>, 'children' | 'isRequired' | 'isInvalid'> {
  label?: string;
  required?: boolean;
  helpText?: string;
  error?: boolean;
  errorMessage?: string;
  size?: DatePickerSize;
  variant?: DatePickerVariant;
  color?: DatePickerColor;
  /**
   * Locale used for formatting and calendar language.
   * Defaults to 'en-US' when not provided.
   */
  locale?: string;
  /**
   * Optional footer content rendered inside the popover dialog (below the calendar).
   * Useful for actions like Today / Cancel / Apply.
   */
  popoverFooter?: React.ReactNode;
  className?: string;
}

export function DatePicker<T extends DateValue>({
  label,
  required,
  helpText,
  error,
  errorMessage,
  size = 'large',
  variant = 'outlined',
  color = 'default',
  locale,
  popoverFooter,
  className,
  ...props
}: DatePickerProps<T>) {
  const helpTextId = React.useId();
  const showMessage = Boolean((error && errorMessage) || (!error && helpText));
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const [portalContainer, setPortalContainer] = React.useState<Element | undefined>(undefined);

  // In Radix Dialog, the overlay may sit above body-portaled popovers in the stacking order.
  // If we detect we're inside a dialog content, portal there instead so the popover stays interactive.
  React.useEffect(() => {
    const groupEl = groupRef.current;
    if (!groupEl) return;

    const dialogContent =
      groupEl.closest('.rt-BaseDialogContent') ||
      groupEl.closest('.rt-DialogContent') ||
      groupEl.closest('[data-radix-dialog-content]');

    setPortalContainer(dialogContent ?? undefined);
  }, []);

  return (
    <I18nProvider locale={locale ?? 'en-US'}>
      <AriaDatePicker
        {...props}
        isRequired={required}
        isInvalid={error}
        aria-describedby={showMessage ? helpTextId : undefined}
        className={clsx(
          'datepicker',
          `datepicker_size--${size}`,
          `datepicker_variant--${variant}`,
          `datepicker_color--${error ? 'error' : color}`,
          className,
        )}
      >
        {label && (
          <AriaLabel className='label'>
            {label}
            {required && <span className='label__required'>*</span>}
          </AriaLabel>
        )}

        <Group ref={groupRef} className='datepicker__group'>
          <DateInput className='datepicker__input' />
          <RadixButton
            color='default'
            size={size === 'default' ? 'medium' : size}
            isIconOnly
            variant='text'
            asChild
          >
            <Button slot='button' className='datepicker__button' aria-label='Open calendar'>
              <IconCalendar aria-hidden />
            </Button>
          </RadixButton>
        </Group>

        {showMessage && (
          <HelpText id={helpTextId} size={size} error={Boolean(error)}>
            {error ? errorMessage : helpText}
          </HelpText>
        )}

        {/* Keep default portal-to-body for correct overlay stacking in modals.
            Wrap the popover content in RadixThemeWrapper so tokens/fonts apply in the portal. */}
        <Popover className='datepicker__popover' UNSTABLE_portalContainer={portalContainer}>
          <RadixThemeWrapper>
            <div className='datepicker__panel'>
              <Dialog className='datepicker__dialog'>
                <Calendar />
                {popoverFooter ? <div className='datepicker__footer'>{popoverFooter}</div> : null}
              </Dialog>
            </div>
          </RadixThemeWrapper>
        </Popover>
      </AriaDatePicker>
    </I18nProvider>
  );
}
