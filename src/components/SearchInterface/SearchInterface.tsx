import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Typography,
  Paper,
  InputAdornment,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';
import { useSearchInterface } from './useSearchInterface';
import { ExtractedItem } from '../../types';

interface SearchInterfaceProps {
  items: ExtractedItem[];
  onSearchResults: (results: any[]) => void;
}

export const SearchInterface: React.FC<SearchInterfaceProps> = ({
  items,
  onSearchResults
}) => {
  const {
    searchQuery,
    selectedLevel,
    sortBy,
    levelCounts,
    searchResults,
    isSearching,
    isInitializing,
    searchTime,
    error,
    handleSearchChange,
    handleLevelChange,
    handleSortChange
  } = useSearchInterface(items, onSearchResults);

  return (
    <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Search Items
        {isInitializing && (
          <Chip
            icon={<CircularProgress size={16} />}
            label="Initializing search..."
            color="info"
            size="small"
            sx={{ ml: 2 }}
          />
        )}
      </Typography>

      <Stack spacing={3}>
        {/* Search Input */}
        <TextField
          fullWidth
          placeholder="Search by description, item code, or details (e.g., 'FLG')"
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={isInitializing}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                {isSearching ? (
                  <CircularProgress size={20} />
                ) : (
                  <SearchIcon />
                )}
              </InputAdornment>
            )
          }}
          variant="outlined"
        />

        {/* Error Display */}
        {error && (
          <Alert severity="error" variant="outlined">
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Level Filter</InputLabel>
            <Select
              value={selectedLevel}
              label="Level Filter"
              onChange={handleLevelChange}
              disabled={isInitializing}
            >
              <MenuItem value={0}>
                All Levels ({items.length})
              </MenuItem>
              {[1, 2, 3, 4, 5].map(level => {
                const count = levelCounts[level] || 0;
                return count > 0 ? (
                  <MenuItem key={level} value={level}>
                    Level {level} ({count})
                  </MenuItem>
                ) : null;
              })}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={handleSortChange}
              disabled={isInitializing}
            >
              <MenuItem value="relevance">Relevance</MenuItem>
              <MenuItem value="level">Level</MenuItem>
              <MenuItem value="code">Item Code</MenuItem>
            </Select>
          </FormControl>

          {searchResults.length > 0 && (
            <Chip
              icon={<FilterIcon />}
              label={`${searchResults.length} results`}
              color="primary"
              variant="outlined"
            />
          )}

          {searchTime > 0 && (
            <Chip
              icon={<SpeedIcon />}
              label={`${searchTime.toFixed(1)}ms`}
              color="success"
              variant="outlined"
              size="small"
            />
          )}
        </Stack>

        {/* Search Stats */}
        {searchQuery && !isSearching && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {searchResults.length > 0 
                ? `Found ${searchResults.length} matching items${searchTime > 0 ? ` in ${searchTime.toFixed(1)}ms` : ''}`
                : 'No results found. Try adjusting your search terms.'
              }
            </Typography>
          </Box>
        )}

        {/* Loading indicator for long searches */}
        {isSearching && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={16} />
            <Typography variant="caption" color="text.secondary">
              Searching through {items.length} items...
            </Typography>
          </Box>
        )}
      </Stack>
    </Paper>
  );
};