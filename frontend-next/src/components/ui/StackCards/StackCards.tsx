import clsx from 'clsx';
import Link from 'next/link';
import React from 'react';
import { Card, Flex, Heading, Section, Text } from '@/components/ui';

export interface StackCardItem {
  icon: React.ReactNode;
  title: string;
  type?: string;
  subtitle?: string;
  onClick?: () => void;
  href?: string;
  className?: string;
}

interface StackCardsProps {
  cards: StackCardItem[];
  className?: string;
}

/**
 * StackCards component for displaying a row of stack-style cards.
 */
const StackCards: React.FC<StackCardsProps> = ({ cards, className }) => {
  return (
    <Section className={clsx('stack-cards', className)}>
      {cards.map((card) => {
        const cardContent = (
          <>
            <div className='stack-card__card-decoration' />
            <div className='stack-card__icon'>{card.icon}</div>
            <Flex direction='column' className='stack-card__content'>
              <Heading color='inherit' size='h6' className='stack-card__title'>
                {card.title}
              </Heading>
              {card.subtitle && (
                <Text color='inherit' className='stack-card__subtitle'>
                  {card.subtitle}
                </Text>
              )}
            </Flex>
          </>
        );

        return (
          <Card key={card.title} asChild>
            {card.href ? (
              <Link
                href={card.href}
                className={clsx('stack-card', card.className, card.type)}
                tabIndex={0}
              >
                {cardContent}
              </Link>
            ) : (
              <div
                className={clsx('stack-card', card.className, card.type)}
                onClick={card.onClick}
                tabIndex={0}
              >
                {cardContent}
              </div>
            )}
          </Card>
        );
      })}
    </Section>
  );
};

export { StackCards };
