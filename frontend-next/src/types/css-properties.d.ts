import 'react';

declare module 'react' {
  // Allow CSS custom properties (CSS variables) in style objects, e.g.:
  // style={{ '--card-padding': '12px' }}
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
