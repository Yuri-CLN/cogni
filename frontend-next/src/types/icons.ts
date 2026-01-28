import type { ForwardRefExoticComponent } from 'react';

/**
 * Shared icon component type used across the app.
 *
 * We intentionally avoid binding to a specific icon library's exported types
 * (e.g. `LucideIcon`) to keep icon migrations simple.
 */
export type AppIcon = ForwardRefExoticComponent<any>;
