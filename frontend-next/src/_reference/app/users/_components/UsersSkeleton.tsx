import { Card, Container, Section } from '@/components/ui';

export function UsersSkeleton() {
  return (
    <Container size='expand'>
      <Section size='xsmall'>
        <div
          style={{
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div
              style={{
                width: '100%',
                height: '36px',
                background:
                  'linear-gradient(90deg, var(--gray-4) 0%, var(--gray-5) 50%, var(--gray-4) 100%)',
                backgroundSize: '1000px 100%',
                borderRadius: '6px',
                animation: 'shimmer 2s infinite linear',
              }}
            />
          </div>

          <div
            style={{
              width: '120px',
              height: '36px',
              backgroundColor: 'var(--gray-4)',
              borderRadius: '6px',
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }}
          />

          <div
            style={{
              width: '100px',
              height: '36px',
              backgroundColor: 'var(--gray-4)',
              borderRadius: '6px',
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }}
          />
        </div>
      </Section>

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
              size='xsmall'
              style={{
                padding: '12px',
                border: '1px solid var(--gray-6)',
                backgroundColor: 'var(--color-surface)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  marginBottom: '6px',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background:
                      'linear-gradient(90deg, var(--gray-4) 0%, var(--gray-5) 50%, var(--gray-4) 100%)',
                    backgroundSize: '1000px 100%',
                    animation: 'shimmer 2s infinite linear',
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      width: '80%',
                      height: '14px',
                      backgroundColor: 'var(--gray-4)',
                      borderRadius: '3px',
                      marginBottom: '4px',
                      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                    }}
                  />
                  <div
                    style={{
                      width: '60%',
                      height: '12px',
                      background:
                        'linear-gradient(90deg, var(--gray-4) 0%, var(--gray-5) 50%, var(--gray-4) 100%)',
                      backgroundSize: '1000px 100%',
                      borderRadius: '3px',
                      animation: 'shimmer 2s infinite linear',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '3px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '60px',
                    height: '16px',
                    background:
                      'linear-gradient(90deg, var(--gray-4) 0%, var(--gray-5) 50%, var(--gray-4) 100%)',
                    backgroundSize: '1000px 100%',
                    borderRadius: '8px',
                    animation: 'shimmer 2s infinite linear',
                  }}
                />
                <div
                  style={{
                    width: '40px',
                    height: '16px',
                    background:
                      'linear-gradient(90deg, var(--gray-4) 0%, var(--gray-5) 50%, var(--gray-4) 100%)',
                    backgroundSize: '1000px 100%',
                    borderRadius: '8px',
                    animation: 'shimmer 2s infinite linear',
                  }}
                />
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
      `}</style>
    </Container>
  );
}
