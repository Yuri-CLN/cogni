'use client';

import clsx from 'clsx';
import { IconChevronRight, IconHome } from '@tabler/icons-react';
import Link from 'next/link';
import React from 'react';
import { type BreadcrumbItem, generateProjectBreadcrumbs } from '@/utils/breadcrumbUtils';

interface ProjectBreadcrumbProps {
  projectName: string;
  projectId: string;
  className?: string;
}

export const ProjectBreadcrumb: React.FC<ProjectBreadcrumbProps> = ({
  projectName,
  projectId,
  className,
}) => {
  const breadcrumbs = generateProjectBreadcrumbs(projectName, projectId);

  return (
    <nav className={clsx('project-breadcrumb', className)} aria-label='Breadcrumb'>
      <ol className='project-breadcrumb__list'>
        {breadcrumbs.map((item: BreadcrumbItem, index: number) => {
          const isCurrentPage = index === breadcrumbs.length - 1;
          const isHomePage = item.label === 'Home';

          return (
            <li key={item.path} className='project-breadcrumb__item'>
              {index > 0 && <IconChevronRight className='project-breadcrumb__separator' />}

              {isCurrentPage ? (
                <span
                  className={clsx('project-breadcrumb__link', 'project-breadcrumb__link_current')}
                >
                  {isHomePage ? (
                    <span className='project-breadcrumb__home'>
                      <IconHome className='project-breadcrumb__home-icon' />
                      {item.label}
                    </span>
                  ) : (
                    item.label
                  )}
                </span>
              ) : (
                <Link
                  href={item.path}
                  className={clsx('project-breadcrumb__link', 'project-breadcrumb__link_clickable')}
                >
                  {isHomePage ? (
                    <span className='project-breadcrumb__home'>
                      <IconHome className='project-breadcrumb__home-icon' />
                      {item.label}
                    </span>
                  ) : (
                    item.label
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
