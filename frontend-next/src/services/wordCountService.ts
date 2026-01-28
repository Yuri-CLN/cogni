import { buildApiUrl } from '@/config/api';

/**
 * Get authentication token from cookies
 */
function getToken(): string | null {
  try {
    if (typeof window !== 'undefined') {
      // Client-side: Parse document cookies
      const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);

      // Return token if found, otherwise return null
      return match ? decodeURIComponent(match[1]) : null;
    }
    return null;
  } catch (error) {
    console.error('Error retrieving authentication token:', error);
    return null;
  }
}

export interface WordCountResult {
  success: boolean;
  filename: string;
  file_type: string;
  word_count: number;
  error?: string;
}

export interface WordCountResponse {
  success: boolean;
  message: string;
  results: WordCountResult[];
  total_files: number;
  total_word_count: number;
  supported_extensions: string[];
}

export class WordCountService {
  /**
   * Count words in uploaded files using the backend API
   */
  static async countWordsInFiles(files: File[]): Promise<WordCountResponse> {
    try {
      const formData = new FormData();

      // Add each file to the form data
      files.forEach((file) => {
        formData.append('files', file);
      });

      // Get authentication token
      const token = getToken();
      const headers: Record<string, string> = {};

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(buildApiUrl('/hermes-api/v1/utilities/word-count'), {
        method: 'POST',
        body: formData,
        credentials: 'include',
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Word count API error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const result: WordCountResponse = (await response.json()) as WordCountResponse;
      console.log('Word count API success:', result);

      // Ensure word_count is always a number (API might return string from JSON)
      if (result.results) {
        result.results = result.results.map((r) => ({
          ...r,
          word_count: typeof r.word_count === 'number' ? r.word_count : Number(r.word_count) || 0,
        }));
      }

      // Ensure total_word_count is also a number
      if (result.total_word_count !== undefined) {
        result.total_word_count =
          typeof result.total_word_count === 'number'
            ? result.total_word_count
            : Number(result.total_word_count) || 0;
      }

      return result;
    } catch (error) {
      console.error('Error counting words:', error);
      throw error;
    }
  }

  /**
   * Count words in a single file
   */
  static async countWordsInFile(file: File): Promise<WordCountResult> {
    const response = await this.countWordsInFiles([file]);

    if (response.results.length === 0) {
      throw new Error('No results returned from word count service');
    }

    return response.results[0];
  }
}
