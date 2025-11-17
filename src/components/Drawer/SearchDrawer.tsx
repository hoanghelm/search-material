import React, { useState } from 'react';
import {
    Drawer,
    Box,
    Typography,
    TextField,
    List,
    ListItem,
    ListItemText,
    ListItemButton,
    Chip,
    Stack,
    IconButton,
    InputAdornment,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Divider,
    Paper,
    Alert
} from '@mui/material';
import {
    Close as CloseIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Code as CodeIcon,
    Description as DescIcon
} from '@mui/icons-material';
import { ExtractedItem, SearchResult } from '../../types';
import { useSearch } from '../../hooks/useSearch';

interface SearchDrawerProps {
    open: boolean;
    onClose: () => void;
    items: ExtractedItem[];
    onItemSelect: (item: ExtractedItem) => void;
}

export const SearchDrawer: React.FC<SearchDrawerProps> = ({
    open,
    onClose,
    items,
    onItemSelect
}) => {
    const {
        searchQuery,
        setSearchQuery,
        selectedLevel,
        setSelectedLevel,
        sortBy,
        setSortBy,
        searchResults,
        isSearching,
        isInitializing,
        searchTime,
        error,
        clearSearch
    } = useSearch(items);

    const levelCounts = items.reduce((acc, item) => {
        acc[item.level] = (acc[item.level] || 0) + 1;
        return acc;
    }, {} as Record<number, number>);

    const handleItemClick = (result: SearchResult) => {
        onItemSelect(result.item);
    };

    const handleClose = () => {
        clearSearch();
        onClose();
    };

    const drawerWidth = '50vw';
    const minDrawerWidth = 600;

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={handleClose}
            PaperProps={{
                sx: {
                    width: { xs: '90vw', sm: '60vw', md: drawerWidth },
                    minWidth: { md: minDrawerWidth },
                    maxWidth: '600px'
                }
            }}
        >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">
                            Search Items
                        </Typography>
                        <IconButton onClick={handleClose}>
                            <CloseIcon />
                        </IconButton>
                    </Stack>

                    {isInitializing && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            <Stack direction="row" alignItems="center" spacing={1}>
                                <CircularProgress size={16} />
                                <Typography variant="body2">Initializing search...</Typography>
                            </Stack>
                        </Alert>
                    )}
                </Box>

                {/* Search Controls */}
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Stack spacing={2}>
                        {/* Search Input */}
                        <TextField
                            fullWidth
                            placeholder="Search by description, item code, or details..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={isInitializing}
                            size="small"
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
                        />

                        {/* Filters */}
                        <Stack direction="row" spacing={2}>
                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                <InputLabel>Level</InputLabel>
                                <Select
                                    value={selectedLevel}
                                    label="Level"
                                    onChange={(e) => setSelectedLevel(Number(e.target.value))}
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
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    disabled={isInitializing}
                                >
                                    <MenuItem value="relevance">Relevance</MenuItem>
                                    <MenuItem value="level">Level</MenuItem>
                                    <MenuItem value="code">Item Code</MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>

                        {/* Search Stats */}
                        {searchQuery && (
                            <Stack direction="row" spacing={1} alignItems="center">
                                {searchResults.length > 0 && (
                                    <Chip
                                        icon={<FilterIcon />}
                                        label={`${searchResults.length} results`}
                                        color="primary"
                                        variant="outlined"
                                        size="small"
                                    />
                                )}
                                {searchTime > 0 && (
                                    <Chip
                                        label={`${searchTime.toFixed(1)}ms`}
                                        color="success"
                                        variant="outlined"
                                        size="small"
                                    />
                                )}
                            </Stack>
                        )}

                        {/* Error Display */}
                        {error && (
                            <Alert severity="error" variant="outlined">
                                {error}
                            </Alert>
                        )}
                    </Stack>
                </Box>

                {/* Results List */}
                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    {!searchQuery ? (
                        <Box sx={{ p: 3, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                Start typing to search items
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Search across all levels and find items quickly
                            </Typography>
                        </Box>
                    ) : isSearching ? (
                        <Box sx={{ p: 3, textAlign: 'center' }}>
                            <CircularProgress size={32} sx={{ mb: 2 }} />
                            <Typography variant="body2" color="text.secondary">
                                Searching through {items.length} items...
                            </Typography>
                        </Box>
                    ) : searchResults.length === 0 ? (
                        <Box sx={{ p: 3, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                No results found
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Try adjusting your search terms or filters
                            </Typography>
                        </Box>
                    ) : (
                        <List sx={{ p: 0 }}>
                            {searchResults.map((result, index) => {
                                const { item, score, matchType } = result;
                                const matchPercentage = Math.round((1 - score) * 100);

                                return (
                                    <React.Fragment key={item.id}>
                                        <ListItemButton
                                            onClick={() => handleItemClick(result)}
                                            sx={{
                                                py: 2,
                                                '&:hover': {
                                                    bgcolor: 'action.hover'
                                                }
                                            }}
                                        >
                                            <ListItemText
                                                primary={
                                                    <Box>
                                                        <Typography variant="subtitle1" gutterBottom>
                                                            {item.description}
                                                        </Typography>

                                                        <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
                                                            <Chip
                                                                icon={<CodeIcon />}
                                                                label={item.itemCode}
                                                                size="small"
                                                                color="primary"
                                                                variant="outlined"
                                                            />
                                                            <Chip
                                                                label={`Level ${item.level}`}
                                                                size="small"
                                                                color="secondary"
                                                            />
                                                            <Chip
                                                                label={`${matchPercentage}% match`}
                                                                size="small"
                                                                color="success"
                                                                variant="outlined"
                                                            />
                                                        </Stack>

                                                        {item.descriptionDetails && (
                                                            <Typography
                                                                variant="body2"
                                                                color="text.secondary"
                                                                sx={{ mb: 1 }}
                                                            >
                                                                {item.descriptionDetails}
                                                            </Typography>
                                                        )}

                                                        <Typography variant="caption" color="text.secondary">
                                                            Matched in: <strong>{matchType}</strong> • Sheet: {item.sheetName}
                                                        </Typography>
                                                    </Box>
                                                }
                                            />
                                        </ListItemButton>
                                        {index < searchResults.length - 1 && <Divider />}
                                    </React.Fragment>
                                );
                            })}
                        </List>
                    )}
                </Box>

                {/* Footer */}
                {searchResults.length > 0 && (
                    <Paper elevation={2} sx={{ p: 2, bgcolor: 'background.default' }}>
                        <Typography variant="caption" color="text.secondary" align="center" display="block">
                            Click any item to select it for the generator
                        </Typography>
                    </Paper>
                )}
            </Box>
        </Drawer>
    );
};