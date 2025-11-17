import React, { useState } from 'react';
import {
  Box,
  TextField,
  Paper,
  Typography,
  Stack,
  InputAdornment,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Alert,
  Card,
  CardContent,
  Button,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Search as SearchIcon,
  Code as CodeIcon,
  Visibility as ViewIcon,
  TrendingUp as RankingIcon,
  FilterList as FilterIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';
import { useItemCodeLookup } from './useItemCodeLookup';
import { ItemDetailsHierarchyModal } from '../ItemDetailsModal/ItemDetailsHierarchyModal';
import { ExtractedItem } from '../../types';

interface ItemCodeLookupProps {
  onItemFound?: (item: ExtractedItem, searchResult?: any) => void;
}

export const ItemCodeLookup: React.FC<ItemCodeLookupProps> = ({
  onItemFound
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ExtractedItem | null>(null);
  const [selectedResult, setSelectedResult] = useState<any>(null);

  const {
    searchQuery,
    isSearching,
    searchResults,
    searchTime,
    paginatedResults,
    page,
    totalPages,
    itemsPerPage,
    handleInputChange,
    handleClearSearch,
    handlePageChange,
    handleItemsPerPageChange
  } = useItemCodeLookup();

  const handleItemSelect = (item: ExtractedItem, result?: any) => {
    setSelectedItem(item);
    setSelectedResult(result);
    setModalOpen(true);

    if (onItemFound) {
      onItemFound(item, result);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedItem(null);
    setSelectedResult(null);
  };

  return (
    <Box>
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Find by Item Code
        </Typography>

        <Typography variant="body2" color="text.secondary" paragraph>
          Enter any part of an item code to search across all levels. Results are ranked by relevance.
        </Typography>

        <TextField
          fullWidth
          placeholder="Type item code (e.g., 'FLG', '111', 'ABC')..."
          value={searchQuery}
          onChange={handleInputChange}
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
          sx={{ mb: 2 }}
        />

        {searchQuery && !isSearching && searchResults.length > 0 && (
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Found {searchResults.length} matching items
              {searchTime > 0 && ` in ${searchTime.toFixed(1)}ms`}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                icon={<FilterIcon />}
                label={`${searchResults.length} results`}
                color="primary"
                variant="outlined"
                size="small"
              />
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
          </Stack>
        )}

        {searchQuery && !isSearching && searchResults.length === 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            No items found matching "{searchQuery}". Try a different search term.
          </Alert>
        )}
      </Paper>

      {searchResults.length > 0 && (
        <Paper elevation={1}>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="row" alignItems="center" spacing={1}>
                <RankingIcon color="primary" />
                <Typography variant="h6">
                  Search Results ({searchResults.length})
                </Typography>
              </Stack>

              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Items per page</InputLabel>
                <Select
                  value={itemsPerPage}
                  label="Items per page"
                  onChange={handleItemsPerPageChange}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <List sx={{ p: 0 }}>
            {paginatedResults.map((result, index) => {
              const { item, score, matchType, fullHierarchy, combinedCode, matchedCombination, isPartialMatch } = result;
              const matchPercentage = Math.round((1 - score) * 100);

              return (
                <Box key={item.id}>
                  <ListItem sx={{ py: 2, px: 3 }}>
                    <ListItemText
                      primary={
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" gutterBottom>
                              {combinedCode ? (
                                <Box>
                                  <Typography component="span" variant="h6">
                                    Combined Code Match:
                                  </Typography>
                                  <Typography
                                    component="span"
                                    variant="h6"
                                    sx={{
                                      fontFamily: 'monospace',
                                      color: 'primary.main',
                                      fontWeight: 'bold',
                                      ml: 1
                                    }}
                                  >
                                    {combinedCode}
                                  </Typography>
                                  {isPartialMatch && (
                                    <Chip
                                      label="Partial Match"
                                      size="small"
                                      color="warning"
                                      sx={{ ml: 1 }}
                                    />
                                  )}
                                </Box>
                              ) : (
                                item.description
                              )}
                            </Typography>

                            <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
                              {combinedCode ? (
                                <Chip
                                  icon={<CodeIcon />}
                                  label={`Combined: ${combinedCode}`}
                                  color="primary"
                                  size="small"
                                />
                              ) : (
                                <Chip
                                  icon={<CodeIcon />}
                                  label={item.itemCode}
                                  color="primary"
                                  variant="outlined"
                                  size="small"
                                />
                              )}
                              {!combinedCode && (
                                <Chip
                                  label={`Level ${item.level}`}
                                  color="secondary"
                                  size="small"
                                />
                              )}
                              <Chip
                                label={`${matchPercentage}% match`}
                                color="success"
                                variant="outlined"
                                size="small"
                              />
                              <Chip
                                label={`Matched in: ${matchType}`}
                                color="info"
                                variant="outlined"
                                size="small"
                              />
                              {matchedCombination && matchedCombination.length > 1 && (
                                <Chip
                                  label={`${matchedCombination.length} levels matched`}
                                  color="success"
                                  size="small"
                                />
                              )}
                            </Stack>

                            {combinedCode && matchedCombination && (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                  Matched Components:
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap">
                                  {matchedCombination.map((matchedItem, idx) => (
                                    <Chip
                                      key={matchedItem.id}
                                      label={`L${matchedItem.level}: ${matchedItem.itemCode} (${matchedItem.description})`}
                                      size="small"
                                      variant="outlined"
                                      color="primary"
                                    />
                                  ))}
                                </Stack>
                              </Box>
                            )}

                            {!combinedCode && item.descriptionDetails && (
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                {item.descriptionDetails}
                              </Typography>
                            )}

                            <Card variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                              <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                                <Typography variant="subtitle2" gutterBottom>
                                  {combinedCode ? 'Complete Item Code Structure:' : 'Suggested Item Code Structure:'}
                                </Typography>
                                <Stack spacing={1}>
                                  {[1, 2, 3, 4, 5].map(level => {
                                    const hierarchyItem = fullHierarchy?.find(h => h.level === level);
                                    const isMatchedLevel = matchedCombination?.some(m => m.level === level);
                                    const isCurrentLevel = !combinedCode && item.level === level;
                                    const isFilledLevel = !!hierarchyItem;

                                    return (
                                      <Stack
                                        key={level}
                                        direction="row"
                                        alignItems="center"
                                        spacing={2}
                                      >
                                        <Chip
                                          label={`L${level}`}
                                          size="small"
                                          color={
                                            isMatchedLevel ? 'success' :
                                              isCurrentLevel ? 'primary' :
                                                isFilledLevel ? 'info' : 'default'
                                          }
                                          variant={isFilledLevel ? 'filled' : 'outlined'}
                                        />

                                        <Typography
                                          variant="body2"
                                          fontFamily="monospace"
                                          sx={{
                                            minWidth: 80,
                                            fontWeight: isMatchedLevel || isCurrentLevel ? 'bold' : 'normal',
                                            color: isMatchedLevel ? 'success.main' : 'inherit'
                                          }}
                                        >
                                          {isFilledLevel && hierarchyItem
                                            ? hierarchyItem.itemCode
                                            : `[L${level}]`
                                          }
                                        </Typography>

                                        <Typography
                                          variant="body2"
                                          color={isFilledLevel ? 'text.primary' : 'text.secondary'}
                                          sx={{
                                            flex: 1,
                                            fontStyle: isFilledLevel ? 'normal' : 'italic',
                                            fontWeight: isMatchedLevel ? 'medium' : 'normal'
                                          }}
                                        >
                                          {isFilledLevel && hierarchyItem
                                            ? hierarchyItem.description
                                            : `Select Level ${level} item`
                                          }
                                        </Typography>
                                      </Stack>
                                    );
                                  })}
                                </Stack>
                              </CardContent>
                            </Card>
                          </Box>

                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<ViewIcon />}
                            onClick={() => handleItemSelect(item, result)}
                            sx={{ ml: 2, flexShrink: 0 }}
                          >
                            View Details
                          </Button>
                        </Stack>
                      }
                    />
                  </ListItem>
                  {index < paginatedResults.length - 1 && <Divider />}
                </Box>
              );
            })}
          </List>

          {totalPages > 1 && (
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </Paper>
      )}

      {/* Item Details Hierarchy Modal */}
      <ItemDetailsHierarchyModal
        open={modalOpen}
        item={selectedItem}
        onClose={handleModalClose}
        combinedCode={selectedResult?.combinedCode}
        matchedCombination={selectedResult?.matchedCombination}
        fullHierarchy={selectedResult?.fullHierarchy}
        isPartialMatch={selectedResult?.isPartialMatch}
      />

      {!searchQuery && (
        <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Enter an item code to search
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Search will look across all levels and show you the complete hierarchy
          </Typography>
        </Paper>
      )}
    </Box>
  );
};