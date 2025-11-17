import { useState, useCallback, useEffect } from 'react';
import { ExtractedItem } from '../types';
import { generateId } from '../utils/helpers';

interface SessionState {
    [level: number]: ExtractedItem;
}

interface CompleteSelectionHistoryEntry {
    id: string;
    sessionId: string;
    completedAt: string;
    selections: SessionState;
    generatedCode: string;
    title: string;
}

const STORAGE_KEYS = {
    HISTORY: 'item_code_generator_complete_history',
    CURRENT_SESSION: 'item_code_generator_current_session'
};

const MAX_HISTORY_ENTRIES = 20;

export const useSelectionHistory = () => {
    const [currentSession, setCurrentSession] = useState<SessionState>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Failed to load current session:', error);
            return {};
        }
    });

    const [completeHistory, setCompleteHistory] = useState<CompleteSelectionHistoryEntry[]>(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.HISTORY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to load selection history:', error);
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(currentSession));
        } catch (error) {
            console.error('Failed to save current session:', error);
        }
    }, [currentSession]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(completeHistory));
        } catch (error) {
            console.error('Failed to save selection history:', error);
        }
    });

    const generateSelectionTitle = useCallback((selections: SessionState): string => {
        const descriptions = Object.keys(selections)
            .sort((a, b) => Number(a) - Number(b))
            .map(level => {
                const item = selections[Number(level)];
                return item.description.length > 20
                    ? item.description.substring(0, 20) + '...'
                    : item.description;
            });

        return descriptions.slice(0, 2).join(' → ') + (descriptions.length > 2 ? '...' : '');
    }, []);

    const generateCodeFromSelections = useCallback((selections: SessionState): string => {
        return Object.keys(selections)
            .sort((a, b) => Number(a) - Number(b))
            .map(level => selections[Number(level)].itemCode)
            .join('');
    }, []);

    const updateSession = useCallback((level: number, item: ExtractedItem | null) => {
        setCurrentSession(prev => {
            const newSession = { ...prev };

            if (item) {
                newSession[level] = item;
            } else {
                delete newSession[level];
            }

            return newSession;
        });
    }, []);

    const isSessionComplete = useCallback((session: SessionState = currentSession): boolean => {
        const levels = Object.keys(session).map(Number).sort();
        return levels.length === 5 &&
            levels.every((level, index) => level === index + 1);
    }, [currentSession]);

    const saveCompleteSession = useCallback(() => {
        if (!isSessionComplete(currentSession)) {
            return false;
        }

        const historyEntry: CompleteSelectionHistoryEntry = {
            id: generateId(),
            sessionId: generateId(),
            completedAt: new Date().toISOString(),
            selections: { ...currentSession },
            generatedCode: generateCodeFromSelections(currentSession),
            title: generateSelectionTitle(currentSession)
        };

        setCompleteHistory(prev => {
            const filtered = prev.filter(h => h.generatedCode !== historyEntry.generatedCode);
            const updated = [historyEntry, ...filtered];

            return updated.slice(0, MAX_HISTORY_ENTRIES);
        });

        setCurrentSession({});

        return true;
    }, [currentSession, isSessionComplete, generateCodeFromSelections, generateSelectionTitle]);

    useEffect(() => {
        if (isSessionComplete(currentSession)) {
            const timer = setTimeout(() => {
                saveCompleteSession();
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [currentSession, isSessionComplete, saveCompleteSession]);

    const restoreFromHistory = useCallback((
        historyEntry: CompleteSelectionHistoryEntry,
        onLevelSelection: (level: number, item: ExtractedItem | null) => void
    ) => {
        setCurrentSession({});

        Object.entries(historyEntry.selections).forEach(([level, item]) => {
            onLevelSelection(Number(level), item);
        });

        setCurrentSession(historyEntry.selections);
    }, []);

    const clearHistory = useCallback(() => {
        setCompleteHistory([]);
    }, []);

    const clearCurrentSession = useCallback(() => {
        setCurrentSession({});
    }, []);

    const getSessionStatus = useCallback(() => {
        const selectedLevels = Object.keys(currentSession).length;
        return {
            selectedLevels,
            totalLevels: 5,
            isComplete: isSessionComplete(),
            completionPercentage: (selectedLevels / 5) * 100
        };
    }, [currentSession, isSessionComplete]);

    const getCurrentSelections = useCallback(() => {
        return currentSession;
    }, [currentSession]);

    return {
        currentSession,
        updateSession,
        clearCurrentSession,
        isSessionComplete: isSessionComplete(),
        getSessionStatus,
        getCurrentSelections,

        completeHistory,
        saveCompleteSession,
        restoreFromHistory,
        clearHistory,

        selectionHistory: [],
        addToHistory: updateSession,
    };
};