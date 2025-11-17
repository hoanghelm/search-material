import React from 'react';
import {
  Box,
  List,
  Typography,
  Paper,
  Pagination,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { useResultsList } from './useResultsList';
import { SearchResult } from '../../types';
import { ResultCard } from './ResultCard';

interface ResultsListProps {
  results: SearchResult[];
  onItemSelect: (item: any) => void;
}

export const ResultsList: React.FC<ResultsListProps> = ({
  results,
  onItemSelect
}) => {
  const {
    paginatedResults,
    page,
    totalPages,
    itemsPerPage,
    handlePageChange,
    handleItemsPerPageChange
  } = useResultsList(results);

  if (results.length === 0) {
    return (
      <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No results found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Try adjusting your search terms or filters
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Paper elevation={1} sx={{ mb: 2 }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              Search Results ({results.length})
            </Typography>
            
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
          {paginatedResults.map((result, index) => (
            <ResultCard
              key={result.item.id}
              result={result}
              onSelect={() => onItemSelect(result.item)}
              isLast={index === paginatedResults.length - 1}
            />
          ))}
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
    </Box>
  );
};