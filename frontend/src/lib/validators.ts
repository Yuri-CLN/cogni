import { ValidationResult, Scale } from '@/types';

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
    obj.items.forEach((item: any, index: number) => {
      if (!item.item_id) errors.push(`Item at index ${index}: missing "item_id"`);
      if (!item.item_text) errors.push(`Item at index ${index}: missing "item_text"`);
      if (!Array.isArray(item.response_options)) {
        errors.push(`Item at index ${index}: "response_options" must be array`);
      }
    });
  }
  
  return { valid: errors.length === 0, errors };
}

export function transformScaleJson(data: any): Scale {
  return {
    scaleName: data.scale_name,
    language: data.language,
    version: data.version,
    items: data.items.map((item: any) => ({
      itemId: item.item_id,
      itemText: item.item_text,
      responseOptions: item.response_options,
      concept: item.concept,
    })),
  };
}
