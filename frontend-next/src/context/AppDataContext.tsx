'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

// Locale initialization is now handled by useLocales hook
// Import all the modular hooks
import { useUsers } from './hooks/useUsers';
import { useAppStats } from '@/context/hooks';
import { useDataManagement } from '@/context/hooks';
import { useFiles } from '@/context/hooks';
import { useLocales } from '@/context/hooks';
import { useOrganizations } from '@/context/hooks';
import { useProjects } from '@/context/hooks';
import { useTranslationMemory } from '@/context/hooks';
import { useAssignmentTypes } from '@/context/hooks/useAssignmentTypes';
import { useAssignments } from '@/context/hooks/useAssignments';
import { useCustomStatuses } from '@/context/hooks/useCustomStatuses';
import { logCacheAction } from '@/context/utils';
import { PRESET_LOCALES } from '@/config/common';
import { languages } from '@/data/languages';
import { hasStoredData } from '@/services/mock/localStorage';
import type {
  ApiError,
  AppData,
  AppStats,
  Assignment,
  AssignmentListResponse,
  AssignmentType,
  CreateFileData,
  CreateOrganizationData,
  CreateProjectData,
  CreateTranslationMemoryFileData,
  File,
  LocaleOption,
  Organization,
  Project,
  TranslationMemoryFile,
  UpdateFileData,
  UpdateOrganizationData,
  UpdateProjectData,
  UpdateTranslationMemoryFileData,
} from '@/types/AppData';

interface AppDataContextValue {
  // State
  data: AppData;
  loading: boolean;
  error: string | null;
  stats: AppStats;

  // Organizations
  organizations: Organization[];
  currentOrganization: Organization | null;
  setCurrentOrganization: (organizationId: string | null) => Promise<void>;
  createOrganization: (orgData: CreateOrganizationData) => Promise<Organization>;
  updateOrganization: (id: string, updates: UpdateOrganizationData) => Promise<Organization>;
  deleteOrganization: (id: string) => Promise<void>;

  // Projects
  projects: Project[];
  getProjectById: (id: string) => Promise<Project>;
  getProjectByIdSmart: (id: string) => Promise<Project>;
  createProject: (projectData: CreateProjectData) => Promise<Project>;
  updateProject: (id: string, updates: UpdateProjectData) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;

  // Files
  files: File[];
  getFileById: (id: string) => Promise<File>;
  createFile: (fileData: CreateFileData) => Promise<File>;
  updateFile: (id: string, updates: UpdateFileData) => Promise<File>;
  deleteFile: (id: string) => Promise<void>;

  // Translation Memory Files
  translationMemoryFiles: TranslationMemoryFile[];
  getTranslationMemoryFileById: (id: string) => Promise<TranslationMemoryFile>;
  createTranslationMemoryFile: (
    tmData: CreateTranslationMemoryFileData,
  ) => Promise<TranslationMemoryFile>;
  updateTranslationMemoryFile: (
    id: string,
    updates: UpdateTranslationMemoryFileData,
  ) => Promise<TranslationMemoryFile>;
  deleteTranslationMemoryFile: (id: string) => Promise<void>;

  // Locales Management
  locales: LocaleOption[];
  localesLoading: boolean;
  getLocales: () => Promise<LocaleOption[]>;
  refreshLocales: () => Promise<void>;

  // Simple Locales (new direct approach)
  nLocales: LocaleOption[];
  nLocalesLoading: boolean;
  loadNLocales: () => Promise<void>;

  // Simple Automations (new direct approach)
  automations: unknown[];
  automationsLoading: boolean;
  loadAutomations: () => Promise<void>;

  // Assignment Types Management
  assignmentTypes: AssignmentType[];
  assignmentTypesLoading: boolean;
  getAssignmentTypes: () => Promise<AssignmentType[]>;
  refreshAssignmentTypes: () => Promise<void>;

  // Assignments Management
  assignments: Record<string, { response: AssignmentListResponse; timestamp: number }>;
  assignmentsLoading: boolean;
  getProjectAssignments: (projectId: string) => Promise<Assignment[]>;
  refreshProjectAssignments: (projectId: string) => Promise<void>;
  getFilteredAssignments: (projectId: string, assignmentType: string) => Assignment[];

  // Organizations Management
  organizationsLoading: boolean;
  getOrganizations: () => Promise<Organization[]>;
  refreshOrganizations: () => Promise<void>;

  // Projects Management
  projectsLoading: boolean;
  getProjects: (organizationId?: string) => Promise<Project[]>;
  refreshProjects: (organizationId?: string) => Promise<void>;

