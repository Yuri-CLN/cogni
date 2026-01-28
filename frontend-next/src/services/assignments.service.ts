import type { AppData, Assignment, GroupedCommunications, User } from '@/types/AppData';

export interface AssignmentListResponse {
  assignments: Assignment[];
  total_count: number;
  page: number;
  per_page: number;
  total_pages: number;

  communications?: GroupedCommunications;
}

const ASSIGNMENTS_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

function toRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

export async function fetchProjectAssignments(
  projectId: string,
  options?: {
    per_page?: number;
    page?: number;
    loadAll?: boolean;
  },
): Promise<AssignmentListResponse> {
  try {
    // Determine per_page value: max is 100 (API limit), use provided per_page, or default to 25
    // If loadAll=true, we'll fetch all pages iteratively
    const perPage = options?.per_page ? Math.min(options.per_page, 100) : 25;

    // Check cache first (only if not forcing loadAll, as cache might have partial data)
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData: AppData = readDataFromStorage();
    const assignmentsCache = currentData.assignmentsCache;

    // Check cache first (skip cache if loading specific page or loadAll)
    // Cache is only used for first page without pagination
    const skipCache = (options?.page !== undefined && options.page > 1) || options?.loadAll;

    if (!skipCache && assignmentsCache && assignmentsCache.assignments[projectId]) {
      const projectAssignments = assignmentsCache.assignments[projectId];
      const now = Date.now();
      const cacheAge = now - projectAssignments.timestamp;
      const cachedCount = projectAssignments.response.assignments.length;
      const cachedTotalCount = projectAssignments.response.total_count || 0;

      console.log(`📥 FETCH ASSIGNMENTS: Found cache for project ${projectId}`);
      console.log(
        `📥 FETCH ASSIGNMENTS: Cache age: ${cacheAge}ms, max age: ${ASSIGNMENTS_CACHE_DURATION}ms`,
      );
      console.log(
        `📥 FETCH ASSIGNMENTS: Cache has ${cachedCount} assignments, total_count: ${cachedTotalCount}`,
      );

      if (cacheAge < ASSIGNMENTS_CACHE_DURATION) {
        // Debug: Check cached data structure (development only)
        if (process.env.NODE_ENV === 'development') {
          console.log('📥 FETCH ASSIGNMENTS: Returning cached assignments:', {
            totalCachedAssignments: cachedCount,
            totalCount: cachedTotalCount,
            assignmentIds: projectAssignments.response.assignments.map((a) => a.id),
          });
        }
        console.log(`📥 FETCH ASSIGNMENTS: ✅ Using cache with ${cachedCount} assignments`);
        return projectAssignments.response;
      } else {
        console.log(
          `📥 FETCH ASSIGNMENTS: ⚠️ Cache expired (age: ${cacheAge}ms), fetching fresh data`,
        );
      }
    } else if (skipCache) {
      console.log(
        `📥 FETCH ASSIGNMENTS: ⚠️ Skipping cache (page=${options?.page}, loadAll=${options?.loadAll}), fetching fresh data`,
      );
    } else {
      console.log(
        `📥 FETCH ASSIGNMENTS: ⚠️ No cache found for project ${projectId}, fetching fresh data`,
      );
    }
    // Cache miss or expired, fetch from backend
    const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
    const url = buildApiUrl(API_ENDPOINTS.ASSIGNMENTS, { projectId });

    let allAssignments: Assignment[] = [];
    let totalCount = 0;
    let totalPages = 0;
    let communications: GroupedCommunications | undefined = undefined;

    // If loadAll=true, fetch all pages iteratively
    if (options?.loadAll) {
      const maxPerPage = 100; // API limit
      let currentPage = 1;
      let hasMorePages = true;

      console.log(
        `📥 FETCH ASSIGNMENTS: loadAll=true, fetching all pages with per_page=${maxPerPage}`,
      );

      while (hasMorePages) {
        const urlWithParams = new URL(url);
        urlWithParams.searchParams.set('include_assignment_comments', 'true');
        urlWithParams.searchParams.set('per_page', maxPerPage.toString());
        urlWithParams.searchParams.set('page', currentPage.toString());

        const response = await fetch(urlWithParams.toString());
        if (!response.ok) {
          throw new Error(`Failed to fetch assignments: ${response.status}`);
        }

        const pageResultUnknown: unknown = await response.json();
        const pageResult = pageResultUnknown as AssignmentListResponse;

        allAssignments = [...allAssignments, ...pageResult.assignments];
        totalCount = pageResult.total_count;
        totalPages = pageResult.total_pages;

        // Get communications from first page only (they should be the same across pages)
        if (currentPage === 1) {
          communications = pageResult.communications;
        }

        console.log(
          `📥 FETCH ASSIGNMENTS: Loaded page ${currentPage}/${totalPages}, total assignments so far: ${allAssignments.length}`,
        );

        // Check if there are more pages
        hasMorePages = currentPage < totalPages;
        currentPage++;
      }

      console.log(
        `📥 FETCH ASSIGNMENTS: ✅ Loaded all ${allAssignments.length} assignments across ${totalPages} pages`,
      );
    } else {
      // Single page fetch
      const urlWithParams = new URL(url);
      urlWithParams.searchParams.set('include_assignment_comments', 'true');
      urlWithParams.searchParams.set('per_page', perPage.toString());
      if (options?.page) {
        urlWithParams.searchParams.set('page', options.page.toString());
      }

      const response = await fetch(urlWithParams.toString());
      if (!response.ok) {
        throw new Error(`Failed to fetch assignments: ${response.status}`);
      }

      const resultUnknown: unknown = await response.json();
      const result = resultUnknown as AssignmentListResponse;
      allAssignments = result.assignments;
      totalCount = result.total_count;
      totalPages = result.total_pages;
      communications = result.communications;
    }

    // Build result object
    const result: AssignmentListResponse = {
      assignments: allAssignments,
      total_count: totalCount,
      page: options?.page || 1,
      per_page: options?.loadAll ? 100 : perPage,
      total_pages: totalPages,
      communications,
    };

    console.log('fetchProjectAssignments: API response received:', {
      hasResult: !!result,
      assignmentsCount: result.assignments?.length || 0,
      totalCount: result.total_count,
      totalPages: result.total_pages,
      hasCommunications: !!result.communications,
      communicationsGroups:
        result.communications && typeof result.communications === 'object'
          ? ((toRecord(result.communications)?.groups as unknown[]) ?? []).length || 0
          : 0,
    });

    // Enrich assignments with user details from cache
    const enrichedAssignments = result.assignments.map((assignment) =>
      enrichAssignmentWithUserDetails(assignment, currentData),
    );

    const enrichedResult = {
      ...result,
      assignments: enrichedAssignments,
    };

    console.log('fetchProjectAssignments: Enriched result before caching:', {
      assignmentsCount: enrichedResult.assignments.length,
      hasCommunications: !!enrichedResult.communications,
      communicationsGroups: enrichedResult.communications?.groups?.length || 0,
    });

    // Update cache only for first page (page 1 or no page specified) and not loadAll
    // This ensures cache contains first page data for quick initial load
    if ((!options?.page || options.page === 1) && !options?.loadAll) {
      const updatedData = {
        ...currentData,
        assignmentsCache: {
          assignments: {
            ...assignmentsCache?.assignments,
            [projectId]: {
              response: enrichedResult,
              timestamp: Date.now(),
            },
          },
        },
      };
      writeDataToStorage(updatedData);
      console.log('📥 FETCH ASSIGNMENTS: ✅ Cached first page data');
    } else {
      console.log('📥 FETCH ASSIGNMENTS: ⚠️ Skipping cache update (page > 1 or loadAll)');
    }

    return enrichedResult;
  } catch (error) {
    console.error('Error fetching project assignments:', error);
    return {
      assignments: [],
      total_count: 0,
      page: 1,
      per_page: 25,
      total_pages: 0,
      communications: undefined,
    };
  }
}

