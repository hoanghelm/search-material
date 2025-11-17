import React, { useState, useCallback } from 'react';
import {
  Box,
  Container,
  ThemeProvider,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Paper,
  Button,
  Tooltip
} from '@mui/material';
import { Delete, ClearAll, ManageSearch } from '@mui/icons-material';
import { SnackbarProvider } from 'notistack';
import { FileUpload } from './components/FileUpload/FileUpload';
import { SearchInterface } from './components/SearchInterface/SearchInterface';
import { ResultsList } from './components/ResultsList/ResultsList';
import { ItemCodeLookup } from './components/ItemCodeLookup/ItemCodeLookup';
import { ItemCodeGenerator } from './components/ItemCodeGenerator/ItemCodeGenerator';
import { ItemDetailsModal } from './components/ItemDetailsModal/ItemDetailsModal';
import { ItemManager } from './components/ItemManager/ItemManager';
import { BackgroundShips } from './components/BackgroundShips/BackgroundShips';
import { Logo } from './components/Logo/Logo';
import { useItemManagement } from './hooks/useItemManagement';
import { ExtractedItem, SearchResult } from './types';
import { STORAGE_KEYS } from './utils/constants';
import { StorageService } from './services/StorageService';
import { theme } from './styles/theme';

export default function App() {
  const { items, setItems } = useItemManagement();
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedItem, setSelectedItem] = useState<ExtractedItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);

  const handleFileProcessed = useCallback((processedItems: ExtractedItem[]) => {
    setItems(processedItems);
  }, [setItems]);

  const handleTabChange = useCallback((event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  }, []);

  const handleSearchResults = useCallback((results: SearchResult[]) => {
    setSearchResults(results);
  }, []);

  const handleItemSelect = useCallback((item: ExtractedItem) => {
    setSelectedItem(item);
    setModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalOpen(false);
    setSelectedItem(null);
  }, []);

  const handleClearStorage = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    setItems([]);
    setSearchResults([]);
    setSelectedTab(0);
    setSelectedItem(null);
    setModalOpen(false);
  }, [setItems]);

  const handleDeleteItems = useCallback((itemIds: string[]) => {
    const updatedItems = items.filter(item => !itemIds.includes(item.id));
    setItems(updatedItems);
    StorageService.saveItems(updatedItems);
  }, [items, setItems]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider maxSnack={3}>
        <Box
          sx={{
            minHeight: '100vh',
            position: 'relative',
            background: items.length === 0
              ? 'linear-gradient(180deg, #002244 0%, #000D1A 100%)'
              : 'inherit'
          }}
        >
          {items.length === 0 && <BackgroundShips />}
          <AppBar
            position="static"
            elevation={0}
            sx={{
              background: items.length === 0
                ? 'transparent'
                : '#1976d2',
              position: 'relative',
              zIndex: 10
            }}
          >
            <Toolbar>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                <Typography variant="body2" color="inherit">
                  {items.length > 0 && `${items.length} items loaded`}
                </Typography>
              </Box>
              <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
                <Logo />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {items.length > 0 && (
                  <>
                    <Tooltip title="Manage items">
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="small"
                        onClick={() => setManagerOpen(true)}
                        startIcon={<ManageSearch />}
                        sx={{
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          color: 'inherit',
                          fontWeight: 500,
                          borderRadius: 2,
                          px: 2,
                          '&:hover': {
                            borderColor: '#fff',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                          }
                        }}
                      >
                        Manage Items
                      </Button>
                    </Tooltip>
                    <Tooltip title="Clear all data and reset application">
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="small"
                        onClick={handleClearStorage}
                        startIcon={<ClearAll />}
                        sx={{
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          color: 'inherit',
                          fontWeight: 500,
                          borderRadius: 2,
                          px: 2,
                          '&:hover': {
                            borderColor: '#fff',
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                          }
                        }}
                      >
                        Clear Data
                      </Button>
                    </Tooltip>
                  </>
                )}
              </Box>
            </Toolbar>
          </AppBar>
          <Container
            maxWidth="lg"
            sx={{
              mt: items.length === 0 ? 8 : 4,
              mb: 4,
              display: items.length === 0 ? 'flex' : 'block',
              alignItems: items.length === 0 ? 'center' : 'flex-start',
              justifyContent: items.length === 0 ? 'center' : 'flex-start',
              minHeight: items.length === 0 ? 'calc(100vh - 200px)' : 'auto',
              position: 'relative',
              zIndex: 10
            }}
          >
            {items.length === 0 ? (
              <FileUpload onFileProcessed={handleFileProcessed} />
            ) : (
              <Box>
                <Paper elevation={1} sx={{ mb: 3 }}>
                  <Tabs
                    value={selectedTab}
                    onChange={handleTabChange}
                    centered
                    sx={{ borderBottom: 1, borderColor: 'divider' }}
                  >
                    <Tab label="Search by Description" />
                    <Tab label="Find by Item Code" />
                    <Tab label="Generate Item Code" />
                  </Tabs>
                </Paper>
                {selectedTab === 0 && (
                  <Box>
                    <SearchInterface
                      items={items}
                      onSearchResults={handleSearchResults}
                    />
                    <ResultsList
                      results={searchResults}
                      onItemSelect={handleItemSelect}
                    />
                  </Box>
                )}
                {selectedTab === 1 && (
                  <ItemCodeLookup
                    onItemFound={handleItemSelect}
                  />
                )}
                {selectedTab === 2 && (
                  <ItemCodeGenerator
                    items={items}
                  />
                )}
              </Box>
            )}
            {(selectedTab === 0 || selectedTab === 2) && (
              <ItemDetailsModal
                open={modalOpen}
                item={selectedItem}
                onClose={handleModalClose}
              />
            )}
            <ItemManager
              open={managerOpen}
              items={items}
              onClose={() => setManagerOpen(false)}
              onDeleteItems={handleDeleteItems}
            />
          </Container>
        </Box>
      </SnackbarProvider>
    </ThemeProvider>
  );
}