'use client';

import { IconChartBar, IconTable } from '@tabler/icons-react';
import React from 'react';

export type ViewType = 'table' | 'dashboard';

interface ViewSelectorProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  className?: string;
}

export const ViewSelector: React.FC<ViewSelectorProps> = ({
  currentView,
  onViewChange,
  className = '',
}) => {
  return (
    <div
      className={`view-selector ${className}`}
      style={{
        display: 'flex',
        gap: '0',
        backgroundColor: 'var(--gray-3)',
        borderRadius: '6px',
        border: '1px solid var(--gray-6)',
        padding: '2px',
      }}
    >
      <button
        onClick={() => onViewChange('table')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '48px',
          height: '48px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: currentView === 'table' ? 'var(--gray-1)' : 'transparent',
          color: currentView === 'table' ? 'var(--gray-12)' : 'var(--gray-10)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: currentView === 'table' ? '0 1px 2px rgba(0, 0, 0, 0.1)' : 'none',
        }}
        title='Table View'
        aria-label='Table View'
      >
        <IconTable size={18} />
        <span style={{ fontSize: '0.7rem', marginTop: '2px', color: 'inherit', fontWeight: 500 }}>
          Table
        </span>
      </button>
      <button
        onClick={() => onViewChange('dashboard')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '48px',
          height: '48px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor: currentView === 'dashboard' ? 'var(--gray-1)' : 'transparent',
          color: currentView === 'dashboard' ? 'var(--gray-12)' : 'var(--gray-10)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: currentView === 'dashboard' ? '0 1px 2px rgba(0, 0, 0, 0.1)' : 'none',
        }}
        title='Dashboard View'
        aria-label='Dashboard View'
      >
        <IconChartBar size={18} />
        <span style={{ fontSize: '0.7rem', marginTop: '2px', color: 'inherit', fontWeight: 500 }}>
          Dashboard
        </span>
      </button>
    </div>
  );
};

export default ViewSelector;