export async function fetchAssignmentDetails(assignmentId: number): Promise<Assignment | null> {
  try {
    const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
    const response = await fetch(
      buildApiUrl(API_ENDPOINTS.ASSIGNMENT_DETAILS, { assignmentId: assignmentId.toString() }),
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch assignment details: ${response.status}`);
    }

    const assignmentUnknown: unknown = await response.json();
    const assignment = assignmentUnknown as Assignment;
    return assignment;
  } catch (error) {
    console.error('Error fetching assignment details:', error);
    return null;
  }
}

export async function fetchAllAssignments(
  organizationId?: string,
  page: number = 1,
  perPage: number = 25,
): Promise<AssignmentListResponse> {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (organizationId) {
      params.append('organization_id', organizationId);
    }

    const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
    const response = await fetch(buildApiUrl(`${API_ENDPOINTS.ALL_ASSIGNMENTS}?${params}`));

    if (!response.ok) {
      throw new Error(`Failed to fetch assignments: ${response.status}`);
    }

    const resultUnknown: unknown = await response.json();
    const result = resultUnknown as AssignmentListResponse;
    return result;
  } catch (error) {
    console.error('Error fetching all assignments:', error);
    return {
      assignments: [],
      total_count: 0,
      page: 1,
      per_page: perPage,
      total_pages: 0,
    };
  }
}

// Helper function to clear assignments cache for a specific project
export async function clearProjectAssignmentsCache(projectId: string): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData: AppData = readDataFromStorage();

    if (currentData.assignmentsCache && currentData.assignmentsCache.assignments[projectId]) {
      const updatedAssignments = { ...currentData.assignmentsCache.assignments };
      delete updatedAssignments[projectId];

      const updatedData: AppData = {
        ...currentData,
        assignmentsCache: {
          assignments: updatedAssignments,
        },
      };

      writeDataToStorage(updatedData);
      console.log(`clearProjectAssignmentsCache: Cleared cache for project ${projectId}`);
    }
  } catch (error) {
    console.error('Error clearing assignments cache:', error);
  }
}

// Helper function to clear all assignments cache
export async function clearAllAssignmentsCache(): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData: AppData = readDataFromStorage();

    const updatedData: AppData = {
      ...currentData,
      assignmentsCache: {
        assignments: {},
      },
    };

    writeDataToStorage(updatedData);
    console.log('clearAllAssignmentsCache: Cleared all assignments cache');
  } catch (error) {
    console.error('Error clearing all assignments cache:', error);
  }
}

// Helper function to add a new assignment to the cache
export async function addAssignmentToCache(
  projectId: string,
  newAssignment: Assignment,
  appData?: AppData,
): Promise<void> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData: AppData = appData ?? readDataFromStorage();

    console.log(`addAssignmentToCache: Starting cache update for project ${projectId}`);
    console.log(`addAssignmentToCache: Current data structure:`, {
      hasAssignmentsCache: !!currentData.assignmentsCache,
      hasAssignments: !!currentData.assignmentsCache?.assignments,
      hasProjectCache: !!currentData.assignmentsCache?.assignments?.[projectId],
      projectKeys: currentData.assignmentsCache?.assignments
        ? Object.keys(currentData.assignmentsCache.assignments)
        : [],
    });

    // Get existing cache
    const assignmentsCache = currentData.assignmentsCache;
    const projectCache = assignmentsCache?.assignments?.[projectId];

    if (projectCache) {
      console.log(
        `addAssignmentToCache: Found existing cache with ${projectCache.response.assignments.length} assignments`,
      );

      // Enrich the new assignment with user details
      const enrichedNewAssignment = enrichAssignmentWithUserDetails(newAssignment, currentData);

      // Add the new assignment to the existing cached assignments
      const updatedAssignments: Assignment[] = [
        ...projectCache.response.assignments,
        enrichedNewAssignment,
      ];

      const updatedData: AppData = {
        ...currentData,
        assignmentsCache: {
          assignments: {
            ...assignmentsCache.assignments,
            [projectId]: {
              response: {
                ...projectCache.response,
                assignments: updatedAssignments,
                total_count: updatedAssignments.length,
              },
              timestamp: Date.now(), // Update timestamp to keep cache fresh
            },
          },
        },
      };

      writeDataToStorage(updatedData);
      console.log(
        `✅ addAssignmentToCache: Successfully added assignment ${newAssignment.id} to cache for project ${projectId}`,
      );
      console.log(
        `📊 addAssignmentToCache: Cache now contains ${updatedAssignments.length} assignments:`,
        {
          newAssignmentId: newAssignment.id,
          newAssignmentType: newAssignment.assignment_type,
          newAssignmentTitle: newAssignment.title,
          totalAssignmentsInCache: updatedAssignments.length,
          allAssignmentsInCache: updatedAssignments,
        },
      );
    } else {
      console.log(`addAssignmentToCache: No existing cache for project ${projectId}`);
      console.log(`addAssignmentToCache: Creating new cache entry with the new assignment`);

      // Enrich the new assignment with user details
      const enrichedNewAssignment = enrichAssignmentWithUserDetails(newAssignment, currentData);

      // Create new cache entry for this project
      const newProjectCache = {
        response: {
          assignments: [enrichedNewAssignment],
          total_count: 1,
          page: 1,
          per_page: 50,
          total_pages: 1,
        },
        timestamp: Date.now(),
      };

      const updatedData: AppData = {
        ...currentData,
        assignmentsCache: {
          assignments: {
            ...(assignmentsCache?.assignments || {}),
            [projectId]: newProjectCache,
          },
        },
      };

      writeDataToStorage(updatedData);
      console.log(
        `✅ addAssignmentToCache: Created new cache for project ${projectId} with assignment ${newAssignment.id}`,
      );
      console.log(`📊 addAssignmentToCache: New cache contains:`, {
        newAssignmentId: newAssignment.id,
        newAssignmentType: newAssignment.assignment_type,
        newAssignmentTitle: newAssignment.title,
        totalAssignmentsInCache: 1,
        allAssignmentsInCache: [enrichedNewAssignment],
      });
    }
  } catch (error) {
    console.error('Error adding assignment to cache:', error);
    console.error('Error details:', error instanceof Error ? error.stack : error);
  }
}

// Helper function to enrich assignment with user details from cache
function enrichAssignmentWithUserDetails(assignment: Assignment, appData: AppData): Assignment {
  try {
    const enrichedAssignment = { ...assignment };
    const availableUsers: User[] = appData.usersCache?.users || [];

    // If no users in cache and we need to enrich, log the issue
    if (availableUsers.length === 0 && (assignment.resource || assignment.assignee_id)) {
      console.warn(
        `Cannot enrich assignment ${assignment.id}: users cache is empty (${availableUsers.length} users available)`,
      );
      return enrichedAssignment; // Return early if no users available
    }

    // Enrich resource_user if resource ID is present
    const resourceId = assignment.resource;
    if (resourceId && availableUsers.length > 0) {
      console.log(
        `enrichAssignmentWithUserDetails: Looking for resource user with ID ${resourceId} (type: ${typeof resourceId})`,
      );
      console.log(
        `enrichAssignmentWithUserDetails: Available users:`,
        availableUsers.map((u) => ({ id: u.id, name: u.name, idType: typeof u.id })),
      );

      const resourceUser = availableUsers.find((user) => {
        // Try both strict equality and string/number conversion
        const strictMatch = user.id === resourceId;
        const numberMatch = Number(user.id) === resourceId;
        const stringMatch = String(user.id) === String(resourceId);

        console.log(
          `enrichAssignmentWithUserDetails: Comparing user.id ${user.id} (${typeof user.id}) with resourceId ${resourceId} (${typeof resourceId})`,
        );
        console.log(
          `enrichAssignmentWithUserDetails: strictMatch=${strictMatch}, numberMatch=${numberMatch}, stringMatch=${stringMatch}`,
        );

        return strictMatch || numberMatch || stringMatch;
      });

      if (resourceUser) {
        enrichedAssignment.resource_user = resourceUser;
        // Also ensure the resource field is set for consistency
        enrichedAssignment.resource = resourceId;
        console.log(
          `enrichAssignmentWithUserDetails: Found resource user for assignment ${assignment.id}: ${resourceUser.name || resourceUser.email}`,
        );
      } else {
        console.log(`enrichAssignmentWithUserDetails: No user found for resource ${resourceId}`);
      }
    }

    // Enrich assignee if assignee_id is present
    if (assignment.assignee_id && availableUsers.length > 0) {
      const assigneeUser = availableUsers.find(
        (user) => Number(user.id) === assignment.assignee_id,
      );
      if (assigneeUser) {
        enrichedAssignment.assignee = assigneeUser;
        console.log(
          `enrichAssignmentWithUserDetails: Found assignee for assignment ${assignment.id}: ${assigneeUser.name || assigneeUser.email}`,
        );
      } else {
        console.log(
          `enrichAssignmentWithUserDetails: No user found for assignee_id ${assignment.assignee_id}`,
        );
      }
    }

    return enrichedAssignment;
  } catch (error) {
    console.error('Error enriching assignment with user details:', error);
    return assignment;
  }
}

// Helper function to update an existing assignment in the cache
export async function updateAssignmentInCache(
  projectId: string,
  updatedAssignment: Assignment,
  appData?: AppData,
): Promise<Assignment> {
  try {
    const { readDataFromStorage, writeDataToStorage } = await import(
      '@/services/mock/localStorage'
    );
    const currentData: AppData = appData ?? readDataFromStorage();

    // Get existing cache
    const assignmentsCache = currentData.assignmentsCache;
    const projectCache = assignmentsCache?.assignments[projectId];

    if (projectCache) {
      // Find the original assignment for reference
      const originalAssignment = projectCache.response.assignments.find(
        (a: Assignment) => a.id === updatedAssignment.id,
      );

      console.log('🔄 UPDATE ASSIGNMENT CACHE:', {
        assignmentId: updatedAssignment.id,
        originalAssignment: originalAssignment
          ? {
              id: originalAssignment.id,
              custom_status: originalAssignment.custom_status,
              custom_status_id: originalAssignment.custom_status_id,
              custom_status_label: originalAssignment.custom_status_label,
              resource: originalAssignment.resource,
              target_date: originalAssignment.target_date,
              updated_at: originalAssignment.updated_at,
            }
          : null,
        updatedAssignment: {
          id: updatedAssignment.id,
          custom_status: updatedAssignment.custom_status,
          custom_status_id: updatedAssignment.custom_status_id,
          custom_status_label: updatedAssignment.custom_status_label,
          resource: updatedAssignment.resource_user?.id,
          target_date: updatedAssignment.target_date,
          updated_at: updatedAssignment.updated_at,
        },
      });

      // Enrich the updated assignment with user details from cache
      const enrichedAssignment = enrichAssignmentWithUserDetails(updatedAssignment, currentData);

      // Merge backend response with original assignment, preserving fields that backend doesn't return
      const mergedAssignment = {
        ...originalAssignment, // Start with original to preserve all fields
        ...enrichedAssignment, // Override with updated fields from backend response
        // Ensure critical fields from backend response are properly set
        id: updatedAssignment.id,
        custom_status: updatedAssignment.custom_status, // Backend returns this as a string
        custom_status_id: originalAssignment?.custom_status_id, // Preserve from original
        custom_status_label:
          updatedAssignment.custom_status || originalAssignment?.custom_status_label, // Use backend value or original
        resource: updatedAssignment.resource_user?.id || originalAssignment?.resource, // Extract from resource_user or use original
        target_date: updatedAssignment.target_date,
        updated_at: updatedAssignment.updated_at || new Date().toISOString(),
        // Preserve enriched user details from backend response
        resource_user: updatedAssignment.resource_user,
        assignee: enrichedAssignment.assignee,
      } as Assignment;

      console.log('✅ UPDATE ASSIGNMENT CACHE: Merged assignment:', {
        id: mergedAssignment.id,
        custom_status: mergedAssignment.custom_status,
        custom_status_id: mergedAssignment.custom_status_id,
        custom_status_label: mergedAssignment.custom_status_label,
        resource: mergedAssignment.resource,
        target_date: mergedAssignment.target_date,
        resource_user: mergedAssignment.resource_user,
      });

      // Update the assignment in the existing cached assignments
      const updatedAssignments: Assignment[] = projectCache.response.assignments.map(
        (assignment) => (assignment.id === updatedAssignment.id ? mergedAssignment : assignment),
      );

      const updatedData: AppData = {
        ...currentData,
        assignmentsCache: {
          assignments: {
            ...assignmentsCache.assignments,
            [projectId]: {
              response: {
                ...projectCache.response,
                assignments: updatedAssignments,
              },
              timestamp: Date.now(), // Update timestamp to keep cache fresh
            },
          },
        },
      };

      writeDataToStorage(updatedData);
      console.log(
        `✅ UPDATE ASSIGNMENT CACHE: Successfully updated assignment ${updatedAssignment.id} in cache for project ${projectId}`,
      );

      // Verify the cache was written
      const { readDataFromStorage } = await import('@/services/mock/localStorage');
      const verifyData: AppData = readDataFromStorage();
      const verifyCache = verifyData.assignmentsCache?.assignments[projectId];
      if (verifyCache) {
        const verifyAssignment = verifyCache.response.assignments.find(
          (a: Assignment) => a.id === updatedAssignment.id,
        );
        console.log('✅ UPDATE ASSIGNMENT CACHE: Verification - cached assignment:', {
          id: verifyAssignment?.id,
          custom_status: verifyAssignment?.custom_status,
          custom_status_label: verifyAssignment?.custom_status_label,
          resource: verifyAssignment?.resource,
          resource_user: verifyAssignment?.resource_user,
          target_date: verifyAssignment?.target_date,
        });
      }

      // Return the updated assignment so the caller can use it immediately
      return mergedAssignment;
    } else {
      console.log(
        `⚠️ UPDATE ASSIGNMENT CACHE: No existing cache for project ${projectId}, skipping cache update`,
      );
      return updatedAssignment;
    }
  } catch (error) {
    console.error('❌ UPDATE ASSIGNMENT CACHE: Error updating assignment in cache:', error);
    return updatedAssignment;
  }
}
