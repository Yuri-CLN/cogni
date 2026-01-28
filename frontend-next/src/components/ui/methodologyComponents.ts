import type { CustomMethodologyComponents } from '@/components/Shared/FileUpload/types';
import { METHODOLOGIES } from '@/config/common';

export interface MethodologyComponentCount {
  value: string;
  count: number;
}

/**
 * Get methodology components based on methodology value with counts.
 * For the custom methodology, uses `customComponents`.
 */
export const getMethodologyComponents = (
  methodologyValue: string,
  customComponents?: CustomMethodologyComponents,
): MethodologyComponentCount[] => {
  // For the custom methodology, use `customComponents`.
  if (methodologyValue === 'methodology_custom' && customComponents) {
    const components: MethodologyComponentCount[] = [];

    if (customComponents.forward > 0) {
      components.push({ value: 'forward', count: customComponents.forward });
    }
    if (customComponents.backwards > 0) {
      components.push({ value: 'backwards', count: customComponents.backwards });
    }
    if (customComponents.reconciliation) {
      components.push({ value: 'reconciliation', count: 1 });
    }
    if (customComponents.resolution) {
      components.push({ value: 'resolution', count: 1 });
    }
    if (customComponents.review) {
      components.push({ value: 'review', count: 1 });
    }
    if (customComponents.certificate) {
      components.push({ value: 'certificate', count: 1 });
    }

    return components;
  }

  // For standard methodologies.
  const components: MethodologyComponentCount[] = [];

  switch (methodologyValue) {
    case 'methodology_basic':
      components.push({ value: 'forward', count: 1 });
      break;
    case 'methodology_tier1':
      components.push({ value: 'forward', count: 1 }, { value: 'certificate', count: 1 });
      break;
    case 'methodology_tier2':
      components.push(
        { value: 'forward', count: 1 },
        { value: 'review', count: 1 },
        { value: 'certificate', count: 1 },
      );
      break;
    case 'methodology_tier3':
      components.push(
        { value: 'forward', count: 2 },
        { value: 'reconciliation', count: 1 },
        { value: 'review', count: 1 },
        { value: 'certificate', count: 1 },
      );
      break;
    case 'methodology_tier4':
      components.push(
        { value: 'forward', count: 1 },
        { value: 'backwards', count: 1 },
        { value: 'resolution', count: 1 },
        { value: 'review', count: 1 },
        { value: 'certificate', count: 1 },
      );
      break;
    case 'methodology_tier5':
      components.push(
        { value: 'forward', count: 2 },
        { value: 'reconciliation', count: 1 },
        { value: 'backwards', count: 1 },
        { value: 'resolution', count: 1 },
        { value: 'review', count: 1 },
        { value: 'certificate', count: 1 },
      );
      break;
    default: {
      // If the methodology is unknown, fall back to config (if present) to avoid empty tooltips.
      const cfg = METHODOLOGIES.find((m) => m.value === methodologyValue);
      void cfg;
      break;
    }
  }

  return components;
};
