'use client';

import { IconFileText, IconLanguage, IconMinus, IconPencil, IconPlus } from '@tabler/icons-react';
import { Callout } from '@/components/ui';
import type { BidChanges } from '@/services/changesDetectionService';

interface ChangesReviewProps {
  changes: BidChanges;
}

export const ChangesReview = ({ changes }: ChangesReviewProps) => {
  if (!changes.hasChanges) {
    return null;
  }

  return (
    <Callout
      variant='surface'
      // className='bid-request__changes-review'
      // style={{
      //   marginBottom: '24px',
      //   padding: '20px',
      //   backgroundColor: 'var(--warning-200)',
      //   border: '1px solid var(--warning-600)',
      //   borderRadius: '8px',
      // }}
      icon={<IconPencil />}
      title='Changes Review'
    >
      {/* Language Changes */}
      {(changes.languages.added.length > 0 || changes.languages.removed.length > 0) && (
        <div className='changes-section' style={{ marginBottom: '20px' }}>
          <h5
            style={{
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--secondary-800)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <IconLanguage size={16} />
            Target Languages
          </h5>

          {changes.languages.added.length > 0 && (
            <div className='language-changes' style={{ marginBottom: '8px' }}>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--secondary-750)',
                  fontWeight: '500',
                  marginBottom: '4px',
                }}
              >
                Added ({changes.languages.added.length}):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {changes.languages.added.map((lang, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: 'var(--secondary-100)',
                      color: 'var(--secondary-950)',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '500',
                    }}
                  >
                    <IconPlus size={12} />
                    {lang.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {changes.languages.removed.length > 0 && (
            <div className='language-changes'>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--warning-800)',
                  fontWeight: '500',
                  marginBottom: '4px',
                }}
              >
                Removed ({changes.languages.removed.length}):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {changes.languages.removed.map((lang, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: 'var(--warning-100)',
                      color: 'var(--warning-800)',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '500',
                    }}
                  >
                    <IconMinus size={12} />
                    {lang.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* File Changes */}
      {(changes.files.added.length > 0 ||
        changes.files.removed.length > 0 ||
        changes.files.modified.length > 0) && (
        <div className='changes-section'>
          <h5
            style={{
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <IconFileText size={16} />
            Files
          </h5>

          {changes.files.added.length > 0 && (
            <div className='file-changes' style={{ marginBottom: '12px' }}>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--secondary-950)',
                  fontWeight: '500',
                  marginBottom: '4px',
                }}
              >
                Added Files ({changes.files.added.length}):
              </div>
              {changes.files.added.map((file, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 8px',
                    backgroundColor: 'var(--secondary-100)',
                    borderRadius: '4px',
                    marginBottom: '4px',
                  }}
                >
                  <IconPlus size={14} style={{ color: 'var(--secondary-950)' }} />
                  <span
                    style={{ fontSize: '13px', color: 'var(--secondary-950)', fontWeight: '500' }}
                  >
                    {file.filename}
                  </span>
                </div>
              ))}
            </div>
          )}

          {changes.files.removed.length > 0 && (
            <div className='file-changes' style={{ marginBottom: '12px' }}>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--warning-800)',
                  fontWeight: '500',
                  marginBottom: '4px',
                }}
              >
                Removed Files ({changes.files.removed.length}):
              </div>
              {changes.files.removed.map((file, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 8px',
                    backgroundColor: 'var(--warning-100)',
                    borderRadius: '4px',
                    marginBottom: '4px',
                  }}
                >
                  <IconMinus size={14} style={{ color: 'var(--warning-800)' }} />
                  <span
                    style={{ fontSize: '13px', color: 'var(--warning-800)', fontWeight: '500' }}
                  >
                    {file.filename}
                  </span>
                </div>
              ))}
            </div>
          )}

          {changes.files.modified.length > 0 && (
            <div className='file-changes'>
              <div
                style={{
                  fontSize: '12px',
                  color: '#d97706',
                  fontWeight: '500',
                  marginBottom: '4px',
                }}
              >
                Modified Files ({changes.files.modified.length}):
              </div>
              {changes.files.modified.map((file, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '8px',
                    backgroundColor: '#fef3c7',
                    borderRadius: '4px',
                    marginBottom: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '6px',
                    }}
                  >
                    <IconPencil size={14} style={{ color: '#d97706' }} />
                    <span style={{ fontSize: '13px', color: '#d97706', fontWeight: '600' }}>
                      {file.filename}
                    </span>
                  </div>

                  {file.changes && (
                    <div style={{ marginLeft: '20px' }}>
                      {file.changes.wordCount && (
                        <div
                          style={{ fontSize: '12px', color: 'var(--gray-11)', marginBottom: '2px' }}
                        >
                          Word Count:{' '}
                          <span style={{ color: 'var(--warning-800)' }}>
                            {file.changes.wordCount.from.toLocaleString()}
                          </span>{' '}
                          →{' '}
                          <span style={{ color: 'var(--secondary-950)' }}>
                            {file.changes.wordCount.to.toLocaleString()}
                          </span>
                        </div>
                      )}
                      {file.changes.methodology && (
                        <div
                          style={{ fontSize: '12px', color: 'var(--gray-11)', marginBottom: '2px' }}
                        >
                          Methodology:{' '}
                          <span style={{ color: 'var(--warning-800)' }}>
                            {file.changes.methodology.from}
                          </span>{' '}
                          →{' '}
                          <span style={{ color: 'var(--secondary-950)' }}>
                            {file.changes.methodology.to}
                          </span>
                        </div>
                      )}
                      {file.changes.sourceLanguage && (
                        <div
                          style={{ fontSize: '12px', color: 'var(--gray-11)', marginBottom: '2px' }}
                        >
                          Source Language:{' '}
                          <span style={{ color: 'var(--warning-800)' }}>
                            {file.changes.sourceLanguage.from}
                          </span>{' '}
                          →{' '}
                          <span style={{ color: 'var(--secondary-950)' }}>
                            {file.changes.sourceLanguage.to}
                          </span>
                        </div>
                      )}
                      {file.changes.contentType && (
                        <div
                          style={{ fontSize: '12px', color: 'var(--gray-11)', marginBottom: '2px' }}
                        >
                          Content Type:{' '}
                          <span style={{ color: 'var(--warning-800)' }}>
                            {file.changes.contentType.from}
                          </span>{' '}
                          →{' '}
                          <span style={{ color: 'var(--secondary-950)' }}>
                            {file.changes.contentType.to}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Callout>
  );
};
