import { ROUTES } from '@/constants/routes';

export interface BreadcrumbItem {
  label: string;
  path: string;
}

export const generateProjectBreadcrumbs = (
  projectName: string,
  projectId: string,
): BreadcrumbItem[] => {
  return [
    { label: 'Home', path: ROUTES.HOME },
    { label: 'Projects', path: ROUTES.PROJECTS },
    { label: projectName, path: `/projects/${projectId}` },
  ];
};

export const generateFileBreadcrumbs = (
  projectName: string,
  projectId: string,
  fileName: string,
  fileId: string,
): BreadcrumbItem[] => {
  return [
    { label: 'Home', path: ROUTES.HOME },
    { label: 'Projects', path: ROUTES.PROJECTS },
    { label: projectName, path: `/projects/${projectId}` },
    { label: fileName, path: `/projects/${projectId}/files/${fileId}` },
  ];
};
