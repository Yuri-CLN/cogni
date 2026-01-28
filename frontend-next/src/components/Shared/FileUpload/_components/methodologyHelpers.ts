import type { CustomMethodologyComponents, TranslationMethodology } from '../types';
import type { MethodologyComponent } from '@/config/common';

/**
 * Get current value of a methodology component
 */
export const getComponentValue = (
  component: MethodologyComponent,
  currentComponents: CustomMethodologyComponents,
): number | boolean => {
  const isCountable = component.value === 'forward' || component.value === 'backwards';
  const value = currentComponents[component.value as keyof CustomMethodologyComponents] as
    | number
    | boolean
    | undefined;

  if (isCountable) {
    if (component.value === 'forward') {
      return (value as number | undefined) ?? 1;
    }
    return (value as number | undefined) ?? 0;
  }

  return (value as boolean | undefined) ?? false;
};

/**
 * Get disabled state and message for a component
 */
export const getComponentDisabledState = (
  componentValue: string,
  currentComponents: CustomMethodologyComponents,
): { isDisabled: boolean; disabledMessage: string } => {
  if (componentValue === 'reconciliation') {
    const forwardCount = currentComponents.forward ?? 1;
    return {
      isDisabled: forwardCount <= 1,
      disabledMessage: 'Requires more than 1 forward translation',
    };
  }

  if (componentValue === 'resolution') {
    const backwardsCount = currentComponents.backwards ?? 0;
    return {
      isDisabled: backwardsCount === 0,
      disabledMessage: 'Backwards translation must be selected first',
    };
  }

  return { isDisabled: false, disabledMessage: '' };
};

/**
 * Update countable component (forward/backwards) value
 */
export const updateCountableComponent = (
  componentValue: string,
  newValue: number,
  currentComponents: CustomMethodologyComponents,
  fieldValue: TranslationMethodology | undefined,
): TranslationMethodology => {
  const newComponents: CustomMethodologyComponents = {
    ...currentComponents,
    [componentValue]: newValue,
  } as CustomMethodologyComponents;

  // Handle dependencies
  if (componentValue === 'forward' && newValue <= 1) {
    newComponents.reconciliation = false;
  }

  if (componentValue === 'backwards' && newValue === 0) {
    newComponents.resolution = false;
  }

  return {
    ...(fieldValue || { code: '', name: '' }),
    customComponents: newComponents,
  };
};

/**
 * Update boolean component (checkbox) value
 */
export const updateBooleanComponent = (
  componentValue: string,
  checked: boolean,
  currentComponents: CustomMethodologyComponents,
  fieldValue: TranslationMethodology | undefined,
): TranslationMethodology => {
  const newComponents: CustomMethodologyComponents = {
    ...currentComponents,
    [componentValue]: checked,
  } as CustomMethodologyComponents;

  return {
    ...(fieldValue || { code: '', name: '' }),
    customComponents: newComponents,
  };
};

/**
 * Update custom steps text
 */
export const updateCustomSteps = (
  customSteps: string,
  currentComponents: CustomMethodologyComponents,
  fieldValue: TranslationMethodology | undefined,
): TranslationMethodology => {
  const newComponents: CustomMethodologyComponents = {
    ...currentComponents,
    customSteps,
  } as CustomMethodologyComponents;

  return {
    ...(fieldValue || { code: '', name: '' }),
    customComponents: newComponents,
  };
};

/**
 * Get minimum value for a countable component
 */
export const getMinValue = (componentValue: string): number => {
  return componentValue === 'forward' ? 1 : 0;
};



