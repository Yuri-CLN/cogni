'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Container, CardHeader } from '@/components/ui';

export default function StartPage() {
  return (
    <Container size='expand' className='page__container' pb='6'>
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <CardHeader
          divider
          size='large'
          cardTitle='Welcome to CogDebrief'
          description='Cognitive Debriefing Management System'
        />
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6 }}
        style={{ marginTop: '2rem' }}
      >
        <p style={{ marginBottom: '1rem' }}>
          This is the Next.js frontend for CogDebrief, using the design system from Hermes project.
        </p>
        <p style={{ marginBottom: '1rem' }}>
          <Link href='/design-system' style={{ color: 'var(--accent-9)', textDecoration: 'underline' }}>
            View Design System Showcase
          </Link>
        </p>
        <p style={{ fontSize: '0.9rem', color: 'var(--gray-9)' }}>
          Reference pages from Hermes have been moved to <code>src/_reference/app/</code> for future refactoring.
        </p>
      </motion.div>
    </Container>
  );
}
