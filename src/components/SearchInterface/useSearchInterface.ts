import { useCallback, useEffect } from 'react';
import { SelectChangeEvent } from '@mui/material';
import { useSearch } from '../../hooks/useSearch';
import { ExtractedItem } from '../../types';

export const useSearchInterface = (
  items: ExtractedItem[],
  onSearchResults: (results: any[]) => void
) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedLevel,
    setSelectedLevel,
    sortBy,
    setSortBy,
    searchResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    clearSearch
  } = useSearch(items);

  const levelCounts = items.reduce((acc, item) => {
    acc[item.level] = (acc[item.level] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);
  }, [setSearchQuery]);

  const handleLevelChange = useCallback((event: SelectChangeEvent<number>) => {
    setSelectedLevel(Number(event.target.value));
  }, [setSelectedLevel]);

  const handleSortChange = useCallback((event: SelectChangeEvent<string>) => {
    setSortBy(event.target.value as 'relevance' | 'level' | 'code');
  }, [setSortBy]);

  useEffect(() => {
    onSearchResults(searchResults);
  }, [searchResults, onSearchResults]);

  return {
    searchQuery,
    selectedLevel,
    sortBy,
    levelCounts,
    searchResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    handleSearchChange,
    handleLevelChange,
    handleSortChange,
    clearSearch
  };
};