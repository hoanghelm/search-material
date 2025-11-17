import React from 'react';
import {
    Drawer,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    ListItemButton,
    Chip,
    Stack,
    IconButton,
    Button,
    Divider,
    Paper,
    Card,
    CardContent,
    CardActions,
    Alert
} from '@mui/material';
import {
    Close as CloseIcon,
    History as HistoryIcon,
    Restore as RestoreIcon,
    Delete as DeleteIcon,
    Code as CodeIcon,
    Schedule as TimeIcon,
    CheckCircle as CompleteIcon,
    ContentCopy as CopyIcon
} from '@mui/icons-material';
import { formatDate } from '../../utils/helpers';

interface CompleteSelectionHistoryEntry {
    id: string;
    sessionId: string;
    completedAt: string;
    selections: {
        [level: number]: {
            id: string;
            itemCode: string;
            description: string;
            descriptionDetails?: string;
            level: number;
            sheetName: string;
        };
    };
    generatedCode: string;
    title: string;
}

interface HistoryDrawerProps {
    open: boolean;
    onClose: () => void;
    history: CompleteSelectionHistoryEntry[];
    onRestoreSelection: (entry: CompleteSelectionHistoryEntry) => void;
    onClearHistory: () => void;
    currentSessionStatus?: {
        selectedLevels: number;
        totalLevels: number;
        isComplete: boolean;
        completionPercentage: number;
    };
}

