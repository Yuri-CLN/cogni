'use client';

import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { IconFilter, IconSearch } from '@tabler/icons-react';
import { useState } from 'react';
import { Button, Select, TextField } from '@/components/ui';

interface ProjectsFiltersPanelProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (value: string) => void;
  statusOptions: Array<{ value: string; label: string }>;
  priorityOptions: Array<{ value: string; label: string }>;
  showButton?: boolean;
}

export function ProjectsFiltersPanel({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  statusOptions,
  priorityOptions,
  showButton = true,
}: ProjectsFiltersPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginTop: '24px',
        marginBottom: '24px',
      }}
    >
      {showButton && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant='ghost'
            size='small'
            className={clsx('tanstack-table__column-settings-button')}
            onClick={() => setIsOpen(!isOpen)}
          >
            <IconFilter size={16} />
            Filters
          </Button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              overflow: 'hidden',
              width: '100%',
            }}
          >
            <div
              style={{
                padding: '16px',
                border: '1px solid var(--gray-6)',
                borderRadius: '8px',
                backgroundColor: 'var(--gray-2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ minWidth: '320px', maxWidth: '400px', flex: '1 1 auto' }}>
                  <TextField
                    placeholder='Search projects...'
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    startSlot={<IconSearch size={16} style={{ color: 'var(--gray-9)' }} />}
                    size='medium'
                    variant='outlined'
                  />
                </div>
                <div style={{ minWidth: '180px', flex: '0 1 auto' }}>
                  <Select
                    placeholder='Filter by status'
                    value={statusFilter}
                    onValueChange={onStatusFilterChange}
                    options={statusOptions}
                    size='medium'
                    variant='outlined'
                  />
                </div>
                <div style={{ minWidth: '180px', flex: '0 1 auto' }}>
                  <Select
                    placeholder='Filter by priority'
                    value={priorityFilter}
                    onValueChange={onPriorityFilterChange}
                    options={priorityOptions}
                    size='medium'
                    variant='outlined'
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
