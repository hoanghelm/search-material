import { useState, useCallback } from 'react';
import { useSnackbar } from 'notistack';
import { ExcelService } from '../services/ExcelService';
import { StorageService } from '../services/StorageService';
import { ExtractedItem, ExcelConfig, UploadStats } from '../types';

export const useExcelProcessor = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<UploadStats | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const processFile = useCallback(async (file: File, config: ExcelConfig): Promise<ExtractedItem[]> => {
    setIsProcessing(true);
    setProgress(0);

    try {
      const startTime = Date.now();

      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const items = await ExcelService.extractFromFile(file, config);

      clearInterval(progressInterval);
      setProgress(95);

      StorageService.saveItems(items);

      const processingTime = Date.now() - startTime;
      const levelCounts = items.reduce((acc, item) => {
        acc[item.level] = (acc[item.level] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);

      const uploadStats: UploadStats = {
        totalItems: items.length,
        levelCounts,
        processingTime
      };

      setStats(uploadStats);
      setProgress(100);

      enqueueSnackbar(
        `Successfully processed ${items.length} items from Excel file`,
        { variant: 'success' }
      );

      return items;
    } catch (error) {
      console.error('Excel processing failed:', error);
      enqueueSnackbar(
        `Failed to process Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { variant: 'error' }
      );
      throw error;
    } finally {
      setIsProcessing(false);
      setTimeout(() => setProgress(0), 1000);
    }
  }, [enqueueSnackbar]);

  return {
    processFile,
    isProcessing,
    progress,
    stats
  };
};