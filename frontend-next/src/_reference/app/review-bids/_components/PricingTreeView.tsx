'use client';

import {
  IconArrowBackUp,
  IconCalculator,
  IconChevronDown,
  IconChevronRight,
  IconDeviceFloppy,
  IconDownload,
  IconFileCheck,
  IconFileText,
  IconPencil,
  IconWorld,
} from '@tabler/icons-react';
import React, { type FC, useState } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import {
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardHeader,
  DataList,
  Flex,
  TextField,
  Tooltip,
} from '@/components/ui';
import { buildApiUrl } from '@/config/api';
import { useAccess } from '@/hooks';
import { toast } from '@/hooks/use-toast';
import { ACCESS_KEYS } from '@/permissions';

interface PricingTreeViewProps {
  projectRequest: IProjectRequest;
}

interface PricingItem {
  file: string;
  targetLanguage: string;
  methodology: string;
  wordCount: number;
  breakdown: {
    translation: {
      forwardTranslation: number;
      backwardTranslation: number;
      total: number;
    };
    components: {
      forward: number;
      reconciliation: boolean;
      resolution: boolean;
      review: boolean;
      certificate: boolean;
    };
    forwardReconciliation: {
      cost: number;
    };
    btResolution: {
      cost: number;
    };
    review: {
      totalReviewCost: number;
    };
    certification: {
      cost: number;
    };
    overheads: number;
    totalPrice: number;
  };
}

interface FileGroup {
  fileName: string;
  totalPrice: number;
  totalWordCount: number;
  sourceLanguage: string;
  methodology: string;
  languages: LanguageGroup[];
}

interface LanguageGroup {
  targetLanguage: string;
  wordCount: number;
  price: number;
  breakdown: PricingItem['breakdown'];
}

interface PricingFieldConfig {
  key: string; // ключ для editingValues (например, 'forward', 'backward')
  label: string; // отображаемое название поля
  getValue: (breakdown: PricingItem['breakdown']) => number; // функция получения значения
  shouldShow: (breakdown: PricingItem['breakdown'], isEditing: boolean) => boolean; // условие показа
  updateBreakdown: (breakdown: PricingItem['breakdown'], value: number) => PricingItem['breakdown']; // функция обновления breakdown при сохранении
  addSeparatorBefore?: boolean; // добавить separator перед этим полем (для Overheads)
}

// Configuration for pricing fields
const PRICING_FIELDS_CONFIG: PricingFieldConfig[] = [
  {
    key: 'forward',
    label: 'Forward Translation:',
    getValue: (breakdown) => breakdown.translation.forwardTranslation,
    shouldShow: (breakdown, isEditing) => breakdown.translation.forwardTranslation > 0 || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      translation: {
        ...breakdown.translation,
        forwardTranslation: value,
        total: value + breakdown.translation.backwardTranslation,
      },
    }),
  },
  {
    key: 'backward',
    label: 'Backward Translation:',
    getValue: (breakdown) => breakdown.translation.backwardTranslation,
    shouldShow: (breakdown, isEditing) =>
      breakdown.translation.backwardTranslation > 0 || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      translation: {
        ...breakdown.translation,
        backwardTranslation: value,
        total: breakdown.translation.forwardTranslation + value,
      },
    }),
  },
  {
    key: 'reconciliation',
    label: 'Reconciliation:',
    getValue: (breakdown) => breakdown.forwardReconciliation.cost,
    shouldShow: (breakdown, isEditing) =>
      (breakdown.components.reconciliation && breakdown.forwardReconciliation.cost > 0) ||
      isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      forwardReconciliation: {
        ...breakdown.forwardReconciliation,
        cost: value,
      },
    }),
  },
  {
    key: 'resolution',
    label: 'Backwards Resolution:',
    getValue: (breakdown) => breakdown.btResolution.cost,
    shouldShow: (breakdown, isEditing) =>
      (breakdown.components.resolution && breakdown.btResolution.cost > 0) || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      btResolution: {
        ...breakdown.btResolution,
        cost: value,
      },
    }),
  },
  {
    key: 'review',
    label: 'Review:',
    getValue: (breakdown) => breakdown.review.totalReviewCost,
    shouldShow: (breakdown, isEditing) =>
      (breakdown.components.review && breakdown.review.totalReviewCost > 0) || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      review: {
        ...breakdown.review,
        totalReviewCost: value,
      },
    }),
  },
  {
    key: 'certification',
    label: 'Certification:',
    getValue: (breakdown) => breakdown.certification.cost,
    shouldShow: (breakdown, isEditing) =>
      (breakdown.components.certificate && breakdown.certification.cost > 0) || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      certification: {
        ...breakdown.certification,
        cost: value,
      },
    }),
  },
  {
    key: 'overheads',
    label: 'Overheads:',
    getValue: (breakdown) => breakdown.overheads,
    shouldShow: (breakdown, isEditing) => breakdown.overheads > 0 || isEditing,
    updateBreakdown: (breakdown, value) => ({
      ...breakdown,
      overheads: value,
    }),
    addSeparatorBefore: true,
  },
];

