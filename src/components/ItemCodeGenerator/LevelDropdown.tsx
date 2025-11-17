import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Stack,
  Paper
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Lock as LockIcon
} from '@mui/icons-material';
import { ExtractedItem } from '../../types';
import { VirtualizedAutocomplete } from './VirtualizedAutocomplete';

interface LevelDropdownProps {
  level: number;
  items: ExtractedItem[];
  availableCount: number;
  selectedItem: ExtractedItem | null;
  searchQuery: string;
  disabled: boolean;
  onItemSelect: (item: ExtractedItem | null) => void;
  onSearchChange: (query: string) => void;
}

const getLevelLabel = (level: number): string => {
  switch (level) {
    case 3:
      return 'Material';
    case 4:
      return 'Size';
    default:
      return `Level ${level}`;
  }
};

const getLevelPlaceholder = (level: number, disabled: boolean): string => {
  if (disabled) {
    return `Select ${getLevelLabel(level - 1)} first`;
  }

  switch (level) {
    case 3:
      return 'Search Size descriptions...';
    case 4:
      return 'Search Material descriptions...';
    default:
      return `Search Level ${level} descriptions...`;
  }
};

export const LevelDropdown: React.FC<LevelDropdownProps> = ({
  level,
  items,
  availableCount,
  selectedItem,
  searchQuery,
  disabled,
  onItemSelect,
  onSearchChange
}) => {
  const itemsForThisLevel = items.filter(item => item.level === level);
  const levelLabel = getLevelLabel(level);
  const placeholder = getLevelPlaceholder(level, disabled);

  return (
    <Paper
      elevation={disabled ? 0 : 1}
      sx={{
        p: 2,
        bgcolor: disabled ? 'action.disabled' : 'background.paper',
        opacity: disabled ? 0.6 : 1,
        border: disabled ? '1px dashed' : 'none',
        borderColor: 'divider'
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle1" fontWeight="medium">
            {levelLabel}
            {disabled && <LockIcon sx={{ ml: 1, fontSize: 16, color: 'text.disabled' }} />}
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={`${availableCount} items`}
              size="small"
              color="primary"
              variant="outlined"
            />
            {selectedItem && (
              <Chip
                icon={<CheckIcon />}
                label="Selected"
                size="small"
                color="success"
              />
            )}
          </Stack>
        </Stack>
      </Box>

      <VirtualizedAutocomplete
        items={items}
        level={level}
        selectedItem={selectedItem}
        placeholder={placeholder}
        label={`${levelLabel} Selection`}
        disabled={disabled}
        onSelect={onItemSelect}
        onSearchChange={onSearchChange}
      />

      {selectedItem && (
        <Box sx={{ mt: 2, p: 1, bgcolor: 'success.light', borderRadius: 1, border: 1, borderColor: 'success.main' }}>
          <Typography variant="caption" color="success.dark" fontWeight="medium">
            Selected: {selectedItem.itemCode}
          </Typography>
          <Typography variant="body2" color="success.dark">
            {selectedItem.description}
          </Typography>
          {selectedItem.descriptionDetails && (
            <Typography variant="caption" color="success.dark" display="block">
              {selectedItem.descriptionDetails}
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
};