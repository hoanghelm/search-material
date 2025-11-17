import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { ExtractedItem, SearchResult } from '../types';
import { useWebWorkerSearch } from './useWebWorkerSearch';

interface VirtualizedDropdownState {
  visibleItems: SearchResult[];
  totalCount: number;
  hasMore: boolean;
  searchQuery: string;
  page: number;
}

export const useVirtualizedDropdown = (
  allItems: ExtractedItem[],
  level: number,
  pageSize: number = 50,
  searchDebounceMs: number = 1000
) => {
  const [state, setState] = useState<VirtualizedDropdownState>({
    visibleItems: [],
    totalCount: 0,
    hasMore: false,
    searchQuery: '',
    page: 0
  });

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const levelFilteredItems = useMemo(() => {
    const filtered = allItems.filter(item => item.level === level);
    return filtered;
  }, [allItems, level]);

  const {
    searchResults: workerResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    performSearch,
    clearSearch
  } = useWebWorkerSearch(levelFilteredItems);

  const processedResults = useMemo(() => {
    let results = [...workerResults];
    
    results.sort((a, b) => a.score - b.score);

    return results;
  }, [workerResults]);

  const getPaginatedItems = useCallback((page: number, searchResults: SearchResult[]) => {
    const startIndex = 0;
    const endIndex = (page + 1) * pageSize;
    const items = searchResults.slice(startIndex, endIndex);
    
    return {
      items,
      hasMore: endIndex < searchResults.length,
      totalCount: searchResults.length
    };
  }, [pageSize]);

  useEffect(() => {
    if (!isSearching) {
      const { items, hasMore, totalCount } = getPaginatedItems(0, processedResults);

      setState(prev => ({
        ...prev,
        visibleItems: items,
        page: 0,
        hasMore,
        totalCount
      }));
    }
  }, [processedResults, isSearching, getPaginatedItems]);

  const handleSearch = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!query.trim() || query.length < 2) {
      clearSearch();
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {      
      // Use the SAME search method as SearchInterface
      performSearch(query, 100);
  
    }, searchDebounceMs);
  }, [performSearch, clearSearch, searchDebounceMs, state.searchQuery, isSearching, levelFilteredItems]);

  const loadMore = useCallback(() => {
    if (isSearching || !state.hasMore) {
      return;
    }

    const nextPage = state.page + 1;
    const { items, hasMore, totalCount } = getPaginatedItems(nextPage, processedResults);

    setState(prev => ({
      ...prev,
      visibleItems: items,
      page: nextPage,
      hasMore,
      totalCount
    }));
  }, [state.page, state.hasMore, isSearching, getPaginatedItems, processedResults]);

  const initialize = useCallback(() => {
    const allLevelItems: SearchResult[] = levelFilteredItems.map(item => ({
      item,
      score: 0,
      matchType: 'description' as const,
      hierarchy: [item.sheetName]
    }));

    const { items, hasMore, totalCount } = getPaginatedItems(0, allLevelItems);
    
    setState({
      visibleItems: items,
      page: 0,
      hasMore,
      totalCount,
      searchQuery: ''
    });
    
  }, [levelFilteredItems, level, getPaginatedItems]);

  const reset = useCallback(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    clearSearch();
    setState({
      visibleItems: [],
      totalCount: 0,
      hasMore: false,
      searchQuery: '',
      page: 0
    });
  }, [clearSearch]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return {
    ...state,
    isLoading: isSearching,
    isInitializing,
    searchTime,
    error,
    loadMore,
    handleSearch,
    initialize,
    reset
  };
};