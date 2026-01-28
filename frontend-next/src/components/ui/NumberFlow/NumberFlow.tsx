'use client';

import NumberFlowBase from '@number-flow/react';
import * as React from 'react';

export type NumberFlowProps = React.ComponentProps<'span'> & {
  number: number;
  inView?: boolean;
  inViewMargin?: string;
  inViewOnce?: boolean;
  respectMotionPreference?: boolean;
};

export const NumberFlow = React.forwardRef<HTMLSpanElement, NumberFlowProps>(
  (
    {
      number,
      inView = false,
      inViewMargin = '0px',
      inViewOnce = true,
      respectMotionPreference = true,
      className,
      ...props
    },
    ref,
  ) => {
    const localRef = React.useRef<HTMLSpanElement>(null);
    const [isInView, setIsInView] = React.useState(!inView);
    const [displayValue, setDisplayValue] = React.useState<number>(!inView ? number : 0);
    const hasAnimatedRef = React.useRef(false);

    React.useImperativeHandle(ref, () => localRef.current as HTMLSpanElement);

    // Use IntersectionObserver for inView detection
    React.useEffect(() => {
      if (!inView || !localRef.current) {
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            setIsInView(true);
            if (inViewOnce && hasAnimatedRef.current) {
              return;
            }
            hasAnimatedRef.current = true;
          } else if (!inViewOnce) {
            setIsInView(false);
            hasAnimatedRef.current = false;
          }
        },
        {
          rootMargin: inViewMargin,
          threshold: 0,
        },
      );

      observer.observe(localRef.current);

      return () => {
        observer.disconnect();
      };
    }, [inView, inViewMargin, inViewOnce]);

    // Update display value when in view or when number changes
    React.useEffect(() => {
      if (isInView) {
        setDisplayValue(number);
      }
    }, [isInView, number]);

    return (
      <span ref={localRef} className={className} {...props}>
        <NumberFlowBase value={displayValue} respectMotionPreference={respectMotionPreference} />
      </span>
    );
  },
);

NumberFlow.displayName = 'NumberFlow';

