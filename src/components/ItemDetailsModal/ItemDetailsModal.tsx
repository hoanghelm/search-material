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
  IconButton
} from '@mui/material';
import {
  Close as CloseIcon,
  Code as CodeIcon,
  Description as DescIcon,
  Info as InfoIcon,
  AccountTree as HierarchyIcon
} from '@mui/icons-material';
import { useItemDetailsModal } from './useItemDetailsModal';
import { ExtractedItem } from '../../types';
import { formatDate } from '../../utils/helpers';

interface ItemDetailsModalProps {
  open: boolean;
  item: ExtractedItem | null;
  onClose: () => void;
}

export const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  open,
  item,
  onClose
}) => {
  const {
    hierarchy,
    relatedItems,
    handleShowRelated
  } = useItemDetailsModal(item);

  if (!item) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '60vh' }
      }}
    >
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Item Details</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Basic Information */}
          <Box>
            <Typography variant="h5" gutterBottom>
              {item.description}
            </Typography>
            
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip
                icon={<CodeIcon />}
                label={item.itemCode}
                color="primary"
                variant="outlined"
              />
              <Chip
                label={`Level ${item.level}`}
                color="secondary"
              />
              <Chip
                label={item.sheetName}
                variant="outlined"
              />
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

          <Divider />

          {/* Hierarchy */}
          <Box>
            <Typography variant="h6" gutterBottom>
              <HierarchyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Complete Hierarchy ({hierarchy.length} levels)
            </Typography>
            
            <List dense>
              {hierarchy.map((hierarchyItem, index) => (
                <ListItem
                  key={hierarchyItem.id}
                  sx={{
                    bgcolor: hierarchyItem.id === item.id ? 'primary.light' : 'transparent',
                    borderRadius: 1,
                    mb: 0.5
                  }}
                >
                  <ListItemText
                    primary={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip
                          label={`L${hierarchyItem.level}`}
                          size="small"
                          color={hierarchyItem.id === item.id ? 'primary' : 'default'}
                        />
                        <Typography
                          variant="body2"
                          fontWeight={hierarchyItem.id === item.id ? 'bold' : 'normal'}
                        >
                          {hierarchyItem.itemCode}: {hierarchyItem.description}
                        </Typography>
                      </Stack>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>

          {/* Related Items */}
          {relatedItems.length > 0 && (
            <>
              <Divider />
              <Box>
                <Typography variant="h6" gutterBottom>
                  Related Items ({relatedItems.length})
                </Typography>
                
                <List dense>
                  {relatedItems.slice(0, 5).map((relatedItem) => (
                    <ListItem key={relatedItem.id}>
                      <ListItemText
                        primary={`${relatedItem.itemCode}: ${relatedItem.description}`}
                        secondary={`Level ${relatedItem.level}`}
                      />
                    </ListItem>
                  ))}
                </List>
                
                {relatedItems.length > 5 && (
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
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Metadata
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Created: {formatDate(item.createdAt)}<br />
              Updated: {formatDate(item.updatedAt)}<br />
              ID: {item.id}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          onClick={handleShowRelated}
          disabled={relatedItems.length === 0}
        >
          Show Related Items
        </Button>
      </DialogActions>
    </Dialog>
  );
};