import * as XLSX from 'xlsx';
import { ExtractedItem, ExcelConfig, SheetConfig } from '../types';
import { generateId } from '../utils/helpers';

export class ExcelService {
  static async extractFromFile(file: File, config: ExcelConfig): Promise<ExtractedItem[]> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, {
      type: 'array',
      cellStyles: true,
      cellNF: true
    });
    const extractedItems: ExtractedItem[] = [];

    for (const [levelKey, sheetConfig] of Object.entries(config.sheets)) {
      const sheetName = this.findSheetName(workbook, sheetConfig);

      if (sheetName) {
        const worksheet = workbook.Sheets[sheetName];
        const items = this.extractFromSheet(worksheet, sheetConfig);
        extractedItems.push(...items);
      }
    }

    return this.buildHierarchy(extractedItems);
  }

  private static findSheetName(workbook: XLSX.WorkBook, config: SheetConfig): string | null {
    const sheetNames = workbook.SheetNames;

    if (sheetNames.includes(config.name)) {
      return config.name;
    }

    const levelPattern = new RegExp(`(level|sheet)\\s*${config.level}`, 'i');
    const matchingSheet = sheetNames.find(name => levelPattern.test(name));

    return matchingSheet || sheetNames[config.level - 1] || null;
  }

  private static extractFromSheet(worksheet: XLSX.WorkSheet, config: SheetConfig): ExtractedItem[] {
    const extractedItems: ExtractedItem[] = [];
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:Z1000');

    for (let row = config.dataStartRow; row <= Math.min(range.e.r, 10000); row++) {
      const itemCodeCell = this.getCell(worksheet, row, config.columns.itemCode);
      const descriptionCell = this.getCell(worksheet, row, config.columns.description);
      const detailsCell = this.getCell(worksheet, row, config.columns.details);
      const parentCodeCell = config.parentColumn ? this.getCell(worksheet, row, config.parentColumn) : null;

      if (this.hasStrikethrough(itemCodeCell) || this.hasStrikethrough(descriptionCell)) {
        continue;
      }

      const itemCode = this.getCellValueFromCell(itemCodeCell);
      const description = this.getCellValueFromCell(descriptionCell);
      const details = this.hasStrikethrough(detailsCell) ? '' : this.getCellValueFromCell(detailsCell);
      const parentCode = parentCodeCell ? this.getCellValueFromCell(parentCodeCell) : null;

      if (!itemCode && !description) continue;

      const now = new Date().toISOString();
      const item: ExtractedItem = {
        id: generateId(),
        level: config.level,
        sheetName: config.name,
        itemCode: itemCode || '',
        description: description || '',
        descriptionDetails: details || undefined,
        parentCode: parentCode || undefined,
        createdAt: now,
        updatedAt: now
      };

      extractedItems.push(item);
    }

    return extractedItems;
  }

  private static getCell(worksheet: XLSX.WorkSheet, row: number, col: number): any {
    const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
    return worksheet[cellAddress];
  }

  private static getCellValueFromCell(cell: any): string {
    return cell ? String(cell.v || '') : '';
  }

  private static hasStrikethrough(cell: any): boolean {
    if (!cell || !cell.s) return false;

    if (cell.s.font && cell.s.font.strike) {
      return true;
    }

    return false;
  }

  private static getCellValue(worksheet: XLSX.WorkSheet, row: number, col: number): string {
    const cell = this.getCell(worksheet, row, col);
    return this.getCellValueFromCell(cell);
  }

  private static buildHierarchy(items: ExtractedItem[]): ExtractedItem[] {
    const itemMap = new Map<string, ExtractedItem>();

    items.forEach(item => {
      itemMap.set(item.itemCode, item);
    });

    items.forEach(item => {
      if (item.parentCode && itemMap.has(item.parentCode)) {
        item.parentId = itemMap.get(item.parentCode)!.id;
      }
    });

    return items;
  }
}