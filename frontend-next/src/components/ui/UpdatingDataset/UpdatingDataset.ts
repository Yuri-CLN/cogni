/**
 * Interface for a single change record
 */
export interface ChangeRecord {
  rowIndex: number;
  field_name: string;
  value: unknown;
}

/**
 * Interface for a change node with timestamp and affected records
 */
export interface ChangeNode {
  timestamp: number;
  affected_records: ChangeRecord[];
}

/**
 * Generic class for managing dataset changes
 */
export class UpdatingDataset<T extends Record<string, unknown>> {
  private originalDataset: T[];
  private changes: ChangeNode[] = [];
  private addedRows: T[] = [];
  private oldRecordsColumns: Set<string> = new Set();
  private newRecordsColumns: Set<string> = new Set();
  private indexColumn: string | null = null;

  constructor(
    originalData: T[],
    options?: {
      oldRecordsColumns?: string[];
      newRecordsColumns?: string[];
      indexColumn?: string;
    },
  ) {
    this.originalDataset = [...originalData];

    if (options?.oldRecordsColumns) {
      this.oldRecordsColumns = new Set(options.oldRecordsColumns);
    }

    if (options?.newRecordsColumns) {
      this.newRecordsColumns = new Set(options.newRecordsColumns);
    }

    this.indexColumn = options?.indexColumn || null;
  }

  /**
   * Get the resulting dataset with all changes applied
   */
  get resultingDataset(): T[] {
    // Create deep copies to avoid modifying original data
    const result = [
      ...this.originalDataset.map((row) => ({ ...row })),
      ...this.addedRows.map((row) => ({ ...row })),
    ];

    // Apply all changes in chronological order
    this.changes.forEach((changeNode) => {
      changeNode.affected_records.forEach((record) => {
        if (record.rowIndex < result.length) {
          const row = result[record.rowIndex];
          if (row) {
            (row as Record<string, unknown>)[record.field_name] = record.value;
          }
        }
      });
    });

    return result;
  }

  /**
   * Push a new change node
   */
  pushChange(affectedRecords: ChangeRecord[]): void {
    const changeNode: ChangeNode = {
      timestamp: Date.now(),
      affected_records: affectedRecords,
    };

    this.changes.push(changeNode);
  }

  /**
   * Push added rows with incremental row indices
   */
  pushAddedRows(rows: T[]): void {
    rows.forEach((row) => {
      this.addedRows.push({ ...row });
    });
  }

  /**
   * Pop the last change node
   */
  popChange(): ChangeNode | null {
    if (this.changes.length === 0) return null;
    return this.changes.pop() || null;
  }

  /**
   * Pop the last added row
   */
  popAddedRow(): T | null {
    if (this.addedRows.length === 0) return null;
    return this.addedRows.pop() || null;
  }

  /**
   * Get all changes
   */
  getChanges(): ChangeNode[] {
    return [...this.changes];
  }

  /**
   * Get all added rows
   */
  getAddedRows(): T[] {
    return this.addedRows.map((row) => ({ ...row }));
  }

  /**
   * Clear all changes and added rows
   */
  clearChanges(): void {
    this.changes = [];
    this.addedRows = [];
  }

  /**
   * Get original dataset
   */
  getOriginalDataset(): T[] {
    return this.originalDataset.map((row) => ({ ...row }));
  }

  /**
   * Get all changed cells (flattened from all change nodes)
   */
  get changedCells(): Array<{ rowIndex: number; field: string; newValue: unknown }> {
    const allChanges: Array<{ rowIndex: number; field: string; newValue: unknown }> = [];

    this.changes.forEach((changeNode) => {
      changeNode.affected_records.forEach((record) => {
        allChanges.push({
          rowIndex: record.rowIndex,
          field: record.field_name,
          newValue: record.value,
        });
      });
    });

    return allChanges;
  }

