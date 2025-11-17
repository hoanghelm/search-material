import { ExtractedItem, ExcelConfig } from '../types';
import { STORAGE_KEYS, DEFAULT_CONFIG } from '../utils/constants';

export class StorageService {
  static saveItems(items: ExtractedItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save items to localStorage:', error);
      throw new Error('Storage quota exceeded or unavailable');
    }
  }

  static getItems(): ExtractedItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ITEMS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load items from localStorage:', error);
      return [];
    }
  }

  static saveConfig(config: ExcelConfig): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save config to localStorage:', error);
    }
  }

  static getConfig(): ExcelConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CONFIG);
      return stored ? JSON.parse(stored) : DEFAULT_CONFIG;
    } catch (error) {
      console.error('Failed to load config from localStorage:', error);
      return DEFAULT_CONFIG;
    }
  }

  static clearAll(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  static getStorageSize(): number {
    let total = 0;
    Object.values(STORAGE_KEYS).forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        total += value.length;
      }
    });
    return total;
  }
}