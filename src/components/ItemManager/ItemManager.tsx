import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    Chip,
    Stack,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Paper,
    Divider,
    Checkbox,
    ListItem
} from '@mui/material';
import {
    Delete as DeleteIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
    Info as InfoIcon,
    CheckBox as CheckBoxIcon,
    CheckBoxOutlineBlank as CheckBoxOutlineBlankIcon
} from '@mui/icons-material';
import { ExtractedItem } from '../../types';

interface ItemManagerProps {
    open: boolean;
    items: ExtractedItem[];
    onClose: () => void;
    onDeleteItems: (itemIds: string[]) => void;
}

export const ItemManager: React.FC<ItemManagerProps> = ({
    open,
    items,
    onClose,
    onDeleteItems
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLevel, setSelectedLevel] = useState<number>(0);
    const [deleteMode, setDeleteMode] = useState<'search' | 'pattern'>('search');
    const [patternInput, setPatternInput] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const listRef = useRef<HTMLDivElement>(null);
    const [scrollTop, setScrollTop] = useState(0);

    const levelCounts = useMemo(() => {
        return items.reduce((acc, item) => {
            acc[item.level] = (acc[item.level] || 0) + 1;
            return acc;
        }, {} as Record<number, number>);
    }, [items]);

    const matchedItems = useMemo(() => {
        let filtered = items;

        if (selectedLevel > 0) {
            filtered = filtered.filter(item => item.level === selectedLevel);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            filtered = filtered.filter(item =>
                item.itemCode.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query) ||
                item.descriptionDetails?.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [items, selectedLevel, searchQuery]);

    const patternMatchedItems = useMemo(() => {
        if (!patternInput.trim()) return [];

        const patterns = patternInput
            .split('\n')
            .map(p => p.trim())
            .filter(p => p.length > 0);

        return items.filter(item => {
            return patterns.some(pattern => {
                const lowerPattern = pattern.toLowerCase();
                return (
                    item.itemCode.toLowerCase().includes(lowerPattern) ||
                    item.description.toLowerCase().includes(lowerPattern)
                );
            });
        });
    }, [items, patternInput]);

    const displayItems = deleteMode === 'search' ? matchedItems : patternMatchedItems;

    const ITEM_HEIGHT = 72;
    const CONTAINER_HEIGHT = 400;
    const visibleCount = Math.ceil(CONTAINER_HEIGHT / ITEM_HEIGHT);
    const startIndex = Math.floor(scrollTop / ITEM_HEIGHT);
    const endIndex = Math.min(startIndex + visibleCount + 1, displayItems.length);
    const visibleItems = displayItems.slice(startIndex, endIndex);

    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    }, []);

    const handleToggleItem = useCallback((id: string) => {
        setSelectedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    const handleSelectAll = useCallback(() => {
        if (selectedIds.size === displayItems.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(displayItems.map(item => item.id)));
        }
    }, [displayItems, selectedIds.size]);

    const handleDelete = useCallback(() => {
        onDeleteItems(Array.from(selectedIds));
        setSearchQuery('');
        setPatternInput('');
        setSelectedIds(new Set());
        onClose();
    }, [selectedIds, onDeleteItems, onClose]);

    const handleClear = useCallback(() => {
        setSearchQuery('');
        setPatternInput('');
        setSelectedLevel(0);
        setSelectedIds(new Set());
    }, []);

    const selectedLevelBreakdown = useMemo(() => {
        const breakdown: Record<number, number> = {};
        selectedIds.forEach(id => {
            const item = items.find(i => i.id === id);
            if (item) {
                breakdown[item.level] = (breakdown[item.level] || 0) + 1;
            }
        });
        return breakdown;
    }, [selectedIds, items]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">Manage Items</Typography>
                    <Chip
                        label={`${items.length} total items`}
                        color="primary"
                        size="small"
                    />
                </Stack>
            </DialogTitle>

            <DialogContent>
                <Stack spacing={3}>
                    <Alert severity="info" icon={<InfoIcon />}>
                        Use this to quickly delete unwanted items (e.g., strikethrough items from Excel).
                        Search or use pattern matching to find items, then select and delete.
                    </Alert>

                    <Stack direction="row" spacing={2}>
                        <Button
                            variant={deleteMode === 'search' ? 'contained' : 'outlined'}
                            onClick={() => setDeleteMode('search')}
                            startIcon={<SearchIcon />}
                            fullWidth
                        >
                            Search & Filter
                        </Button>
                        <Button
                            variant={deleteMode === 'pattern' ? 'contained' : 'outlined'}
                            onClick={() => setDeleteMode('pattern')}
                            startIcon={<FilterIcon />}
                            fullWidth
                        >
                            Pattern Match
                        </Button>
                    </Stack>

                    {deleteMode === 'search' ? (
                        <Stack spacing={2}>
                            <TextField
                                fullWidth
                                placeholder="Search by item code or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                size="small"
                                InputProps={{
                                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
                                }}
                            />

                            <FormControl size="small" fullWidth>
                                <InputLabel>Filter by Level</InputLabel>
                                <Select
                                    value={selectedLevel}
                                    label="Filter by Level"
                                    onChange={(e) => setSelectedLevel(Number(e.target.value))}
                                >
                                    <MenuItem value={0}>All Levels ({items.length})</MenuItem>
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
                        </Stack>
                    ) : (
                        <Stack spacing={2}>
                            <Typography variant="body2" color="text.secondary">
                                Enter keywords or patterns (one per line). All items matching ANY pattern will be shown.
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={6}
                                placeholder="Example:&#10;OBSOLETE&#10;DEPRECATED&#10;OLD-"
                                value={patternInput}
                                onChange={(e) => setPatternInput(e.target.value)}
                                variant="outlined"
                            />
                            <Typography variant="caption" color="text.secondary">
                                Pro tip: Copy item codes/descriptions from Excel and paste them here
                            </Typography>
                        </Stack>
                    )}

                    <Divider />

                    <Paper variant="outlined" sx={{ p: 2 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="subtitle2" fontWeight="bold">
                                {selectedIds.size} of {displayItems.length} items selected
                            </Typography>
                            <Stack direction="row" spacing={1}>
                                <Button
                                    size="small"
                                    onClick={handleSelectAll}
                                    startIcon={selectedIds.size === displayItems.length ? <CheckBoxIcon /> : <CheckBoxOutlineBlankIcon />}
                                >
                                    {selectedIds.size === displayItems.length ? 'Deselect All' : 'Select All'}
                                </Button>
                                {selectedIds.size > 0 && (
                                    <Button size="small" onClick={() => setSelectedIds(new Set())} color="secondary">
                                        Clear
                                    </Button>
                                )}
                            </Stack>
                        </Stack>

                        {displayItems.length === 0 ? (
                            <Typography variant="body2" color="text.secondary" align="center" py={4}>
                                No items matched. Adjust your search or patterns.
                            </Typography>
                        ) : (
                            <Box>
                                <Box
                                    ref={listRef}
                                    onScroll={handleScroll}
                                    sx={{
                                        height: CONTAINER_HEIGHT,
                                        overflow: 'auto',
                                        position: 'relative',
                                        border: 1,
                                        borderColor: 'divider',
                                        borderRadius: 1
                                    }}
                                >
                                    <Box
                                        sx={{
                                            height: displayItems.length * ITEM_HEIGHT,
                                            position: 'relative'
                                        }}
                                    >
                                        {visibleItems.map((item, index) => {
                                            const actualIndex = startIndex + index;
                                            const isSelected = selectedIds.has(item.id);

                                            return (
                                                <ListItem
                                                    key={item.id}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: actualIndex * ITEM_HEIGHT,
                                                        left: 0,
                                                        right: 0,
                                                        height: ITEM_HEIGHT,
                                                        bgcolor: isSelected ? 'action.selected' : 'transparent',
                                                        borderBottom: 1,
                                                        borderColor: 'divider',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            bgcolor: isSelected ? 'action.selected' : 'action.hover'
                                                        }
                                                    }}
                                                    onClick={() => handleToggleItem(item.id)}
                                                >
                                                    <Checkbox
                                                        edge="start"
                                                        checked={isSelected}
                                                        tabIndex={-1}
                                                        disableRipple
                                                    />
                                                    <Box sx={{ flex: 1, ml: 1 }}>
                                                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                                            <Chip label={`L${item.level}`} size="small" color="primary" />
                                                            <Chip
                                                                label={item.itemCode}
                                                                size="small"
                                                                sx={{ fontFamily: 'monospace', bgcolor: 'grey.200' }}
                                                            />
                                                            <Typography variant="body2" sx={{ flex: 1 }}>
                                                                {item.description}
                                                            </Typography>
                                                        </Stack>
                                                        {item.descriptionDetails && (
                                                            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                                                {item.descriptionDetails}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </ListItem>
                                            );
                                        })}
                                    </Box>
                                </Box>

                                {selectedIds.size > 0 && (
                                    <Box mt={2}>
                                        <Typography variant="caption" color="text.secondary">
                                            Selected items by level:
                                        </Typography>
                                        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                                            {[1, 2, 3, 4, 5].map(level => {
                                                const count = selectedLevelBreakdown[level] || 0;
                                                return count > 0 ? (
                                                    <Chip
                                                        key={level}
                                                        label={`Level ${level}: ${count}`}
                                                        size="small"
                                                        color="secondary"
                                                        variant="outlined"
                                                    />
                                                ) : null;
                                            })}
                                        </Stack>
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Paper>

                    {selectedIds.size > 100 && (
                        <Alert severity="warning">
                            You are about to delete {selectedIds.size} items. This action cannot be undone.
                            Make sure you have reviewed your selection.
                        </Alert>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleDelete}
                    disabled={selectedIds.size === 0}
                >
                    Delete {selectedIds.size} Items
                </Button>
            </DialogActions>
        </Dialog>
    );
};