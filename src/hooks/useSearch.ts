import { useState, useCallback, useMemo } from 'react';
import { ExtractedItem } from '../types';
import { useWebWorkerSearch } from './useWebWorkerSearch';

export const useSearch = (items: ExtractedItem[]) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [sortBy, setSortBy] = useState<'relevance' | 'level' | 'code'>('relevance');

  const {
    searchResults: workerResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    performSearch,
    clearSearch
  } = useWebWorkerSearch(items);

  const handleSearchQuery = useCallback((query: string) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      clearSearch();
    } else {
      performSearch(query, 100);
    }
  }, [performSearch, clearSearch]);

  const searchResults = useMemo(() => {
    let results = [...workerResults];
    
    if (selectedLevel > 0) {
      results = results.filter(r => r.item.level === selectedLevel);
    }

    results.sort((a, b) => {
      switch (sortBy) {
        case 'level':
          return a.item.level - b.item.level;
        case 'code':
          return a.item.itemCode.localeCompare(b.item.itemCode);
        case 'relevance':
        default:
          return a.score - b.score;
      }
    });

    return results;
  }, [workerResults, selectedLevel, sortBy]);

  return {
    searchQuery,
    setSearchQuery: handleSearchQuery,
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
  };
};