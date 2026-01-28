/**
 * Demographic field templates for CogDebrief projects
 */

import type { DemographicField } from '@/types/projects';

export const MINIMAL_TEMPLATE: DemographicField[] = [
  {
    id: 'age',
    name: 'age',
    label: 'Age',
    type: 'number',
    required: true,
  },
  {
    id: 'sex',
    name: 'sex',
    label: 'Sex',
    type: 'select',
    required: true,
    options: ['Male', 'Female', 'Other', 'Prefer not to say'],
  },
];

export const EXTENDED_TEMPLATE: DemographicField[] = [
  ...MINIMAL_TEMPLATE,
  {
    id: 'education',
    name: 'education',
    label: 'Education Level',
    type: 'select',
    required: true,
    options: [
      'Less than high school',
      'High school diploma',
      'Some college',
      "Bachelor's degree",
      "Master's degree",
      'Doctoral degree',
    ],
  },
  {
    id: 'profession',
    name: 'profession',
    label: 'Profession',
    type: 'text',
    required: false,
  },
];
