import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemText,
    Stack,
    IconButton,
    Card,
    CardContent
} from '@mui/material';
import {
    Close as CloseIcon,
    Code as CodeIcon,
    Description as DescIcon,
    Info as InfoIcon,
    AccountTree as HierarchyIcon,
    ContentCopy as CopyIcon,
    Merge as CombineIcon,
    CheckCircle as CompleteIcon
} from '@mui/icons-material';
import { useItemDetailsHierarchyModal } from './useItemDetailsHierarchyModal';
import { ExtractedItem } from '../../types';
import { formatDate } from '../../utils/helpers';

interface ItemDetailsHierarchyModalProps {
    open: boolean;
    item: ExtractedItem | null;
    onClose: () => void;
    combinedCode?: string;
    matchedCombination?: ExtractedItem[];
    fullHierarchy?: ExtractedItem[];
    isPartialMatch?: boolean;
}

export const ItemDetailsHierarchyModal: React.FC<ItemDetailsHierarchyModalProps> = ({
    open,
    item,
    onClose,
    combinedCode,
    matchedCombination,
    fullHierarchy,
    isPartialMatch
}) => {
    const {
        hierarchy,
        relatedItems,
        handleShowRelated,
        handleCopyCode,
        handleGenerateFullCode
    } = useItemDetailsHierarchyModal(item, fullHierarchy);

    if (!item) return null;

    const isCombinedMatch = !!combinedCode;
    const displayHierarchy = fullHierarchy || hierarchy;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: { minHeight: '75vh' }
            }}
        >
            <DialogTitle>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">
                        {isCombinedMatch ? 'Combined Item Code Hierarchy' : 'Item Hierarchy Details'}
                    </Typography>
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <DialogContent dividers>
                <Stack spacing={3}>
                    {/* Combined Code Header */}
                    {isCombinedMatch && (
                        <Box
                            sx={{
                                p: 2,
                                bgcolor: 'success.light',
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'success.main',
                                mb: 2
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                                <CombineIcon color="success" />
                                <Typography variant="h6" color="success.dark">
                                    Combined Item Code: {combinedCode}
                                </Typography>
                            </Stack>
                            <Typography variant="body2" color="success.dark">
                                This is a combination of {matchedCombination?.length || 0} levels
                                {isPartialMatch && ' (Partial Match)'}
                            </Typography>
                        </Box>
                    )}

                    {/* Primary Item Information */}
                    <Box>
                        <Typography variant="h5" gutterBottom>
                            {isCombinedMatch ? `Primary Item: ${item.description}` : item.description}
                        </Typography>

                        <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
                            {isCombinedMatch ? (
                                <>
                                    <Chip
                                        icon={<CombineIcon />}
                                        label={`Combined: ${combinedCode}`}
                                        color="primary"
                                        size="medium"
                                    />
                                    <Chip
                                        label={`${matchedCombination?.length || 0} Levels Matched`}
                                        color="success"
                                        size="medium"
                                    />
                                    {isPartialMatch && (
                                        <Chip
                                            label="Partial Match"
                                            color="warning"
                                            size="medium"
                                        />
                                    )}
                                    <Chip
                                        icon={<CodeIcon />}
                                        label={`Primary: ${item.itemCode} (L${item.level})`}
                                        color="secondary"
                                        variant="outlined"
                                        size="medium"
                                    />
                                </>
                            ) : (
                                <>
                                    <Chip
                                        icon={<CodeIcon />}
                                        label={item.itemCode}
                                        color="primary"
                                        size="medium"
                                    />
                                    <Chip
                                        label={`Level ${item.level}`}
                                        color="secondary"
                                        size="medium"
                                    />
                                    <Chip
                                        label={item.sheetName}
                                        variant="outlined"
                                        size="medium"
                                    />
                                </>
                            )}
                        </Stack>

                        {item.descriptionDetails && (
                            <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 1 }}>
                                <Typography variant="body2">
                                    <InfoIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                                    {item.descriptionDetails}
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {/* Matched Combination Details */}
                    {isCombinedMatch && matchedCombination && matchedCombination.length > 0 && (
                        <>
                            <Divider />
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    <CombineIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                    Matched Components ({matchedCombination.length})
                                </Typography>

                                <Stack spacing={2}>
                                    {matchedCombination.map((matchedItem, index) => (
                                        <Card
                                            key={matchedItem.id}
                                            variant="outlined"
                                            sx={{
                                                border: '2px solid',
                                                borderColor: 'success.main',
                                                bgcolor: 'success.light'
                                            }}
                                        >
                                            <CardContent>
                                                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                                                    <Chip
                                                        label={`Level ${matchedItem.level}`}
                                                        size="small"
                                                        color="success"
                                                        icon={<CompleteIcon />}
                                                    />
                                                    <Chip
                                                        label={matchedItem.itemCode}
                                                        size="small"
                                                        color="primary"
                                                        sx={{ fontFamily: 'monospace', fontWeight: 'bold' }}
                                                    />
                                                </Stack>

                                                <Typography variant="h6" gutterBottom>
                                                    {matchedItem.description}
                                                </Typography>

                                                {matchedItem.descriptionDetails && (
                                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                        {matchedItem.descriptionDetails}
                                                    </Typography>
                                                )}

                                                <Typography variant="caption" color="text.secondary">
                                                    Sheet: {matchedItem.sheetName}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </Stack>
                            </Box>
                        </>
                    )}

                    <Divider />

                    {/* Complete 5-Level Hierarchy */}
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            <HierarchyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                            Complete 5-Level Item Code Structure
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {isCombinedMatch
                                ? 'This shows how your combination fits into the complete 5-level structure:'
                                : 'This shows the complete hierarchy with placeholders for missing levels:'
                            }
                        </Typography>

                        <List dense>
                            {[1, 2, 3, 4, 5].map(level => {
                                const hierarchyItem = displayHierarchy.find(h => h.level === level);
                                const isMatched = isCombinedMatch &&
                                    matchedCombination?.some(m => m.level === level);
                                const isCurrent = !isCombinedMatch && hierarchyItem?.id === item.id;
                                const isPlaceholder = !hierarchyItem || (!isMatched && !isCurrent);

                                return (
                                    <ListItem
                                        key={level}
                                        sx={{
                                            bgcolor: isMatched ? 'success.light' :
                                                isCurrent ? 'primary.light' :
                                                    isPlaceholder ? 'action.hover' : 'background.paper',
                                            borderRadius: 2,
                                            mb: 1,
                                            border: isMatched ? '2px solid' : '1px solid',
                                            borderColor: isMatched ? 'success.main' :
                                                isCurrent ? 'primary.main' : 'divider',
                                            py: 2
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Chip
                                                        label={`Level ${level}`}
                                                        size="medium"
                                                        color={isMatched ? 'success' :
                                                            isCurrent ? 'primary' : 'default'}
                                                        icon={isMatched ? <CompleteIcon /> : undefined}
                                                        sx={{ minWidth: 100 }}
                                                    />

                                                    <Typography
                                                        variant="h6"
                                                        sx={{
                                                            fontFamily: 'monospace',
                                                            fontWeight: isMatched || isCurrent ? 'bold' : 'normal',
                                                            minWidth: 120,
                                                            color: isPlaceholder ? 'text.secondary' : 'text.primary'
                                                        }}
                                                    >
                                                        {hierarchyItem?.itemCode || `[Level${level}]`}
                                                    </Typography>

                                                    <Typography
                                                        variant="body1"
                                                        sx={{
                                                            fontWeight: isMatched || isCurrent ? 'medium' : 'normal',
                                                            color: isPlaceholder ? 'text.secondary' : 'text.primary',
                                                            fontStyle: isPlaceholder ? 'italic' : 'normal',
                                                            flex: 1
                                                        }}
                                                    >
                                                        {hierarchyItem?.description || `Select Level ${level} item to complete structure`}
                                                    </Typography>
                                                </Stack>
                                            }
                                            secondary={
                                                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                                    {isMatched && (
                                                        <Chip
                                                            label="✓ Matched in combination"
                                                            size="small"
                                                            color="success"
                                                            variant="outlined"
                                                        />
                                                    )}
                                                    {isCurrent && (
                                                        <Chip
                                                            label="Current selection"
                                                            size="small"
                                                            color="primary"
                                                            variant="outlined"
                                                        />
                                                    )}
                                                    {hierarchyItem && (
                                                        <Chip
                                                            label={`Sheet: ${hierarchyItem.sheetName}`}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                    )}
                                                </Stack>
                                            }
                                        />
                                    </ListItem>
                                );
                            })}
                        </List>
                    </Box>

                    {/* Related Items - Only for single items */}
                    {!isCombinedMatch && relatedItems.length > 0 && (
                        <>
                            <Divider />
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    Related Items ({relatedItems.length})
                                </Typography>

                                <List dense>
                                    {relatedItems.slice(0, 3).map((relatedItem) => (
                                        <ListItem
                                            key={relatedItem.id}
                                            sx={{
                                                bgcolor: 'action.hover',
                                                borderRadius: 1,
                                                mb: 0.5
                                            }}
                                        >
                                            <ListItemText
                                                primary={`${relatedItem.itemCode}: ${relatedItem.description}`}
                                                secondary={`Level ${relatedItem.level} • Sheet: ${relatedItem.sheetName}`}
                                            />
                                        </ListItem>
                                    ))}
                                </List>

                                {relatedItems.length > 3 && (
                                    <Button
                                        variant="text"
                                        onClick={handleShowRelated}
                                        size="small"
                                    >
                                        Show all {relatedItems.length} related items
                                    </Button>
                                )}
                            </Box>
                        </>
                    )}

                    {/* Metadata */}
                    <Divider />
                    <Box>
                        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                            Technical Details
                        </Typography>
                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                            <Box sx={{ flex: 1 }}>
                                {isCombinedMatch ? (
                                    <Typography variant="body2" color="text.secondary">
                                        <strong>Combined Code:</strong> {combinedCode}<br />
                                        <strong>Levels Matched:</strong> {matchedCombination?.length || 0} of 5<br />
                                        <strong>Match Type:</strong> {isPartialMatch ? 'Partial' : 'Complete'}<br />
                                        <strong>Coverage:</strong> {Math.round(((matchedCombination?.length || 0) / 5) * 100)}%
                                    </Typography>
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        <strong>Item Code:</strong> {item.itemCode}<br />
                                        <strong>Level:</strong> {item.level} of 5<br />
                                        <strong>Sheet:</strong> {item.sheetName}<br />
                                        <strong>ID:</strong> {item.id}
                                    </Typography>
                                )}
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="body2" color="text.secondary">
                                    <strong>Created:</strong> {formatDate(item.createdAt)}<br />
                                    <strong>Updated:</strong> {formatDate(item.updatedAt)}<br />
                                    <strong>Hierarchy Items:</strong> {displayHierarchy.length}<br />
                                    <strong>Related Items:</strong> {relatedItems.length}
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="inherit">
                    Close
                </Button>
                {isCombinedMatch && (
                    <Button
                        variant="outlined"
                        startIcon={<CopyIcon />}
                        onClick={() => handleCopyCode(combinedCode || '')}
                        color="primary"
                    >
                        Copy Combined Code
                    </Button>
                )}
                <Button
                    variant="outlined"
                    startIcon={<CodeIcon />}
                    onClick={handleGenerateFullCode}
                    color="secondary"
                >
                    Generate Full Code
                </Button>
                {!isCombinedMatch && relatedItems.length > 0 && (
                    <Button
                        variant="contained"
                        onClick={handleShowRelated}
                        color="primary"
                    >
                        Show All Related
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};