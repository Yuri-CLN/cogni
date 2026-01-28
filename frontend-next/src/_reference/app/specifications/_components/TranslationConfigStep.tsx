'use client';

import { useCallback, useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { formatCustomLocale, getFileTypeIcon } from '@/app/bid-request/_utils';
import { FileUpload } from '@/components/Shared';
import { Button, Card, Select } from '@/components/ui';
import { COUNTRIES, LANGUAGES, PRESET_LOCALES, SCRIPTS } from '@/config/common';
import { fileManager } from '@/services/fileManager';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidReferences, selectBidTargetLanguages } from '@/store/selectors/bidSelectors';
import { setReferences, setTargetLanguages } from '@/store/slices/bidSlice';
import type { IBidReferenceDetails } from '@/types/bidTypes';

interface FormValues {
  targetLanguages: string[];
  references: IBidReferenceDetails[];
}

export const TranslationConfigStep = () => {
  const dispatch = useAppDispatch();
  const storeLanguages = useAppSelector(selectBidTargetLanguages);
  const storeReferences = useAppSelector(selectBidReferences);
  const [customLang, setCustomLang] = useState<string>('');
  const [customCountry, setCustomCountry] = useState<string>('');
  const [customScript, setCustomScript] = useState<string>('');

  const { handleSubmit, control, setValue, watch, getValues, reset } = useForm<FormValues>({
    defaultValues: {
      targetLanguages: storeLanguages ?? [],
      references: storeReferences ?? [],
    },
  });

  const targetLanguages = watch('targetLanguages');
  const references = watch('references');

  // Auto-save form data to store when it changes (only if different from store)
  useEffect(() => {
    if (targetLanguages && JSON.stringify(targetLanguages) !== JSON.stringify(storeLanguages)) {
      dispatch(setTargetLanguages(targetLanguages));
    }
  }, [dispatch, targetLanguages, storeLanguages]);

  useEffect(() => {
    if (references && JSON.stringify(references) !== JSON.stringify(storeReferences)) {
      dispatch(setReferences(references));
    }
  }, [dispatch, references, storeReferences]);

  // Re-sync form when store updates from external sources (e.g., AI chat)
  useEffect(() => {
    const currentLanguages = getValues('targetLanguages');
    const currentReferences = getValues('references');

    // Check if store has different data than form (AI or external update)
    const languagesChanged = JSON.stringify(storeLanguages) !== JSON.stringify(currentLanguages);
    const referencesChanged = JSON.stringify(storeReferences) !== JSON.stringify(currentReferences);

    if (languagesChanged || referencesChanged) {
      console.log('🔄 Translation config store changed externally, re-syncing form...');
      reset({
        targetLanguages: storeLanguages ?? [],
        references: storeReferences ?? [],
      });
    }
  }, [storeLanguages, storeReferences, reset, getValues]);

  const { append: appendMaterial, remove: removeMaterial } = useFieldArray({
    control,
    name: 'references',
  });

  const handleFilesUpload = useCallback(
    (selectedMaterials: File[]) => {
      const materials = selectedMaterials.map((file) => {
        const fileId = fileManager.storeFile(file);
        return {
          id: uuidv4(),
          file,
          fileId,
          is_reference: true,
          is_placeholder: false,
          name: file.name,
          size: file.size,
          timestamp: String(Date.now()),
        };
      });

      materials.forEach((m) => appendMaterial(m));
    },
    [appendMaterial],
  );

  const handleMaterialRemove = useCallback(
    (_id: string, index: number) => {
      const material = getValues('references')[index];
      if (material?.fileId) {
        fileManager.removeFile(material.fileId);
      }
      removeMaterial(index);
    },
    [removeMaterial, getValues],
  );

  const handleAddCustomLocale = () => {
    if (!customLang) return;

    const newLocale = `${customLang}${customCountry ? '-' + customCountry : ''}${customScript ? '-' + customScript : ''}`;

    if (!targetLanguages.includes(newLocale)) {
      setValue('targetLanguages', [...targetLanguages, newLocale]);
    }

    setCustomLang('');
    setCustomCountry('');
    setCustomScript('');
  };

  const onSubmit = (data: FormValues) => {
    setTargetLanguages(data.targetLanguages);
    setReferences(data.references);
  };

  const isDisabled = (targetLanguages?.length ?? 0) === 0;

  return (
    <form
      className='bid-request'
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit(onSubmit)(e);
      }}
    >
      <Card className='bid-request__card'>
        <h4 className='bid-request__card-heading'>Translation Configuration</h4>
        <p className='bid-request__card-description'>
          Select target languages and upload reference materials
        </p>

        <h3 className='bid-request__card-section-header'>Target Languages</h3>
        <div className='bid-request__row bid-request__row--locales-columns'>
          {/* Column 1: Standard Locales */}
          <div className='bid-request__locales-column'>
            <Controller
              name='targetLanguages'
              control={control}
              rules={{ required: 'At least one target language is required' }}
              render={({ field }) => (
                <Select
                  label='Standard Locales'
                  size='small'
                  variant='filled'
                  className='bid-request__select'
                  placeholder='Select a locale to add'
                  value=''
                  onValueChange={(value) => {
                    if (value && !field.value.includes(value)) {
                      field.onChange([...field.value, value]);
                    }
                  }}
                  options={Object.entries(PRESET_LOCALES).map(([code, locale]) => ({
                    value: code,
                    label: locale.name,
                  }))}
                />
              )}
            />
          </div>

          {/* Column 2: Custom Locale with 3 dropdowns */}
          <div className='bid-request__locales-column bid-request__custom-locale-column'>
            <h5 className='bid-request__card-section-header'>Custom Locale</h5>
            <div className='bid-request__custom-locale-dropdowns'>
              <Select
                size='small'
                variant='filled'
                className='bid-request__select'
                placeholder='Language'
                value={customLang}
                onValueChange={setCustomLang}
                options={Object.entries(LANGUAGES).map(([code, name]) => ({
                  value: code,
                  label: name,
                }))}
              />

              <Select
                size='small'
                variant='filled'
                className='bid-request__select'
                placeholder='Country'
                value={customCountry}
                onValueChange={setCustomCountry}
                options={Object.entries(COUNTRIES).map(([code, name]) => ({
                  value: code,
                  label: name,
                }))}
              />

              <Select
                size='small'
                variant='filled'
                className='bid-request__select'
                placeholder='Script'
                value={customScript}
                onValueChange={setCustomScript}
                options={Object.entries(SCRIPTS).map(([code, name]) => ({
                  value: code,
                  label: name,
                }))}
              />

              <Button
                className='bid-request__button bid-request__button--add'
                size='small'
                variant='contained'
                type='button'
                onClick={handleAddCustomLocale}
                disabled={!customLang}
              >
                Add
              </Button>
            </div>
          </div>
        </div>

        <Controller
          name='targetLanguages'
          control={control}
          render={({ field }) => (
            <div className='bid-request__selected-locales'>
              <h5 className='bid-request__card-section-header'>Locales Selected</h5>
              {field.value.length > 0 ? (
                <div className='bid-request__locales-list'>
                  {field.value.map((locale: string) => {
                    type LocaleKey = keyof typeof PRESET_LOCALES;
                    return (
                      <div key={locale} className='bid-request__locale-chip'>
                        <span className='bid-request__locale-label'>
                          {PRESET_LOCALES[locale as LocaleKey]?.name || formatCustomLocale(locale)}
                        </span>
                        <button
                          type='button'
                          className='bid-request__locale-remove'
                          onClick={() =>
                            field.onChange(field.value.filter((l: string) => l !== locale))
                          }
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className='bid-request__locales-empty'>No languages selected</p>
              )}
            </div>
          )}
        />

        <h4 className='bid-request__card-heading'>Reference Materials (Optional)</h4>
        <p className='bid-request__card-description'>
          Upload any reference materials that should be considered for this project
        </p>

        <Controller
          name='references'
          control={control}
          render={({ field }) => (
            <FileUpload
              headingText='Drop reference files here or click to browse'
              descriptionText='Style guides, glossaries, previous translations, or any other reference documents'
              onFilesUpload={handleFilesUpload}
              onFileRemove={() => {}}
              uploadedFiles={[]}
              referenceFiles={field.value.map((m) => ({
                id: m.id,
                name: m.name,
                size: `${Math.round(m.size / 1024)} KB`,
              }))}
              getFileTypeIcon={getFileTypeIcon}
              onReferenceRemove={handleMaterialRemove}
              hideSeparator
              control={control as unknown as import('react-hook-form').Control}
            />
          )}
        />
      </Card>
      <StepsChangeButtons
        isDisabled={isDisabled}
        onSubmit={() => {
          void handleSubmit(onSubmit)();
        }}
      />
    </form>
  );
};
