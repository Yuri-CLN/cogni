'use client';

import {
  IconCopy,
  IconDots,
  IconEdit,
  IconTrash,
  IconBuilding,
  IconChecklist,
  IconCalendar,
  IconFolderOff,
} from '@tabler/icons-react';
import { useMemo, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import type { ColumnDef } from '@tanstack/react-table';
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogRoot,
  AlertDialogTitle,
  Badge,
  Button,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyContent,
  Flex,
  IconButton,
  LanguageChip,
  StatusChip,
  Text,
} from '@/components/ui';
import { ActionButtonCellSkeleton } from '@/components/ui/DataCell/DataCell';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import { useCreateProject, useDeleteProject, useProjectsPage } from '@/services/queriesFn/cogdebriefProjectsFn';
import { useAppData } from '@/context/AppDataContext';
import { languages } from '@/data/languages';
import type { Project } from '@/types/projects';

type ViewMode = 'table' | 'cards';

const LOAD_MORE_PAGE_SIZE_STORAGE_KEY = 'cogdebrief-projects-grid-load-more-page-size';
const LOAD_MORE_AUTO_LOAD_STORAGE_KEY = 'cogdebrief-projects-grid-load-more-auto-load';
const DEFAULT_PAGE_SIZE = 25;

function getItemsCount(project: Project): number {
  return project.scale?.items?.length ?? 0;
}

function ProjectActionsCell({ project }: { project: Project }) {
  const deleteProjectMutation = useDeleteProject();
  const createProjectMutation = useCreateProject();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleDelete = useCallback(async () => {
    try {
      await deleteProjectMutation.mutateAsync(project.id);
      toast.success('Project deleted');
    } catch (error) {
      toast.error('Failed to delete project');
      console.error('[Projects] Delete error:', error);
    } finally {
      setConfirmDeleteOpen(false);
    }
  }, [deleteProjectMutation, project.id]);

  const handleDuplicate = useCallback(async () => {
    try {
      const duplicated = await createProjectMutation.mutateAsync({
        name: `${project.name} (Copy)`,
        targetLanguage: project.targetLanguage,
        targetLanguageLabel: project.targetLanguageLabel,
        sponsor: project.sponsor,
        targetDate: project.targetDate,
        scale: project.scale,
        demographicTemplate: project.demographicTemplate,
        customDemographicFields: project.customDemographicFields,
      });
      toast.success('Project duplicated');
      window.location.href = `/projects/${duplicated.id}`;
    } catch (error) {
      toast.error('Failed to duplicate project');
      console.error('[Projects] Duplicate error:', error);
    }
  }, [createProjectMutation, project]);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton variant='ghost' size='small' aria-label='Open project actions'>
            <IconDots size={16} />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuItem asChild>
            <Link href={`/projects/${project.id}/setup`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Flex align='center' gap='2'>
                <IconEdit size={16} />
                <Text size='2'>Edit</Text>
              </Flex>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              void handleDuplicate();
            }}
          >
            <Flex align='center' gap='2'>
              <IconCopy size={16} />
              <Text size='2'>Duplicate</Text>
            </Flex>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setConfirmDeleteOpen(true);
            }}
            style={{ color: 'var(--red-9)' }}
          >
            <Flex align='center' gap='2'>
              <IconTrash size={16} />
              <Text size='2'>Delete</Text>
            </Flex>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogRoot open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete project</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. Project <strong>{project.name}</strong> will be permanently removed.
          </AlertDialogDescription>
          <Flex justify='end' gap='3' mt='4'>
            <AlertDialogCancel asChild>
              <Button variant='outlined'>Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                color='error'
                variant='contained'
                disabled={deleteProjectMutation.isPending}
                onClick={() => void handleDelete()}
              >
                {deleteProjectMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </AlertDialogAction>
          </Flex>
        </AlertDialogContent>
      </AlertDialogRoot>
    </>
  );
}

