'use client';

import { IconArrowRight, IconChevronRight, IconInbox } from '@tabler/icons-react';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  ListItem,
  StatusChip,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import type { IBidData } from '@/services/queriesFn/clientBidsFn';

interface RecentBidsListProps {
  bids: IBidData[];
  onBidClick?: (bidId: number) => void;
}

export function RecentBidsList({ bids, onBidClick }: RecentBidsListProps) {
  const router = useRouter();

  const handleBidClick = (bidId: number) => {
    if (onBidClick) {
      onBidClick(bidId);
    } else {
      router.push(`${ROUTES.REVIEW_BIDS}/${bidId}`);
    }
  };

  return (
    <>
      <CardHeader size='small' cardTitle='Recent Bids' />
      <CardContent>
        {bids.length > 0 ? (
          <div className='client-dashboard__recent-list'>
            {bids.map((bid) => (
              <Card size='small' key={bid.id} variant='contained' color='secondary' asChild>
                <ListItem
                  size='2xsmall'
                  disableHoverEffect
                  className='client-dashboard__recent-item'
                  primary={
                    <DataCell
                      type='project'
                      truncate
                      href={`${ROUTES.REVIEW_BIDS}/${bid.id}`}
                      underlinedLink
                      value={`BID-${String(bid.id).padStart(3, '0')}`}
                    />
                  }
                  secondary={bid.subject}
                  endIcon={
                    <Flex gap='2' mr='-2'>
                      <Flex
                        align='center'
                        direction='column'
                        className={clsx(
                          'client-dashboard__recent-item-meta',
                          'client-dashboard__recent-item-meta-bids',
                        )}
                      >
                        <DataCell type='date' noWrapper value={bid.updated_at} size='3xsmall' />
                        <StatusChip
                          size='xsmall'
                          entityType='bid'
                          status={bid.custom_status || bid.status}
                        />
                      </Flex>
                      <Button
                        onClick={() => handleBidClick(bid.id)}
                        isIconOnly
                        variant='text'
                        size='medium'
                      >
                        <IconChevronRight />
                      </Button>
                    </Flex>
                  }
                />
              </Card>
            ))}
            <Button
              mt='2'
              size='small'
              asLink='next'
              variant='outlined'
              href={`${ROUTES.REVIEW_BIDS}`}
              endIcon={<IconArrowRight />}
            >
              Go to all Bids
            </Button>
          </div>
        ) : (
          <EmptyContent size='small' icon={<IconInbox />} withIconBox title='No recent bids' />
        )}
      </CardContent>
    </>
  );
}
