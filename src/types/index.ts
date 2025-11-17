export interface ExtractedItem {
  id: string;
  level: number;
  sheetName: string;
  itemCode: string;
  description: string;
  descriptionDetails?: string;
  parentId?: string;
  parentCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  item: ExtractedItem;
  score: number;
  matchType: 'description' | 'itemCode' | 'details';
  hierarchy: string[];
  fullHierarchy?: ExtractedItem[];
  matchedCombination?: ExtractedItem[];
  combinedCode?: string;
  isPartialMatch?: boolean;
}

export interface ExcelConfig {
  sheets: {
    [key: string]: SheetConfig;
  };
  extraction: ExtractionConfig;
}

export interface SheetConfig {
  level: number;
  name: string;
  skipRows: number;
  headerRow: number;
  dataStartRow: number;
  columns: {
    itemCode: number;
    description: number;
    details: number;
  };
  parentColumn?: number;
}

export interface ExtractionConfig {
  startColumn: number;
  endColumn: number;
  maxRows: number;
  skipEmptyRows: boolean;
}

export interface UploadStats {
  totalItems: number;
  levelCounts: Record<number, number>;
  processingTime: number;
}