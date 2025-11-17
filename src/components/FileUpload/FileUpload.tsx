import React from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  Chip,
  Stack
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Description as FileIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import { useFileUpload } from './useFileUpload';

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
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  return (
    <Box>
      <Paper
        {...getRootProps()}
        elevation={isDragActive ? 8 : 2}
        sx={{
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          border: 2,
          borderStyle: 'dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          transition: 'all 0.2s ease-in-out'
        }}
      >
        <input {...getInputProps()} />
        
        <UploadIcon 
          sx={{ 
            fontSize: 64, 
            color: isDragActive ? 'primary.main' : 'grey.400',
            mb: 2 
          }} 
        />
        
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop your Excel file here' : 'Upload Excel File'}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          Drop an Excel file here, or click to select a file
        </Typography>
        
        <Typography variant="caption" color="text.secondary">
          Supports .xlsx and .xls files up to 10MB
        </Typography>
      </Paper>

      {acceptedFiles.length > 0 && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            Selected Files:
          </Typography>
          <Stack spacing={1}>
            {acceptedFiles.map((file, index) => (
              <Chip
                key={index}
                icon={<FileIcon />}
                label={`${file.name} (${(file.size / 1024).toFixed(1)} KB)`}
                onDelete={() => removeFile(index)}
                color="primary"
                variant="outlined"
              />
            ))}
          </Stack>
          
          <Box mt={2}>
            <Button
              variant="contained"
              onClick={processFiles}
              disabled={isProcessing}
              fullWidth
            >
              {isProcessing ? 'Processing...' : 'Process Excel File'}
            </Button>
          </Box>
        </Box>
      )}

      {rejectedFiles.length > 0 && (
        <Box mt={2}>
          <Typography variant="subtitle2" color="error" gutterBottom>
            Rejected Files:
          </Typography>
          <Stack spacing={1}>
            {rejectedFiles.map((fileRejection, index) => (
              <Chip
                key={index}
                icon={<ErrorIcon />}
                label={`${fileRejection.file.name}: ${fileRejection.errors[0]?.message}`}
                color="error"
                variant="outlined"
              />
            ))}
          </Stack>
        </Box>
      )}

      {isProcessing && (
        <Box mt={2}>
          <LinearProgress variant="determinate" value={progress} />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
            Processing: {Math.round(progress)}%
          </Typography>
        </Box>
      )}
    </Box>
  );
};