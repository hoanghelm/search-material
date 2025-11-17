import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  Typography,
  Box,
  CircularProgress,
  InputAdornment,
  Chip
} from '@mui/material';
import {
  Search as SearchIcon,
  KeyboardArrowDown as ArrowDownIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { ExtractedItem, SearchResult } from '../../types';
import { useVirtualizedDropdown } from '../../hooks/useVirtualizedDropdown';

interface VirtualizedAutocompleteProps {
  items: ExtractedItem[];
  level: number;
  selectedItem: ExtractedItem | null;
  placeholder: string;
  label: string;
  disabled?: boolean;
  onSelect: (item: ExtractedItem | null) => void;
  onSearchChange?: (query: string) => void;
}

export const VirtualizedAutocomplete: React.FC<VirtualizedAutocompleteProps> = ({
  items,
  level,
  selectedItem,
  placeholder,
  label,
  disabled = false,
  onSelect,
  onSearchChange
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    visibleItems,
    totalCount,
    hasMore,
    isLoading,
    isInitializing,
    searchQuery,
    searchTime,
    error,
    loadMore,
    handleSearch,
    initialize,
    reset
  } = useVirtualizedDropdown(items, level, 50, 300);

  useEffect(() => {
    if (items.length > 0) {
      initialize();
    } else {
      reset();
    }
  }, [items, initialize, reset]);

  useEffect(() => {
    if (selectedItem) {
      setInputValue(selectedItem.description);
    } else {
      setInputValue('');
    }
  }, [selectedItem]);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;

    if (isNearBottom && hasMore && !isLoading) {
      loadMore();
    }
  }, [hasMore, isLoading, loadMore]);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    
    setInputValue(value);
    onSearchChange?.(value);
    
    handleSearch(value);

    if (!isOpen && value.trim()) {
      setIsOpen(true);
    }
  }, [handleSearch, onSearchChange, isOpen]);

  const handleItemSelect = useCallback((searchResult: SearchResult) => {
    onSelect(searchResult.item);
    setInputValue(searchResult.item.description);
    setIsOpen(false);
    inputRef.current?.blur();
  }, [onSelect]);

  const handleFocus = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
    }
  }, [disabled]);

  const handleBlur = useCallback(() => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  }, []);

  const handleClear = useCallback(() => {
    setInputValue('');
    handleSearch('');
    onSelect(null);
    onSearchChange?.('');
    setIsOpen(false);
  }, [handleSearch, onSelect, onSearchChange]);

  const renderItem = useCallback((searchResult: SearchResult, index: number) => {
    const { item, score, matchType } = searchResult;
    const isSelected = selectedItem?.id === item.id;
    
    const matchPercentage = Math.round((1 - score) * 100);
    
    return (
      <ListItem
        key={`${item.id}-${index}`}
        component="div"
        onClick={() => handleItemSelect(searchResult)}
        sx={{
          py: 2,
          px: 2,
          cursor: 'pointer',
          bgcolor: isSelected ? 'primary.light' : 'transparent',
          '&:hover': {
            bgcolor: isSelected ? 'primary.main' : 'action.hover'
          },
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box sx={{ width: '100%' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Typography variant="subtitle2" fontWeight="medium" sx={{ flex: 1 }}>
              {item.description}
            </Typography>
            {isSelected && (
              <CheckIcon color="primary" sx={{ fontSize: 20, ml: 1 }} />
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            <Chip
              label={item.itemCode}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
            <Chip
              label={`Level ${item.level}`}
              size="small"
              color="secondary"
              sx={{ fontSize: '0.7rem' }}
            />
            {searchQuery && (
              <Chip
                label={`${matchPercentage}% match`}
                size="small"
                color="success"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            )}
          </Box>

          {item.descriptionDetails && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.8rem' }}>
              {item.descriptionDetails}
            </Typography>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Matched in: <strong>{matchType}</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Sheet: {item.sheetName}
            </Typography>
          </Box>
        </Box>
      </ListItem>
    );
  }, [selectedItem, handleItemSelect, searchQuery]);

  return (
    <Box sx={{ position: 'relative' }}>
      <TextField
        ref={inputRef}
        fullWidth
        label={label}
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        variant="outlined"
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              {isLoading ? (
                <CircularProgress size={16} />
              ) : (
                <SearchIcon color={disabled ? 'disabled' : 'action'} />
              )}
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {inputValue && (
                <Chip
                  label="Clear"
                  size="small"
                  variant="outlined"
                  onDelete={handleClear}
                  sx={{ height: 20, mr: 0.5 }}
                />
              )}
              <ArrowDownIcon 
                color={disabled ? 'disabled' : 'action'}
                sx={{ 
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s'
                }}
              />
            </InputAdornment>
          )
        }}
      />

      {isOpen && !disabled && !isInitializing && (
        <Paper
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            mt: 1,
            zIndex: 1300,
            maxHeight: 400,
            overflow: 'hidden'
          }}
        >
          <Box sx={{ p: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
            <Typography variant="caption" color="text.secondary">
              {isLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={12} />
                  <span>Searching level {level} items...</span>
                </Box>
              ) : error ? (
                <span style={{ color: 'red' }}>Search error: {error}</span>
              ) : searchQuery ? (
                <Box>
                  <div>{totalCount} items found for "{searchQuery}" in level {level}</div>
                  {searchTime > 0 && (
                    <div style={{ fontSize: '0.7rem', marginTop: '2px', color: '#666' }}>
                      Search completed in {searchTime.toFixed(1)}ms
                    </div>
                  )}
                </Box>
              ) : (
                <Box>
                  <div>{totalCount} level {level} items available</div>
                </Box>
              )}
            </Typography>
          </Box>

          <Box
            ref={listRef}
            sx={{ maxHeight: 320, overflow: 'auto' }}
            onScroll={handleScroll}
          >
            {visibleItems.length > 0 ? (
              <Box sx={{ py: 0 }}>
                {visibleItems.map((searchResult, index) => {
                  return renderItem(searchResult, index);
                })}
                
                {isLoading && (
                  <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
                    <CircularProgress size={20} />
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      Searching...
                    </Typography>
                  </Box>
                )}

                {hasMore && !isLoading && (
                  <Box 
                    sx={{ 
                      p: 2, 
                      textAlign: 'center',
                      bgcolor: 'action.hover',
                      cursor: 'pointer',
                      borderTop: '1px solid',
                      borderColor: 'divider',
                      '&:hover': {
                        bgcolor: 'action.selected'
                      }
                    }}
                    onClick={loadMore}
                  >
                    <Typography variant="caption" color="primary">
                      Load more items...
                    </Typography>
                  </Box>
                )}
              </Box>
            ) : (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <CircularProgress size={16} />
                      <span>Searching...</span>
                    </Box>
                  ) : error ? (
                    `Search error: ${error}`
                  ) : searchQuery ? (
                    <Box>
                      <div>No items found for "{searchQuery}" in level {level}</div>
                    </Box>
                  ) : (
                    <Box>
                      <div>No level {level} items available</div>
                    </Box>
                  )}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  );
};