  // Users Management
  users: import('@/types/AppData').User[];
  getUsers: () => Promise<import('@/types/AppData').User[]>;
  getUserById: (userId: number) => import('@/types/AppData').User | undefined;
  getUsersFromCache: () => import('@/types/AppData').User[];
  clearUsersCache: () => void;

  // Custom Statuses Management
  customStatuses: import('@/types/AppData').CustomStatus[];
  getCustomStatuses: (
    formType?: 'projects' | 'assignments' | 'milestones' | 'project_requests',
  ) => Promise<import('@/types/AppData').CustomStatus[]>;
  getCustomStatusById: (statusId: number) => import('@/types/AppData').CustomStatus | undefined;
  getCustomStatusesFromCache: () => import('@/types/AppData').CustomStatus[];
  clearCustomStatusesCache: () => void;

  // Data Management
  loadDemoData: () => Promise<void>;
  resetToEmptyState: () => Promise<void>;
  clearAllData: () => Promise<void>;
  refreshData: () => Promise<void>;
  saveCurrentStateAsDemoData: () => Promise<void>;

  // Simulation Control
  setSimulationConfig: (config: {
    delayMs?: number;
    errorRate?: number;
    serverDown?: boolean;
  }) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const useAppData = (): AppDataContextValue => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return context;
};

interface AppDataProviderProps {
  children: React.ReactNode;
}

