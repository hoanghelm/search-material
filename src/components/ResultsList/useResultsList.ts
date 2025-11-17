import React, { useState, useMemo, useCallback } from 'react';
import { SelectChangeEvent } from '@mui/material';
import { SearchResult } from '../../types';

export const useResultsList = (results: SearchResult[]) => {
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const totalPages = Math.ceil(results.length / itemsPerPage);

  const paginatedResults = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return results.slice(startIndex, endIndex);
  }, [results, page, itemsPerPage]);

  const handlePageChange = useCallback((event: React.ChangeEvent<unknown>, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleItemsPerPageChange = useCallback((event: SelectChangeEvent<number>) => {
    setItemsPerPage(Number(event.target.value));
    setPage(1);
  }, []);

  React.useEffect(() => {
    setPage(1);
  }, [results.length]);

  return {
    paginatedResults,
    page,
    totalPages,
    itemsPerPage,
    handlePageChange,
    handleItemsPerPageChange
  };
};