  /**
   * Get accumulated edit updates for existing records only
   */
  get accumulatedEditUpdates(): Array<{
    rowIndex: number;
    field: string;
    finalValue: unknown;
    indexValue: unknown;
  }> {
    const updates = new Map<
      string,
      { rowIndex: number; field: string; finalValue: unknown; indexValue: unknown }
    >();

    // Apply all changes to get final state
    const finalState = this.resultingDataset;

    // Check each original record for changes
    this.originalDataset.forEach((originalRow, rowIndex) => {
      const finalRow = finalState[rowIndex];

      if (finalRow) {
        // Compare each field
        Object.keys(originalRow).forEach((fieldName) => {
          const originalValue = originalRow[fieldName];
          const finalValue = finalRow[fieldName];

          // Skip if no change or if it's a new_records_column
          if (originalValue === finalValue || this.newRecordsColumns.has(fieldName)) {
            return;
          }

          const key = `${rowIndex}-${fieldName}`;

          // Get the index column value for this row
          let indexValue = null;
          if (this.indexColumn) {
            indexValue = originalRow[this.indexColumn];
          }

          updates.set(key, {
            rowIndex: rowIndex,
            field: fieldName,
            finalValue: finalValue,
            indexValue: indexValue,
          });
        });
      }
    });

    return Array.from(updates.values());
  }

  /**
   * Get formatted export for accumulated edits
   * Returns array of objects with index column value and only affected fields
   */
  get formattedExportEdits(): Array<Record<string, unknown>> {
    const updates = this.accumulatedEditUpdates;
    const formattedRecords = new Map<unknown, Record<string, unknown>>();

    updates.forEach((update) => {
      const indexValue = update.indexValue;

      if (!formattedRecords.has(indexValue)) {
        // Initialize record with index column value
        const record: Record<string, unknown> = {};
        if (this.indexColumn) {
          record[this.indexColumn] = indexValue;
        }
        formattedRecords.set(indexValue, record);
      }

      // Add the affected field
      const record = formattedRecords.get(indexValue)!;
      record[update.field] = update.finalValue;
    });

    return Array.from(formattedRecords.values());
  }

  /**
   * Get formatted export for added rows
   * Returns array of new records with all their values
   */
  get formattedExportAdditions(): Array<Record<string, unknown>> {
    return this.addedRowsReadonly.map((row) => {
      const formattedRow: Record<string, unknown> = {};

      // Include all fields from the added row
      Object.keys(row).forEach((fieldName) => {
        const value = row[fieldName];
        if (value !== null && value !== undefined) {
          formattedRow[fieldName] = value;
        }
      });

      return formattedRow;
    });
  }

  /**
   * Get added rows slice from resulting dataset (excluding old_records_columns)
   */
  get addedRowsReadonly(): T[] {
    const result = this.resultingDataset;
    const addedRowsSlice = result.slice(this.originalDataset.length);

    return addedRowsSlice.map((row) => {
      const filteredRow: Record<string, unknown> = { ...row };

      // Remove old_records_columns from added rows
      this.oldRecordsColumns.forEach((column) => {
        delete filteredRow[column];
      });

      return filteredRow as T;
    });
  }

  /**
   * Get change counter for React state management
   */
  getChangeCounter(): number {
    return this.changes.length + this.addedRows.length;
  }

  /**
   * Get index column
   */
  getIndexColumn(): string | null {
    return this.indexColumn;
  }

  /**
   * Get old records columns
   */
  getOldRecordsColumns(): Set<string> {
    return new Set(this.oldRecordsColumns);
  }

  /**
   * Get new records columns
   */
  getNewRecordsColumns(): Set<string> {
    return new Set(this.newRecordsColumns);
  }

  /**
   * Set old records columns
   */
  setOldRecordsColumns(columns: string[]): void {
    this.oldRecordsColumns = new Set(columns);
  }

  /**
   * Set new records columns
   */
  setNewRecordsColumns(columns: string[]): void {
    this.newRecordsColumns = new Set(columns);
  }

  /**
   * Set index column
   */
  setIndexColumn(column: string): void {
    this.indexColumn = column;
  }

  /**
   * Check if dataset is in original state
   */
  isInOriginalState(): boolean {
    return this.changes.length === 0 && this.addedRows.length === 0;
  }

  /**
   * Get dataset state summary
   */
  getDatasetStateSummary(): {
    originalLength: number;
    changesCount: number;
    addedRowsCount: number;
    resultingLength: number;
    isOriginal: boolean;
  } {
    return {
      originalLength: this.originalDataset.length,
      changesCount: this.changes.length,
      addedRowsCount: this.addedRows.length,
      resultingLength: this.resultingDataset.length,
      isOriginal: this.isInOriginalState(),
    };
  }
}
