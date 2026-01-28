'use client';

import { IconChevronRight, IconHome } from '@tabler/icons-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { Breadcrumbs as UIBreadcrumbs } from '@/components/ui/Breadcrumb';
import { menuItems } from '@/constants/mainMenu';
import { getRouteLabel, getRouteLabelWithFallback } from '@/constants/routeLabels';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';

interface BreadcrumbItem {
  label: string;
  path: string;
}

interface BreadcrumbsProps {
  className?: string;
}

/**
 * Breadcrumbs - Independent reusable component for navigation breadcrumbs.
 * Can be rendered anywhere in the application.
 * All logic for determining breadcrumbs is contained within this component.
 */
export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ className }) => {
  const pathname = usePathname();
  const { data } = useAppData();

  const getCurrentBreadcrumbs = (): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [];

    if (pathname === ROUTES.HOME) {
      return [];
    }

    const projectMatch = pathname.match(/^\/projects\/(\d+)$/);
    const clientProjectMatch = pathname.match(/^\/client-projects\/(\d+)$/);

    if (projectMatch || clientProjectMatch) {
      const projectId = projectMatch?.[1] || clientProjectMatch?.[1] || '';

      const cachedProjects = data.projectsCache?.projects || [];
      const project = cachedProjects.find((p) => p.id === projectId);

      breadcrumbs.push({ label: 'Home', path: ROUTES.HOME });

      if (projectMatch) {
        breadcrumbs.push({ label: 'Projects', path: ROUTES.PROJECTS });
      } else if (clientProjectMatch) {
        breadcrumbs.push({ label: 'Projects', path: ROUTES.CLIENT_PROJECTS });
      }

      breadcrumbs.push({
        label: project ? project.name : `Project ${projectId}`,
        path: pathname,
      });
      return breadcrumbs;
    }

    const directLabel = getRouteLabel(pathname);
    if (directLabel) {
      const isTopLevelRoute = menuItems.some((item) => item.path === pathname);
      if (isTopLevelRoute) {
        breadcrumbs.push({ label: 'Home', path: ROUTES.HOME });
      }
      breadcrumbs.push({ label: directLabel, path: pathname });
      return breadcrumbs;
    }

    const partialMatch = menuItems.find(
      (item) => item.path !== ROUTES.HOME && pathname.startsWith(item.path),
    );

    if (partialMatch) {
      const pathSegments = pathname.split('/').filter(Boolean);
      const shouldIncludeHome = pathSegments.length <= 2;

      if (shouldIncludeHome) {
        breadcrumbs.push({ label: 'Home', path: ROUTES.HOME });
      }

      breadcrumbs.push({ label: partialMatch.label, path: partialMatch.path });

      if (pathname !== partialMatch.path) {
        const currentPageLabel = getRouteLabelWithFallback(pathname);
        breadcrumbs.push({ label: currentPageLabel, path: pathname });
      }

      return breadcrumbs;
    }

    const knownRouteLabel = getRouteLabel(pathname);
    if (knownRouteLabel) {
      breadcrumbs.push({ label: 'Home', path: ROUTES.HOME });
      breadcrumbs.push({ label: knownRouteLabel, path: pathname });
      return breadcrumbs;
    }

    return [];
  };

  const breadcrumbs = getCurrentBreadcrumbs();

  if (breadcrumbs.length === 0) {
    return null;
  }

  if (breadcrumbs.length === 1 && breadcrumbs[0].path === ROUTES.HOME) {
    return null;
  }

  const breadcrumbItems = breadcrumbs.map((item) => {
    const isHomePage = item.path === ROUTES.HOME;

    return {
      label: item.label,
      // Keep the last breadcrumb interactive (same-page link) for consistent sizing and UX.
      href: item.path,
      startIcon: isHomePage ? <IconHome /> : undefined,
    };
  });

  return (
    <nav aria-label='Breadcrumb'>
      <UIBreadcrumbs
        items={breadcrumbItems}
        separator={<IconChevronRight />}
        className={className}
        linkComponent={Link}
      />
    </nav>
  );
};
