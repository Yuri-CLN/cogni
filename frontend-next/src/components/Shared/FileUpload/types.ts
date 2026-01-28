import { type JSX } from 'react';
import { type Control } from 'react-hook-form';

export type TUploadedFile = {
  id: string;
  name: string;
  size: string;
  timestamp?: number;
  computingWordCount?: boolean;
};

export type TPlaceholder = {
  id: string;
  name: string;
  extension: string;
  timestamp?: number;
};

export type TReferenceFile = {
  id: string;
  name: string;
  size: string;
  timestamp?: number;
};

export type TFileItem = TUploadedFile | TPlaceholder | TReferenceFile;

export interface IFileUploadProps {
  onFilesUpload: (files: File[]) => void;
  uploadedFiles: TUploadedFile[];
  addedPlaceholders?: TPlaceholder[];
  referenceFiles?: TReferenceFile[];
  onReferenceRemove?: (fileId: string, index: number) => void;
  onFileRemove: (fileId: string, index: number) => void;
  onAddPlaceholder?: () => void;
  onPlaceholderRemove?: (placeholderId: string, index: number) => void;
  extended?: boolean;
  acceptedTypes?: string[] | Record<string, string | string[]>;
  headingText?: string;
  descriptionText?: string;
  control?: Control;
  totalWordCount?: number;
  hideSeparator?: boolean;
  getFileTypeIcon?: (filename: string, size?: number) => JSX.Element;
}

export type TFileEntry = {
  type: 'uploaded' | 'placeholder' | 'reference';
  item: TFileItem;
  index: number;
  key: string;
  timestamp: number;
};

export interface FileUploadItemProps {
  item: TFileItem;
  index: number;
  type: 'uploaded' | 'placeholder' | 'reference';
  arrayName: string;
  extended?: boolean;
  control?: Control;
  getFileTypeIcon?: (filename: string, size?: number) => JSX.Element;
  onFileRemove: (fileId: string, index: number) => void;
  onPlaceholderRemove?: (placeholderId: string, index: number) => void;
  onReferenceRemove?: (fileId: string, index: number) => void;
}

export interface FileUploadDropzoneProps {
  onFilesUpload: (files: File[]) => void;
  onAddPlaceholder?: () => void;
  extended?: boolean;
  headingText?: string;
  descriptionText?: string;
  acceptedTypes?: string[] | Record<string, string | string[]>;
  size?: 'small' | 'medium' | 'large';
}

export interface CustomMethodologyComponents {
  forward: number;
  backwards: number;
  review: boolean;
  reconciliation: boolean;
  resolution: boolean;
  certificate: boolean;
  customSteps?: string;
}

export interface TranslationMethodology {
  code: string;
  name: string;
  customComponents?: CustomMethodologyComponents;
}

export interface FileUploadMethodologyProps {
  arrayName: string;
  index: number;
  control: Control;
}
