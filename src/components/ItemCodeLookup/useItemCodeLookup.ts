import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useSnackbar } from 'notistack';
import { SelectChangeEvent } from '@mui/material';
import { useItemManagement } from '../../hooks/useItemManagement';
import { useWebWorkerSearch } from '../../hooks/useWebWorkerSearch';
import { ExtractedItem, SearchResult } from '../../types';

export const useItemCodeLookup = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchTime, setSearchTime] = useState(0);
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { items } = useItemManagement();
  const { enqueueSnackbar } = useSnackbar();

  const {
    searchResults: workerResults,
    isSearching,
    performSearch,
    clearSearch
  } = useWebWorkerSearch(items);

  const totalPages = Math.ceil(searchResults.length / itemsPerPage);

  const paginatedResults = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return searchResults.slice(startIndex, endIndex);
  }, [searchResults, page, itemsPerPage]);

  const findDirectMatches = useCallback((query: string, allItems: ExtractedItem[]): SearchResult[] => {
    const results: SearchResult[] = [];
    const queryUpper = query.toUpperCase().trim();
    const queryLower = query.toLowerCase().trim();

    allItems.forEach(item => {
      const itemCodeUpper = item.itemCode.toUpperCase();
      const descriptionLower = item.description.toLowerCase();
      const itemCodeLower = item.itemCode.toLowerCase();

      let score = 1.0;
      let matchType: 'itemCode' | 'description' | 'details' = 'description';
      let shouldInclude = false;

      if (itemCodeUpper === queryUpper) {
        score = 0.0;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (itemCodeLower === queryLower) {
        score = 0.0;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (descriptionLower === queryLower) {
        score = 0.01;
        matchType = 'description';
        shouldInclude = true;
      } else if (itemCodeUpper.startsWith(queryUpper)) {
        score = 0.05;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (itemCodeLower.startsWith(queryLower)) {
        score = 0.05;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (descriptionLower.startsWith(queryLower)) {
        score = 0.1;
        matchType = 'description';
        shouldInclude = true;
      } else if (itemCodeUpper.includes(queryUpper)) {
        score = 0.15;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (itemCodeLower.includes(queryLower)) {
        score = 0.15;
        matchType = 'itemCode';
        shouldInclude = true;
      } else if (descriptionLower.includes(queryLower)) {
        score = 0.2;
        matchType = 'description';
        shouldInclude = true;
      }

      if (shouldInclude) {
        const hierarchy = buildHierarchyForCombination([item], allItems);

        results.push({
          item,
          score,
          matchType,
          hierarchy: hierarchy.map(h => h.sheetName),
          fullHierarchy: hierarchy,
          matchedCombination: [item],
          combinedCode: undefined,
          isPartialMatch: itemCodeUpper !== queryUpper && descriptionLower !== queryLower
        });
      }
    });

    return results;
  }, []);

  const findConcatenatedMatches = useCallback((query: string, allItems: ExtractedItem[]): SearchResult[] => {
    const results: SearchResult[] = [];
    const queryUpper = query.toUpperCase().trim();

    const itemsByLevel: Record<number, ExtractedItem[]> = {};
    allItems.forEach(item => {
      if (!itemsByLevel[item.level]) {
        itemsByLevel[item.level] = [];
      }
      itemsByLevel[item.level].push(item);
    });

    for (let startLevel = 1; startLevel <= 5; startLevel++) {
      if (!itemsByLevel[startLevel]) continue;

      for (const startItem of itemsByLevel[startLevel]) {
        let currentCode = startItem.itemCode.toUpperCase();
        let matchedItems = [startItem];

        if (queryUpper.startsWith(currentCode) || currentCode.includes(queryUpper) || queryUpper.includes(currentCode)) {
          let remainingQuery = queryUpper.startsWith(currentCode) ? queryUpper.substring(currentCode.length) : '';
          let currentLevel = startLevel + 1;

          while (remainingQuery && currentLevel <= 5 && itemsByLevel[currentLevel]) {
            let foundMatch = false;

            for (const nextItem of itemsByLevel[currentLevel]) {
              const nextCode = nextItem.itemCode.toUpperCase();

              if (remainingQuery.startsWith(nextCode) || remainingQuery.includes(nextCode)) {
                currentCode += nextCode;
                matchedItems.push(nextItem);
                remainingQuery = remainingQuery.startsWith(nextCode)
                  ? remainingQuery.substring(nextCode.length)
                  : '';
                foundMatch = true;
                break;
              }
            }

            if (!foundMatch) break;
            currentLevel++;
          }

          const matchedLength = currentCode.length;
          const queryLength = queryUpper.length;
          const completionRatio = matchedLength / queryLength;

          if (matchedLength > 0 && (queryUpper === currentCode || queryUpper.includes(currentCode) || currentCode.includes(queryUpper) || completionRatio > 0.2)) {
            const score = queryUpper === currentCode ? 0.0 : (remainingQuery.length === 0 ? 0.05 : Math.max(0.1, 1 - completionRatio));
            const hierarchy = buildHierarchyForCombination(matchedItems, allItems);

            results.push({
              item: startItem,
              score,
              matchType: 'itemCode' as const,
              hierarchy: hierarchy.map(h => h.sheetName),
              fullHierarchy: hierarchy,
              matchedCombination: matchedItems,
              combinedCode: currentCode,
              isPartialMatch: remainingQuery.length > 0
            });
          }
        }
      }
    }

    return results;
  }, []);

  const buildHierarchyForCombination = useCallback((matchedItems: ExtractedItem[], allItems: ExtractedItem[]): ExtractedItem[] => {
    const hierarchy: ExtractedItem[] = [];

    const sortedMatched = [...matchedItems].sort((a, b) => a.level - b.level);
    hierarchy.push(...sortedMatched);

    for (let level = 1; level <= 5; level++) {
      const hasLevel = hierarchy.find(h => h.level === level);
      if (!hasLevel) {
        const levelItem = allItems.find(i => i.level === level);
        if (levelItem) {
          const insertIndex = hierarchy.findIndex(h => h.level > level);
          if (insertIndex === -1) {
            hierarchy.push(levelItem);
          } else {
            hierarchy.splice(insertIndex, 0, levelItem);
          }
        }
      }
    }

    return hierarchy.sort((a, b) => a.level - b.level);
  }, []);

  const processSearchResults = useCallback((results: SearchResult[]): SearchResult[] => {
    const regularResults = results.map(result => {
      const hierarchy = buildHierarchyForCombination([result.item], items);
      return {
        ...result,
        hierarchy: hierarchy.map(h => h.sheetName),
        fullHierarchy: hierarchy
      };
    });

    return regularResults;
  }, [items, buildHierarchyForCombination]);

  useEffect(() => {
    if (workerResults.length > 0 || searchQuery) {
      const startTime = performance.now();

      const directMatches = findDirectMatches(searchQuery, items);
      const concatenatedResults = findConcatenatedMatches(searchQuery, items);
      const processedWorkerResults = processSearchResults(workerResults);

      const allResults = [...directMatches, ...concatenatedResults, ...processedWorkerResults];

      const uniqueResults = Array.from(
        new Map(allResults.map(r => [
          `${r.item.id}-${r.combinedCode || r.item.itemCode}`,
          r
        ])).values()
      ).sort((a, b) => {
        if (a.score !== b.score) {
          return a.score - b.score;
        }

        if (a.matchType === 'itemCode' && b.matchType !== 'itemCode') {
          return -1;
        }
        if (b.matchType === 'itemCode' && a.matchType !== 'itemCode') {
          return 1;
        }

        return (b.matchedCombination?.length || 0) - (a.matchedCombination?.length || 0);
      });

      const endTime = performance.now();

      setSearchResults(uniqueResults);
      setSearchTime(endTime - startTime);
      setPage(1);
    } else if (!searchQuery) {
      setSearchResults([]);
      setSearchTime(0);
      setPage(1);
    }
  }, [workerResults, processSearchResults, findConcatenatedMatches, findDirectMatches, searchQuery, items]);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    if (!query.trim()) {
      clearSearch();
      setSearchResults([]);
      setSearchTime(0);
      setPage(1);
      return;
    }

    debounceTimeoutRef.current = setTimeout(() => {
      if (query.length >= 1) {
        performSearch(query, 500);
      }
    }, 300);
  }, [performSearch, clearSearch]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    clearSearch();
    setSearchResults([]);
    setSearchTime(0);
    setPage(1);
  }, [clearSearch]);

  const handlePageChange = useCallback((event: React.ChangeEvent<unknown>, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleItemsPerPageChange = useCallback((event: SelectChangeEvent<number>) => {
    setItemsPerPage(Number(event.target.value));
    setPage(1);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    searchQuery,
    isSearching,
    searchResults,
    searchTime,
    paginatedResults,
    page,
    totalPages,
    itemsPerPage,
    handleInputChange,
    handleClearSearch,
    handlePageChange,
    handleItemsPerPageChange
  };
};