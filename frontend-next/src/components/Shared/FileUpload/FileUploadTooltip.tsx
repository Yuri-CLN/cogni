'use client';

import { type FC, type JSX, useState } from 'react';

interface FileUploadTooltipProps {
  content: string;
  children: JSX.Element;
}

export const FileUploadTooltip: FC<FileUploadTooltipProps> = ({ content, children }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          style={{
            position: 'absolute',
            top: '-8px',
            right: '0',
            transform: 'translateY(-100%)',
            backgroundColor: 'var(--gray-12)',
            color: 'var(--gray-1)',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '0.75rem',
            lineHeight: '1.4',
            whiteSpace: 'pre-line',
            width: '400px',
            maxWidth: 'calc(100vw - 40px)',
            zIndex: 1000,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            border: '1px solid var(--gray-8)',
          }}
        >
          {content}
          <div
            style={{
              position: 'absolute',
              top: '100%',
              right: '20px',
              width: 0,
              height: 0,
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent',
              borderTop: '6px solid var(--gray-12)',
            }}
          />
        </div>
      )}
    </div>
  );
};
