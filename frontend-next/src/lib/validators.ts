/**
 * Validation utilities for CogDebrief
 * Migrated from MVP project
 */

import type { ValidationResult, Scale } from '@/types/projects';

export function validateScaleJson(data: unknown): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Invalid JSON structure'] };
  }

  const obj = data as Record<string, unknown>;

  if (!obj.scale_name || typeof obj.scale_name !== 'string') {
    errors.push('Missing required field: "scale_name"');
  }

  if (!obj.language || typeof obj.language !== 'string') {
    errors.push('Missing required field: "language"');
  }

  if (!Array.isArray(obj.items)) {
    errors.push('"items" must be an array');
  } else {
    obj.items.forEach((item: unknown, index: number) => {
      const itemObj = item as Record<string, unknown>;
      if (!itemObj.item_id) errors.push(`Item at index ${index}: missing "item_id"`);
      if (!itemObj.item_text) errors.push(`Item at index ${index}: missing "item_text"`);
      if (!Array.isArray(itemObj.response_options)) {
        errors.push(`Item at index ${index}: "response_options" must be array`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export function transformScaleJson(data: Record<string, unknown>): Scale {
  return {
    scaleName: data.scale_name as string,
    language: data.language as string,
    version: data.version as string | undefined,
    items: (data.items as Array<Record<string, unknown>>).map((item) => ({
      itemId: item.item_id as string,
      itemText: item.item_text as string,
      responseOptions: item.response_options as string[],
      concept: item.concept as string | undefined,
    })),
  };
}
