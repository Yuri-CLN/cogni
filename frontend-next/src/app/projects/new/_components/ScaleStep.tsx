'use client';

import { IconDownload, IconRefresh, IconTrash } from '@tabler/icons-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { FileUploadDropzone } from '@/components/Shared';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  DataCell,
  EmptyContent,
  Flex,
  Text,
} from '@/components/ui';
import sampleScale from '@/data/sample-scale-medication-adherence.json';
import { formatBytes } from '@/lib/utils';
import { transformScaleJson, validateScaleJson } from '@/lib/validators';
import type { CreateProjectInput } from '@/types/projects';

import { StepsChangeButtons } from './StepsChangeButtons';

interface ScaleStepProps {
  scale: CreateProjectInput['scale'];
  onScaleChange: (scale: CreateProjectInput['scale']) => void;
  onSkip?: () => void;
  onNext: () => void;
  onBack: () => void;
  onSubmit: () => void;
  isDisabled: boolean;
  isSubmitting?: boolean;
  nextLabel?: string;
  currentStep: number;
  totalSteps: number;
}

export const ScaleStep = ({
  scale,
  onScaleChange,
  onSkip,
  onNext,
  onBack,
  onSubmit,
  isDisabled,
  isSubmitting,
  nextLabel,
  currentStep,
  totalSteps,
}: ScaleStepProps) => {
  const [scaleError, setScaleError] = useState<string | null>(null);
  const [scaleFile, setScaleFile] = useState<File | null>(null);
  const scaleFileInputRef = useRef<HTMLInputElement | null>(null);

  const resetScaleSelection = () => {
    setScaleFile(null);
    setScaleError(null);
    onScaleChange(null);
    if (scaleFileInputRef.current) scaleFileInputRef.current.value = '';
  };

  const handleScaleFileUpload = (file: File) => {
    setScaleFile(file);
    setScaleError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const validation = validateScaleJson(json);

        if (!validation.valid) {
          setScaleError(validation.errors.join('\n'));
          onScaleChange(null);
          return;
        }

        const transformedScale = transformScaleJson(json);
        onScaleChange(transformedScale);
        setScaleError(null);
        toast.success('Scale uploaded successfully');
      } catch (_error) {
        setScaleError('Invalid JSON file');
        onScaleChange(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSample = () => {
    const jsonString = JSON.stringify(sampleScale, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-medication-adherence-scale.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Sample file downloaded');
  };

  const handleSubmit = () => {
    // Form submission handled by parent
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      style={{ display: 'flex', flexDirection: 'column', minHeight: 0, display: 'contents' }}
    >
      <Container padding='none' size='large'>
        <Card className='project-create__card' style={{ flex: '0 1 auto' }} mb='8'>
          <CardHeader
            cardTitle='Scale'
            description='Upload ePRO Scale Definition (JSON)'
            endSlot={
              <Button
                variant='outlined'
                size='small'
                onClick={handleDownloadSample}
                startIcon={<IconDownload size={16} />}
              >
                Download sample
              </Button>
            }
          />

          <CardContent>
            <Flex direction='column' gap='4'>
              <input
                ref={scaleFileInputRef}
                type='file'
                accept='.json,application/json'
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  handleScaleFileUpload(file);
                }}
              />

              {!scaleFile && !scale && (
                <FileUploadDropzone
                  size='medium'
                  acceptedTypes={['.json']}
                  headingText='Drop file here or click to browse'
                  descriptionText='Accepted: json (max 5 MB)'
                  onFilesUpload={(files) => {
                    const file = files?.[0];
                    if (!file) return;
                    handleScaleFileUpload(file);
                  }}
                />
              )}

              {(scaleFile || scale) && (
                <Card
                  className='project-create__scale-preview-card'
                  variant='contained'
                  color='secondary'
                  disablePadding
                >
                  <CardHeader
                    cardTitle='Selected scale file'
                    description={
                      scaleFile ? (
                        <Flex gap='2' py='1' align='center'>
                          <DataCell noWrapper type='fileName' value={scaleFile.name} compact />
                          {' • '}
                          <DataCell
                            noWrapper
                            size='2xsmall'
                            type='fileSize'
                            value={scaleFile.size}
                          />
                        </Flex>
                      ) : (
                        'Scale loaded'
                      )
                    }
                    endSlot={
                      <Flex gap='2'>
                        <Button
                          variant='soft'
                          size='small'
                          startIcon={<IconRefresh size={16} />}
                          onClick={() => scaleFileInputRef.current?.click()}
                        >
                          Replace
                        </Button>
                        <Button
                          variant='soft'
                          color='error'
                          size='small'
                          startIcon={<IconTrash size={16} />}
                          onClick={resetScaleSelection}
                        >
                          Remove
                        </Button>
                      </Flex>
                    }
                  />
                  <Card variant='contained'>
                    <CardContent>
                      {scaleError ? (
                        <EmptyContent
                          state='error'
                          title='Scale file validation failed'
                          description={
                            <pre className='project-create__scale-error'>{scaleError}</pre>
                          }
                          withIconBox
                        />
                      ) : scale ? (
                        <Flex direction='column' gap='3'>
                          <Flex direction='column' gap='1'>
                            <Text weight='medium'>{scale.scaleName}</Text>
                            <Text size='2' color='gray'>
                              Language: {scale.language} • {scale.items.length} question
                              {scale.items.length !== 1 ? 's' : ''}
                            </Text>
                          </Flex>

                          {scale.items.length > 0 ? (
                            <Flex
                              direction='column'
                              gap='2'
                              className='project-create__scale-preview'
                            >
                              <Text size='1' weight='medium'>
                                Preview (first 3 questions)
                              </Text>
                              {scale.items.slice(0, 3).map((item) => (
                                <Flex key={item.itemId} align='center' gap='2'>
                                  <Text size='2'>
                                    <Text weight='medium'>{item.itemId}:</Text> {item.itemText}
                                  </Text>
                                  {item.concept && (
                                    <Text size='1' color='gray'>
                                      [{item.concept}]
                                    </Text>
                                  )}
                                </Flex>
                              ))}
                              {scale.items.length > 3 && (
                                <Text
                                  size='1'
                                  color='gray'
                                  className='project-create__scale-preview-more'
                                >
                                  ... and {scale.items.length - 3} more question
                                  {scale.items.length - 3 !== 1 ? 's' : ''}
                                </Text>
                              )}
                            </Flex>
                          ) : (
                            <EmptyContent
                              title='No questions found'
                              description='The uploaded scale has no items.'
                              variant='ghost'
                              size='small'
                            />
                          )}
                        </Flex>
                      ) : (
                        <EmptyContent
                          state='warning'
                          title='No preview available'
                          description='Upload a valid JSON to see the preview.'
                          variant='ghost'
                          size='small'
                        />
                      )}
                    </CardContent>
                  </Card>
                </Card>
              )}

              {onSkip && (
                <Button
                  variant='soft'
                  size='small'
                  onClick={onSkip}
                  className='project-create__skip'
                >
                  Skip for now — upload later
                </Button>
              )}
            </Flex>
          </CardContent>
        </Card>
      </Container>
      <StepsChangeButtons
        currentStep={currentStep}
        totalSteps={totalSteps}
        onNext={onNext}
        onBack={onBack}
        onSubmit={onSubmit}
        isDisabled={isDisabled}
        isSubmitting={isSubmitting}
        nextLabel={nextLabel}
      />
    </form>
  );
};
