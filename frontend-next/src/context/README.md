# AppDataContext Refactored Architecture

This directory contains the refactored AppDataContext implementation, broken down into modular, maintainable components.

## Structure

```
src/context/
├── hooks/                    # Domain-specific hooks
│   ├── useLocales.ts        # Locales management
│   ├── useOrganizations.ts  # Organizations CRUD & caching
│   ├── useProjects.ts       # Projects CRUD & smart loading
│   ├── useFiles.ts          # Files CRUD operations
│   ├── useTranslationMemory.ts # Translation Memory CRUD
│   ├── useAppStats.ts       # App statistics
│   ├── useDataManagement.ts # Demo data, reset operations
│   └── index.ts             # Hook exports
├── utils/                   # Shared utilities
│   ├── cacheUtils.ts        # Cache management utilities
│   ├── requestUtils.ts      # Request deduplication
│   └── index.ts             # Utility exports
├── AppDataContext.tsx       # Main context orchestrator (refactored)
└── README.md               # This file
```

## Key Improvements

### 🏗️ **Modular Architecture**
- **Single Responsibility**: Each hook handles one domain (organizations, projects, etc.)
- **Separation of Concerns**: Logic separated from presentation
- **Reusability**: Hooks can be imported and used independently

### 🚀 **Performance & Caching**
- **Centralized Cache Management**: Consistent caching patterns across all domains
- **Request Deduplication**: Prevents multiple simultaneous API calls
- **Smart Cache Invalidation**: Automatic cache clearing after mutations
- **Configurable Cache Durations**: Different TTL for different data types

### 🛠️ **Developer Experience**
- **Better Debugging**: Structured logging with cache actions
- **Type Safety**: Full TypeScript support with proper interfaces
- **Easier Testing**: Smaller, focused functions are easier to test
- **Clear Dependencies**: Explicit dependencies between hooks

### 📊 **Monitoring & Logging**
- **Cache Analytics**: Track cache hits/misses/sets/clears
- **Request Tracking**: Monitor API call patterns
- **Error Handling**: Centralized error management

## Usage

### Using the Context

```tsx
import { useAppData } from '@/context/AppDataContext'

function MyComponent() {
  const { organizations, projects, loading } = useAppData()
  // ... component logic
}
```

### Using Individual Hooks (Advanced)

```tsx
// For components that only need specific functionality
import { useOrganizations } from '@/context/hooks'

function OrganizationSelector() {
  const { organizations, loading } = useOrganizations({
    data,
    setData,
    setLoading,
    setError
  })
  // ... component logic
}
```

## Cache Configuration

Cache durations are configured in `utils/cacheUtils.ts`:

```typescript
export const CACHE_DURATIONS = {
  LOCALES: 24 * 60 * 60 * 1000,        // 24 hours
  ORGANIZATIONS: 24 * 60 * 60 * 1000,   // 24 hours  
  PROJECTS: 60 * 60 * 1000,             // 1 hour
  PROJECT_DETAILS: 30 * 60 * 1000,     // 30 minutes
  ASSIGNMENTS: 30 * 60 * 1000,          // 30 minutes
}
```

## Migration Status

✅ **Migration Complete** (December 2024)
   - Original monolithic context has been successfully refactored
   - All components updated to use the new modular architecture
   - Old context file removed and refactored version renamed to standard name

## Benefits

- **Performance**: Reduced re-renders, better caching, request deduplication
- **Maintainability**: Smaller, focused files that are easier to understand and modify
- **Scalability**: Easy to add new domains or modify existing ones
- **Debugging**: Better logging and error tracking
- **Testing**: Easier to unit test individual hooks
- **Code Quality**: Better separation of concerns and single responsibility principle

## Testing

Each hook can be tested independently:

```typescript
import { renderHook } from '@testing-library/react'
import { useOrganizations } from '@/context/hooks/useOrganizations'

test('should fetch organizations on mount', async () => {
  const { result } = renderHook(() => useOrganizations({...}))
  // ... test logic
})
```

This refactored architecture provides a solid foundation for scaling the application while maintaining excellent developer experience and performance. 