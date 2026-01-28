/**
 * FileManager - In-memory storage for File objects during the session
 * Since File objects can't be serialized to localStorage, we store them in memory
 * and use IDs to reference them in the cached data
 */

class FileManager {
  private static instance: FileManager;
  private fileStore: Map<string, File> = new Map();

  private constructor() {}

  static getInstance(): FileManager {
    if (!FileManager.instance) {
      FileManager.instance = new FileManager();
    }
    return FileManager.instance;
  }

  /**
   * Store a file and return its ID
   */
  storeFile(file: File): string {
    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.fileStore.set(fileId, file);
    console.log('Stored file:', fileId, file.name);
    return fileId;
  }

  /**
   * Retrieve a file by ID
   */
  getFile(fileId: string): File | null {
    return this.fileStore.get(fileId) || null;
  }

  /**
   * Remove a file from storage
   */
  removeFile(fileId: string): void {
    this.fileStore.delete(fileId);
    console.log('Removed file:', fileId);
  }

  /**
   * Clear all stored files
   */
  clearAll(): void {
    this.fileStore.clear();
    console.log('Cleared all stored files');
  }

  /**
   * Get all stored file IDs
   */
  getAllFileIds(): string[] {
    return Array.from(this.fileStore.keys());
  }

  /**
   * Check if a file exists
   * UNUSED: Method not called anywhere in the codebase
   */
  // hasFile(fileId: string): boolean {
  //   return this.fileStore.has(fileId);
  // }

  /**
   * Get file info without the file object
   * UNUSED: Method not called anywhere in the codebase
   */
  // getFileInfo(fileId: string): { name: string; size: number; type: string } | null {
  //   const file = this.fileStore.get(fileId);
  //   if (!file) return null;
  //   
  //   return {
  //     name: file.name,
  //     size: file.size,
  //     type: file.type
  //   };
  // }
}

export const fileManager = FileManager.getInstance();
