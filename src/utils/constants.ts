import { ExcelConfig } from '../types';

export const DEFAULT_CONFIG: ExcelConfig = {
  sheets: {
    level1: {
      level: 1,
      name: 'LV1',
      skipRows: 6,           // Skip first 6 rows (0-5)
      headerRow: 6,          // Headers are in row 7 (index 6)
      dataStartRow: 7,       // Data starts from row 8 (index 7)
      columns: { 
        itemCode: 0,         // Column A (MATERIAL NUMBERING)
        description: 1,      // Column B (ABBREVIATION)
        details: 2           // Column C (ABBREVIATION DESCRIPTION)
      }
    },
    level2: {
      level: 2,
      name: 'Level 2',
      skipRows: 4,           // Skip first 4 rows (0-4)
      headerRow: 4,          // Headers are in row 5 (index 4)
      dataStartRow: 5,       // Data starts from row 6 (index 5)
      columns: { 
        itemCode: 0,         // Column A (TYPE)
        description: 1,      // Column B (TYPE DESCRIPTION)
        details: 2           // Column C (DETAIL DESCRIPTION)
      },
      //parentColumn: 3
    },
    level3: {
      level: 3,
      name: 'Level 3',
      skipRows: 4,           // Skip first 4 rows (0-4)
      headerRow: 4,          // Headers are in row 5 (index 4)
      dataStartRow: 5,       // Data starts from row 6 (index 5)
      columns: { 
        itemCode: 1,         // Column B (MATERIAL)
        description: 2,      // Column C (DESCRIPTION)
        details: 3           // Column D (DETAILS DESCRIPTION)
      },
      //parentColumn: 0        // Column A for parent reference if needed
    },
    level4: {
      level: 4,
      name: 'Level 4',
      skipRows: 4,           // Skip first 4 rows (0-4)
      headerRow: 4,          // Headers are in row 5 (index 4)
      dataStartRow: 6,       // Data starts from row 7 (index 6)
      columns: { 
        itemCode: 1,         // Column B (SIZE - F01)
        description: 3,      // Column D (DESCRIPTION)
        details: 4           // Column E (DETAILS if available)
      },
      //parentColumn: 0        // Column A for parent reference
    },
     level5: {
      level: 5,
      name: 'Level 5',
      skipRows: 4,           // Skip first 4 rows (0-4)
      headerRow: 4,          // Headers are in row 5 (index 4)
      dataStartRow: 5,       // Data starts from row 6 (index 5)
      columns: { 
        itemCode: 1,         // Column B (STANDARD)
        description: 2,      // Column C (DESCRIPTION)
        details: 3           // Column D (DETAILS if available)
      },
      //parentColumn: 0        // Column A for parent reference
    }
  },
  extraction: {
    startColumn: 0,
    endColumn: 10,
    maxRows: 10000,
    skipEmptyRows: true
  }
};

export const STORAGE_KEYS = {
  ITEMS: 'excel_extractor_items',
  CONFIG: 'excel_extractor_config',
  SETTINGS: 'excel_extractor_settings'
};

export const THEME_COLORS = {
  primary: '#1976d2',
  secondary: '#dc004e',
  success: '#2e7d32',
  warning: '#ed6c02',
  error: '#d32f2f',
  info: '#0288d1'
};