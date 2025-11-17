import { useState, useCallback } from 'react';
import { useSnackbar } from 'notistack';
import { useExcelProcessor } from '../../hooks/useExcelProcessor';
import { StorageService } from '../../services/StorageService';

export const useFileUpload = (onFileProcessed: (items: any[]) => void) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [acceptedFiles, setAcceptedFiles] = useState<File[]>([]);
  const [rejectedFiles, setRejectedFiles] = useState<any[]>([]);
  const { processFile, isProcessing, progress } = useExcelProcessor();
  const { enqueueSnackbar } = useSnackbar();

  const handleDrop = useCallback((accepted: File[], rejected: any[]) => {
    setAcceptedFiles(accepted);
    setRejectedFiles(rejected);
    setIsDragActive(false);

    if (rejected.length > 0) {
      enqueueSnackbar('Some files were rejected. Please check file type and size.', {
        variant: 'warning'
      });
    }
  }, [enqueueSnackbar]);

  const processFiles = useCallback(async () => {
    if (acceptedFiles.length === 0) return;

    try {
      const config = StorageService.getConfig();
      const items = await processFile(acceptedFiles[0], config);
      onFileProcessed(items);
      setAcceptedFiles([]);
    } catch (error) {
      console.error('File processing failed:', error);
    }
  }, [acceptedFiles, processFile, onFileProcessed]);

  const removeFile = useCallback((index: number) => {
    setAcceptedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  return {
    isDragActive,
    acceptedFiles,
    rejectedFiles,
    isProcessing,
    progress,
    handleDrop,
    processFiles,
    removeFile
  };
};