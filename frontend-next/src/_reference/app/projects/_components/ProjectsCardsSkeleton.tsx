import { Card, CardContent, CardHeader, Skeleton } from '@/components/ui';

export function ProjectsCardsSkeleton() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '12px',
      }}
    >
      {Array.from({ length: 12 }).map((_, index) => (
        <Card key={index} variant='contained' disablePadding color='secondary' size='xsmall'>
          <Card variant='classic' size='small'>
            <CardHeader
              size='small'
              cardTitle={
                <Skeleton style={{ width: '60%', height: 16, borderRadius: 4, marginBottom: 4 }} />
              }
              description={<Skeleton style={{ width: '80%', height: 14, borderRadius: 4 }} />}
              endSlot={
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <Skeleton style={{ width: 60, height: 20, borderRadius: 12 }} />
                  <Skeleton style={{ width: 70, height: 20, borderRadius: 12 }} />
                </div>
              }
            />

            <CardContent
              style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
            >
              {/* Methodology and Languages skeleton */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <Skeleton style={{ width: 80, height: 20, borderRadius: 12 }} />
                <Skeleton style={{ width: 100, height: 20, borderRadius: 12 }} />
                <Skeleton style={{ width: 90, height: 20, borderRadius: 12 }} />
              </div>

              {/* Files and word count skeleton */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Skeleton style={{ width: 60, height: 16, borderRadius: 4 }} />
                <Skeleton style={{ width: 80, height: 16, borderRadius: 4 }} />
              </div>
            </CardContent>
          </Card>
          <CardContent>
            {/* Dates skeleton */}
            <div
              style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                marginTop: 'auto',
              }}
            >
              <Skeleton style={{ width: 100, height: 14, borderRadius: 4 }} />
              <Skeleton style={{ width: 90, height: 14, borderRadius: 4 }} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
