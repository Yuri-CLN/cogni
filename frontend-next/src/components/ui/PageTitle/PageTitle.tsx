'use client';

import { usePageTitle, type UsePageTitleOptions } from '@/hooks/usePageTitle';

export type PageTitleProps = UsePageTitleOptions;

/**
 * Component for managing page title (document.title)
 * Automatically determines section title from route if not provided
 * Supports dynamic titles for pages with parameters
 *
 * This component does not render any visual content - it only manages the document title.
 *
 * @example
 * // Automatic title from route
 * <PageTitle />
 *
 * @example
 * // Explicit section title
 * <PageTitle title="Projects" />
 *
 * @example
 * // Dynamic title
 * <PageTitle dynamicTitle={project?.name} title="Projects" />
 */
export function PageTitle(props: PageTitleProps) {
  usePageTitle(props);
  return null;
}
