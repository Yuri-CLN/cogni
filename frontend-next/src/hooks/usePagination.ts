'use client';

import { useMemo, useState } from 'react';

export interface PaginationConfig {
  pageSize: number;
  initialPage?: number;
}

export interface PaginationResult<T> {
  // Current data for display
  currentData: T[];
  // Pagination information
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  // Control methods
  setPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPageSize: (size: number) => void;
  // State information
  hasNextPage: boolean;
  hasPrevPage: boolean;
  startIndex: number;
  endIndex: number;
}

export function usePagination<T>(data: T[], config: PaginationConfig): PaginationResult<T> {
  const { pageSize: initialPageSize, initialPage = 1 } = config;

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / pageSize);

  // Calculate current data for display
  const currentData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return data.slice(startIndex, endIndex);
  }, [data, currentPage, pageSize]);

  // Calculate indexes
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalItems);

  // Check navigation possibility
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  // Control methods
  const setPage = (page: number) => {
    const validPage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(validPage);
  };

  const nextPage = () => {
    if (hasNextPage) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const prevPage = () => {
    if (hasPrevPage) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleSetPageSize = (size: number) => {
    setPageSize(size);
    // Recalculate current page to stay approximately in the same place
    const currentStartIndex = (currentPage - 1) * pageSize;
    const newPage = Math.floor(currentStartIndex / size) + 1;
    setCurrentPage(newPage);
  };

  return {
    currentData,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    setPage,
    nextPage,
    prevPage,
    setPageSize: handleSetPageSize,
    hasNextPage,
    hasPrevPage,
    startIndex,
    endIndex,
  };
}
