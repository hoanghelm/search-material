import { useState, useCallback, useMemo } from 'react';
import { ExtractedItem } from '../types';

interface SelectedLevel {
  item: ExtractedItem | null;
  code: string;
  description: string;
}

export const useItemCodeGenerator = (items: ExtractedItem[]) => {
  const [selectedLevels, setSelectedLevels] = useState<Record<number, SelectedLevel>>({});
  const [searchQueries, setSearchQueries] = useState<Record<number, string>>({});

  const maxLevel = useMemo(() => {
    return Math.max(...items.map(item => item.level), 0);
  }, [items]);

  const itemsByLevel = useMemo(() => {
    const grouped: Record<number, ExtractedItem[]> = {};
    items.forEach(item => {
      if (!grouped[item.level]) {
        grouped[item.level] = [];
      }
      grouped[item.level].push(item);
    });
    return grouped;
  }, [items]);

  const getAvailableItemsForLevel = useCallback((level: number): ExtractedItem[] => {
    return itemsByLevel[level] || [];
  }, [itemsByLevel]);

  const getFilteredItemsForLevel = useCallback((level: number): ExtractedItem[] => {
    const availableItems = getAvailableItemsForLevel(level);
    const query = searchQueries[level]?.toLowerCase();

    if (!query) return availableItems;

    return availableItems.filter(item => {
      const desc = item.description.toLowerCase();
      const code = item.itemCode.toLowerCase();
      const details = item.descriptionDetails?.toLowerCase();

      return desc.includes(query) ||
        code.includes(query) ||
        (details && details.includes(query));
    });
  }, [getAvailableItemsForLevel, searchQueries]);

  const handleLevelSelection = useCallback((level: number, item: ExtractedItem | null) => {
    setSelectedLevels(prev => {
      const newSelected = { ...prev };

      if (item) {
        newSelected[level] = {
          item,
          code: item.itemCode,
          description: item.description
        };
      } else {
        delete newSelected[level];
      }

      return newSelected;
    });
  }, []);

  const handleSearchQueryChange = useCallback((level: number, query: string) => {
    setSearchQueries(prev => ({
      ...prev,
      [level]: query
    }));
  }, []);

  const generateFullItemCode = useCallback((): string => {
    const parts: string[] = [];

    for (let level = 1; level <= maxLevel; level++) {
      const selection = selectedLevels[level];
      if (selection?.code) {
        parts.push(selection.code);
      } else {
        parts.push(`ItemCodeLv${level}`);
      }
    }

    return parts.join('');
  }, [selectedLevels, maxLevel]);

  const getSelectedItemDetails = useCallback(() => {
    const details: Array<{
      level: number;
      code: string;
      description: string;
      isSelected: boolean;
    }> = [];

    for (let level = 1; level <= maxLevel; level++) {
      const selection = selectedLevels[level];
      details.push({
        level,
        code: selection?.code || `ItemCodeLv${level}`,
        description: selection?.description || `Select Level ${level}`,
        isSelected: !!selection?.item
      });
    }

    return details;
  }, [selectedLevels, maxLevel]);

  const clearAllSelections = useCallback(() => {
    setSelectedLevels({});
    setSearchQueries({});
  }, []);

  const isGenerationComplete = useMemo(() => {
    for (let level = 1; level <= maxLevel; level++) {
      if (!selectedLevels[level]?.item) {
        return false;
      }
    }
    return maxLevel > 0;
  }, [selectedLevels, maxLevel]);

  const getSelectionStats = useCallback(() => {
    const selectedCount = Object.keys(selectedLevels).length;
    return {
      selectedCount,
      totalCount: maxLevel,
      completionPercentage: maxLevel > 0 ? Math.round((selectedCount / maxLevel) * 100) : 0
    };
  }, [selectedLevels, maxLevel]);

  return {
    maxLevel,
    selectedLevels,
    searchQueries,
    getAvailableItemsForLevel,
    getFilteredItemsForLevel,
    handleLevelSelection,
    handleSearchQueryChange,
    generateFullItemCode,
    getSelectedItemDetails,
    clearAllSelections,
    isGenerationComplete,
    getSelectionStats
  };
};