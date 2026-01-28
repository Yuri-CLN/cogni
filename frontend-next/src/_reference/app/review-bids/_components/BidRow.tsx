import { IconFileText, IconTypography } from '@tabler/icons-react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { getFileCount, getTotalPrice, getTotalWordCount } from '@/app/review-bids/_utils';
import { LocaleTag, StatusChip, Table } from '@/components/ui';
import { formatRelativeTime } from '@/utils/dateUtils';

export const BidRow = ({
  request,
  onClick,
}: {
  request: IProjectRequest;
  onClick: (id: number) => void;
}) => {
  const totalWords = getTotalWordCount(request);
  const totalPrice = getTotalPrice(request);
  const fileCount = getFileCount(request);
  const bidId = String(request.id || 0).padStart(3, '0');
  const statusLabel =
    typeof request.custom_status === 'string'
      ? request.custom_status
      : typeof request.custom_status === 'object' && request.custom_status !== null
        ? ((request.custom_status as { label?: string; name?: string }).label ??
          (request.custom_status as { label?: string; name?: string }).name ??
          '')
        : request.status || '';

  return (
    <Table.Row
      onClick={() => request.id && onClick(request.id)}
      key={request.id}
      className='review-bids__table-row'
    >
      <Table.Cell>
        <div className='review-bids__bid-id'>{bidId}</div>
      </Table.Cell>
      <Table.Cell>
        <div className='review-bids__status'>
          <StatusChip entityType='bid' status={statusLabel} size='medium' />
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className='review-bids__project'>
          <div className='review-bids__project-name'>{request.subject}</div>
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className='review-bids__languages'>
          {request.parameters?.target_languages?.slice(0, 2).map((locale, index) => (
            <LocaleTag
              key={index}
              localeCode={typeof locale === 'string' ? locale : locale.code}
              size='small'
              variant='table'
            />
          ))}
          {(request.parameters?.target_languages?.length || 0) > 2 && (
            <span className='review-bids__languages-more'>
              +{(request.parameters?.target_languages?.length || 0) - 2}
            </span>
          )}
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className='review-bids__files-words'>
          <div className='review-bids__files-line'>
            <IconFileText size={12} />
            <span>{fileCount}</span>
          </div>
          <div className='review-bids__words-line'>
            <IconTypography size={12} />
            <span>{totalWords > 0 ? totalWords.toLocaleString() : '0'}</span>
          </div>
        </div>
      </Table.Cell>
      <Table.Cell style={{ textAlign: 'right' }}>
        <div className='review-bids__price'>{totalPrice}</div>
      </Table.Cell>
      <Table.Cell>
        <span className='review-bids__updated'>{formatRelativeTime(request.updated_at)}</span>
      </Table.Cell>
    </Table.Row>
  );
};
