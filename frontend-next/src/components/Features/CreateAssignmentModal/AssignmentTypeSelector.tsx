'use client';

import clsx from 'clsx';
import React from 'react';
import type { AssignmentTypeOption } from './types';

interface AssignmentTypeSelectorProps {
  assignmentTypes: AssignmentTypeOption[];
  activeTab: string;
  onTypeSelect: (type: string) => void;
}

export const AssignmentTypeSelector: React.FC<AssignmentTypeSelectorProps> = ({
  assignmentTypes,
  activeTab,
  onTypeSelect,
}) => {
  return (
    <div className='create-assignment-modal__type-list'>
      {assignmentTypes.map((type) => {
        const IconComponent = type.icon;
        const isActive = activeTab === type.value;
        return (
          <button
            key={type.value}
            onClick={() => {
              console.log('🔄 SWITCHING TAB:', {
                from: activeTab,
                to: type.value,
              });
              onTypeSelect(type.value);
            }}
            type='button'
            className={clsx('main-menu-link', 'hover-effect', isActive && 'active')}
          >
            <IconComponent />
            <span>{type.label}</span>
          </button>
        );
      })}
    </div>
  );
};
