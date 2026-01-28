import { PRESET_LOCALES } from '@/config/common';

export interface FileChange {
  type: 'added' | 'removed' | 'modified';
  filename: string;
  changes?: {
    wordCount?: { from: number; to: number };
    methodology?: { from: string; to: string };
    sourceLanguage?: { from: string; to: string };
    contentType?: { from: string; to: string };
  };
}

export interface LanguageChange {
  type: 'added' | 'removed';
  code: string;
  name: string;
}

export interface BidChanges {
  languages: {
    added: LanguageChange[];
    removed: LanguageChange[];
  };
  files: {
    added: FileChange[];
    removed: FileChange[];
    modified: FileChange[];
  };
  hasChanges: boolean;
}

export class ChangesDetectionService {
  /**
   * Compare two bid datasets and detect changes
   */
  static detectChanges(originalBid: unknown, updatedBid: unknown): BidChanges {
    const changes: BidChanges = {
      languages: { added: [], removed: [] },
      files: { added: [], removed: [], modified: [] },
      hasChanges: false,
    };

    const originalBidRec = this.toRecord(originalBid);
    const updatedBidRec = this.toRecord(updatedBid);
    const originalParams = originalBidRec ? this.toRecord(originalBidRec.parameters) : null;

    // Detect language changes
    const languageChanges = this.detectLanguageChanges(
      (originalParams?.target_languages as unknown[]) || [],
      (updatedBidRec?.target_languages as unknown[]) || [],
    );
    changes.languages = languageChanges;

    // Detect file changes
    const fileChanges = this.detectFileChanges(
      (originalParams?.files_to_translate as unknown[]) || [],
      (updatedBidRec?.files_to_translate as unknown[]) || [],
    );
    changes.files = fileChanges;

    // Determine if there are any changes
    changes.hasChanges =
      languageChanges.added.length > 0 ||
      languageChanges.removed.length > 0 ||
      fileChanges.added.length > 0 ||
      fileChanges.removed.length > 0 ||
      fileChanges.modified.length > 0;

    return changes;
  }

  private static toRecord(value: unknown): Record<string, unknown> | null {
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  }

  private static getStringProp(obj: unknown, key: string): string {
    const rec = this.toRecord(obj);
    if (!rec) return '';
    const v = rec[key];
    return typeof v === 'string' ? v : '';
  }

  private static getNumberProp(obj: unknown, key: string): number {
    const rec = this.toRecord(obj);
    if (!rec) return 0;
    const v = rec[key];
    return typeof v === 'number' ? v : 0;
  }

  private static getFilename(file: unknown): string {
    if (typeof file === 'string') return file;
    const filename = this.getStringProp(file, 'filename');
    if (filename) return filename;
    const name = this.getStringProp(file, 'name');
    if (name) return name;
    return '';
  }

  /**
   * Detect changes in target languages
   */
  private static detectLanguageChanges(
    originalLanguages: unknown[],
    updatedLanguages: unknown[],
  ): { added: LanguageChange[]; removed: LanguageChange[] } {
    // Normalize languages to extract codes
    const getLanguageCodes = (langs: unknown[]): string[] => {
      return langs.map((lang) =>
        typeof lang === 'string' ? lang : this.getStringProp(lang, 'code'),
      );
    };

    const getLanguageName = (code: string): string => {
      return PRESET_LOCALES[code as keyof typeof PRESET_LOCALES]?.name || code;
    };

    const originalCodes = getLanguageCodes(originalLanguages);
    const updatedCodes = getLanguageCodes(updatedLanguages);

    // Find added languages
    const added: LanguageChange[] = updatedCodes
      .filter((code) => !originalCodes.includes(code))
      .map((code) => ({
        type: 'added' as const,
        code,
        name: getLanguageName(code),
      }));

    // Find removed languages
    const removed: LanguageChange[] = originalCodes
      .filter((code) => !updatedCodes.includes(code))
      .map((code) => ({
        type: 'removed' as const,
        code,
        name: getLanguageName(code),
      }));

    return { added, removed };
  }

  /**
   * Detect changes in files
   */
  private static detectFileChanges(
    originalFiles: unknown[],
    updatedFiles: unknown[],
  ): { added: FileChange[]; removed: FileChange[]; modified: FileChange[] } {
    const added: FileChange[] = [];
    const removed: FileChange[] = [];
    const modified: FileChange[] = [];

    // Create maps for easier lookup
    const originalFileMap = new Map(
      originalFiles
        .map((file) => [this.getFilename(file), file] as const)
        .filter(([filename]) => Boolean(filename)),
    );
    const updatedFileMap = new Map(
      updatedFiles
        .map((file) => [this.getFilename(file), file] as const)
        .filter(([filename]) => Boolean(filename)),
    );

    // Find added files
    for (const [filename] of updatedFileMap) {
      if (!originalFileMap.has(filename)) {
        added.push({
          type: 'added',
          filename,
        });
      }
    }

    // Find removed files
    for (const [filename] of originalFileMap) {
      if (!updatedFileMap.has(filename)) {
        removed.push({
          type: 'removed',
          filename,
        });
      }
    }

    // Find modified files
    for (const [filename, updatedFile] of updatedFileMap) {
      const originalFile = originalFileMap.get(filename);
      if (originalFile) {
        const fileChanges = this.detectFilePropertyChanges(originalFile, updatedFile);
        if (fileChanges && Object.keys(fileChanges).length > 0) {
          modified.push({
            type: 'modified',
            filename,
            changes: fileChanges,
          });
        }
      }
    }

    return { added, removed, modified };
  }

  /**
   * Detect changes in file properties
   */
  private static detectFilePropertyChanges(
    originalFile: unknown,
    updatedFile: unknown,
  ): FileChange['changes'] {
    const changes: NonNullable<FileChange['changes']> = {};

    // Check word count changes
    const originalWordCount = this.getNumberProp(originalFile, 'word_count');
    const updatedWordCount = this.getNumberProp(updatedFile, 'word_count');
    if (originalWordCount !== updatedWordCount) {
      changes.wordCount = {
        from: originalWordCount,
        to: updatedWordCount,
      };
    }

    // Check methodology changes
    const originalMethodology = this.getMethodologyName(
      this.toRecord(originalFile)?.translation_methodology,
    );
    const updatedMethodology = this.getMethodologyName(
      this.toRecord(updatedFile)?.translation_methodology,
    );
    if (originalMethodology !== updatedMethodology) {
      changes.methodology = {
        from: originalMethodology,
        to: updatedMethodology,
      };
    }

    // Check source language changes
    const originalSourceLang = this.getStringProp(originalFile, 'source_language');
    const updatedSourceLang = this.getStringProp(updatedFile, 'source_language');
    if (originalSourceLang !== updatedSourceLang) {
      changes.sourceLanguage = {
        from: originalSourceLang,
        to: updatedSourceLang,
      };
    }

    // Check content type changes
    const originalContentType = this.getStringProp(originalFile, 'content_type');
    const updatedContentType = this.getStringProp(updatedFile, 'content_type');
    if (originalContentType !== updatedContentType) {
      changes.contentType = {
        from: originalContentType,
        to: updatedContentType,
      };
    }

    return changes;
  }

  /**
   * Get methodology name from either string or object format
   */
  private static getMethodologyName(methodology: unknown): string {
    if (typeof methodology === 'string') {
      return methodology;
    }
    if (typeof methodology === 'object' && methodology) {
      const rec = methodology as Record<string, unknown>;
      const name = rec.name;
      if (typeof name === 'string') return name;
    }
    return 'Unknown';
  }
}
