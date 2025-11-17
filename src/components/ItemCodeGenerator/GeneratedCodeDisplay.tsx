import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  Stack,
  Divider
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  Check as CheckIcon
} from '@mui/icons-material';

interface ItemDetail {
  level: number;
  code: string;
  description: string;
  isSelected: boolean;
}

interface SelectedLevel {
  item: any | null;
  code: string;
  description: string;
}

interface GeneratedCodeDisplayProps {
  generatedCode: string;
  itemDetails: ItemDetail[];
  isComplete: boolean;
  onCopy: () => void;
  selectedLevels: Record<number, SelectedLevel>;
}

const LEVEL_COLORS = {
  1: '#1976d2',
  2: '#388e3c',
  3: '#f57c00',
  4: '#7b1fa2',
  5: '#d32f2f'
};

export const GeneratedCodeDisplay: React.FC<GeneratedCodeDisplayProps> = ({
  generatedCode,
  itemDetails,
  isComplete,
  onCopy,
  selectedLevels
}) => {
  const generateColorCodedDisplay = () => {
    const parts: React.ReactElement[] = [];

    itemDetails.forEach((detail, index) => {
      const color = LEVEL_COLORS[detail.level as keyof typeof LEVEL_COLORS] || '#666';

      parts.push(
        <Typography
          key={`code-${detail.level}`}
          component="span"
          sx={{
            color: color,
            fontFamily: 'monospace',
            fontWeight: detail.isSelected ? 'bold' : 'normal',
            fontSize: '1.5rem',
            textDecoration: detail.isSelected ? 'none' : 'line-through',
            opacity: detail.isSelected ? 1 : 0.5
          }}
        >
          {detail.code}
        </Typography>
      );

      if (index < itemDetails.length - 1) {
        parts.push(
          <Typography
            key={`space-${detail.level}`}
            component="span"
            sx={{
              color: 'text.disabled',
              fontFamily: 'monospace',
              fontSize: '1.5rem',
              mx: 0.5
            }}
          >
            {' - '}
          </Typography>
        );
      }
    });

    return parts;
  };

  const generatePlainCode = () => {
    return itemDetails
      .map(detail => detail.code)
      .join('');
  };

  const handleCopy = async () => {
    const plainCode = generatePlainCode();
    try {
      await navigator.clipboard.writeText(plainCode);
      onCopy();
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Generated Item Code
      </Typography>

      {/* Generated Code with Colors */}
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 3,
          bgcolor: isComplete ? 'success.light' : 'background.paper',
          border: isComplete ? 2 : 1,
          borderColor: isComplete ? 'success.main' : 'divider'
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box sx={{ flex: 1, wordBreak: 'break-all' }}>
            {/* Color-coded display */}
            <Box sx={{ mb: 2 }}>
              {generateColorCodedDisplay()}
            </Box>

            {/* Plain text version (hidden but copyable) */}
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: 'monospace' }}
            >
              Copy format: {generatePlainCode()}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<CopyIcon />}
            onClick={handleCopy}
            sx={{ ml: 2 }}
          >
            Copy
          </Button>
        </Stack>
      </Paper>

      {/* Item Details Breakdown */}
      <Typography variant="subtitle1" gutterBottom>
        Code Breakdown
      </Typography>

      <Stack spacing={1}>
        {itemDetails.map((detail, index) => {
          const color = LEVEL_COLORS[detail.level as keyof typeof LEVEL_COLORS] || '#666';

          return (
            <Box key={detail.level}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Chip
                  label={`Level ${detail.level}`}
                  size="small"
                  sx={{
                    bgcolor: color,
                    color: 'white',
                    fontWeight: 'medium'
                  }}
                  icon={detail.isSelected ? <CheckIcon sx={{ color: 'white !important' }} /> : undefined}
                />

                <Typography
                  variant="body2"
                  fontFamily="monospace"
                  fontWeight="medium"
                  sx={{
                    minWidth: 120,
                    color: color,
                    textDecoration: detail.isSelected ? 'none' : 'line-through',
                    opacity: detail.isSelected ? 1 : 0.6
                  }}
                >
                  {detail.code}
                </Typography>

                <Typography
                  variant="body2"
                  color={detail.isSelected ? 'text.primary' : 'text.secondary'}
                  sx={{ flex: 1 }}
                >
                  {detail.description}
                </Typography>

                {detail.isSelected && selectedLevels[detail.level]?.item?.descriptionDetails && (
                  <Typography variant="caption" color="text.secondary">
                    {selectedLevels[detail.level].item.descriptionDetails}
                  </Typography>
                )}
              </Stack>

              {index < itemDetails.length - 1 && (
                <Divider sx={{ my: 1, ml: 15 }} />
              )}
            </Box>
          );
        })}
      </Stack>

      {/* Completion Status */}
      {isComplete && (
        <Box sx={{ mt: 3, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
          <Typography variant="body2" color="success.dark" align="center">
            ✓ All levels completed! Your item code is ready to copy.
          </Typography>
        </Box>
      )}
    </Box>
  );
};