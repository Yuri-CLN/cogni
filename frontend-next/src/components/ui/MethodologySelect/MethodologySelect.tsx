'use client';

import { IconHelpCircle } from '@tabler/icons-react';
import { forwardRef, type ReactNode, useMemo } from 'react';
import type { CustomMethodologyComponents } from '@/components/Shared/FileUpload/types';
import type { SelectOption, SelectProps } from '@/components/ui';
import { Badge, Flex, MethodologyTooltipContent, Select, Text, Tooltip } from '@/components/ui';
import { MethodologyBadge } from '@/components/ui/MethodologyBadge';
import { METHODOLOGIES, METHODOLOGY_COMPONENTS } from '@/config/common';
import type { MethodologyComponentCount } from '@/components/ui/methodologyComponents';
import { getMethodologyComponents } from '@/components/ui/methodologyComponents';

export type { MethodologyComponentCount } from '@/components/ui/methodologyComponents';

export interface MethodologySelectProps extends Omit<SelectProps, 'options'> {
  /** Display mode for selected value: badge only, text only, or both */
  displayMode?: 'badge' | 'text' | 'badge-text';
  /** Show methodology components chips in dropdown items */
  showComponents?: boolean;
  /** Custom components for custom methodology */
  customComponents?: CustomMethodologyComponents;
  /** Render function for tasks schema */
  renderTasksSchema?: (components: MethodologyComponentCount[]) => ReactNode;
  /** Show tasks schema inline after select */
  showTasksSchema?: boolean;
}

/**
 * Get methodology components based on methodology value with counts
 */
export { getMethodologyComponents };

/**
 * MethodologySelect - Select component for choosing a translation methodology
 *
 * Automatically uses methodologies from config and displays them with MethodologyBadge.
 * Supports complex rendering with methodology components chips.
 *
 * @example
 * ```tsx
 * <MethodologySelect
 *   value={selectedMethodology}
 *   onValueChange={setSelectedMethodology}
 *   label="Translation Methodology"
 *   displayMode="badge-text"
 *   showComponents={true}
 * />
 * ```
 */
export const MethodologySelect = forwardRef<HTMLButtonElement, MethodologySelectProps>(
  (
    {
      renderItem,
      value,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      displayMode: _displayMode = 'text',
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      showComponents: _showComponents = false,
      customComponents,
      renderTasksSchema,
      showTasksSchema = false,
      ...selectProps
    },
    ref,
  ) => {
    // Convert METHODOLOGIES to SelectOption format
    const options = useMemo(() => {
      return METHODOLOGIES.map((methodology) => ({
        value: methodology.value,
        label: methodology.label,
        secondary: methodology.description?.split('\n')[0], // First line of description
      }));
    }, []);

    // Get selected methodology for trigger display
    const selectedMethodology = useMemo(() => {
      if (!value) return null;
      return METHODOLOGIES.find((m) => m.value === value);
    }, [value]);

    // Custom renderItem that shows MethodologyBadge
    const methodologyRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      return (option: SelectOption) => {
        const methodology = METHODOLOGIES.find((m) => m.value === option.value);

        return (
          <>
            <div className='list-item__content'>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            {methodology && (
              <span className='list-item__icon list-item__icon--end'>
                <MethodologyBadge
                  methodology={methodology.value}
                  size='xsmall'
                  variant='surface'
                  showTooltip={false}
                />
              </span>
            )}
          </>
        );
      };
    }, [renderItem]);

    // Render startIcon - always show MethodologyBadge when methodology is selected
    const renderStartIcon = () => {
      if (!selectedMethodology) return undefined;

      // Always show MethodologyBadge in startIcon (like LanguageChip in LanguageSelect)
      return (
        <MethodologyBadge
          methodology={selectedMethodology.value}
          size='xsmall'
          variant='surface'
          showTooltip={true}
          customComponents={customComponents}
        />
      );
    };

    // Render tooltip content
    const tooltipContent = selectedMethodology ? (
      <MethodologyTooltipContent
        methodology={selectedMethodology.value}
        showComponents={true}
        customComponents={customComponents}
      />
    ) : null;

    const components = useMemo<MethodologyComponentCount[]>(() => {
      if (!selectedMethodology) return [];
      return getMethodologyComponents(selectedMethodology.value, customComponents);
    }, [selectedMethodology, customComponents]);

    return (
      <Flex direction='column' gap='2' width='100%'>
        <Flex align='center' gap='2' width='100%'>
          <Flex style={{ flex: 1, width: '100%' }}>
            <Select
              ref={ref}
              {...selectProps}
              value={value}
              options={options}
              renderItem={methodologyRenderItem}
              startIcon={renderStartIcon()}
            />
          </Flex>

          {/* Question Mark Icon with Tooltip */}
          {selectedMethodology && tooltipContent && (
            <Flex
              ml='2'
              style={{ alignSelf: 'end', alignItems: 'center', height: 'var(--space-7)' }}
            >
              <Tooltip content={tooltipContent}>
                <IconHelpCircle size={16} style={{ color: 'var(--gray-9)' }} />
              </Tooltip>
            </Flex>
          )}
        </Flex>

        {showTasksSchema && components.length > 0 && (
          <Flex gap='1' wrap='wrap'>
            {renderTasksSchema
              ? renderTasksSchema(components)
              : components.map((comp) => {
                  const componentInfo = METHODOLOGY_COMPONENTS.find((c) => c.value === comp.value);
                  if (!componentInfo) return null;

                  return (
                    <Badge
                      key={comp.value}
                      size='small'
                      variant='soft'
                      color='gray'
                      endIcon={
                        comp.count > 1 ? <Text size='1'>{`\u00D7${comp.count}`}</Text> : undefined
                      }
                    >
                      {componentInfo.label}
                    </Badge>
                  );
                })}
          </Flex>
        )}
      </Flex>
    );
  },
);

MethodologySelect.displayName = 'MethodologySelect';
