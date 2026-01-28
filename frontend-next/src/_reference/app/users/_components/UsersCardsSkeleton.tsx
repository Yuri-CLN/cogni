import { Card, CardContent, CardHeader, Section, Skeleton } from '@/components/ui';
import { Flex } from '@radix-ui/themes';

export function UsersCardsSkeleton() {
  return (
    <Section>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '12px',
        }}
      >
        {Array.from({ length: 12 }).map((_, index) => (
          <Card
            key={index}
            size='small'
            variant='contained'
            color='secondary'
            disablePadding
            style={{ width: '100%' }}
          >
            <Card size='small' variant='classic'>
              <CardHeader
                size='small'
                style={{ paddingBottom: 0, marginBottom: 'auto' }}
                startSlot={<Skeleton style={{ width: 36, height: 36, borderRadius: '50%' }} />}
                cardTitle={
                  <Skeleton
                    style={{ width: '45%', height: 16, borderRadius: 4, marginBottom: 4 }}
                  />
                }
                description={<Skeleton style={{ width: '65%', height: 14, borderRadius: 4 }} />}
              />
            </Card>
            <CardContent
              style={{
                display: 'grid',
                flex: 1,
                gap: '8px',
                height: 90,
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px' }}>
                <Skeleton style={{ width: 70, height: 12 }} />
                <Skeleton style={{ width: 80, height: 12 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px' }}>
                <Skeleton style={{ width: 50, height: 12 }} />
                <Skeleton style={{ width: 40, height: 12 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px' }}>
                <Skeleton style={{ width: 90, height: 12 }} />
                <Flex gap='3'>
                  <Skeleton style={{ width: 20, height: 12 }} />
                  <Skeleton style={{ width: 20, height: 12 }} />
                </Flex>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </Section>
  );
}
