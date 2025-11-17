import React, { useMemo, useCallback } from 'react';
import { useSnackbar } from 'notistack';
import { useItemManagement } from '../../hooks/useItemManagement';
import { ExtractedItem } from '../../types';
import {
  Button
} from '@mui/material';

export const useItemDetailsModal = (item: ExtractedItem | null) => {
  const { getHierarchy, getRelatedItems } = useItemManagement();
  const { enqueueSnackbar } = useSnackbar();

  const hierarchy = useMemo(() => {
    if (!item) return [];
    return getHierarchy(item.itemCode);
  }, [item, getHierarchy]);

  const relatedItems = useMemo(() => {
    if (!item) return [];
    return getRelatedItems(item);
  }, [item, getRelatedItems]);

  const handleShowRelated = useCallback(() => {
    if (relatedItems.length === 0) {
      enqueueSnackbar('No related items found', { variant: 'info' });
      return;
    }

    const relatedText = relatedItems
      .map(r => `${r.itemCode}: ${r.description} (Level ${r.level})`)
      .join('\n');
    
    enqueueSnackbar(
      `Related Items (${relatedItems.length}):\n${relatedText}`,
      { 
        variant: 'info',
        persist: true,
        action: (key) => (
          <Button color="inherit" onClick={() => {}}>
            Dismiss
          </Button>
        )
      }
    );
  }, [relatedItems, enqueueSnackbar]);

  return {
    hierarchy,
    relatedItems,
    handleShowRelated
  };
};