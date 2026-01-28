import * as React from 'react';

export interface CalloutProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: '1' | '2' | '3';
  color?: 'gray' | 'indigo' | 'crimson' | 'jade' | 'amber' | 'blue';
  variant?: 'surface' | 'classic' | 'soft' | 'ghost';
  icon?: React.ReactNode;
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

declare module '@radix-ui/themes' {
  export const Callout: React.ForwardRefExoticComponent<
    CalloutProps & React.RefAttributes<HTMLDivElement>
  >;
}

declare module '@radix-ui/themes/callout' {
  export const Root: React.ForwardRefExoticComponent<
    CalloutProps & React.RefAttributes<HTMLDivElement>
  >;
  export const Icon: React.FC<{ children?: React.ReactNode }>;
  export const Title: React.FC<{ children?: React.ReactNode }>;
  export const Description: React.FC<{ children?: React.ReactNode }>;
}
