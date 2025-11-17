import { useState, useEffect, useCallback, useRef } from 'react';
import { ExtractedItem, SearchResult } from '../types';

export const useWebWorkerSearch = (items: ExtractedItem[]) => {
  const [isSearching, setIsSearching] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchTime, setSearchTime] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!workerRef.current && items.length > 0) {
      setIsInitializing(true);

      try {
        const isExtension =
          typeof window !== 'undefined' &&
          'chrome' in window &&
          (window as any).chrome?.runtime?.getURL;
        workerRef.current = new Worker('./searchWorker.js');

        workerRef.current.onmessage = (e) => {
          const { type, results, searchTime: time, error: workerError } = e.data;

          switch (type) {
            case 'INIT_COMPLETE':
              setIsInitializing(false);
              setError(null);
              break;

            case 'SEARCH_COMPLETE':
              setSearchResults(results || []);
              setSearchTime(time || 0);
              setIsSearching(false);
              setError(null);
              break;

            case 'SEARCH_ERROR':
            case 'UNKNOWN_COMMAND':
              setError(workerError || 'Search failed');
              setIsSearching(false);
              break;
          }
        };

        workerRef.current.onerror = (error) => {
          console.error('Web Worker error:', error);
          setError('Search worker failed to load');
          setIsInitializing(false);
          setIsSearching(false);
        };

        workerRef.current.postMessage({
          type: 'INIT_FUSE',
          data: { items }
        });

      } catch (err) {
        console.error('Failed to create Web Worker:', err);
        setError('Web Worker not supported');
        setIsInitializing(false);
      }
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [items]);

  const performSearch = useCallback((query: string, limit: number = 100) => {
    if (!workerRef.current) {
      setError('Search worker not available');
      return;
    }

    if (query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setIsSearching(true);
    setError(null);

    searchTimeoutRef.current = setTimeout(() => {
      workerRef.current?.postMessage({
        type: 'SEARCH',
        data: {
          query,
          limit,
          allItems: items
        }
      });
    }, 300);
  }, [items]);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setIsSearching(false);
    setError(null);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  }, []);

  return {
    searchResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    performSearch,
    clearSearch
  };
};