export const PricingTreeView: FC<PricingTreeViewProps> = ({ projectRequest }) => {
  const pricing =
    (projectRequest.parameters?.pricing as unknown as PricingItem[] | undefined) ?? [];
  const [downloading, setDownloading] = useState(false);
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [expandedLanguages, setExpandedLanguages] = useState<Set<string>>(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [editingValues, setEditingValues] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const { canManage } = useAccess([ACCESS_KEYS.BIDS, ACCESS_KEYS.CLIENT_BIDS]);

  if (!pricing?.length) return null;

  // Group pricing data by files
  const fileGroups: FileGroup[] = pricing.reduce((groups: FileGroup[], item) => {
    const existingGroup = groups.find((g) => g.fileName === item.file);

    if (existingGroup) {
      // Add language to existing file group
      existingGroup.languages.push({
        targetLanguage: item.targetLanguage,
        wordCount: item.wordCount,
        price: item.breakdown.totalPrice,
        breakdown: item.breakdown,
      });
      existingGroup.totalPrice += item.breakdown.totalPrice;
      existingGroup.totalWordCount += item.wordCount;
    } else {
      // Create new file group
      groups.push({
        fileName: item.file,
        totalPrice: item.breakdown.totalPrice,
        totalWordCount: item.wordCount,
        sourceLanguage: 'en-US', // Default, could be extracted from methodology
        methodology: item.methodology,
        languages: [
          {
            targetLanguage: item.targetLanguage,
            wordCount: item.wordCount,
            price: item.breakdown.totalPrice,
            breakdown: item.breakdown,
          },
        ],
      });
    }

    return groups;
  }, []);

  const handleDownloadExcel = async () => {
    if (!projectRequest.id) return;

    setDownloading(true);
    try {
      const response = await fetch(
        buildApiUrl(`/hermes-api/v1/project-requests/${projectRequest.id}/pricing-excel`),
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to download Excel file: ${response.status} ${errorText}`);
      }

      const blob = await response.blob();

      // Get filename from Content-Disposition header if available
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `pricing_bid_${projectRequest.id}.xlsx`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading Excel file:', error);
      alert('Failed to download Excel file. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const toggleFileExpansion = (fileName: string) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(fileName)) {
      newExpanded.delete(fileName);
    } else {
      newExpanded.add(fileName);
    }
    setExpandedFiles(newExpanded);
  };

  const toggleLanguageExpansion = (languageKey: string) => {
    const newExpanded = new Set(expandedLanguages);
    if (newExpanded.has(languageKey)) {
      newExpanded.delete(languageKey);
    } else {
      newExpanded.add(languageKey);
    }
    setExpandedLanguages(newExpanded);
  };

  const truncateFilename = (filename: string, maxLength = 30) => {
    if (filename.length <= maxLength) return filename;
    const lastDot = filename.lastIndexOf('.');
    if (lastDot > 0) {
      const ext = filename.substring(lastDot);
      const name = filename.substring(0, lastDot);
      const len = maxLength - ext.length - 3;
      if (len > 0) return name.substring(0, len) + '...' + ext;
    }
    return filename.substring(0, maxLength - 3) + '...';
  };

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing - reset values
      setEditingValues({});
    }
    setIsEditing(!isEditing);
  };

  const handleValueChange = (key: string, value: string) => {
    const numericValue = parseFloat(value) || 0;
    setEditingValues((prev) => ({
      ...prev,
      [key]: numericValue,
    }));
  };

  const getEditingValue = (key: string, originalValue: number) => {
    return editingValues[key] !== undefined ? editingValues[key] : originalValue;
  };

  const calculateLanguageTotal = (language: LanguageGroup, languageKey: string) => {
    return PRICING_FIELDS_CONFIG.reduce((total, field) => {
      const fieldKey = `${languageKey}-${field.key}`;
      const originalValue = field.getValue(language.breakdown);
      const currentValue = getEditingValue(fieldKey, originalValue);
      return total + currentValue;
    }, 0);
  };

  const calculateFileTotal = (fileGroup: FileGroup) => {
    return fileGroup.languages.reduce((total, language) => {
      const languageKey = `${fileGroup.fileName}-${language.targetLanguage}`;
      return total + calculateLanguageTotal(language, languageKey);
    }, 0);
  };

  const handleSaveChanges = async () => {
    if (!projectRequest.id) return;

    setSaving(true);
    try {
      // Create updated pricing data
      const updatedPricing = pricing.map((item) => {
        const itemKey = `${item.file}-${item.targetLanguage}`;
        let updatedBreakdown = { ...item.breakdown };

        // Update all fields using configuration
        PRICING_FIELDS_CONFIG.forEach((field) => {
          const fieldKey = `${itemKey}-${field.key}`;
          if (editingValues[fieldKey] !== undefined) {
            updatedBreakdown = field.updateBreakdown(updatedBreakdown, editingValues[fieldKey]);
          }
        });

        // Recalculate translation.total after all updates (in case both forward and backward were updated)
        updatedBreakdown.translation.total =
          updatedBreakdown.translation.forwardTranslation +
          updatedBreakdown.translation.backwardTranslation;

        // Recalculate total price
        updatedBreakdown.totalPrice =
          updatedBreakdown.translation.total +
          updatedBreakdown.forwardReconciliation.cost +
          updatedBreakdown.btResolution.cost +
          updatedBreakdown.review.totalReviewCost +
          updatedBreakdown.certification.cost +
          updatedBreakdown.overheads;

        return {
          ...item,
          breakdown: updatedBreakdown,
        };
      });

      // Update only the parameters field with updated pricing
      const formData = new FormData();
      const updatedParameters = {
        ...projectRequest.parameters,
        pricing: updatedPricing,
      };
      const parametersJson = JSON.stringify(updatedParameters);
      formData.append('parameters', parametersJson);

      console.log('💰 Updating pricing - sending only parameters field');
      console.log('💰 Parameters JSON length:', parametersJson.length, 'chars');
      console.log('💰 Updated pricing items:', updatedPricing.length);
      console.log('💰 FormData contents:', Array.from(formData.entries()));

      const response = await fetch(
        buildApiUrl(`/hermes-api/v1/project-requests/${projectRequest.id}`),
        {
          method: 'PUT',
          credentials: 'include',
          body: formData,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update pricing: ${response.status} ${errorText}`);
      }

      // Success - reset editing state
      setEditingValues({});
      setIsEditing(false);

      // Show success message
      toast.success({
        title: 'Success',
        description: 'Pricing updated successfully!',
      });

      // Reload the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error('Error updating pricing:', error);
      toast.error({
        title: 'Error',
        description: 'Failed to update pricing. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSOW = async () => {
    if (!projectRequest.id) return;

    try {
      toast.info({
        title: 'Generating SOW',
        description: 'Please wait...',
      });

      const response = await fetch(
        buildApiUrl(`/hermes-api/v1/project-requests/${projectRequest.id}/trigger-pricing`),
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            calculate_pricing: false,
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate SOW: ${response.status} ${errorText}`);
      }

      toast.success({
        title: 'Success',
        description: 'SOW generation triggered successfully!',
      });
    } catch (error) {
      console.error('Error generating SOW:', error);
      toast.error({
        title: 'Error',
        description: 'Failed to generate SOW. Please try again.',
      });
    }
  };

  return (
    <Card
      className='review-bid-page__card'
      disablePadding
      disableNegativeMargins
      isPanel
      size='none'
      gap='4'
      style={{ display: 'flex', gap: 'var(--space-2)' }}
    >
      <CardHeader
        // startSlot={<DollarSign />}
        cardTitle='Pricing Breakdown'
        size='xsmall'
        align='center'
        mb='4'
        style={{ overflow: 'visible' }}
        endSlot={
          <Flex p='1' gap='2'>
            <Button
              onClick={() => {
                void handleDownloadExcel();
              }}
              disabled={downloading}
              variant='outlined'
              size='small'
              startIcon={<IconDownload />}
            >
              {downloading ? 'Exporting...' : 'Export'}
            </Button>

            {/* Action buttons at the bottom for managers */}
            {canManage && (
              <>
                {/* Edit/Save/Cancel buttons */}
                <>
                  {isEditing ? (
                    <ButtonGroup size='small' variant='outlined'>
                      <Button
                        onClick={() => {
                          void handleSaveChanges();
                        }}
                        disabled={saving}
                        variant='contained'
                        color='success'
                        size='small'
                        startIcon={<IconDeviceFloppy />}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button
                        onClick={handleEditToggle}
                        disabled={saving}
                        color='error'
                        variant='outlined'
                        size='small'
                        isIconOnly
                        startIcon={<IconArrowBackUp />}
                      >
                        Cancel
                      </Button>
                    </ButtonGroup>
                  ) : (
                    <Button
                      onClick={handleEditToggle}
                      variant='outlined'
                      color='secondary'
                      size='small'
                      startIcon={<IconPencil />}
                    >
                      Edit Pricing
                    </Button>
                  )}
                </>

                {/* Generate SOW button */}
                <>
                  <Button
                    onClick={() => {
                      void handleGenerateSOW();
                    }}
                    variant='contained'
                    color='secondary'
                    size='small'
                    startIcon={<IconFileCheck />}
                  >
                    Generate SOW
                  </Button>
                </>
              </>
            )}
          </Flex>
        }
      />

      <CardContent className='pricing-tree-view'>
        {fileGroups.map((fileGroup, fileIndex) => {
          const isFileExpanded = expandedFiles.has(fileGroup.fileName) || isEditing;

          return (
            <div key={fileIndex} className='pricing-tree-item'>
              {/* File Level */}
              <div
                className='pricing-tree-file-level'
                onClick={() => toggleFileExpansion(fileGroup.fileName)}
              >
                <div className='pricing-tree-icon'>
                  {isFileExpanded ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                </div>
                <IconFileText size={16} className='pricing-tree-icon' />
                <div className='pricing-tree-file-info'>
                  <Tooltip content={fileGroup.fileName}>
                    <span className='pricing-tree-file-name'>
                      {truncateFilename(fileGroup.fileName)}
                    </span>
                  </Tooltip>
                  <div className='pricing-tree-file-meta'>
                    {fileGroup.totalWordCount.toLocaleString()} words • {fileGroup.languages.length}{' '}
                    language{fileGroup.languages.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className='pricing-tree-file-price'>
                  {formatPrice(isEditing ? calculateFileTotal(fileGroup) : fileGroup.totalPrice)}
                </div>
              </div>

              {/* File Details (when expanded) */}
              {isFileExpanded && (
                <div className='pricing-tree-file-details'>
                  <div className='pricing-tree-file-meta-info'>
                    <strong>Source:</strong> {fileGroup.sourceLanguage} •
                    <strong> Methodology:</strong> {fileGroup.methodology}
                  </div>

                  {/* Language Level */}
                  {fileGroup.languages.map((language, langIndex) => {
                    const languageKey = `${fileGroup.fileName}-${language.targetLanguage}`;
                    const isLanguageExpanded = expandedLanguages.has(languageKey) || isEditing;

                    return (
                      <div key={langIndex} className='pricing-tree-language-level'>
                        <div
                          className='pricing-tree-language-header'
                          onClick={() => toggleLanguageExpansion(languageKey)}
                        >
                          <div className='pricing-tree-icon-small'>
                            {isLanguageExpanded ? (
                              <IconChevronDown size={14} />
                            ) : (
                              <IconChevronRight size={14} />
                            )}
                          </div>
                          <IconWorld size={14} className='pricing-tree-icon-small' />
                          <div className='pricing-tree-language-info'>
                            <span className='pricing-tree-language-name'>
                              {language.targetLanguage}
                            </span>
                            <span className='pricing-tree-language-meta'>
                              {language.wordCount.toLocaleString()} words
                            </span>
                          </div>
                          <div className='pricing-tree-language-price'>
                            {formatPrice(
                              isEditing
                                ? calculateLanguageTotal(language, languageKey)
                                : language.price,
                            )}
                          </div>
                        </div>

                        {/* Pricing Components (when language expanded) */}
                        {isLanguageExpanded && (
                          <div className='pricing-tree-components'>
                            <div className='pricing-tree-components-container'>
                              <div className='pricing-tree-components-header'>
                                <IconCalculator size={12} className='pricing-tree-icon-small' />
                                <strong className='pricing-tree-components-title'>
                                  Pricing Components:
                                </strong>
                              </div>

                              <DataList
                                items={PRICING_FIELDS_CONFIG.reduce<
                                  Array<
                                    | { label: string; value: React.ReactNode }
                                    | { type: 'separator' }
                                  >
                                >((acc, field) => {
                                  if (!field.shouldShow(language.breakdown, isEditing)) {
                                    return acc;
                                  }

                                  const fieldKey = `${languageKey}-${field.key}`;
                                  const originalValue = field.getValue(language.breakdown);
                                  const currentValue = getEditingValue(fieldKey, originalValue);

                                  // Add separator before this field if needed
                                  if (field.addSeparatorBefore) {
                                    acc.push({ type: 'separator' });
                                  }

                                  // Add the field item
                                  acc.push({
                                    label: field.label,
                                    value: isEditing ? (
                                      <TextField
                                        size='xsmall'
                                        type='number'
                                        step='0.01'
                                        min='0'
                                        className='pricing-tree-field-input'
                                        value={currentValue}
                                        onChange={(e) =>
                                          handleValueChange(fieldKey, e.target.value)
                                        }
                                      />
                                    ) : (
                                      <span className='pricing-tree-field-value'>
                                        {formatPrice(originalValue)}
                                      </span>
                                    ),
                                  });

                                  return acc;
                                }, [])}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