// Helper function to normalize locale code (convert old codes like 'uk' to full locales like 'uk-UA')
function normalizeLocaleCode(code: string, nLocales: unknown[]): string {
  if (!code) return code;
  
  // If it's already a full locale (contains '-'), return as is
  if (code.includes('-')) {
    return code;
  }

  // Try to find matching locale in nLocales by language code
  const matchingLocale = nLocales.find((locale: unknown) => {
    if (typeof locale !== 'object' || locale === null) return false;
    const localeObj = locale as Record<string, unknown>;
    const localeCode = typeof localeObj.code === 'string' ? localeObj.code : '';
    const localeValue = typeof localeObj.value === 'string' ? localeObj.value : '';
    
    // Check if locale code/value starts with the language code
    return localeCode.startsWith(`${code}-`) || localeValue.startsWith(`${code}-`);
  });

  if (matchingLocale) {
    const localeObj = matchingLocale as Record<string, unknown>;
    return (typeof localeObj.code === 'string' ? localeObj.code : '') ||
           (typeof localeObj.value === 'string' ? localeObj.value : '') ||
           code;
  }

  // Fallback: try to find in languages array (which now has full locales)
  const matchingLanguage = languages.find((l) => l.code.startsWith(`${code}-`));
  if (matchingLanguage) {
    return matchingLanguage.code;
  }

  return code;
}

function ProjectCard({ project }: { project: Project }) {
  const { nLocales } = useAppData();
  const normalizedLocale = normalizeLocaleCode(project.targetLanguage, nLocales);

  return (
    <Card className='projects-card'>
      <CardContent className='projects-card__content'>
        <Flex direction='column' gap='3'>
          <Flex justify='between' align='start' gap='3'>
            <Flex direction='column' gap='1' style={{ minWidth: 0 }}>
              <Link href={`/projects/${project.id}`} className='projects-card__title-link'>
                <Text size='3' weight='medium' className='projects-card__title' style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {project.name}
                </Text>
              </Link>
              <Flex gap='2' align='center' wrap='wrap'>
                {project.sponsor ? (
                  <Badge variant='soft' color='default' startIcon={<IconBuilding size={14} />}>
                    {project.sponsor}
                  </Badge>
                ) : null}
                <Badge variant='soft' color='default' startIcon={<IconChecklist size={14} />}>
                  {getItemsCount(project)} items
                </Badge>
                {project.targetDate ? (
                  <Badge variant='soft' color='default' startIcon={<IconCalendar size={14} />}>
                    {project.targetDate}
                  </Badge>
                ) : null}
              </Flex>
            </Flex>
            <Flex align='center' gap='2'>
              <StatusChip status={project.status} />
              <ProjectActionsCell project={project} />
            </Flex>
          </Flex>

          <Flex gap='2' align='center' wrap='wrap'>
            <LanguageChip localeCode={normalizedLocale} />
          </Flex>
        </Flex>
      </CardContent>
    </Card>
  );
}

