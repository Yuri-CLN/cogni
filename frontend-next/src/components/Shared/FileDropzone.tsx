'use client';

import { IconFile } from '@tabler/icons-react';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button, Flex, Text } from '@/components/ui';
import { formatBytes } from '@/lib/utils';

interface FileDropzoneProps {
  accept: string;
  maxSize: number;
  onFile: (file: File) => void;
  onError?: (message: string) => void;
  className?: string;
}

export function FileDropzone({
  accept,
  maxSize,
  onFile,
  onError,
  className,
}: FileDropzoneProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors) {
          const errorMessage =
            rejection.errors[0]?.code === 'file-too-large'
              ? `File too large. Maximum size is ${formatBytes(maxSize)}`
              : rejection.errors[0]?.message || 'Invalid file';
          setError(errorMessage);
          onError?.(errorMessage);
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > maxSize) {
          const errorMessage = `File too large. Maximum size is ${formatBytes(maxSize)}`;
          setError(errorMessage);
          onError?.(errorMessage);
          return;
        }
        onFile(file);
      }
    },
    [maxSize, onFile, onError]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept ? { [accept]: [] } : undefined,
    maxSize,
    multiple: false,
  });

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? 'var(--accent-9)' : 'var(--gray-6)'}`,
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? 'var(--accent-2)' : 'var(--gray-2)',
          transition: 'all 0.2s',
        }}
      >
        <input {...getInputProps()} />
        <Flex direction='column' align='center' gap='3'>
          <IconFile size={48} style={{ color: 'var(--gray-9)' }} />
          <Flex direction='column' gap='1'>
            <Text size='2' weight='medium'>
              {isDragActive ? 'Drop file here' : 'Drop file here or click to browse'}
            </Text>
            <Text size='1' color='gray'>
              Accepted: {accept} (max {formatBytes(maxSize)})
            </Text>
          </Flex>
        </Flex>
      </div>
      {error && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: 'var(--red-2)',
            border: '1px solid var(--red-6)',
            borderRadius: '8px',
          }}
        >
          <Text size='2' color='red'>
            {error}
          </Text>
        </div>
      )}
    </div>
  );
}