const LEVEL_COLORS = {
    1: '#1976d2',
    2: '#388e3c',
    3: '#f57c00',
    4: '#7b1fa2',
    5: '#d32f2f'
};

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
    open,
    onClose,
    history,
    onRestoreSelection,
    onClearHistory,
    currentSessionStatus
}) => {
    const groupedHistory = history.reduce((acc, entry) => {
        const dateKey = new Date(entry.completedAt).toLocaleDateString();
        if (!acc[dateKey]) {
            acc[dateKey] = [];
        }
        acc[dateKey].push(entry);
        return acc;
    }, {} as Record<string, CompleteSelectionHistoryEntry[]>);

    const sortedDateKeys = Object.keys(groupedHistory).sort((a, b) =>
        new Date(b).getTime() - new Date(a).getTime()
    );

    const handleCopyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
        }
    };

    const renderColorCodedCode = (entry: CompleteSelectionHistoryEntry) => {
        const parts: React.ReactElement[] = [];

        [1, 2, 3, 4, 5].forEach((level, index) => {
            const selection = entry.selections[level];
            if (selection) {
                const color = LEVEL_COLORS[level as keyof typeof LEVEL_COLORS] || '#666';

                parts.push(
                    <Typography
                        key={`code-${level}`}
                        component="span"
                        sx={{
                            color: color,
                            fontFamily: 'monospace',
                            fontWeight: 'bold',
                            fontSize: '1.1rem'
                        }}
                    >
                        {selection.itemCode}
                    </Typography>
                );

                if (index < 4) {
                    parts.push(
                        <Typography
                            key={`space-${level}`}
                            component="span"
                            sx={{
                                color: 'text.disabled',
                                fontFamily: 'monospace',
                                fontSize: '1.1rem',
                                mx: 0.5
                            }}
                        >
                            {' - '}
                        </Typography>
                    );
                }
            }
        });

        return parts;
    };

    const drawerWidth = '50vw';
    const minDrawerWidth = 600;

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: { xs: '90vw', sm: '60vw', md: drawerWidth },
                    minWidth: { md: minDrawerWidth },
                    maxWidth: '800px'
                }
            }}
        >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <HistoryIcon color="primary" />
                            <Typography variant="h6">
                                Complete Selections History
                            </Typography>
                        </Stack>
                        <IconButton onClick={onClose}>
                            <CloseIcon />
                        </IconButton>
                    </Stack>

                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Saved complete 5-level item code selections
                    </Typography>

                    {/* Current Session Status */}
                    {currentSessionStatus && !currentSessionStatus.isComplete && currentSessionStatus.selectedLevels > 0 && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            <Typography variant="body2">
                                Current session: {currentSessionStatus.selectedLevels}/5 levels selected ({currentSessionStatus.completionPercentage.toFixed(0)}%)
                            </Typography>
                            <Typography variant="caption" display="block">
                                Complete all 5 levels to save to history
                            </Typography>
                        </Alert>
                    )}

                    {history.length > 0 && (
                        <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<DeleteIcon />}
                            onClick={onClearHistory}
                            sx={{ mt: 2 }}
                            fullWidth
                        >
                            Clear All History
                        </Button>
                    )}
                </Box>

                {/* History List */}
                <Box sx={{ flex: 1, overflow: 'auto' }}>
                    {history.length === 0 ? (
                        <Box sx={{ p: 3, textAlign: 'center' }}>
                            <HistoryIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                No Complete Selections Yet
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Complete all 5 levels to save selections to history
                            </Typography>
                        </Box>
                    ) : (
                        <Box sx={{ p: 1 }}>
                            {sortedDateKeys.map((dateKey) => (
                                <Box key={dateKey} sx={{ mb: 3 }}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                        sx={{ px: 2, py: 1, bgcolor: 'action.hover', borderRadius: 1, mb: 2 }}
                                    >
                                        {dateKey}
                                    </Typography>

                                    <Stack spacing={2}>
                                        {groupedHistory[dateKey]
                                            .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
                                            .map((entry) => (
                                                <Card
                                                    key={entry.id}
                                                    variant="outlined"
                                                    sx={{
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s',
                                                        '&:hover': {
                                                            transform: 'translateY(-1px)',
                                                            boxShadow: 2,
                                                            bgcolor: 'action.hover'
                                                        }
                                                    }}
                                                >
                                                    <CardContent sx={{ pb: 1 }}>
                                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                                            <Typography variant="subtitle1" sx={{ fontWeight: 'medium', flex: 1 }}>
                                                                {entry.title}
                                                            </Typography>

                                                            <Chip
                                                                icon={<CompleteIcon />}
                                                                label="Complete"
                                                                size="small"
                                                                color="success"
                                                            />
                                                        </Stack>

                                                        {/* Color-coded generated code */}
                                                        <Box sx={{ mb: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                                                            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                                                                Generated Code:
                                                            </Typography>
                                                            <Box>
                                                                {renderColorCodedCode(entry)}
                                                            </Box>
                                                        </Box>

                                                        {/* Level breakdown */}
                                                        <Stack spacing={1} sx={{ mb: 2 }}>
                                                            {[1, 2, 3, 4, 5].map(level => {
                                                                const selection = entry.selections[level];
                                                                const color = LEVEL_COLORS[level as keyof typeof LEVEL_COLORS] || '#666';

                                                                return selection ? (
                                                                    <Stack key={level} direction="row" alignItems="center" spacing={1}>
                                                                        <Chip
                                                                            label={`L${level}`}
                                                                            size="small"
                                                                            sx={{
                                                                                bgcolor: color,
                                                                                color: 'white',
                                                                                fontWeight: 'medium',
                                                                                minWidth: 40
                                                                            }}
                                                                        />
                                                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', color, fontWeight: 'medium' }}>
                                                                            {selection.itemCode}
                                                                        </Typography>
                                                                        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                                                                            {selection.description}
                                                                        </Typography>
                                                                    </Stack>
                                                                ) : null;
                                                            })}
                                                        </Stack>

                                                        <Typography variant="caption" color="text.secondary">
                                                            <TimeIcon sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />
                                                            Completed: {formatDate(entry.completedAt)}
                                                        </Typography>
                                                    </CardContent>

                                                    <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            startIcon={<RestoreIcon />}
                                                            onClick={() => onRestoreSelection(entry)}
                                                            sx={{ flex: 1 }}
                                                        >
                                                            Restore All Levels
                                                        </Button>
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={<CopyIcon />}
                                                            onClick={() => handleCopyCode(entry.generatedCode)}
                                                        >
                                                            Copy Code
                                                        </Button>
                                                    </CardActions>
                                                </Card>
                                            ))}
                                    </Stack>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Box>

                {/* Footer */}
                {history.length > 0 && (
                    <Paper elevation={2} sx={{ p: 2, bgcolor: 'background.default' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                                {history.length} complete selection{history.length !== 1 ? 's' : ''} saved
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Click restore to apply all 5 levels
                            </Typography>
                        </Stack>
                    </Paper>
                )}
            </Box>
        </Drawer>
    );
};