export function CogDebriefProjectsDataGrid({ viewMode }: { viewMode: ViewMode }) {
  const { nLocales } = useAppData();
  
  // Load More pagination controls (persisted)
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [autoLoad, setAutoLoad] = useState<boolean>(false);

  useEffect(() => {
    try {
      const storedPageSize = localStorage.getItem(LOAD_MORE_PAGE_SIZE_STORAGE_KEY);
      if (storedPageSize) {
        const parsedSize = parseInt(storedPageSize, 10);
        if (parsedSize > 0 && parsedSize !== DEFAULT_PAGE_SIZE) {
          setPageSize(parsedSize);
        }
      }
    } catch {
      // Ignore localStorage errors
    }

    try {
      const storedAutoLoad = localStorage.getItem(LOAD_MORE_AUTO_LOAD_STORAGE_KEY);
      if (storedAutoLoad !== null) {
        const parsedAutoLoad = storedAutoLoad === 'true';
        if (parsedAutoLoad !== false) {
          setAutoLoad(parsedAutoLoad);
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    try {
      localStorage.setItem(LOAD_MORE_PAGE_SIZE_STORAGE_KEY, newPageSize.toString());
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const handleAutoLoadChange = useCallback((nextAutoLoad: boolean) => {
    setAutoLoad(nextAutoLoad);
    try {
      localStorage.setItem(LOAD_MORE_AUTO_LOAD_STORAGE_KEY, nextAutoLoad.toString());
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const {
    data: projectsPageData,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useProjectsPage(pageSize);

  const projects = useMemo<Project[]>(() => {
    if (!projectsPageData?.pages) return [];
    return projectsPageData.pages.flatMap((p) => p.projects || []);
  }, [projectsPageData?.pages]);

  const totalCount = useMemo<number | undefined>(() => {
    const first = projectsPageData?.pages?.[0];
    if (!first) return undefined;
    return typeof first.total_count === 'number' ? first.total_count : undefined;
  }, [projectsPageData?.pages]);

  const loading = Boolean(isLoading) || (Boolean(isFetching) && !Boolean(isFetchingNextPage));

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage().catch((e) => {
        console.error('[Projects] Load more error:', e);
      });
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const columns = useMemo<ColumnDef<Project, unknown>[]>(() => {
    return [
      {
        accessorKey: 'name',
        header: 'Project name',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'project',
            truncate: true,
            underlinedLink: true,
            href: (row: Project) => `/projects/${row.id}`,
            asLink: 'next',
          },
          size: '1fr',
        },
      },
      {
        id: 'company',
        header: 'Company',
        enableSorting: true,
        accessorFn: (row) => row.sponsor || '',
        meta: {
          cell: {
            variant: 'text',
            truncate: true,
          },
          size: 220,
        },
      },
      {
        id: 'itemsCount',
        header: 'Items',
        enableSorting: true,
        accessorFn: (row) => getItemsCount(row),
        meta: {
          cell: {
            variant: 'count',
          },
          size: 110,
        },
      },
      {
        id: 'language',
        header: 'Language',
        enableSorting: false,
        accessorFn: (row) => {
          const normalizedLocale = normalizeLocaleCode(row.targetLanguage, nLocales);
          return [normalizedLocale];
        },
        meta: {
          cell: {
            variant: 'languages',
            maxVisible: 1,
            chipSize: 'xsmall',
          },
          size: 180,
        },
      },
      {
        accessorKey: 'targetDate',
        header: 'Target date',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'targetDate',
          },
          size: 180,
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'status',
          },
          size: 150,
        },
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        enableResizing: false,
        meta: {
          systemColumn: true,
          size: 70,
          enableResizing: false,
          contentAlign: 'center',
          header: {
            hideHeader: true,
          },
          cell: {
            variant: 'custom',
            render: (_value: unknown, row: Project) => <ProjectActionsCell project={row} />,
            skeleton: ActionButtonCellSkeleton,
            skeletonProps: { size: 'xsmall' },
          },
        },
      },
    ];
  }, []);

  if (error) {
    return (
      <Card>
        <CardContent>
          <EmptyContent
            title='Error loading projects'
            description={error instanceof Error ? error.message : 'Failed to load projects'}
            state='error'
            withIconBox
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <NewDataGrid<Project, unknown>
      view={viewMode === 'cards' ? 'custom' : 'table'}
      data={projects}
      columns={columns}
      preferences={{ key: 'cogdebrief-projects-grid' }}
      loading={loading}
      showSkeletonOnLoading={true}
      renderItem={viewMode === 'cards' ? ({ row }) => <ProjectCard project={row} /> : undefined}
      itemsContainerStyle={
        viewMode === 'cards'
          ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '12px',
            }
          : undefined
      }
      enableSorting={true}
      enableFiltering={true}
      enablePagination={true}
      enableColumnVisibility={viewMode === 'table'}
      scrollMode={viewMode === 'table' ? 'table' : 'container'}
      stickyHeader={viewMode === 'table'}
      paginationType='load-more'
      pageSizeOptions={[10, 25, 50, 100]}
      pagination={{
        pageSize,
        totalCount,
        loadedCount: projects.length,
        hasNextPage: hasNextPage ?? false,
        isFetchingNextPage: isFetchingNextPage ?? false,
        onLoadMore: handleLoadMore,
        autoLoad,
        onAutoLoadChange: handleAutoLoadChange,
        pageSizeOptions: [10, 25, 50, 100],
        onPageSizeChange: handlePageSizeChange,
      }}
      searchPlaceholder='Search projects...'
      emptyMessage='No projects found'
      customEmptyContent={
        <EmptyContent
          withIconBox
          icon={<IconFolderOff />}
          title='No projects yet'
          description='Create your first project to get started.'
          size='medium'
          state='default'
        />
      }
      toolbarRightSlot={
        <Flex align='center' gap='3'>
          <Text size='small' color='gray'>
            {typeof totalCount === 'number' ? `${totalCount} projects` : `${projects.length} projects`}
          </Text>
        </Flex>
      }
    />
  );
}

