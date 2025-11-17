import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Alert,
  Stack,
  LinearProgress,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Drawer,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Clear as ClearIcon,
  CheckCircle as CompleteIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  History as HistoryIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { ExtractedItem } from '../../types';
import { useItemCodeGenerator } from '../../hooks/useItemCodeGenerator';
import { LevelDropdown } from './LevelDropdown';
import { GeneratedCodeDisplay } from './GeneratedCodeDisplay';
import { SearchDrawer } from '../Drawer/SearchDrawer';
import { HistoryDrawer } from '../Drawer/HistoryDrawer';
import { useSelectionHistory } from '../../hooks/useSelectionHistory';

interface ItemCodeGeneratorProps {
  items: ExtractedItem[];
}

export const ItemCodeGenerator: React.FC<ItemCodeGeneratorProps> = ({ items }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const {
    maxLevel,
    selectedLevels,
    searchQueries,
    getAvailableItemsForLevel,
    getFilteredItemsForLevel,
    handleLevelSelection,
    handleSearchQueryChange,
    generateFullItemCode,
    getSelectedItemDetails,
    clearAllSelections,
    isGenerationComplete,
    getSelectionStats
  } = useItemCodeGenerator(items);

  const {
    currentSession,
    updateSession,
    clearCurrentSession,
    isSessionComplete,
    getSessionStatus,
    getCurrentSelections,

    completeHistory,
    saveCompleteSession,
    restoreFromHistory,
    clearHistory,
  } = useSelectionHistory();

  const handleCopyToClipboard = async () => {
    const fullCode = generateFullItemCode();
    try {
      await navigator.clipboard.writeText(fullCode);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const handleLevelSelectionWithHistory = (level: number, item: ExtractedItem | null) => {
    handleLevelSelection(level, item);

    updateSession(level, item);
  };

  const handleRestoreFromHistory = (historyEntry: any) => {
    restoreFromHistory(historyEntry, handleLevelSelection);
    setHistoryDrawerOpen(false);
  };

  const handleClearAllSelections = () => {
    clearAllSelections();
    clearCurrentSession();
  };

  const stats = getSelectionStats();

  if (items.length === 0) {
    return (
      <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No data available
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Please upload an Excel file first to generate item codes
        </Typography>
      </Paper>
    );
  }

  const speedDialActions = [
    {
      icon: <SearchIcon />,
      name: 'Search Items',
      onClick: () => {
        setSearchDrawerOpen(true);
        setSpeedDialOpen(false);
      }
    },
    {
      icon: <HistoryIcon />,
      name: 'Selection History',
      onClick: () => {
        setHistoryDrawerOpen(true);
        setSpeedDialOpen(false);
      }
    }
  ];

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Header */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Item Code Generator
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            <Chip
              icon={<SettingsIcon />}
              label={`${maxLevel} Levels Available`}
              color="info"
              variant="outlined"
            />
            <Chip
              label={`${stats.selectedCount}/${stats.totalCount} Selected`}
              color={stats.completionPercentage === 100 ? 'success' : 'primary'}
            />
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleClearAllSelections}
              size="small"
            >
              Clear All
            </Button>
          </Stack>
        </Stack>

        <Typography variant="body2" color="text.secondary" paragraph>
          Select items from any level to generate your item code. You can search and select levels in any order.
        </Typography>

        {/* Progress Bar */}
        <Box sx={{ mb: 2 }}>
          <LinearProgress
            variant="determinate"
            value={stats.completionPercentage}
            sx={{ height: 8, borderRadius: 4 }}
            color={stats.completionPercentage === 100 ? 'success' : 'primary'}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
            {stats.completionPercentage}% Complete
          </Typography>
        </Box>

        {/* Status Alert */}
        {isGenerationComplete && (
          <Alert
            severity="success"
            icon={<CompleteIcon />}
            sx={{ mb: 2 }}
          >
            Item code generation complete! All {maxLevel} levels have been selected.
          </Alert>
        )}
      </Paper>

      {/* Main Content - Responsive Layout */}
      <Box
        sx={{
          display: 'flex',
          gap: 3,
          flexDirection: { xs: 'column', lg: 'row' },
          height: { lg: 'calc(100vh - 320px)' },
          overflow: 'hidden'
        }}
      >
        {/* Left Panel - Level Dropdowns (Scrollable) */}
        <Box
          sx={{
            width: { xs: '100%', lg: '500px' },
            flexShrink: 0,
            height: { lg: '100%' },
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <Paper
            elevation={1}
            sx={{
              p: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ flexShrink: 0, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Select Items by Level
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Search and select items for each level. Order doesn't matter.
              </Typography>
            </Box>

            {/* Scrollable content area */}
            <Box
              sx={{
                flex: 1,
                overflow: 'auto',
                pr: 1
              }}
            >
              <Stack spacing={3}>
                {Array.from({ length: maxLevel }, (_, index) => {
                  const level = index + 1;
                  const availableItems = getAvailableItemsForLevel(level);
                  const selectedItem = selectedLevels[level]?.item || null;
                  const searchQuery = searchQueries[level] || '';

                  return (
                    <LevelDropdown
                      key={level}
                      level={level}
                      items={items}
                      availableCount={availableItems.length}
                      selectedItem={selectedItem}
                      searchQuery={searchQuery}
                      disabled={false}
                      onItemSelect={(item) => handleLevelSelectionWithHistory(level, item)}
                      onSearchChange={(query) => handleSearchQueryChange(level, query)}
                    />
                  );
                })}
              </Stack>
            </Box>
          </Paper>
        </Box>

        {/* Right Panel - Generated Code Display (No Scroll) */}
        <Box
          sx={{
            flex: 1,
            height: { lg: '100%' },
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <Paper
            elevation={1}
            sx={{
              p: 3,
              height: 'fit-content',
              maxHeight: '100%',
              overflow: 'visible'
            }}
          >
            <GeneratedCodeDisplay
              generatedCode={generateFullItemCode()}
              itemDetails={getSelectedItemDetails()}
              isComplete={isGenerationComplete}
              onCopy={handleCopyToClipboard}
              selectedLevels={selectedLevels}
            />
          </Paper>
        </Box>
      </Box>

      {/* Speed Dial */}
      <SpeedDial
        ariaLabel="Generator Actions"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000
        }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={() => setSpeedDialOpen(true)}
        onClose={() => setSpeedDialOpen(false)}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
          />
        ))}
      </SpeedDial>

      {/* Search Drawer */}
      <SearchDrawer
        open={searchDrawerOpen}
        onClose={() => setSearchDrawerOpen(false)}
        items={items}
        onItemSelect={(item: ExtractedItem) => {
          handleLevelSelectionWithHistory(item.level, item);
          setSearchDrawerOpen(false);
        }}
      />

      {/* History Drawer */}
      <HistoryDrawer
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        history={completeHistory}
        onRestoreSelection={handleRestoreFromHistory}
        onClearHistory={clearHistory}
        currentSessionStatus={getSessionStatus()}
      />
    </Box>
  );
};