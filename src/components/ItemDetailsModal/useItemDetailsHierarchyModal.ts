import { useMemo, useCallback } from 'react';
import { useSnackbar } from 'notistack';
import { useItemManagement } from '../../hooks/useItemManagement';
import { ExtractedItem } from '../../types';

export const useItemDetailsHierarchyModal = (
    item: ExtractedItem | null,
    fullHierarchy?: ExtractedItem[]
) => {
    const { getHierarchy, getRelatedItems } = useItemManagement();
    const { enqueueSnackbar } = useSnackbar();

    const hierarchy = useMemo(() => {
        if (!item) return [];
        return fullHierarchy || getHierarchy(item.itemCode);
    }, [item, fullHierarchy, getHierarchy]);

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
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'center',
                },
            }
        );
    }, [relatedItems, enqueueSnackbar]);

    const handleCopyCode = useCallback(async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            enqueueSnackbar(`Copied "${code}" to clipboard`, {
                variant: 'success',
                autoHideDuration: 2000
            });
        } catch (err) {
            enqueueSnackbar('Failed to copy to clipboard', { variant: 'error' });
        }
    }, [enqueueSnackbar]);

    const handleGenerateFullCode = useCallback(() => {
        if (!hierarchy || hierarchy.length === 0) {
            enqueueSnackbar('No hierarchy data available', { variant: 'warning' });
            return;
        }

        const fullCode = hierarchy
            .sort((a, b) => a.level - b.level)
            .map(h => h.itemCode)
            .join('');

        if (fullCode) {
            handleCopyCode(fullCode);
            enqueueSnackbar(
                `Generated full code: ${fullCode} (${hierarchy.length} levels)`,
                {
                    variant: 'success',
                    autoHideDuration: 4000
                }
            );
        } else {
            enqueueSnackbar('Unable to generate full code', { variant: 'error' });
        }
    }, [hierarchy, handleCopyCode, enqueueSnackbar]);

    const getHierarchyStats = useCallback(() => {
        if (!hierarchy) return { total: 0, filled: 0, percentage: 0 };

        const total = 5;
        const filled = hierarchy.filter(h => h.itemCode && h.itemCode !== `[Level${h.level}]`).length;
        const percentage = Math.round((filled / total) * 100);

        return { total, filled, percentage };
    }, [hierarchy]);

    const getCombinationSummary = useCallback((matchedCombination?: ExtractedItem[]) => {
        if (!matchedCombination) return null;

        const codes = matchedCombination
            .sort((a, b) => a.level - b.level)
            .map(item => item.itemCode);

        const descriptions = matchedCombination
            .sort((a, b) => a.level - b.level)
            .map(item => `L${item.level}: ${item.description}`);

        return {
            combinedCode: codes.join(''),
            levelBreakdown: descriptions,
            coverage: Math.round((matchedCombination.length / 5) * 100)
        };
    }, []);

    return {
        hierarchy,
        relatedItems,
        handleShowRelated,
        handleCopyCode,
        handleGenerateFullCode,
        getHierarchyStats,
        getCombinationSummary
    };
};