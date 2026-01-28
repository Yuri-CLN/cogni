import { useMemo } from 'react';
import type { User } from '@/types/AppData';

export function useFilteredUsers(users: User[], searchQuery: string, roleFilter: string): User[] {
  return useMemo(() => {
    console.log('[useFilteredUsers] Input:', {
      usersCount: users.length,
      searchQuery,
      roleFilter,
      users: users,
    });

    const filtered = users.filter((user) => {
      // If role filter is 'all' and search is empty, show all users
      if (roleFilter === 'all' && !searchQuery) {
        return true;
      }

      // Apply search filter
      const matchesSearch =
        !searchQuery ||
        (user.name && user.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()));

      // If role filter is 'all', only apply search filter
      if (roleFilter === 'all') {
        return matchesSearch;
      }

      // Otherwise, apply both search and role filters
      let userRoles: string[] = [];

      if (user.user_fields?.roles) {
        if (Array.isArray(user.user_fields.roles)) {
          userRoles = user.user_fields.roles;
        } else if (typeof user.user_fields.roles === 'string') {
          try {
            const parsed: unknown = JSON.parse(user.user_fields.roles);
            userRoles = Array.isArray(parsed) ? (parsed as string[]) : [];
          } catch {
            userRoles = [];
          }
        }
      }

      if (userRoles.length === 0) {
        if (Array.isArray(user.roles)) {
          userRoles = user.roles;
        } else if (typeof user.role === 'string') {
          userRoles = [user.role];
        } else if (Array.isArray(user.role)) {
          userRoles = user.role;
        }
      }

      const matchesRole = userRoles.includes(roleFilter) || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });

    const skippedUsers = users.filter((user) => {
      const matchesSearch =
        !searchQuery ||
        (user.name && user.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()));

      if (roleFilter === 'all') {
        return !matchesSearch;
      }

      let userRoles: string[] = [];

      if (user.user_fields?.roles) {
        if (Array.isArray(user.user_fields.roles)) {
          userRoles = user.user_fields.roles;
        } else if (typeof user.user_fields.roles === 'string') {
          try {
            const parsed: unknown = JSON.parse(user.user_fields.roles);
            userRoles = Array.isArray(parsed) ? (parsed as string[]) : [];
          } catch {
            userRoles = [];
          }
        }
      }

      if (userRoles.length === 0) {
        if (Array.isArray(user.roles)) {
          userRoles = user.roles;
        } else if (typeof user.role === 'string') {
          userRoles = [user.role];
        } else if (Array.isArray(user.role)) {
          userRoles = user.role;
        }
      }

      const matchesRole = userRoles.includes(roleFilter) || user.role === roleFilter;

      return !(matchesSearch && matchesRole);
    });

    console.log('[useFilteredUsers] Output:', {
      filteredCount: filtered.length,
      inputCount: users.length,
      searchQuery,
      roleFilter,
      skippedCount: skippedUsers.length,
      skippedUsers: skippedUsers.slice(0, 5),
    });

    return filtered;
  }, [users, searchQuery, roleFilter]);
}
