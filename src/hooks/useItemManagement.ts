import { useState, useCallback, useMemo } from 'react';
import { ExtractedItem } from '../types';
import { StorageService } from '../services/StorageService';

export const useItemManagement = () => {
  const [items, setItems] = useState<ExtractedItem[]>(() => StorageService.getItems());
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const loadItems = useCallback(() => {
    const loadedItems = StorageService.getItems();
    setItems(loadedItems);
    return loadedItems;
  }, []);

  const getItemByCode = useCallback((itemCode: string): ExtractedItem | null => {
    return items.find(item => item.itemCode === itemCode) || null;
  }, [items]);

  const getRelatedItems = useCallback((item: ExtractedItem): ExtractedItem[] => {
    return items.filter(i => 
      i.parentCode === item.itemCode || 
      i.itemCode === item.parentCode ||
      (i.parentCode && item.parentCode && i.parentCode === item.parentCode)
    );
  }, [items]);

  const getHierarchy = useCallback((itemCode: string): ExtractedItem[] => {
    const item = getItemByCode(itemCode);
    if (!item) return [];

    const hierarchy: ExtractedItem[] = [item];
    let current = item;

    while (current.parentCode) {
      const parent = getItemByCode(current.parentCode);
      if (parent) {
        hierarchy.unshift(parent);
        current = parent;
      } else {
        break;
      }
    }

    const addChildren = (parentItem: ExtractedItem) => {
      const children = items.filter(i => i.parentCode === parentItem.itemCode);
      children.forEach(child => {
        if (!hierarchy.find(h => h.itemCode === child.itemCode)) {
          hierarchy.push(child);
          addChildren(child);
        }
      });
    };

    addChildren(item);
    return hierarchy.sort((a, b) => a.level - b.level);
  }, [items, getItemByCode]);

  const levelCounts = useMemo(() => {
    return items.reduce((acc, item) => {
      acc[item.level] = (acc[item.level] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
  }, [items]);

  const toggleItemSelection = useCallback((itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedItems([]);
  }, []);

  return {
    items,
    setItems,
    loadItems,
    getItemByCode,
    getRelatedItems,
    getHierarchy,
    levelCounts,
    selectedItems,
    toggleItemSelection,
    clearSelection
  };
};