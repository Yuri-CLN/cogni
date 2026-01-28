export { ClientBidsDashboard } from './ClientBidsDashboard';
export { ClientProjectsDashboard } from './ClientProjectsDashboard';

// Export hooks
export { useBidsDashboard } from './hooks/useBidsDashboard';
export type {
  StatusDistributionItem,
  BidsMetrics,
  UseBidsDashboardReturn,
} from './hooks/useBidsDashboard';
export { useProjectsDashboard } from './hooks/useProjectsDashboard';
export type { ProjectsMetrics, UseProjectsDashboardReturn } from './hooks/useProjectsDashboard';

// Export components
export { BidsHeader, BidsMetricsDisplay } from './components/BidsHeader';
export { BidsStatusDistribution } from './components/BidsStatusDistribution';
export { RecentBidsList } from './components/RecentBidsList';
export { ProjectsHeader, ProjectsMetricsDisplay } from './components/ProjectsHeader';
export { ProjectsStatusDistribution } from './components/ProjectsStatusDistribution';
export { RecentProjectsList } from './components/RecentProjectsList';
