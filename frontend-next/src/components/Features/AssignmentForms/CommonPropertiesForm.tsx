'use client';

import { IconPlus, IconShare, IconX } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import {
  CardContent,
  Flex,
  Label,
  SegmentedControl,
  Select,
  Switch,
  TextField,
  type UserOption,
  UserSelect,
} from '@/components/ui';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

interface CommunicationTicket {
  id: number;
  subject: string;
  ticket_type: string;
  status: string;
  assignment_id?: number;
  assignment_title?: string;
}

interface CommonPropertiesFormProps {
  users: User[];
  communicationTickets: CommunicationTicket[];
  loadingUsers: boolean;
  loadingTickets: boolean;
  value?: {
    targetDate: string;
    assignedResourceId: string;
    communicationLog: string;
    shareTicketId: string;
    autoTitle?: boolean;
    title?: string;
  };
  onChange?: (data: {
    targetDate: string;
    assignedResourceId: string;
    communicationLog: string;
    shareTicketId: string;
    autoTitle?: boolean;
    title?: string;
  }) => void;
  onSubmit?: (data: Record<string, unknown>) => void;
  onCancel?: () => void;
}

export const CommonPropertiesForm: React.FC<CommonPropertiesFormProps> = ({
  users,
  communicationTickets,
  loadingUsers,
  loadingTickets,
  value,
  onChange,
  // onSubmit,
  // onCancel
}) => {
  const [formData, setFormData] = useState({
    targetDate: value?.targetDate || '',
    assignedResourceId: value?.assignedResourceId || '',
    communicationLog: value?.communicationLog || 'create',
    shareTicketId: value?.shareTicketId || '',
    autoTitle: value?.autoTitle ?? true,
    title: value?.title || '',
  });

  // Sync with external value changes
  useEffect(() => {
    if (value) {
      setFormData((prev) => {
        const newData = {
          targetDate: value.targetDate || '',
          assignedResourceId: value.assignedResourceId || '',
          communicationLog: value.communicationLog || 'create',
          shareTicketId: value.shareTicketId || '',
          autoTitle: value.autoTitle ?? true,
          title: value.title || '',
        };
        // Only update if the values are actually different to avoid unnecessary re-renders
        if (
          prev.targetDate !== newData.targetDate ||
          prev.assignedResourceId !== newData.assignedResourceId ||
          prev.communicationLog !== newData.communicationLog ||
          prev.shareTicketId !== newData.shareTicketId ||
          prev.autoTitle !== newData.autoTitle ||
          prev.title !== newData.title
        ) {
          return newData;
        }
        return prev;
      });
    }
  }, [value]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const communicationOptions = [
    { key: 'none', label: 'None', icon: IconX },
    { key: 'create', label: 'New', icon: IconPlus },
    { key: 'share', label: 'Share', icon: IconShare },
  ];

  const truncateTitle = (title: string, maxLength: number = 40): string => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength) + '...';
  };

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);

    // Call onChange callback if provided
    if (onChange) {
      onChange({
        targetDate: newFormData.targetDate,
        assignedResourceId: newFormData.assignedResourceId,
        communicationLog: newFormData.communicationLog,
        shareTicketId: newFormData.shareTicketId,
        autoTitle: newFormData.autoTitle,
        title: newFormData.title,
      });
    }

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // const validateForm = () => {
  //   const newErrors: Record<string, string> = {};
  //
  //   if (!formData.autoTitle && !formData.title.trim()) {
  //     newErrors.title = 'Assignment title is required when auto-title is disabled';
  //   }
  //
  //   if (formData.communicationLog === 'share' && !formData.shareTicketId) {
  //     newErrors.shareTicketId = 'Please select a communication ticket';
  //   }
  //
  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  const userOptions: UserOption[] = users
    .filter((user) => user.active)
    .map((user) => ({
      value: user.id.toString(),
      label: user.name || user.email || `User #${user.id}`,
      secondary: user.email,
      email: user.email,
      name: user.name,
    }));

  return (
    <CardContent className='create-assignment-modal__common'>
      {/* Title, Date, Resource in one row */}
      <div className='create-assignment-modal__common-grid'>
        {/* Target Date */}
        <div className='create-assignment-modal__field'>
          <TextField
            label='Target Date (Optional)'
            type='date'
            variant='surface'
            size='medium'
            value={formData.targetDate}
            onChange={(e) => handleInputChange('targetDate', e.target.value)}
            error={!!errors.targetDate}
            errorMessage={errors.targetDate}
          />
        </div>

        {/* Assigned Resource */}
        <div className='create-assignment-modal__field'>
          <UserSelect
            label='Assigned Resource'
            size='medium'
            variant='surface'
            value={formData.assignedResourceId || 'none'}
            onValueChange={(value: string) =>
              handleInputChange('assignedResourceId', value === 'none' ? '' : value)
            }
            options={userOptions}
            emptyValue='none'
            emptyOptionLabel='Select a user (optional)'
            disabled={loadingUsers}
            className='fixed-width-dropdown'
          />
        </div>
      </div>

      {/* Communication Log and Ticket Selector */}
      <div className='create-assignment-modal__field'>
        {/* Communication Log Label */}
        <Flex direction='column' gap='1' className='create-assignment-modal__common-communication'>
          <Label className='create-assignment-modal__label'>Communication Log</Label>
          <SegmentedControl
            items={communicationOptions.map((option) => {
              const Icon = option.icon;
              return {
                value: option.key,
                label: option.label,
                icon: <Icon />,
              };
            })}
            value={formData.communicationLog}
            onValueChange={(value) => handleInputChange('communicationLog', value)}
            size='medium'
            variant='surface'
          />
        </Flex>

        {/* Share Ticket Dropdown - Only show when Share is selected */}
        {formData.communicationLog === 'share' ? (
          <div className='create-assignment-modal__field'>
            <Select
              size='medium'
              value={formData.shareTicketId}
              onValueChange={(value: string) => handleInputChange('shareTicketId', value)}
              options={
                loadingTickets
                  ? [{ value: 'loading', label: 'Loading tickets...', disabled: true }]
                  : communicationTickets
                      .filter((ticket) => ticket.ticket_type === 'communication_log')
                      .map((ticket) => {
                        // Truncate assignment title to 40 characters
                        const truncatedTitle = truncateTitle(
                          ticket.assignment_title || ticket.subject,
                          40,
                        );

                        // Format: #<assignment_id> - <truncated_title> - Ticket #<ticket_id>
                        const label = ticket.assignment_id
                          ? `#${ticket.assignment_id} - ${truncatedTitle} - Ticket #${ticket.id}`
                          : `#${ticket.id} - ${truncatedTitle}`;

                        return {
                          value: ticket.id.toString(),
                          label: label,
                        };
                      })
              }
              error={!!errors.shareTicketId}
              errorMessage={errors.shareTicketId}
              disabled={loadingTickets}
              className='fixed-width-dropdown'
              placeholder='Select ticket...'
            />
          </div>
        ) : null}
      </div>

      {/* Auto Title on separate row */}
      <Flex direction='column' gap='1' className='create-assignment-modal__common-title'>
        <Flex gap='2' align='center'>
          <Label htmlFor='auto-title' className='create-assignment-modal__label'>
            Auto title
          </Label>
          <Switch
            id='auto-title'
            checked={formData.autoTitle}
            onCheckedChange={(checked) => handleInputChange('autoTitle', checked)}
            size='small'
          />
        </Flex>
        <TextField
          size='medium'
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          error={!!errors.title}
          errorMessage={errors.title}
          placeholder='Enter assignment title'
          disabled={formData.autoTitle}
          variant={formData.autoTitle ? 'surface' : 'filled'}
        />
      </Flex>
    </CardContent>
  );
};
