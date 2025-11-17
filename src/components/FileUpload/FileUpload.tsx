import React from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Description as FileIcon,
  Error as ErrorIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useFileUpload } from './useFileUpload';
import styles from './FileUpload.module.scss';

interface FileUploadProps {
  onFileProcessed: (items: any[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed }) => {
  const {
    isDragActive,
    acceptedFiles,
    rejectedFiles,
    isProcessing,
    progress,
    handleDrop,
    processFiles,
    removeFile
  } = useFileUpload(onFileProcessed);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: handleDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024
  });

  return (
    <div className={styles.container}>
      <div
        {...getRootProps()}
        className={`${styles.uploadArea} ${isDragActive ? styles.dragActive : ''}`}
      >
        <input {...getInputProps()} />

        <div className={styles.uploadIcon}>
          <img src="/resources/icons/upload.svg" alt="Upload" />
        </div>

        <div className={styles.title}>
          {isDragActive ? (
            'Drop your files here'
          ) : (
            <>
              Drag and drop your files here or{' '}
              <span className={styles.browseLink}>Browse</span>
            </>
          )}
        </div>

        <div className={styles.subtitle}>
          Support .xlsx and .xls files up to 10MB
        </div>
      </div>

      {acceptedFiles.length > 0 && (
        <div className={styles.uploadedSection}>
          <div className={styles.uploadedLabel}>Uploaded File</div>

          {acceptedFiles.map((file, index) => (
            <div key={index} className={styles.fileChipContainer}>
              <FileIcon className={styles.fileIcon} />
              <div className={styles.fileInfo}>
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>
                  ({(file.size / 1024).toFixed(2)} KB)
                </span>
              </div>
              <button
                className={styles.deleteButton}
                onClick={() => removeFile(index)}
                aria-label="Remove file"
              >
                <CloseIcon />
              </button>
            </div>
          ))}

          <div className={styles.processButtonContainer}>
            <button
              className={styles.processButton}
              onClick={processFiles}
              disabled={isProcessing}
              style={{
                backgroundImage: isProcessing ? 'none' : 'url(/resources/borders/file-upload-process-btn-background.svg)',
                backgroundSize: '100% 100%',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              {isProcessing ? 'Processing...' : 'Process File'}
            </button>
          </div>
        </div>
      )}

      {rejectedFiles.length > 0 && (
        <div className={styles.errorSection}>
          <div className={styles.errorLabel}>Rejected Files:</div>
          {rejectedFiles.map((fileRejection, index) => (
            <div key={index} className={styles.errorChip}>
              <ErrorIcon className={styles.errorIcon} />
              <span>
                {fileRejection.file.name}: {fileRejection.errors[0]?.message}
              </span>
            </div>
          ))}
        </div>
      )}

      {isProcessing && (
        <div className={styles.progressSection}>
          <div className={styles.progressBar}>
            <div
              className={styles.progressBarInner}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={styles.progressText}>
            Processing: {Math.round(progress)}%
          </div>
        </div>
      )}
    </div>
  );
};