export const AppDataProvider: React.FC<AppDataProviderProps> = ({ children }) => {
  const [data, setData] = useState<AppData>({
    files: [],
    translationMemoryFiles: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Simple, direct locales state - no complex caching
  const [nLocales, setNLocales] = useState<LocaleOption[]>([]);
  const [nLocalesLoading, setNLocalesLoading] = useState<boolean>(false);

  const getPresetLocalesFallback = useCallback((): LocaleOption[] => {
    const preset = Object.entries(PRESET_LOCALES).map(([code, meta]) => ({
      value: code,
      label: meta.name || code,
      id: code,
      code,
      rawName: meta.name || code,
      customFields: { code },
    }));

    const mvp = languages.map((l) => ({
      value: l.code,
      label: l.label,
      id: l.code,
      code: l.code,
      rawName: l.label,
      customFields: { code: l.code },
    }));

    const byValue = new Map<string, LocaleOption>();
    [...preset, ...mvp].forEach((loc) => {
      if (!byValue.has(loc.value)) byValue.set(loc.value, loc);
    });

    return Array.from(byValue.values());
  }, []);

  // Simple, direct automations state - no complex caching
  const [automations, setAutomations] = useState<unknown[]>([]);
  const [automationsLoading, setAutomationsLoading] = useState<boolean>(false);

  const isRecord = useCallback((value: unknown): value is Record<string, unknown> => {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }, []);

  const normalizeText = useCallback(
    (value: unknown): string => {
      if (value == null) return '';
      if (typeof value === 'string') return value;
      if (typeof value === 'number' || typeof value === 'boolean') return String(value);
      if (isRecord(value)) {
        const v = value;
        const nested =
          v.label ??
          v.name ??
          v.title ??
          v.value ??
          v.text ??
          v.display ??
          v.rawName ??
          v.nativeName;
        if (typeof nested === 'string') return nested;
        try {
          const firstString = Object.values(v).find((x) => typeof x === 'string');
          if (typeof firstString === 'string') return firstString;
        } catch {
          // ignore
        }
        return '';
      }
      return '';
    },
    [isRecord],
  );

  // Simple function to load nLocales
  const loadNLocales = async () => {
    if (nLocalesLoading || nLocales.length > 0) return;

    console.log('🌍 Loading nLocales...');
    setNLocalesLoading(true);

    try {
      const { buildApiUrl, API_ENDPOINTS, ENABLE_HERMES_API } = await import('@/config/api');

      // CogDebrief can run without Hermes API. Do not attempt the request at all.
      if (!ENABLE_HERMES_API) {
        const fallback = getPresetLocalesFallback();
        setNLocales(fallback);
        console.warn(
          `⚠️ Hermes API disabled. Using preset locales fallback (${fallback.length} items).`,
        );
        return;
      }
      const response = await fetch(buildApiUrl(API_ENDPOINTS.LOCALES));

      if (!response.ok) {
        // CogDebrief can run without Hermes locales endpoint.
        // Avoid throwing/logging an error for a missing endpoint (404).
        if (response.status === 404) {
          const fallback = getPresetLocalesFallback();
          setNLocales(fallback);
          console.warn(
            `⚠️ Locales endpoint not found (404). Using preset locales fallback (${fallback.length} items).`,
          );
          return;
        }

        throw new Error(`Failed to fetch locales: ${response.status}`);
      }

      const resultUnknown: unknown = await response.json();
      const result = isRecord(resultUnknown) ? resultUnknown : null;
      const localesRaw = result ? result.locales : undefined;

      if (Array.isArray(localesRaw)) {
        const formattedLocales: LocaleOption[] = localesRaw
          .map((item): LocaleOption | null => {
            if (!isRecord(item)) return null;
            const id = typeof item.id === 'string' ? item.id : undefined;
            if (!id) return null;
            const name = normalizeText(item.name) || id;
            const nativeName = normalizeText(item.native_name);
            const symbol = typeof item.symbol === 'string' ? item.symbol : undefined;

            return {
              value: id,
              label: name,
              id,
              nativeName,
              code: id,
              symbol,
              rawName: name,
              customFields: {
                code: id,
                native_name: nativeName,
                symbol,
                direction: item.direction,
                standard: item.standard,
                models_codes: item.models_codes,
              },
            };
          })
          .filter((x): x is LocaleOption => Boolean(x));

        setNLocales(formattedLocales);
        console.log(`✅ nLocales loaded: ${formattedLocales.length} items`);
      }
    } catch (error) {
      // Keep UI usable if locale loading fails (network, CORS, etc.).
      if (nLocales.length === 0) {
        const fallback = getPresetLocalesFallback();
        setNLocales(fallback);
        console.warn(`⚠️ Failed to load locales. Using preset locales fallback (${fallback.length} items).`);
      } else {
        console.warn('⚠️ Error loading nLocales:', error);
      }
    } finally {
      setNLocalesLoading(false);
    }
  };

  // Simple function to load automations
  const loadAutomations = async () => {
    if (automationsLoading || automations.length > 0) return;

    console.log('🤖 Loading automations...');
    setAutomationsLoading(true);

    try {
      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTOMATIONS));

      if (!response.ok) {
        throw new Error(`Failed to fetch automations: ${response.status}`);
      }

      const resultUnknown: unknown = await response.json();
      const result = isRecord(resultUnknown) ? resultUnknown : null;
      const automationsRaw = result ? result.automations : undefined;
      const automationsList: unknown[] = Array.isArray(automationsRaw) ? automationsRaw : [];

      setAutomations(automationsList);
      console.log(`✅ Automations loaded: ${automationsList.length} items`);
    } catch (error) {
      console.error('❌ Error loading automations:', error);
    } finally {
      setAutomationsLoading(false);
    }
  };

  // Load all data - with concurrency protection
  const refreshDataRunningRef = useRef(false);
  const refreshData = useCallback(async () => {
    // Prevent concurrent executions
    if (refreshDataRunningRef.current) {
      logCacheAction('hit', 'refresh_data', 'Already running, skipping');
      return;
    }

    refreshDataRunningRef.current = true;
    logCacheAction('clear', 'refresh_data', 'Starting full data refresh');
    setLoading(true);
    setError(null);

    try {
      const { readDataFromStorage } = await import('@/services/mock/localStorage');
      let cleanedData = readDataFromStorage();

      // Clean up legacy projects field if it exists, but preserve all other cache data
      if (
        'projects' in cleanedData &&
        (cleanedData as unknown as Record<string, unknown>).projects
      ) {
        logCacheAction('clear', 'legacy_projects', 'Removing legacy projects field');
        const { projects: _projects, ...dataWithoutProjects } = cleanedData as AppData &
          Record<string, unknown>;
        cleanedData = dataWithoutProjects as AppData;

        // Save cleaned data back to localStorage
        const { writeDataToStorage } = await import('@/services/mock/localStorage');
        writeDataToStorage(cleanedData);
      }

      // Merge with current state to preserve any recent in-memory updates
      setData((prevData) => {
        console.log('🔄 RefreshData merge debug:', {
          prevLocalesCache: !!prevData.localesCache,
          prevLocalesLength: prevData.localesCache?.locales?.length || 0,
          prevLocales: !!prevData.locales,
          prevLocalesDirectLength: prevData.locales?.locales?.length || 0,
          cleanedLocalesCache: !!cleanedData.localesCache,
          cleanedLocalesLength: cleanedData.localesCache?.locales?.length || 0,
          cleanedLocales: !!cleanedData.locales,
          cleanedLocalesDirectLength: cleanedData.locales?.locales?.length || 0,
          prevOrgsCache: !!prevData.organizationsCache,
          cleanedOrgsCache: !!cleanedData.organizationsCache,
        });

        const mergedData = {
          ...cleanedData,
          // Preserve recent cache updates that might not be in localStorage yet
          organizationsCache: prevData.organizationsCache || cleanedData.organizationsCache,
          localesCache: prevData.localesCache || cleanedData.localesCache,
          locales: prevData.locales || cleanedData.locales, // Fix: locales are stored in data.locales not data.localesCache
          projectsCache: prevData.projectsCache || cleanedData.projectsCache,
        };

        console.log('✅ Merged data cache info:', {
          mergedLocalesCache: !!mergedData.localesCache,
          mergedLocalesLength: mergedData.localesCache?.locales?.length || 0,
          mergedLocales: !!mergedData.locales,
          mergedLocalesDirectLength: mergedData.locales?.locales?.length || 0,
          mergedOrgsCache: !!mergedData.organizationsCache,
          mergedOrgsLength: mergedData.organizationsCache?.organizations?.length || 0,
        });

        return mergedData;
      });
      logCacheAction('set', 'app_data', 'Data refreshed from localStorage with state merge');
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
      refreshDataRunningRef.current = false;
    }
  }, []);

  // Initialize all the domain hooks
  const { stats, updateStats } = useAppStats();

  const { locales, localesLoading, getLocales, refreshLocales } = useLocales({ data, setData });

  const { assignmentTypes, assignmentTypesLoading, getAssignmentTypes, refreshAssignmentTypes } =
    useAssignmentTypes();

  const {
    assignments,
    assignmentsLoading,
    getProjectAssignments,
    refreshProjectAssignments,
    getFilteredAssignments,
  } = useAssignments({ data });

  const {
    organizations,
    currentOrganization,
    organizationsLoading,
    getOrganizations,
    refreshOrganizations,
    setCurrentOrganization,
    createOrganization,
    updateOrganization,
    deleteOrganization,
  } = useOrganizations({ data, setData, setLoading, setError });

  const {
    projects,
    projectsLoading,
    getProjects,
    refreshProjects,
    getProjectById,
    getProjectByIdSmart,
    createProject,
    updateProject,
    deleteProject,
  } = useProjects({
    data,
    setData,
    setLoading,
    setError,
    currentOrganizationId: currentOrganization?.id || null,
  });

  const { files, getFileById, createFile, updateFile, deleteFile } = useFiles({
    data,
    setLoading,
    setError,
    currentOrganizationId: currentOrganization?.id || null,
  });

  const {
    translationMemoryFiles,
    getTranslationMemoryFileById,
    createTranslationMemoryFile,
    updateTranslationMemoryFile,
    deleteTranslationMemoryFile,
  } = useTranslationMemory({
    data,
    setLoading,
    setError,
    currentOrganizationId: currentOrganization?.id || null,
  });

  const { users, getUsers, getUserById, getUsersFromCache, clearUsersCache } = useUsers(
    data,
    setData,
    currentOrganization?.id || null,
  );

  const {
    customStatuses,
    getCustomStatuses,
    getCustomStatusById,
    getCustomStatusesFromCache,
    clearCustomStatusesCache,
  } = useCustomStatuses(data, setData);

  const {
    loadDemoData,
    resetToEmptyState,
    clearAllData,
    saveCurrentStateAsDemoData,
    setSimulationConfig,
  } = useDataManagement({ setLoading, setError, refreshData });

  // Initialization on mount - use a ref to ensure it only runs once
  const initializedRef = useRef(false);
  const initializingRef = useRef(false);

  useEffect(() => {
    console.log('🔄 AppDataContext useEffect called', {
      initialized: initializedRef.current,
      initializing: initializingRef.current,
    });

    if (initializedRef.current || initializingRef.current) {
      console.log('⏭️ Skipping initialization (already done or in progress)');
      return;
    }

    const initializeData = async () => {
      initializingRef.current = true;

      try {
        // Load all essential data at startup
        console.log('🚀 Starting AppDataContext initialization...');
        console.log('Loading users, custom statuses, organizations, and nLocales at startup...');

        try {
          await Promise.all([
            getUsers().catch((err) => {
              console.error('❌ Error loading users:', err);
              return []; // Return empty array so Promise.all doesn't fail
            }),
            getCustomStatuses().catch((err) => {
              console.error('❌ Error loading custom statuses:', err);
              return [];
            }),
            // getOrganizations().catch(err => {
            //   console.error('❌ Error loading organizations:', err);
            //   return [];
            // }),
            loadNLocales().catch((err) => {
              console.error('❌ Error loading nLocales:', err);
            }),
          ]);
          console.log('✅ All essential data loaded successfully');
        } catch (err) {
          console.error('💥 Promise.all failed:', err);
        }

        // If there is no data in localStorage, load demo data
        if (!hasStoredData()) {
          try {
            await loadDemoData();
          } catch (err) {
            console.error('Error loading demo data:', err);
          }
        }

        await refreshData();
        await updateStats();

        initializedRef.current = true;
      } finally {
        initializingRef.current = false;
      }
    };

    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - initialization should only run once

  // Debug logging for projects (can be removed in production) - throttled to avoid excessive logging
  const debugLoggedRef = useRef<string>('');
  React.useEffect(() => {
    const currentOrganizationId = currentOrganization?.id;
    const debugKey = `${currentOrganizationId}_${data.projectsCache?.organizationId}_${projects.length}`;

    // Only log if the key data has actually changed
    if (debugLoggedRef.current !== debugKey) {
      debugLoggedRef.current = debugKey;
    }
  }, [currentOrganization?.id, data.projectsCache?.organizationId, projects.length]);

  // Memoize the context value to prevent unnecessary re-renders
  const value: AppDataContextValue = useMemo(
    () => ({
      // State
      data,
      loading,
      error,
      stats,

      // Organizations
      organizations,
      currentOrganization,
      setCurrentOrganization,
      createOrganization,
      updateOrganization,
      deleteOrganization,

      // Projects
      projects,
      getProjectById,
      getProjectByIdSmart,
      createProject,
      updateProject,
      deleteProject,

      // Files
      files,
      getFileById,
      createFile,
      updateFile,
      deleteFile,

      // Translation Memory Files
      translationMemoryFiles,
      getTranslationMemoryFileById,
      createTranslationMemoryFile,
      updateTranslationMemoryFile,
      deleteTranslationMemoryFile,

      // Locales Management (old complex system)
      locales,
      localesLoading,
      getLocales,
      refreshLocales,

      // Simple Locales (new direct approach)
      nLocales,
      nLocalesLoading,
      loadNLocales,

      // Simple Automations (new direct approach)
      automations,
      automationsLoading,
      loadAutomations,

      // Assignment Types Management
      assignmentTypes,
      assignmentTypesLoading,
      getAssignmentTypes,
      refreshAssignmentTypes,

      // Assignments Management
      assignments,
      assignmentsLoading,
      getProjectAssignments,
      refreshProjectAssignments,
      getFilteredAssignments,

      // Organizations Management
      organizationsLoading,
      getOrganizations,
      refreshOrganizations,

      // Projects Management
      projectsLoading,
      getProjects,
      refreshProjects,

      // Users Management
      users,
      getUsers,
      getUserById,
      getUsersFromCache,
      clearUsersCache,

      // Custom Statuses Management
      customStatuses,
      getCustomStatuses,
      getCustomStatusById,
      getCustomStatusesFromCache,
      clearCustomStatusesCache,

      // Data Management
      loadDemoData,
      resetToEmptyState,
      clearAllData,
      refreshData,
      saveCurrentStateAsDemoData,

      // Simulation Control
      setSimulationConfig,
    }),
    [
      // Dependencies for memoization
      data,
      loading,
      error,
      stats,
      organizations,
      currentOrganization,
      projects,
      files,
      translationMemoryFiles,
      locales,
      localesLoading,
      nLocales,
      nLocalesLoading,
      automations,
      automationsLoading,
      loadAutomations,
      assignmentTypes,
      assignmentTypesLoading,
      assignments,
      assignmentsLoading,
      organizationsLoading,
      projectsLoading,
      // Functions are already memoized via useCallback in hooks
      setCurrentOrganization,
      createOrganization,
      updateOrganization,
      deleteOrganization,
      getProjectById,
      getProjectByIdSmart,
      createProject,
      updateProject,
      deleteProject,
      getFileById,
      createFile,
      updateFile,
      deleteFile,
      getTranslationMemoryFileById,
      createTranslationMemoryFile,
      updateTranslationMemoryFile,
      deleteTranslationMemoryFile,
      getLocales,
      refreshLocales,
      getAssignmentTypes,
      refreshAssignmentTypes,
      getProjectAssignments,
      refreshProjectAssignments,
      getFilteredAssignments,
      getOrganizations,
      refreshOrganizations,
      getProjects,
      refreshProjects,
      users,
      getUsers,
      getUserById,
      getUsersFromCache,
      clearUsersCache,
      customStatuses,
      getCustomStatuses,
      getCustomStatusById,
      getCustomStatusesFromCache,
      clearCustomStatusesCache,
      loadDemoData,
      resetToEmptyState,
      clearAllData,
      refreshData,
      saveCurrentStateAsDemoData,
      setSimulationConfig,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};
