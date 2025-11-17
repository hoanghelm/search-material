import { useState, useCallback } from 'react';
import { useItemManagement } from './useItemManagement';
import { ExtractedItem, SearchResult } from '../types';
import { STORAGE_KEYS } from '../utils/constants';

export const useApp = () => {
  const { items, setItems } = useItemManagement();
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedItem, setSelectedItem] = useState<ExtractedItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleFileProcessed = useCallback((processedItems: ExtractedItem[]) => {
    setItems(processedItems);
  }, [setItems]);

  const handleTabChange = useCallback((event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  }, []);

  const handleSearchResults = useCallback((results: SearchResult[]) => {
    setSearchResults(results);
  }, []);

  const handleItemSelect = useCallback((item: ExtractedItem) => {
    setSelectedItem(item);
    setModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalOpen(false);
    setSelectedItem(null);
  }, []);

  const handleClearStorage = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    setItems([]);
    setSearchResults([]);
    setSelectedTab(0);
    setSelectedItem(null);
    setModalOpen(false);
  }, [setItems]);

  return {
    items,
    searchResults,
    selectedTab,
    selectedItem,
    modalOpen,
    handleFileProcessed,
    handleTabChange,
    handleSearchResults,
    handleItemSelect,
    handleModalClose,
    handleClearStorage
  };
};