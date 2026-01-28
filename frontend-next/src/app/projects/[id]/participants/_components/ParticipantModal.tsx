'use client';

import { IconX, IconSparkles } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import DemographicsSurvey from '@/components/survey/DemographicsSurvey';
import {
  Button,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogClose,
  Checkbox,
  Text,
  Flex,
  Callout,
  VisuallyHidden,
} from '@/components/ui';
import defaultSurvey from '@/data/default-survey.json';
import type { Participant } from '@/types/projects';

interface ParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  participant?: Participant | null;
  projectId: string;
  onCreate: (data: { demographics: Record<string, unknown>; status: string }) => Promise<void>;
  onUpdate: (
    participantId: string,
    data: { demographics: Record<string, unknown> },
  ) => Promise<void>;
  surveyJson?: unknown;
}

export function ParticipantModal({
  isOpen,
  onClose,
  participant,
  projectId,
  onCreate,
  onUpdate,
  surveyJson,
}: ParticipantModalProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [isSynthetic, setIsSynthetic] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!participant;

  // Initialize form data when participant changes
  useEffect(() => {
    if (participant) {
      setFormData(participant.demographics);
      setIsSynthetic(false);
    } else {
      setFormData({});
      setIsSynthetic(false);
    }
  }, [participant, isOpen]);

  const handleSurveyComplete = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      if (isEditing && participant) {
        await onUpdate(participant.id, { demographics: data });
        toast.success('Participant updated');
      } else {
        await onCreate({
          demographics: data,
          status: 'draft',
        });
        toast.success(`Participant ${isSynthetic ? '(Synthetic) ' : ''}added`);
      }
      handleClose();
    } catch (error) {
      toast.error(isEditing ? 'Failed to update participant' : 'Failed to create participant');
      console.error('Save error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSurveyUpdate = (data: Record<string, unknown>) => {
    setFormData(data);
  };

  const handleClose = () => {
    setFormData({});
    setIsSynthetic(false);
    onClose();
  };

  const generateRandomData = () => {
    const randomData: Record<string, unknown> = {};

    // Get survey structure to generate appropriate random data
    const survey = surveyJson || defaultSurvey;
    const elements =
      (survey as { pages?: Array<{ elements?: unknown[] }> }).pages?.[0]?.elements || [];

    elements.forEach((element: unknown) => {
      const el = element as Record<string, unknown>;
      if (el.type === 'text' && el.inputType === 'number') {
        // Number fields (like age)
        const fieldName = String(el.name || '').toLowerCase();
        if (fieldName.includes('age')) {
          randomData[el.name as string] = Math.floor(Math.random() * 60) + 18; // 18-77
        } else if (el.min !== undefined && el.max !== undefined) {
          randomData[el.name as string] =
            Math.floor(Math.random() * (Number(el.max) - Number(el.min) + 1)) + Number(el.min);
        } else {
          randomData[el.name as string] = Math.floor(Math.random() * 100);
        }
      } else if (el.type === 'radiogroup' && Array.isArray(el.choices)) {
        // Select random choice from options
        const choices = el.choices.map((c: unknown) =>
          typeof c === 'string'
            ? c
            : (c as Record<string, unknown>).value || (c as Record<string, unknown>).text,
        );
        randomData[el.name as string] = choices[Math.floor(Math.random() * choices.length)];
      } else if (el.type === 'checkbox' && Array.isArray(el.choices)) {
        // Select 1-3 random choices for multiselect
        const choices = el.choices.map((c: unknown) =>
          typeof c === 'string'
            ? c
            : (c as Record<string, unknown>).value || (c as Record<string, unknown>).text,
        );
        const numSelections = Math.floor(Math.random() * 3) + 1;
        const shuffled = [...choices].sort(() => 0.5 - Math.random());
        randomData[el.name as string] = shuffled.slice(0, numSelections);
      } else if (el.type === 'date') {
        // Random date within last 50 years
        const now = new Date();
        const yearsAgo = Math.floor(Math.random() * 50);
        const randomDate = new Date(
          now.getFullYear() - yearsAgo,
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1,
        );
        randomData[el.name as string] = randomDate.toISOString().split('T')[0];
      } else if (el.type === 'text') {
        // Text fields - check field name for context
        const fieldName = String(el.name || '').toLowerCase();
        if (fieldName.includes('profession') || fieldName.includes('occupation')) {
          const professions = [
            'Doctor',
            'Engineer',
            'Teacher',
            'Nurse',
            'Lawyer',
            'Designer',
            'Developer',
            'Manager',
            'Researcher',
            'Consultant',
          ];
          randomData[el.name as string] =
            professions[Math.floor(Math.random() * professions.length)];
        } else if (fieldName.includes('name')) {
          const firstNames = [
            'John',
            'Jane',
            'Michael',
            'Sarah',
            'David',
            'Emily',
            'Robert',
            'Lisa',
            'James',
            'Anna',
          ];
          const lastNames = [
            'Smith',
            'Johnson',
            'Williams',
            'Brown',
            'Jones',
            'Garcia',
            'Miller',
            'Davis',
            'Wilson',
            'Moore',
          ];
          randomData[el.name as string] =
            `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
        } else {
          randomData[el.name as string] =
            `Random ${(el.title as string) || (el.name as string)} ${Math.floor(Math.random() * 1000)}`;
        }
      }
    });

    setFormData(randomData);
    toast.success('Random data generated');
  };

  return (
    <DialogRoot open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className='participant-modal'
        size='medium'
        style={{ '--max-width': '1200px' }}
      >
        <DialogHeader
          title={isEditing ? 'Edit Participant' : 'Add New Participant'}
          endSlot={
            <Flex direction='row' gap='4' align='center'>
              {!isEditing && (
                <Flex align='center' gap='2' className='participant-modal__synthetic-controls'>
                  {isSynthetic && (
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={generateRandomData}
                      startIcon={<IconSparkles size={16} />}
                    >
                      Fill Random Details
                    </Button>
                  )}
                  <Flex align='center' gap='2'>
                    <Checkbox
                      label='Synthetic'
                      checked={isSynthetic}
                      onCheckedChange={(checked) => setIsSynthetic(checked === true)}
                    />
                  </Flex>
                </Flex>
              )}
              <DialogClose>
                <Button variant='text' size='small' isIconOnly>
                  <IconX />
                </Button>
              </DialogClose>
            </Flex>
          }
        />
        <DialogBody>
          <div className='participant-modal__form'>
            <DemographicsSurvey
              key={JSON.stringify(formData)} // Force re-render when formData changes
              surveyJson={surveyJson}
              initialData={formData}
              onComplete={handleSurveyComplete}
              onUpdate={handleSurveyUpdate}
            />
          </div>
        </DialogBody>
        <DialogFooter align='center' style={{position: 'sticky', bottom: 0, zIndex: 1}}>
          <VisuallyHidden>
            <DialogClose>
              <Button variant='outlined' disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
          </VisuallyHidden>
          <Callout variant='surface' size='xsmall' color='indigo' style={{ textAlign: 'center'}}>
            Complete the form above and click Submit to save the participant.
          </Callout>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}
